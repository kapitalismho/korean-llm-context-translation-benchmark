import * as fs from 'node:fs';
import * as path from 'node:path';

import { loadContextRuntimeDataset } from '../context-dataset.js';
import { loadAnswerKey, type TargetLanguageCode } from './contract.js';
import type { RankingBase } from './follow-up.js';
import {
  checkJudge, hearingLimit, keyOf, observe, readJsonl, scoreDraws, scoreJudgments,
  type JudgeChecks, type JudgmentRow, type Publication, type ScoredDraw, type StudySystem, type TranslationRow,
} from './publication.js';
import { compareSystems, testContrasts, testPlanned, type ContrastResult, type PlannedComparison } from './score.js';

/** A system whose translations and judgments are in the publication that this ranking builds on. */
interface PublishedSystem { id: string; published: true }
type AppSystem = StudySystem & { secondSetRun?: string };

interface AppRankingStudy {
  /** Directories, from the one of this experiment. */
  publication: string;
  secondSet: string;
  /** The first one rates everything, the second one a sample. */
  naturalnessJudges: [string, string];
  systems: Array<PublishedSystem | AppSystem>;
  /** The same models without the earlier turns; they are not ranked. */
  withoutContext: Array<StudySystem & { comparedWith: string }>;
  /** Fixed before the translations were judged; only these are tested. */
  plannedComparisons: Array<[string, string]>;
}

export interface NaturalnessRating {
  judge: string;
  message: string;
  language: TargetLanguageCode;
  translation: string;
  /** 1 to 5. */
  natural: number;
  /** A hidden text with a known verdict, not a translation of a system. */
  control?: 'natural' | 'stiff' | true;
}

export interface AppSystemResult {
  id: string;
  items: number;
  draws: number;
  mean: number;
  ciLow: number;
  ciHigh: number;
  rankLow: number;
  rankHigh: number;
  languageMeans: Record<string, number>;
  criticalShare: number;
  /** Share of translations with an error of 5 or 25 points. */
  seriousShare: number;
  cleanShare: number;
  /** Mean rating of the first translations, 1 to 5. */
  natural: number;
  languageNatural: Record<string, number>;
  /** Share of the first translations rated 3 or lower. */
  awkwardShare: number;
}

interface SecondJudge {
  texts: number;
  /** Share of texts with the same rating, and with ratings at most one point apart. */
  same: number;
  withinOne: number;
  /** Spearman correlation of the systems' mean ratings. */
  rankCorrelation: number;
}

export interface AppRankingResults {
  systems: AppSystemResult[];
  planned: PlannedComparison[];
  /** Mean penalties of ranked systems and of the same models without the earlier turns. */
  contextEffect: Array<{ id: string; withContext: number; withoutContext: number } & Omit<ContrastResult, 'name'>>;
  /** Messages that were never used for writing a prompt; one translation each. */
  secondSet: AppSystemResult[];
  judgeChecks: JudgeChecks;
  naturalnessChecks: { hidden: { natural: number; stiff: number }; secondJudge: { benchmark: SecondJudge; secondSet: SecondJudge } };
}

export interface AppRanking {
  systems: StudySystem[];
  results: AppRankingResults;
  /** The translations of the 216 messages with the detailed prompt, for the experiments that build on them. */
  base: RankingBase;
  /** The translations of both sets of messages with the detailed prompt. */
  draws: ScoredDraw[];
  inSecondSet: (message: string) => boolean;
  judgments: number;
}

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const share = (values: readonly boolean[]) => mean(values.map(Number));
const textOf = (row: Pick<TranslationRow, 'message' | 'language' | 'translation'>) => keyOf(row.message, row.language, row.translation);

/** Ratings of the systems' translations by text; the hidden texts are left out. */
export function ratingsByText(ratings: readonly NaturalnessRating[], judge: string): Map<string, number> {
  return new Map(ratings.filter((rating) => rating.judge === judge && rating.control === undefined).map((rating) => [textOf(rating), rating.natural]));
}

function describe(draws: readonly ScoredDraw[], ids: readonly string[], ratings: ReadonlyMap<string, number>, languages: readonly string[]): AppSystemResult[] {
  const observations = observe(draws);
  return compareSystems(observations, ids).systems.map(({ participantId: id, tier: _, ...ranking }) => {
    const own = draws.filter(({ row }) => row.system === id);
    const items = observations.filter((row) => row.participantId === id);
    const rated = own.filter(({ row }) => row.draw === 1 && row.translation.trim()).map(({ row }) => {
      const natural = ratings.get(textOf(row));
      if (natural === undefined) throw new Error(`No naturalness rating: ${id} ${row.message} ${row.language}`);
      return { language: row.language, natural };
    });
    const byLanguage = (valueOf: (language: string) => number) => Object.fromEntries(languages.map((language) => [language, valueOf(language)]));
    return {
      id,
      ...ranking,
      draws: Math.max(...own.map(({ row }) => row.draw)),
      languageMeans: byLanguage((language) => mean(items.filter((row) => row.item.endsWith(`\n${language}`)).map((row) => row.penalty))),
      criticalShare: share(own.map(({ score }) => score.critical > 0)),
      seriousShare: share(own.map(({ score }) => score.critical + score.major > 0)),
      cleanShare: share(own.map(({ score }) => score.penalty === 0)),
      natural: mean(rated.map((rating) => rating.natural)),
      languageNatural: byLanguage((language) => mean(rated.filter((rating) => rating.language === language).map((rating) => rating.natural))),
      awkwardShare: share(rated.map((rating) => rating.natural <= 3)),
    };
  });
}

function ranksOf(values: readonly number[]): number[] {
  const order = values.map((_, index) => index).sort((a, b) => values[a] - values[b]);
  const ranks = new Array<number>(values.length);
  order.forEach((index, rank) => { ranks[index] = rank; });
  return ranks;
}

function compareJudges(draws: readonly ScoredDraw[], ids: readonly string[], first: ReadonlyMap<string, number>, second: ReadonlyMap<string, number>): SecondJudge {
  const both = draws.filter(({ row }) => row.draw === 1 && second.has(textOf(row)))
    .map(({ row }) => ({ system: row.system, text: textOf(row), one: first.get(textOf(row)) as number, two: second.get(textOf(row)) as number }));
  const texts = [...new Map(both.map((entry) => [entry.text, Math.abs(entry.one - entry.two)])).values()];
  const [one, two] = (['one', 'two'] as const).map((judge) => ranksOf(ids.map((id) => mean(both.filter((entry) => entry.system === id).map((entry) => entry[judge])))));
  const squares = one.reduce((sum, rank, index) => sum + (rank - two[index]) ** 2, 0);
  return {
    texts: texts.length,
    same: share(texts.map((difference) => difference === 0)),
    withinOne: share(texts.map((difference) => difference <= 1)),
    rankCorrelation: 1 - (6 * squares) / (ids.length * (ids.length ** 2 - 1)),
  };
}

export function computeAppRanking(dir: string, publication: Publication): AppRanking {
  const study = JSON.parse(fs.readFileSync(path.join(dir, 'study.json'), 'utf8')) as AppRankingStudy;
  const { languages } = publication.study;
  const secondSetDir = path.join(dir, study.secondSet);
  const secondSet = loadContextRuntimeDataset(path.join(secondSetDir, 'runtime.json'));
  const secondSetIds = new Set(secondSet.map((sample) => sample.sampleId));
  const inSecondSet = (message: string) => secondSetIds.has(message);
  const samples = new Map([...publication.samples, ...secondSet.map((sample) => [sample.sampleId, sample] as const)]);
  const answerKey = new Map([...publication.answerKey, ...loadAnswerKey(path.join(secondSetDir, 'answer-key.json'), secondSet)]);

  const judgments = readJsonl<JudgmentRow>(path.join(dir, 'evidence/judgments.jsonl'));
  const scores = scoreJudgments(judgments, { samples, answerKey });
  const translations = readJsonl<TranslationRow>(path.join(dir, 'evidence/translations.jsonl'));
  const draws = scoreDraws(translations, scores);

  const systems = study.systems.map((system): StudySystem => {
    if (!('published' in system)) return system;
    const known = publication.study.systems.find(({ id }) => id === system.id);
    if (!known) throw new Error(`${system.id} is not in ${study.publication}`);
    return { ...known, prompt: known.prompt?.endsWith('.md') ? path.posix.join(study.publication, known.prompt) : known.prompt };
  });
  const published = new Set(study.systems.filter((system) => 'published' in system).map((system) => system.id));
  const onBothSets = study.systems.filter((system) => 'secondSetRun' in system).map((system) => system.id);
  const all = [
    ...draws.filter(({ row }) => !inSecondSet(row.message)),
    ...scoreDraws(publication.translations.filter((row) => published.has(row.system)), publication.scores),
  ];
  const onSecondSet = draws.filter(({ row }) => inSecondSet(row.message));

  const counted = all.filter(hearingLimit(publication));
  const observations = observe(counted);
  const meanOf = (id: string) => mean(observations.filter((row) => row.participantId === id).map((row) => row.penalty));
  const contrasts = testContrasts(observations, study.withoutContext.map(({ id, comparedWith }) => ({ name: comparedWith, weights: { [comparedWith]: 1, [id]: -1 } })));
  const contextEffect = study.withoutContext.map(({ id, comparedWith }) => {
    const { name, ...contrast } = contrasts.find((entry) => entry.name === comparedWith) as ContrastResult;
    return { id: name, withContext: meanOf(name), withoutContext: meanOf(id), ...contrast };
  });

  const ratings = readJsonl<NaturalnessRating>(path.join(dir, 'evidence/naturalness.jsonl'));
  const [first, second] = study.naturalnessJudges.map((judge) => ratingsByText(ratings, judge));
  const ids = systems.map((system) => system.id);
  const hidden = (control: 'natural' | 'stiff') => mean(ratings.filter((rating) => rating.judge === study.naturalnessJudges[0] && rating.control === control).map((rating) => rating.natural));
  return {
    systems,
    draws,
    inSecondSet,
    judgments: judgments.length,
    base: { study: { languages }, samples, answerKey, scores, translations: translations.filter((row) => !inSecondSet(row.message)) },
    results: {
      systems: describe(counted, ids, first, languages),
      planned: testPlanned(compareSystems(observations, ids), study.plannedComparisons),
      contextEffect,
      secondSet: describe(onSecondSet, onBothSets, first, languages),
      judgeChecks: checkJudge({ probes: publication.probes, samples, scores }),
      naturalnessChecks: {
        hidden: { natural: hidden('natural'), stiff: hidden('stiff') },
        secondJudge: { benchmark: compareJudges(all, ids, first, second), secondSet: compareJudges(onSecondSet, onBothSets, first, second) },
      },
    },
  };
}
