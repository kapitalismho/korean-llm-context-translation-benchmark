import type { ErrorProfile, Estimate, MessageSet, PromptComparison } from './prompt-comparison.js';
import { interval } from './render-follow-up.js';
import { percent, score, signed, table, type Locale } from './render.js';

const plus = (value: number) => `${value > 0 && signed(value) !== '0.00' ? '+' : ''}${signed(value)}`;
export const withInterval = (estimate: Estimate) => `${plus(estimate.mean)} (${interval(estimate)})`;
const points = ({ mean, ciLow, ciHigh }: Estimate) => {
  const [middle, low, high] = [mean, ciLow, ciHigh].map((value) => `${value > 0 ? '+' : ''}${(100 * value).toFixed(1)}`);
  return `${middle} (${low} to ${high})`;
};
export const withShareInterval = ({ mean, ciLow, ciHigh }: Estimate) => `${percent(mean)} (${percent(ciLow)} to ${percent(ciHigh)})`;
export const GROUP_LABELS: Record<string, string> = { all: '**All**', en: 'English', ja: 'Japanese', 'zh-Hans': 'Chinese' };
const JUDGE_NAMES: Record<string, string> = { 'claude-opus-5-6': 'Claude Opus 5.6', 'gpt-6.3-astra': 'GPT-6.3 Astra' };

export const errorRows = (first: ErrorProfile, second: ErrorProfile): string[][] => [
  ...([['Critical errors', 'critical'], ['Errors of 5 points', 'major'], ['Errors of 1 point', 'minor']] as const)
    .map(([name, key]) => [name, first[key].toFixed(1), second[key].toFixed(1)]),
  ['Translations with an error of 5 points or more', (100 * first.seriousShare).toFixed(1), (100 * second.seriousShare).toFixed(1)],
  ['Translations without any error', (100 * first.cleanShare).toFixed(1), (100 * second.cleanShare).toFixed(1)],
];

export function renderPromptTables({ study, results }: PromptComparison): Record<string, string> {
  const names = new Map(study.models.map(({ id, name }) => [id, name]));
  const label = (group: string) => GROUP_LABELS[group] ?? names.get(group) ?? group;
  const [main] = results.ratings;
  const overview = (locale: Locale) => table(
    locale === 'en'
      ? ['Model', '>Penalty: short prompt', '>Penalty: detailed prompt', '>Natural: short prompt', '>Natural: detailed prompt']
      : ['모델', '>벌점: 짧은 지시', '>벌점: 자세한 프롬프트', '>자연스러움: 짧은 지시', '>자연스러움: 자세한 프롬프트'],
    results.penalties.secondSet.map(({ model, short, detailed }) => {
      const rating = main.groups.find(({ group }) => group === model);
      if (!rating) throw new Error(`No rating for ${model}`);
      return [label(model), score(short), score(detailed), score(rating.means.short), score(rating.means.detailed)];
    }),
  );
  const differences = (set: MessageSet) => table(
    ['', '>Penalty', '>Which sounds more natural'],
    results.differences[set].map(({ group, penalty, preference }) => [label(group), withInterval(penalty), withInterval(preference)]),
  );
  const errors = (set: MessageSet) => table(
    ['Per 100 translations', '>Short prompt', '>Detailed prompt'],
    errorRows(results.errors[set].short, results.errors[set].detailed),
  );
  const { politeness, checks } = results;
  return {
    'prompt-en': overview('en'),
    'prompt-ko': overview('ko'),
    differences: differences('secondSet'),
    'differences-benchmark': differences('benchmark'),
    preferences: table(
      ['More natural', '>144 messages', '>216 messages'],
      ([['Detailed prompt', 'detailed'], ['No difference', 'neither'], ['Short prompt', 'short']] as const)
        .map(([name, key]) => [name, percent(results.preferences.secondSet[key], 0), percent(results.preferences.benchmark[key], 0)]),
    ),
    errors: errors('secondSet'),
    'errors-benchmark': errors('benchmark'),
    politeness: table(
      ['Model', '>Short prompt', '>Detailed prompt'],
      politeness.models.map(({ model, short, detailed }) => [label(model), `${short} of ${politeness.messages}`, `${detailed} of ${politeness.messages}`]),
    ),
    ratings: table(
      ['', ...results.ratings.flatMap(({ judge }) => [`>${JUDGE_NAMES[judge]}: short`, '>detailed', '>difference'])],
      main.groups.map(({ group }, index) => [
        label(group),
        ...results.ratings.flatMap(({ groups }) => [score(groups[index].means.short), score(groups[index].means.detailed), withInterval(groups[index].difference)]),
      ]),
    ),
    'rating-shares': table(
      ['Share of the translations', ...results.ratings.flatMap(({ judge }) => [`>${JUDGE_NAMES[judge]}: short`, '>detailed'])],
      ([['3 or lower: stiff or odd', 'awkwardShare'], ['5: nobody would notice it is a translation', 'perfectShare']] as const)
        .map(([name, key]) => [name, ...results.ratings.flatMap((rating) => [percent(rating[key].short), percent(rating[key].detailed)])]),
    ),
    usable: table(
      ['', '>Short prompt', '>Detailed prompt', '>Difference in points'],
      results.usable.map(({ group, short, detailed, difference }) => [label(group), percent(short), percent(detailed), points(difference)]),
    ),
    checks: table(
      ['Check', '>Cases', '>Result'],
      [
        ['Stiff version of a translation recognized as less natural', '60', percent(checks.stiffFound)],
        ['Two equally natural translations called equal', '30', percent(checks.equalAccepted)],
        ['Pairs judged twice in opposite order with opposite verdicts', String(checks.reversed.pairs), percent(checks.reversed.opposite)],
        ['GPT-6.3 Astra on the same side, where both judges chose one', String(checks.secondJudge.pairs), percent(checks.secondJudge.sameSide)],
        ['Mean preference for the detailed prompt by Claude Opus 5.6 and by GPT-6.3 Astra', String(checks.secondJudge.pairs), checks.secondJudge.means.map(plus).join(' and ')],
      ],
    ),
  };
}
