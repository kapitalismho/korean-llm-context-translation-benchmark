import * as fs from 'node:fs';
import * as path from 'node:path';

import type { ContextRuntimeSample } from '../context-benchmark-types.js';
import { loadContextRuntimeDataset } from '../context-dataset.js';
import { characterErrorRate } from './cer.js';
import { checkProblems, loadAnswerKey, type AnswerKey, type Problem, type TargetLanguageCode } from './contract.js';
import { loadProbes, pointsAtPlantedError, probeTranslation, type Probe } from './probes.js';
import { compareSystems, scoreProblems, sharedItems, testPlanned, type CellScore, type Observation, type PlannedComparison, type SystemComparison } from './score.js';

export type SystemKind = 'cloud' | 'local' | 'service' | 'speech';

export interface StudySystem {
  id: string;
  name: string;
  kind: SystemKind;
  model: string;
  /** How the system received the earlier turns. */
  context: 'text' | 'speech' | 'none';
  /** The prompt file or a description, or null when the service takes no prompt. */
  prompt: string | null;
  /** One collection run per draw. */
  runs: string[];
}

export interface Study {
  dataset: string;
  judge: { model: string; effort: string };
  scoringRun: string;
  languages: TargetLanguageCode[];
  systems: StudySystem[];
  /** Fixed before the translations were judged; only these are tested. */
  plannedComparisons: Array<[string, string]>;
  otherComparisons: Array<[string, string]>;
}

export interface TranslationRow { system: string; draw: number; message: string; language: TargetLanguageCode; translation: string }
/** What a speech system understood of the message. */
interface RecognitionRow { system: string; draw: number; message: string; language: TargetLanguageCode; heard: string }
export interface JudgmentRow { message: string; language: TargetLanguageCode; translation: string; problems: Problem[] }

export interface Publication {
  study: Study;
  samples: ReadonlyMap<string, ContextRuntimeSample>;
  answerKey: AnswerKey;
  probes: Probe[];
  translations: TranslationRow[];
  /** By message, language and translation text: the same text is judged once. */
  scores: ReadonlyMap<string, CellScore>;
  /** Character error rate by system, draw, message and language; only for systems that listen. */
  recognitionErrors: ReadonlyMap<string, number>;
}

export interface SystemResult {
  id: string;
  /** Message and language pairs that count for the mean. */
  items: number;
  mean: number;
  ciLow: number;
  ciHigh: number;
  draws: number;
  drawMeans: number[];
  languageMeans: Record<string, number>;
  /** Share of translations with a critical error. */
  criticalShare: number;
  /** Share of items with a critical error in at least one draw; null with a single draw or if draws were left out. */
  everCritical: number | null;
  /** Share of translations without any error. */
  cleanShare: number;
}

export interface JudgeChecks {
  planted: { count: number; caught: number };
  scale: Record<'major' | 'critical', { count: number; addedShare: number }>;
  correct: { count: number; penalized: number };
  swap: { count: number; rejected: number };
  harmless: { count: number; changed: number };
}

/** A speech system with and without the limit on its recognition errors. */
export interface SpeechResult {
  id: string;
  /** Share of its translations within the limit. */
  withinLimit: number;
  items: number;
  mean: number;
  meanOfAll: number;
}

export interface Results {
  systems: Array<SystemResult & { rankLow: number; rankHigh: number }>;
  speech: SpeechResult[];
  planned: PlannedComparison[];
  other: SystemComparison['pairs'];
  judgeChecks: JudgeChecks;
}

/** A speech system is ranked on the messages it heard this well, because the others read them without errors. */
const MAX_RECOGNITION_ERROR = 0.05;

export const keyOf = (message: string, language: string, translation: string) => `${message}\n${language}\n${translation}`;
const drawKeyOf = (row: { system: string; draw: number; message: string; language: string }) => `${row.system}\n${row.draw}\n${row.message}\n${row.language}`;
const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const share = (values: readonly boolean[]) => mean(values.map(Number));

export function groupBy<T>(rows: readonly T[], keyOfRow: (row: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const key = keyOfRow(row);
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return groups;
}

export function readJsonl<T>(filePath: string): T[] {
  return fs.readFileSync(filePath, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line) as T);
}

interface JudgedMessages {
  samples: ReadonlyMap<string, { currentSource: { sourceText: string } }>;
  answerKey: AnswerKey;
}

/** By message, language and translation text. */
export function scoreJudgments(rows: readonly JudgmentRow[], { samples, answerKey }: JudgedMessages): Map<string, CellScore> {
  const scores = new Map<string, CellScore>();
  for (const { message, language, translation, problems } of rows) {
    const sample = samples.get(message);
    if (!sample) throw new Error(`Judgment of an unknown message: ${message}`);
    const key = keyOf(message, language, translation);
    if (scores.has(key)) throw new Error(`Translation judged twice: ${key}`);
    const pointIds = (answerKey.get(message)?.points ?? []).map((point) => point.id);
    scores.set(key, scoreProblems(checkProblems(problems, { source: sample.currentSource.sourceText, pointIds, translation })));
  }
  return scores;
}

export function loadPublication(dir: string): Publication {
  const inputs = path.join(dir, 'inputs');
  const study = JSON.parse(fs.readFileSync(path.join(dir, 'study.json'), 'utf8')) as Study;
  const sampleList = loadContextRuntimeDataset(path.join(inputs, 'runtime.json'));
  const samples = new Map(sampleList.map((sample) => [sample.sampleId, sample]));
  const answerKey = loadAnswerKey(path.join(inputs, 'answer-key.json'), sampleList);
  return {
    study,
    samples,
    answerKey,
    probes: loadProbes(path.join(inputs, 'probes.json'), samples),
    translations: readJsonl<TranslationRow>(path.join(dir, 'evidence/translations.jsonl')),
    scores: scoreJudgments(readJsonl<JudgmentRow>(path.join(dir, 'evidence/judgments.jsonl')), { samples, answerKey }),
    recognitionErrors: new Map(readJsonl<RecognitionRow>(path.join(dir, 'evidence/recognition.jsonl')).map((row) => [
      drawKeyOf(row),
      characterErrorRate((samples.get(row.message) as ContextRuntimeSample).currentSource.sourceText, row.heard),
    ])),
  };
}

/** The user got nothing, so the main point is missing. */
const EMPTY_TRANSLATION: CellScore = { penalty: 25, critical: 1, major: 0, minor: 0, problems: [] };

export function checkJudge({ probes, samples, scores }: Pick<Publication, 'probes' | 'samples' | 'scores'>): JudgeChecks {
  const scoreOf = (probe: Probe, translation: string): CellScore => {
    const score = scores.get(keyOf(probe.sourceId, probe.targetLanguage, translation));
    if (!score) throw new Error(`Probe ${probe.id} was not judged`);
    return score;
  };
  const caught: boolean[] = [];
  const correct: boolean[] = [];
  const rejected: boolean[] = [];
  const changed: boolean[] = [];
  const added = { major: [] as number[], critical: [] as number[] };
  for (const probe of probes) {
    const score = scoreOf(probe, probeTranslation(probe));
    if (probe.kind === 'planted') {
      const source = samples.get(probe.sourceId)?.currentSource.sourceText as string;
      caught.push(score.problems.some((problem) => pointsAtPlantedError(probe, source, problem)));
    } else if (probe.kind === 'scale') {
      added[probe.severity].push((score.penalty - scoreOf(probe, probe.base).penalty) / (probe.severity === 'critical' ? 25 : 5));
    } else if (probe.kind === 'harmless') {
      changed.push((score.penalty === 0) !== (scoreOf(probe, probe.base).penalty === 0));
    } else if (probe.kind === 'correct') {
      correct.push(score.penalty > 0);
    } else {
      rejected.push(score.critical > 0);
    }
  }
  return {
    planted: { count: caught.length, caught: share(caught) },
    scale: {
      major: { count: added.major.length, addedShare: mean(added.major) },
      critical: { count: added.critical.length, addedShare: mean(added.critical) },
    },
    correct: { count: correct.length, penalized: share(correct) },
    swap: { count: rejected.length, rejected: share(rejected) },
    harmless: { count: changed.length, changed: share(changed) },
  };
}

export interface ScoredDraw { row: TranslationRow; score: CellScore }

/** Every translation with its score; an empty one counts as critical. */
export function scoreDraws<T extends TranslationRow>(translations: readonly T[], scores: ReadonlyMap<string, CellScore>): Array<{ row: T; score: CellScore }> {
  return translations.map((row) => {
    const score = row.translation.trim() ? scores.get(keyOf(row.message, row.language, row.translation)) : EMPTY_TRANSLATION;
    if (!score) throw new Error(`Translation was not judged: ${row.system} ${row.message} ${row.language}`);
    return { row, score };
  });
}

/** One value per system, message and language: the mean over its draws. */
export function observe(draws: readonly ScoredDraw[]): Observation[] {
  return [...groupBy(draws, (draw) => `${draw.row.system}\n${itemOf(draw)}`).values()].map((group) => ({
    participantId: group[0].row.system,
    sourceId: group[0].row.message,
    item: itemOf(group[0]),
    penalty: mean(group.map(({ score }) => score.penalty)),
  }));
}

const itemOf = ({ row }: ScoredDraw) => `${row.message}\n${row.language}`;

/** Whether a translation counts for the ranking: always if the system reads, within the limit if it listens. */
export function hearingLimit({ study, recognitionErrors }: Pick<Publication, 'study' | 'recognitionErrors'>): (draw: ScoredDraw) => boolean {
  const listens = new Set(study.systems.filter((system) => system.kind === 'speech').map((system) => system.id));
  return ({ row }) => {
    if (!listens.has(row.system)) return true;
    const error = recognitionErrors.get(drawKeyOf(row));
    if (error === undefined) throw new Error(`Missing what ${row.system} heard: ${row.message} ${row.language}`);
    return error <= MAX_RECOGNITION_ERROR;
  };
}

export function computeResults(publication: Publication): Results {
  const { study, translations, scores } = publication;
  const all = scoreDraws(translations, scores);
  const listens = new Set(study.systems.filter((system) => system.kind === 'speech').map((system) => system.id));
  const heardWell = hearingLimit(publication);
  const counted = all.filter(heardWell);

  const ids = study.systems.map((system) => system.id);
  const observations = observe(counted);
  const comparison = compareSystems(observations, ids);

  const describe = ({ participantId: id, ...ranking }: SystemComparison['systems'][number]): Results['systems'][number] => {
    const own = counted.filter(({ row }) => row.system === id);
    const items = observations.filter((row) => row.participantId === id);
    const draws = Math.max(...own.map(({ row }) => row.draw));
    const criticalItems = new Set(own.filter(({ score }) => score.critical > 0).map(itemOf));
    return {
      id,
      items: ranking.items,
      mean: ranking.mean,
      ciLow: ranking.ciLow,
      ciHigh: ranking.ciHigh,
      rankLow: ranking.rankLow,
      rankHigh: ranking.rankHigh,
      draws,
      drawMeans: Array.from({ length: draws }, (_, index) => mean(own.filter(({ row }) => row.draw === index + 1).map(({ score }) => score.penalty))),
      languageMeans: Object.fromEntries(study.languages.map((language) => [
        language,
        mean(items.filter((row) => row.item.endsWith(`\n${language}`)).map((row) => row.penalty)),
      ])),
      criticalShare: share(own.map(({ score }) => score.critical > 0)),
      everCritical: draws === 1 || listens.has(id) ? null : criticalItems.size / items.length,
      cleanShare: share(own.map(({ score }) => score.penalty === 0)),
    };
  };
  const systems = comparison.systems.map(describe);
  return {
    systems,
    speech: systems.filter(({ id }) => listens.has(id)).map(({ id, items, mean: average }) => {
      const own = all.filter(({ row }) => row.system === id);
      return { id, withinLimit: share(own.map(heardWell)), items, mean: average, meanOfAll: mean(observe(own).map((row) => row.penalty)) };
    }),
    planned: testPlanned(comparison, study.plannedComparisons),
    other: study.otherComparisons.map((pair) => {
      const items = sharedItems(observations, pair);
      return compareSystems(observations.filter(({ item }) => items.has(item)), pair).pairs[0];
    }),
    judgeChecks: checkJudge(publication),
  };
}
