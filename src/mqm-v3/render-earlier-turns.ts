import type { EarlierTurns } from './earlier-turns.js';
import type { MessageSet } from './prompt-comparison.js';
import { GROUP_LABELS, errorRows, withInterval } from './render-prompt-comparison.js';
import { percent, score, table, type Locale } from './render.js';

const LABELS: Record<string, string> = { ...GROUP_LABELS, use: 'Messages that need the earlier turns', ignore: 'Messages that do not' };

export function renderEarlierTurnsTables({ study, results }: EarlierTurns): Record<string, string> {
  const names = new Map(study.models.map(({ id, name }) => [id, name]));
  const overview = (locale: Locale) => table(
    locale === 'en'
      ? ['Model', '>Penalty: message alone', '>Penalty: with earlier turns', '>Natural: message alone', '>Natural: with earlier turns']
      : ['모델', '>벌점: 메시지만', '>벌점: 앞선 대화 포함', '>자연스러움: 메시지만', '>자연스러움: 앞선 대화 포함'],
    results.groups.secondSet.filter(({ group }) => names.has(group)).map(({ group, penalty, natural }) => [
      names.get(group) as string, score(penalty.alone), score(penalty.withTurns), score(natural.alone), score(natural.withTurns),
    ]),
  );
  const groups = (set: MessageSet, measure: 'penalty' | 'natural') => table(
    ['', '>Message alone', '>With earlier turns', '>Difference'],
    results.groups[set].map((row) => {
      const { alone, withTurns, difference } = row[measure];
      return [LABELS[row.group] ?? names.get(row.group) ?? row.group, score(alone), score(withTurns), withInterval(difference)];
    }),
  );
  const errors = (set: MessageSet) => table(
    ['Per 100 translations', '>Message alone', '>With earlier turns'],
    errorRows(results.errors[set].alone, results.errors[set].withTurns),
  );
  const { hidden, secondJudge } = results.naturalnessChecks;
  return {
    'earlier-turns-en': overview('en'),
    'earlier-turns-ko': overview('ko'),
    penalty: groups('secondSet', 'penalty'),
    natural: groups('secondSet', 'natural'),
    'penalty-benchmark': groups('benchmark', 'penalty'),
    'natural-benchmark': groups('benchmark', 'natural'),
    errors: errors('secondSet'),
    'errors-benchmark': errors('benchmark'),
    'both-right': table(
      ['Messages', '>Pairs without any error', '>Message alone', '>With earlier turns', '>Difference'],
      ([['144', 'secondSet'], ['216', 'benchmark']] as const).map(([messages, set]) => {
        const { items, natural } = results.bothRight[set];
        return [messages, String(items), score(natural.alone), score(natural.withTurns), withInterval(natural.difference)];
      }),
    ),
    checks: table(
      ['Check', '>Result'],
      [
        ['Hidden texts: mean rating of the natural and of the stiff version', `${score(hidden.natural)} and ${score(hidden.stiff)}`],
        [`GPT-6 Astra with the same rating, of ${secondJudge.texts} texts`, percent(secondJudge.same)],
        ['GPT-6 Astra at most one point apart', percent(secondJudge.withinOne)],
        [`Effect of the earlier turns by Claude Opus 5.6, on the ${secondJudge.items} pairs that both judges rated`, withInterval(secondJudge.differences[0])],
        ['The same by GPT-6 Astra', withInterval(secondJudge.differences[1])],
      ],
    ),
  };
}
