import type { ContextComparison, ContextGroup } from './context-comparison.js';
import { GROUP_LABELS, errorRows, withInterval, withShareInterval } from './render-prompt-comparison.js';
import { percent, score, table, type Locale } from './render.js';

const LABELS: Record<string, string> = { ...GROUP_LABELS, new: 'New messages', trial: 'Messages of the trial run' };

export function renderContextComparisonTables({ study, results: { groups, errors, counts, items, changes } }: ContextComparison): Record<string, string> {
  const names = new Map(study.models.map(({ id, name }) => [id, name]));
  const labelOf = ({ group }: ContextGroup) => LABELS[group] ?? names.get(group) ?? group;
  const all = groups[0];
  const overview = (locale: Locale) => table(
    locale === 'en' ? ['Model', '>Message alone', '>With context'] : ['모델', '>메시지만', '>맥락 포함'],
    [
      ...groups.filter(({ group }) => names.has(group)).map((group) => [labelOf(group), score(group.alone), score(group.withContext)]),
      [locale === 'en' ? '**Average**' : '**평균**', score(all.alone), score(all.withContext)],
    ],
  );
  const [repaired, broken] = [all.repaired, all.broken].map(({ mean }) => percent(mean));
  return {
    'context-en': overview('en'),
    'context-ko': overview('ko'),
    'context-changes-en': [
      `- **${repaired}** were wrong all three times without context, and right all three times with it.`,
      `- **${broken}** were right all three times without context, and wrong all three times with it.`,
    ].join('\n'),
    'context-changes-ko': [
      `- **${repaired}는** 맥락이 없으면 세 번 다 틀렸는데, 맥락을 주자 세 번 다 맞았습니다.`,
      `- **${broken}는** 맥락이 없으면 세 번 다 맞았는데, 맥락을 주자 세 번 다 틀렸습니다.`,
    ].join('\n'),
    groups: table(
      ['', '>Messages', '>Message alone', '>With context', '>Difference'],
      groups.map((group) => [labelOf(group), String(group.messages), score(group.alone), score(group.withContext), withInterval(group.difference)]),
    ),
    errors: table(['Per 100 translations', '>Message alone', '>With context'], errorRows(errors.alone, errors.withContext)),
    changes: table(
      ['', '>Became right', '>Became wrong'],
      groups.map((group) => [labelOf(group), withShareInterval(group.repaired), withShareInterval(group.broken)]),
    ),
    chance: table(
      [`Of ${items} combinations`, '>Became right', '>Became wrong', '>Expected by chance, each'],
      ([['An error of 5 points or more counts as wrong', changes.wrong], ['Only a critical error (25 points) counts as wrong', changes.critical]] as const)
        .map(([name, { repaired: better, broken: worse, byChance }]) => [
          name, ...[better, worse].map((change) => `${change.items} (${percent(change.items / items)}), in ${change.messages} messages`), byChance.toFixed(1),
        ]),
    ),
    counts: table(
      ['Wrong from the message alone', ...counts.map((_, wrong) => `>${wrong} of 3 wrong with context`)],
      counts.map((row, wrong) => [`${wrong} of 3`, ...row.map(String)]),
    ),
  };
}
