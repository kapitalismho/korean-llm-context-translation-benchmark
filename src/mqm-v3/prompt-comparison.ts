import * as fs from 'node:fs';
import * as path from 'node:path';

import { ratingsByText, type AppRanking, type NaturalnessRating } from './app-ranking.js';
import type { TargetLanguageCode } from './contract.js';
import { groupBy, keyOf, readJsonl, scoreDraws, scoreJudgments, type JudgmentRow, type ScoredDraw, type TranslationRow } from './publication.js';

interface PromptStudy { models: Array<{ id: string; name: string }> }

/** Which of two translations sounds more natural. x and y are the two texts in alphabetical order. */
interface PairJudgment {
  judge: string;
  message: string;
  language: TargetLanguageCode;
  x: string;
  y: string;
  /** From the side of x: 1 clearly better, 0.5 slightly better, 0 no difference; negative when y is better. */
  score: number;
  /** The second judgment of a pair, shown in the other order. */
  reversed: boolean;
  /** Id of a pair whose answer is known. */
  control?: string;
}

interface Control { id: string; kind: 'stiff' | 'equal'; text: string }

const PROMPTS = ['short', 'detailed'] as const;
type Prompt = (typeof PROMPTS)[number];
export type MessageSet = 'secondSet' | 'benchmark';

/** One message and language, translated by one model with both prompts. */
interface Item {
  set: MessageSet;
  model: string;
  message: string;
  language: TargetLanguageCode;
  draws: Record<Prompt, ScoredDraw[]>;
}

export interface Estimate { mean: number; ciLow: number; ciHigh: number }
export interface GroupResult { group: string; penalty: Estimate; preference: Estimate }
export interface ErrorProfile {
  /** Errors per 100 translations. */
  critical: number;
  major: number;
  minor: number;
  seriousShare: number;
  cleanShare: number;
}
export interface RatingResult { group: string; means: Record<Prompt, number>; difference: Estimate }
export interface JudgeRatings { judge: string; groups: RatingResult[]; awkwardShare: Record<Prompt, number>; perfectShare: Record<Prompt, number> }

export interface PromptResults {
  /** Detailed prompt minus short prompt. Preference: which of the two translations sounds more natural, -1 to 1. */
  differences: Record<MessageSet, GroupResult[]>;
  /** Share of the pairs in which the detailed prompt sounds more natural, neither does, or the short one does. */
  preferences: Record<MessageSet, { detailed: number; neither: number; short: number }>;
  errors: Record<MessageSet, Record<Prompt, ErrorProfile>>;
  penalties: Record<MessageSet, Array<{ model: string } & Record<Prompt, number>>>;
  /** Japanese translations of politely spoken messages of the second set whose politeness is wrong. */
  politeness: { messages: number; models: Array<{ model: string } & Record<Prompt, number>> };
  ratings: JudgeRatings[];
  /** Share of the translations without an error of 5 points or more that are also rated 4 or 5. */
  usable: Array<{ group: string; difference: Estimate } & Record<Prompt, number>>;
  checks: {
    stiffFound: number;
    equalAccepted: number;
    reversed: { pairs: number; opposite: number };
    /** A second judge from another vendor on a sample of the second set. */
    secondJudge: { pairs: number; means: [number, number]; sameSide: number };
  };
}

export interface PromptComparison { study: PromptStudy; results: PromptResults; judgments: number }

const RESAMPLES = 10_000;
/** Endings of polite Korean speech. */
const POLITE_ENDING = /(요|니다|니까|죠)[\s.?!~…]*$/u;

export const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const share = (values: readonly boolean[]) => mean(values.map(Number));
const byPrompt = <T>(valueOf: (prompt: Prompt) => T) => Object.fromEntries(PROMPTS.map((prompt) => [prompt, valueOf(prompt)])) as Record<Prompt, T>;
export const penaltyOf = (draws: readonly ScoredDraw[]) => mean(draws.map(({ score }) => score.penalty));
const first = (draws: readonly ScoredDraw[]) => {
  const draw = draws.find(({ row }) => row.draw === 1);
  if (!draw) throw new Error('A translation has no first draw');
  return draw;
};
const textOf = ({ row }: ScoredDraw) => keyOf(row.message, row.language, row.translation);
const isSerious = ({ score }: ScoredDraw) => score.critical + score.major > 0;

/** Messages are the unit: the models and languages of one message are averaged first, then messages are drawn again. */
export function estimate(rows: ReadonlyArray<{ message: string; value: number }>): Estimate {
  const values = [...groupBy(rows, (row) => row.message).values()].map((own) => mean(own.map((row) => row.value)));
  let state = 20261230;
  const means = Float64Array.from({ length: RESAMPLES }, () => {
    let sum = 0;
    for (let draw = 0; draw < values.length; draw += 1) {
      state = (state + 0x6d2b79f5) | 0;
      let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
      mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
      sum += values[Math.floor((((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296) * values.length)];
    }
    return sum / values.length;
  }).sort();
  return { mean: mean(values), ciLow: means[Math.floor(0.025 * RESAMPLES)], ciHigh: means[Math.ceil(0.975 * RESAMPLES) - 1] };
}

export function errorProfile(draws: readonly ScoredDraw[]): ErrorProfile {
  const per100 = (severity: 'critical' | 'major' | 'minor') => 100 * mean(draws.map(({ score }) => score[severity]));
  return {
    critical: per100('critical'),
    major: per100('major'),
    minor: per100('minor'),
    seriousShare: share(draws.map(isSerious)),
    cleanShare: share(draws.map(({ score }) => score.penalty === 0)),
  };
}

const pairKey = (message: string, language: string, x: string, y: string) => `${message}\n${language}\n${x}\n${y}`;

/** Mean over the two orders in which a pair was judged, from the side of the detailed prompt. */
function preferenceOf(judged: ReadonlyMap<string, PairJudgment[]>): (item: Item) => number {
  return ({ message, language, draws }) => {
    const [ours, other] = [first(draws.detailed), first(draws.short)].map(({ row }) => row.translation.trim());
    if (ours === other) return 0;
    const [x, y] = [ours, other].sort();
    const judgments = judged.get(pairKey(message, language, x, y));
    if (!judgments) throw new Error(`Pair was not judged: ${message} ${language}`);
    const score = mean(judgments.map((judgment) => judgment.score));
    return (ours === x ? score : -score) || 0;
  };
}

type PairChecks = Pick<PromptResults['checks'], 'stiffFound' | 'equalAccepted' | 'reversed'> & { secondJudge: Omit<PromptResults['checks']['secondJudge'], 'means'> };

function checkPairs(pairs: readonly PairJudgment[], controls: ReadonlyMap<string, Control>): PairChecks {
  const [judge, second] = [...new Set(pairs.map((pair) => pair.judge))];
  const own = pairs.filter((pair) => pair.judge === judge);
  const known = own.flatMap((pair) => {
    const control = pair.control === undefined ? undefined : controls.get(pair.control);
    return control ? [{ kind: control.kind, score: control.text.trim() === pair.x ? pair.score : -pair.score }] : [];
  });
  const scoresOf = (kind: Control['kind']) => known.filter((entry) => entry.kind === kind).map((entry) => entry.score);
  const keyOfPair = (pair: PairJudgment) => pairKey(pair.message, pair.language, pair.x, pair.y);
  const inFirstOrder = new Map(own.filter((pair) => !pair.reversed).map((pair) => [keyOfPair(pair), pair.score]));
  const reversed = own.filter((pair) => pair.reversed).map((pair) => pair.score * (inFirstOrder.get(keyOfPair(pair)) as number));
  const shared = pairs.filter((pair) => pair.judge === second).map((pair) => [inFirstOrder.get(keyOfPair(pair)) as number, pair.score] as const);
  const decided = shared.filter(([one, two]) => one !== 0 && two !== 0);
  return {
    stiffFound: share(scoresOf('stiff').map((score) => score > 0)),
    equalAccepted: share(scoresOf('equal').map((score) => score === 0)),
    reversed: { pairs: reversed.length, opposite: share(reversed.map((product) => product < 0)) },
    secondJudge: { pairs: shared.length, sameSide: share(decided.map(([one, two]) => one * two > 0)) },
  };
}

export function computePromptComparison(dir: string, ranking: AppRanking): PromptComparison {
  const study = JSON.parse(fs.readFileSync(path.join(dir, 'study.json'), 'utf8')) as PromptStudy;
  const { languages } = ranking.base.study;
  const judgments = readJsonl<JudgmentRow>(path.join(dir, 'evidence/judgments.jsonl'));
  const shortDraws = scoreDraws(readJsonl<TranslationRow>(path.join(dir, 'evidence/translations.jsonl')), scoreJudgments(judgments, ranking.base));
  const models = study.models.map(({ id }) => id);

  const items = new Map<string, Item>();
  for (const [prompt, draws] of [['short', shortDraws], ['detailed', ranking.draws]] as const) {
    for (const draw of draws) {
      const { system: model, message, language } = draw.row;
      if (!models.includes(model)) continue;
      const key = `${model}\n${message}\n${language}`;
      const item = items.get(key) ?? { set: ranking.inSecondSet(message) ? 'secondSet' : 'benchmark', model, message, language, draws: { short: [], detailed: [] } };
      item.draws[prompt].push(draw);
      items.set(key, item);
    }
  }
  const bySet = (set: MessageSet) => [...items.values()].filter((item) => item.set === set);
  const secondSetItems = bySet('secondSet');
  const perSet = <T>(valueOf: (own: readonly Item[]) => T): Record<MessageSet, T> => ({ secondSet: valueOf(secondSetItems), benchmark: valueOf(bySet('benchmark')) });
  /** Everything, then by language, then by model. */
  const inGroups = <R extends { language: string; model: string }>(rows: readonly R[]) => [
    { group: 'all', rows },
    ...languages.map((language) => ({ group: language as string, rows: rows.filter((row) => row.language === language) })),
    ...models.map((model) => ({ group: model, rows: rows.filter((row) => row.model === model) })),
  ];

  const pairs = readJsonl<PairJudgment>(path.join(dir, 'evidence/naturalness-pairs.jsonl'));
  const { controls } = JSON.parse(fs.readFileSync(path.join(dir, 'inputs/controls.json'), 'utf8')) as { controls: Control[] };
  const mainJudge = pairs[0].judge;
  const judgedBy = (matches: (judge: string) => boolean) => groupBy(
    pairs.filter((pair) => pair.control === undefined && matches(pair.judge)),
    (pair) => pairKey(pair.message, pair.language, pair.x, pair.y),
  );
  const preference = preferenceOf(judgedBy((judge) => judge === mainJudge));

  const pairChecks = checkPairs(pairs, new Map(controls.map((control) => [control.id, control])));
  const recheckedPairs = judgedBy((judge) => judge !== mainJudge);
  const rechecked = secondSetItems.filter(({ message, language, draws }) => {
    const [x, y] = [first(draws.detailed), first(draws.short)].map(({ row }) => row.translation.trim()).sort();
    return recheckedPairs.has(pairKey(message, language, x, y));
  });
  const secondJudgeMeans: [number, number] = [mean(rechecked.map(preference)), mean(rechecked.map(preferenceOf(recheckedPairs)))];

  const ratings = readJsonl<NaturalnessRating>(path.join(dir, 'evidence/naturalness-ratings.jsonl'));
  const ratedBy = (judge: string) => {
    const byText = ratingsByText(ratings, judge);
    return secondSetItems.map((item) => ({
      ...item,
      natural: byPrompt((prompt) => {
        const natural = byText.get(textOf(first(item.draws[prompt])));
        if (natural === undefined) throw new Error(`Not rated by ${judge}: ${item.message} ${item.language}`);
        return natural;
      }),
    }));
  };
  const judges = [...new Set(ratings.map((rating) => rating.judge))];
  const usable = ratedBy(judges[0]).map((item) => ({ ...item, usable: byPrompt((prompt) => Number(!isSerious(first(item.draws[prompt])) && item.natural[prompt] >= 4)) }));

  const polite = secondSetItems.filter(({ message, language }) => language === 'ja' && POLITE_ENDING.test(ranking.base.samples.get(message)?.currentSource.sourceText.trim() ?? ''));
  const breaksPoliteness = ({ score }: ScoredDraw) => score.problems.some((problem) => problem.class === 'fluency/register' && problem.penalty >= 5);

  return {
    study,
    judgments: judgments.length,
    results: {
      differences: perSet((own) => inGroups(own).map(({ group, rows }) => ({
        group,
        penalty: estimate(rows.map(({ message, draws }) => ({ message, value: penaltyOf(draws.detailed) - penaltyOf(draws.short) }))),
        preference: estimate(rows.map((item) => ({ message: item.message, value: preference(item) }))),
      }))),
      preferences: perSet((own) => {
        const values = own.map(preference);
        return { detailed: share(values.map((value) => value > 0)), neither: share(values.map((value) => value === 0)), short: share(values.map((value) => value < 0)) };
      }),
      errors: perSet((own) => byPrompt((prompt) => errorProfile(own.flatMap((item) => item.draws[prompt])))),
      penalties: perSet((own) => inGroups(own).filter(({ group }) => models.includes(group))
        .map(({ group, rows }) => ({ model: group, ...byPrompt((prompt) => mean(rows.map((item) => penaltyOf(item.draws[prompt])))) }))),
      politeness: {
        messages: new Set(polite.map((item) => item.message)).size,
        models: models.map((model) => ({ model, ...byPrompt((prompt) => polite.filter((item) => item.model === model && breaksPoliteness(first(item.draws[prompt]))).length) })),
      },
      ratings: judges.map((judge) => {
        const rated = ratedBy(judge);
        return {
          judge,
          groups: inGroups(rated).map(({ group, rows }) => ({
            group,
            means: byPrompt((prompt) => mean(rows.map((item) => item.natural[prompt]))),
            difference: estimate(rows.map((item) => ({ message: item.message, value: item.natural.detailed - item.natural.short }))),
          })),
          awkwardShare: byPrompt((prompt) => share(rated.map((item) => item.natural[prompt] <= 3))),
          perfectShare: byPrompt((prompt) => share(rated.map((item) => item.natural[prompt] === 5))),
        };
      }),
      usable: inGroups(usable).filter(({ group }) => group === 'all' || models.includes(group)).map(({ group, rows }) => ({
        group,
        ...byPrompt((prompt) => mean(rows.map((item) => item.usable[prompt]))),
        difference: estimate(rows.map((item) => ({ message: item.message, value: item.usable.detailed - item.usable.short }))),
      })),
      checks: { ...pairChecks, secondJudge: { ...pairChecks.secondJudge, means: secondJudgeMeans } },
    },
  };
}
