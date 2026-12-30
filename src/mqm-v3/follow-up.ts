import * as fs from 'node:fs';
import * as path from 'node:path';

import type { ContextExpectation } from '../context-benchmark-types.js';
import { characterErrorRate } from './cer.js';
import type { TargetLanguageCode } from './contract.js';
import { groupBy, observe, readJsonl, scoreDraws, scoreJudgments, type JudgmentRow, type Publication, type ScoredDraw, type TranslationRow } from './publication.js';
import { compareSystems, testContrasts, type Contrast, type ContrastResult, type Observation } from './score.js';

/** The ranking whose messages, answer key and translations a follow-up experiment reuses. */
export interface RankingBase extends Pick<Publication, 'samples' | 'answerKey' | 'translations' | 'scores'> {
  study: { languages: readonly TargetLanguageCode[] };
}

/** A translation setup. Its data is either in this experiment (`judged`) or in the ranking (`published`). */
export interface FollowUpSystem {
  id: string;
  name: string;
  /** The system of the ranking whose translations and judgments are used. */
  published?: string;
  /** The scoring run that judged it. Two runs can judge the same text differently. */
  judged?: string;
  /** One collection run per draw. */
  runs?: string[];
}

/** An experiment that reuses the messages, the answer key and some translations of the ranking. */
export interface FollowUpStudy {
  scoringRuns: Record<string, string>;
  translators: Array<{ id: string; name: string }>;
  systems: FollowUpSystem[];
  /** Fixed before the translations were judged. Each family is corrected for its own number of tests. */
  planned: Contrast[][];
  /** Not fixed in advance; not tested. */
  exploratory: Contrast[];
  /** translated: false for a recognizer of which only the character errors were counted. */
  recognizers?: Array<{ id: string; name: string; deployment: string; translated?: boolean }>;
  /** Systems that translate speech directly. */
  endToEnd?: string[];
  /** Systems whose scores are also given by how hard the message was to hear. */
  splitByHearing?: string[];
}

interface RecognizedTurn { recognizer: string; message: string; turn: number | 'message'; heard: string }

export interface FollowUpSystemResult {
  id: string;
  items: number;
  draws: number;
  mean: number;
  ciLow: number;
  ciHigh: number;
  languageMeans: Record<string, number>;
  expectationMeans: Record<ContextExpectation, number>;
  criticalShare: number;
  cleanShare: number;
}

/** Messages of which every recognizer, some or none got each letter right. */
const HEARD_BY = ['all', 'some', 'none'] as const;
export type HeardBy = (typeof HEARD_BY)[number];

export interface FollowUpResults {
  systems: FollowUpSystemResult[];
  planned: ContrastResult[][];
  exploratory: Array<Pick<ContrastResult, 'name' | 'difference' | 'ciLow' | 'ciHigh'>>;
  /** Character errors over all turns, without spaces and punctuation. */
  recognizers: Array<{ id: string; turns: number; errorRate: number }>;
  hearing?: { messages: Record<HeardBy, number>; systems: Array<{ id: string; means: Record<HeardBy, number> }> };
}

export interface FollowUp { study: FollowUpStudy; results: FollowUpResults; judgments: number }

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const lettersOf = (text: string) => text.replace(/[\s\p{P}]/gu, '');

export function computeFollowUp(dir: string, ranking: RankingBase): FollowUp {
  const study = JSON.parse(fs.readFileSync(path.join(dir, 'study.json'), 'utf8')) as FollowUpStudy;
  const judgments = readJsonl<JudgmentRow & { run: string }>(path.join(dir, 'evidence/judgments.jsonl'));
  const scoresByRun = new Map(Object.keys(study.scoringRuns).map((run) => [run, scoreJudgments(judgments.filter((row) => row.run === run), ranking)]));
  const translations = readJsonl<TranslationRow>(path.join(dir, 'evidence/translations.jsonl'));

  const drawsOf = ({ id, judged, published: source }: FollowUpSystem): ScoredDraw[] => {
    const rows = source === undefined
      ? translations.filter((row) => row.system === id)
      : ranking.translations.filter((row) => row.system === source).map((row) => ({ ...row, system: id }));
    const scores = source === undefined ? scoresByRun.get(judged as string) : ranking.scores;
    if (rows.length === 0 || !scores) throw new Error(`No translations or judgments for ${id}`);
    return scoreDraws(rows, scores);
  };
  const draws = new Map(study.systems.map((system) => [system.id, drawsOf(system)]));
  const observations = observe([...draws.values()].flat());

  const systems = compareSystems(observations, study.systems.map((system) => system.id)).systems.map((result): FollowUpSystemResult => {
    const own = draws.get(result.participantId) as ScoredDraw[];
    const items = observations.filter((row) => row.participantId === result.participantId);
    const meanWhere = (matches: (row: (typeof items)[number]) => boolean) => mean(items.filter(matches).map((row) => row.penalty));
    const expects = (expectation: ContextExpectation) => meanWhere((row) => ranking.samples.get(row.sourceId)?.contextExpectation === expectation);
    return {
      id: result.participantId,
      items: result.items,
      draws: Math.max(...own.map(({ row }) => row.draw)),
      mean: result.mean,
      ciLow: result.ciLow,
      ciHigh: result.ciHigh,
      languageMeans: Object.fromEntries(ranking.study.languages.map((language) => [language, meanWhere((row) => row.item.endsWith(`\n${language}`))])),
      expectationMeans: { use: expects('use'), ignore: expects('ignore') },
      criticalShare: mean(own.map(({ score }) => Number(score.critical > 0))),
      cleanShare: mean(own.map(({ score }) => Number(score.penalty === 0))),
    };
  });

  const recognized = study.recognizers ? readJsonl<RecognizedTurn>(path.join(dir, 'evidence/recognition.jsonl')) : [];
  const spoken = ({ message, turn }: RecognizedTurn) => {
    const sample = ranking.samples.get(message);
    const source = turn === 'message' ? sample?.currentSource : sample?.contextTurns[turn];
    if (!source) throw new Error(`Recognized an unknown turn: ${message} ${turn}`);
    return lettersOf(source.sourceText);
  };
  const splitByHearing = (ids: readonly string[]): FollowUpResults['hearing'] => {
    const translated = new Set((study.recognizers ?? []).filter((recognizer) => recognizer.translated !== false).map(({ id }) => id));
    const heardBy = new Map<string, HeardBy>();
    for (const [message, turns] of groupBy(recognized.filter(({ recognizer, turn }) => turn === 'message' && translated.has(recognizer)), (turn) => turn.message)) {
      const right = turns.filter((turn) => lettersOf(turn.heard) === spoken(turn)).length;
      heardBy.set(message, right === translated.size ? 'all' : right === 0 ? 'none' : 'some');
    }
    const byGroup = (valueOf: (group: HeardBy) => number) => Object.fromEntries(HEARD_BY.map((group) => [group, valueOf(group)])) as Record<HeardBy, number>;
    return {
      messages: byGroup((group) => [...heardBy.values()].filter((entry) => entry === group).length),
      systems: ids.map((id) => ({
        id,
        means: byGroup((group) => mean(observations.filter((row) => row.participantId === id && heardBy.get(row.sourceId) === group).map((row) => row.penalty))),
      })),
    };
  };
  return {
    study,
    judgments: judgments.length,
    results: {
      systems,
      planned: study.planned.map((family) => testContrasts(observations, family)),
      exploratory: study.exploratory.length === 0 ? [] : testContrasts(observations, study.exploratory)
        .map(({ name, difference, ciLow, ciHigh }) => ({ name, difference, ciLow, ciHigh })),
      recognizers: (study.recognizers ?? []).map(({ id }) => {
        const turns = recognized.filter((turn) => turn.recognizer === id);
        const lengths = turns.map((turn) => [...spoken(turn)].length);
        const edits = turns.map((turn, index) => characterErrorRate(spoken(turn), lettersOf(turn.heard)) * lengths[index]);
        const total = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0);
        return { id, turns: turns.length, errorRate: total(edits) / total(lengths) };
      }),
      ...(study.splitByHearing && { hearing: splitByHearing(study.splitByHearing) }),
    },
  };
}
