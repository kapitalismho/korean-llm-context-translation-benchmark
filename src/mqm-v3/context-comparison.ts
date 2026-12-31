import * as fs from 'node:fs';
import * as path from 'node:path';

import type { ContextTurn } from '../context-benchmark-types.js';
import type { Answer, TargetLanguageCode } from './contract.js';
import { errorProfile, estimate, mean, penaltyOf, type ErrorProfile, type Estimate } from './prompt-comparison.js';
import { groupBy, readJsonl, scoreDraws, scoreJudgments, type JudgmentRow, type ScoredDraw, type TranslationRow } from './publication.js';

interface ContextStudy { models: Array<{ id: string; name: string }>; languages: TargetLanguageCode[] }

/** A message of a public chat log with the three lines before it. */
interface ChatMessage extends Answer {
  id: string;
  date: string;
  /** Whether the message was already in the trial run, whose results were known when this one was planned. */
  inTrial: boolean;
  turns: ContextTurn[];
  message: string;
}

const CONDITIONS = ['alone', 'withContext'] as const;
type Condition = (typeof CONDITIONS)[number];
type ByCondition<T> = Record<Condition, T>;
type Row = TranslationRow & { context: Condition };

const DRAWS = 3;

/** One message and language, translated three times by one model in each condition. */
interface Item {
  model: string;
  message: string;
  language: TargetLanguageCode;
  draws: ByCondition<ScoredDraw[]>;
  /** How many of the three translations are wrong: they have an error of 5 points or more. */
  wrong: ByCondition<number>;
  /** How many of the three translations have a critical error. */
  critical: ByCondition<number>;
}

export interface ContextGroup extends ByCondition<number> {
  group: string;
  messages: number;
  /** With context minus without it. */
  difference: Estimate;
  /** Share of wrong translations. */
  wrong: ByCondition<number>;
  /** Share of the items that go from three wrong translations to three right ones. */
  repaired: Estimate;
  /** Share of the items that go from three right translations to three wrong ones. */
  broken: Estimate;
}
export interface ContextResults {
  groups: ContextGroup[];
  errors: ByCondition<ErrorProfile>;
  /** Number of items by how many translations are wrong without context (first index) and with it (second index). */
  counts: number[][];
  items: number;
  /** Complete changes, once with every error of 5 points or more counted as wrong and once with critical errors only. */
  changes: Record<'wrong' | 'critical', Changes>;
}
interface Changes {
  repaired: { items: number; messages: number };
  broken: { items: number; messages: number };
  /**
   * Expected number of items for either change if context had no effect. Then any three of the six translations of an
   * item with three wrong ones could be those with context, and one of the 20 ways to choose them gives each change.
   */
  byChance: number;
}
export interface ContextComparison { study: ContextStudy; results: ContextResults; judgments: number }

const byCondition = <T>(valueOf: (condition: Condition) => T) => Object.fromEntries(CONDITIONS.map((condition) => [condition, valueOf(condition)])) as ByCondition<T>;
const isWrong = ({ score }: ScoredDraw) => score.critical + score.major > 0;
const isRepaired = (failed: ByCondition<number>) => failed.alone === DRAWS && failed.withContext === 0;
const isBroken = (failed: ByCondition<number>) => failed.alone === 0 && failed.withContext === DRAWS;

function toItem(rows: ReadonlyArray<{ row: Row; score: ScoredDraw['score'] }>): Item {
  const { system: model, message, language } = rows[0].row;
  const draws = byCondition((condition) => rows.filter(({ row }) => row.context === condition));
  for (const condition of CONDITIONS) {
    if (new Set(draws[condition].map(({ row }) => row.draw)).size !== DRAWS || draws[condition].length !== DRAWS) {
      throw new Error(`Not ${DRAWS} translations ${condition}: ${model} ${message} ${language}`);
    }
  }
  return {
    model, message, language, draws,
    wrong: byCondition((condition) => draws[condition].filter(isWrong).length),
    critical: byCondition((condition) => draws[condition].filter(({ score }) => score.critical > 0).length),
  };
}

function describe(group: string, items: readonly Item[]): ContextGroup {
  const estimateOf = (valueOf: (item: Item) => number) => estimate(items.map((item) => ({ message: item.message, value: valueOf(item) })));
  return {
    group,
    messages: new Set(items.map(({ message }) => message)).size,
    ...byCondition((condition) => mean(items.map(({ draws }) => penaltyOf(draws[condition])))),
    difference: estimateOf(({ draws }) => penaltyOf(draws.withContext) - penaltyOf(draws.alone)),
    wrong: byCondition((condition) => mean(items.map(({ wrong }) => wrong[condition] / DRAWS))),
    repaired: estimateOf(({ wrong }) => Number(isRepaired(wrong))),
    broken: estimateOf(({ wrong }) => Number(isBroken(wrong))),
  };
}

/** Real chat messages, translated from the message alone and with the three lines before it. */
export function computeContextComparison(dir: string): ContextComparison {
  const read = <T>(name: string) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')) as T;
  const study = read<ContextStudy>('study.json');
  const messages = read<ChatMessage[]>('inputs/messages.json');
  const judgments = readJsonl<JudgmentRow>(path.join(dir, 'evidence/judgments.jsonl'));
  const scores = scoreJudgments(judgments, {
    samples: new Map(messages.map(({ id, message }) => [id, { currentSource: { sourceText: message } }])),
    answerKey: new Map(messages.map(({ id, points, accept }) => [id, { points, accept }])),
  });
  const draws = scoreDraws(readJsonl<Row>(path.join(dir, 'evidence/translations.jsonl')), scores);
  const items = [...groupBy(draws, ({ row }) => `${row.system}\n${row.message}\n${row.language}`).values()].map(toItem);
  const models = study.models.map(({ id }) => id);
  if (items.length !== messages.length * models.length * study.languages.length) throw new Error(`Translations are missing: ${items.length} items`);

  const inTrial = new Set(messages.filter((message) => message.inTrial).map(({ id }) => id));
  const changesBy = (severity: 'wrong' | 'critical'): Changes => {
    const count = (matches: (failed: ByCondition<number>) => boolean) => {
      const own = items.filter((item) => matches(item[severity]));
      return { items: own.length, messages: new Set(own.map(({ message }) => message)).size };
    };
    return { repaired: count(isRepaired), broken: count(isBroken), byChance: count(({ alone, withContext }) => alone + withContext === DRAWS).items / 20 };
  };
  const steps = Array.from({ length: DRAWS + 1 }, (_, wrong) => wrong);
  return {
    study,
    judgments: judgments.length,
    results: {
      groups: [
        describe('all', items),
        ...study.languages.map((language) => describe(language, items.filter((item) => item.language === language))),
        ...models.map((model) => describe(model, items.filter((item) => item.model === model))),
        describe('new', items.filter(({ message }) => !inTrial.has(message))),
        describe('trial', items.filter(({ message }) => inTrial.has(message))),
      ],
      errors: byCondition((condition) => errorProfile(items.flatMap((item) => item.draws[condition]))),
      counts: steps.map((alone) => steps.map((withContext) => items.filter(({ wrong }) => wrong.alone === alone && wrong.withContext === withContext).length)),
      items: items.length,
      changes: { wrong: changesBy('wrong'), critical: changesBy('critical') },
    },
  };
}
