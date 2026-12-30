import * as fs from 'node:fs';
import * as path from 'node:path';

import { ratingsByText, type AppRanking, type NaturalnessRating } from './app-ranking.js';
import { errorProfile, estimate, mean, penaltyOf, type ErrorProfile, type Estimate, type MessageSet } from './prompt-comparison.js';
import { groupBy, keyOf, readJsonl, scoreDraws, scoreJudgments, type JudgmentRow, type ScoredDraw, type TranslationRow } from './publication.js';

interface EarlierTurnsStudy {
  models: Array<{ id: string; name: string }>;
  /** The first one rates everything, the second one a sample. */
  naturalnessJudges: [string, string];
}

const CONDITIONS = ['alone', 'withTurns'] as const;
type Condition = (typeof CONDITIONS)[number];
type ByCondition<T> = Record<Condition, T>;

/** One message and language, translated by one model without and with the earlier turns. */
interface Item {
  model: string;
  message: string;
  language: string;
  draws: ByCondition<ScoredDraw[]>;
}

/** The difference is with the earlier turns minus without them. */
export interface Comparison extends ByCondition<number> { difference: Estimate }
export interface TurnsGroup {
  /** all, a language, a model, or whether the messages need the earlier turns (use) or not (ignore). */
  group: string;
  penalty: Comparison;
  natural: Comparison;
}
export interface EarlierTurnsResults {
  groups: Record<MessageSet, TurnsGroup[]>;
  errors: Record<MessageSet, ByCondition<ErrorProfile>>;
  /** Naturalness where neither first translation has an error, so that wrong meanings play no part. */
  bothRight: Record<MessageSet, { items: number; natural: Comparison }>;
  naturalnessChecks: {
    /** Mean rating of the hidden texts. */
    hidden: { natural: number; stiff: number };
    /** The texts that both judges rated, and the difference between the conditions by each judge. */
    secondJudge: { texts: number; same: number; withinOne: number; items: number; differences: [Estimate, Estimate] };
  };
}
export interface EarlierTurns { study: EarlierTurnsStudy; results: EarlierTurnsResults; judgments: number }

/** Every message counts the same, also where some of its pairs are left out. */
function compare(items: readonly Item[], valueOf: (draws: readonly ScoredDraw[]) => number): Comparison {
  const byMessage = [...groupBy(items, (item) => item.message).values()];
  const meanOf = (condition: Condition) => mean(byMessage.map((own) => mean(own.map((item) => valueOf(item.draws[condition])))));
  return {
    alone: meanOf('alone'),
    withTurns: meanOf('withTurns'),
    difference: estimate(items.map(({ message, draws }) => ({ message, value: valueOf(draws.withTurns) - valueOf(draws.alone) }))),
  };
}

function firstOf(draws: readonly ScoredDraw[]): ScoredDraw {
  const first = draws.find(({ row }) => row.draw === 1);
  if (!first) throw new Error('A translation has no first draw');
  return first;
}

function textOfFirst(draws: readonly ScoredDraw[]): string {
  const { row } = firstOf(draws);
  return keyOf(row.message, row.language, row.translation);
}

/** The detailed prompt without the earlier turns, against the translations of the ranking, which have them. */
export function computeEarlierTurns(dir: string, ranking: AppRanking): EarlierTurns {
  const study = JSON.parse(fs.readFileSync(path.join(dir, 'study.json'), 'utf8')) as EarlierTurnsStudy;
  const models = study.models.map(({ id }) => id);
  const judgments = readJsonl<JudgmentRow>(path.join(dir, 'evidence/judgments.jsonl'));
  const alone = scoreDraws(readJsonl<TranslationRow>(path.join(dir, 'evidence/translations.jsonl')), scoreJudgments(judgments, ranking.base));

  const items = new Map<string, Item>();
  for (const [condition, draws] of [['alone', alone], ['withTurns', ranking.draws]] as const) {
    for (const draw of draws) {
      const { system: model, message, language } = draw.row;
      if (!models.includes(model)) continue;
      const key = `${model}\n${message}\n${language}`;
      const item = items.get(key) ?? { model, message, language, draws: { alone: [], withTurns: [] } };
      item.draws[condition].push(draw);
      items.set(key, item);
    }
  }
  const all = [...items.values()];
  const unequal = all.find(({ draws }) => draws.alone.length !== draws.withTurns.length);
  if (unequal) throw new Error(`Not the same number of translations in both conditions: ${unequal.model} ${unequal.message} ${unequal.language}`);

  const ratings = readJsonl<NaturalnessRating>(path.join(dir, 'evidence/naturalness.jsonl'));
  const [first, second] = study.naturalnessJudges.map((judge) => ratingsByText(ratings, judge));
  const naturalBy = (rated: ReadonlyMap<string, number>) => (draws: readonly ScoredDraw[]) => {
    const natural = rated.get(textOfFirst(draws));
    if (natural === undefined) throw new Error(`No naturalness rating: ${textOfFirst(draws)}`);
    return natural;
  };

  const inSet = (set: MessageSet) => all.filter((item) => ranking.inSecondSet(item.message) === (set === 'secondSet'));
  const groupsOf = (own: readonly Item[]): TurnsGroup[] => {
    const describe = (group: string, matches: (item: Item) => boolean): TurnsGroup => {
      const rows = own.filter(matches);
      return { group, penalty: compare(rows, penaltyOf), natural: compare(rows, naturalBy(first)) };
    };
    return [
      describe('all', () => true),
      ...ranking.base.study.languages.map((language) => describe(language, (item) => item.language === language)),
      ...models.map((model) => describe(model, (item) => item.model === model)),
      ...(['use', 'ignore'] as const).map((expectation) => describe(expectation, (item) => ranking.base.samples.get(item.message)?.contextExpectation === expectation)),
    ];
  };
  const errorsOf = (own: readonly Item[]) => ({
    alone: errorProfile(own.flatMap((item) => item.draws.alone)),
    withTurns: errorProfile(own.flatMap((item) => item.draws.withTurns)),
  });

  const bothRightOf = (own: readonly Item[]) => {
    const right = own.filter(({ draws }) => firstOf(draws.alone).score.penalty === 0 && firstOf(draws.withTurns).score.penalty === 0);
    return { items: right.length, natural: compare(right, naturalBy(first)) };
  };

  const hidden = (control: 'natural' | 'stiff') => mean(ratings.filter((rating) => rating.judge === study.naturalnessJudges[0] && rating.control === control).map((rating) => rating.natural));
  const gaps = [...second].map(([text, natural]) => Math.abs(natural - (first.get(text) as number)));
  const ratedTwice = all.filter(({ draws }) => second.has(textOfFirst(draws.alone)) && second.has(textOfFirst(draws.withTurns)));
  return {
    study,
    judgments: judgments.length,
    results: {
      groups: { secondSet: groupsOf(inSet('secondSet')), benchmark: groupsOf(inSet('benchmark')) },
      errors: { secondSet: errorsOf(inSet('secondSet')), benchmark: errorsOf(inSet('benchmark')) },
      bothRight: { secondSet: bothRightOf(inSet('secondSet')), benchmark: bothRightOf(inSet('benchmark')) },
      naturalnessChecks: {
        hidden: { natural: hidden('natural'), stiff: hidden('stiff') },
        secondJudge: {
          texts: gaps.length,
          same: mean(gaps.map((gap) => Number(gap === 0))),
          withinOne: mean(gaps.map((gap) => Number(gap <= 1))),
          items: ratedTwice.length,
          differences: [compare(ratedTwice, naturalBy(first)).difference, compare(ratedTwice, naturalBy(second)).difference],
        },
      },
    },
  };
}
