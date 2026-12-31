import type { AppRanking, AppSystemResult } from './app-ranking.js';
import type { StudySystem } from './publication.js';
import {
  checksTable, CONTEXT_LABELS, KIND_LABELS, LANGUAGE_LABELS, percent, plannedTable, promptLink, range, score, signed, table,
  type FigureRow, type Locale,
} from './render.js';

/** † one translation per message; ‡ hears the conversation instead of reading it. */
const labelOf = ({ name, kind }: StudySystem, draws: number) => `${name}${draws === 1 ? ' †' : ''}${kind === 'speech' ? ' ‡' : ''}`;

function systemLookup({ systems }: AppRanking): (id: string) => StudySystem {
  const byId = new Map(systems.map((system) => [system.id, system]));
  return (id) => {
    const system = byId.get(id);
    if (!system) throw new Error(`Unknown system: ${id}`);
    return system;
  };
}

export function appRankingRows(ranking: AppRanking): FigureRow[] {
  const systemOf = systemLookup(ranking);
  return ranking.results.systems.map(({ id, draws, mean, ciLow, ciHigh }) => ({ label: labelOf(systemOf(id), draws), kind: systemOf(id).kind, mean, ciLow, ciHigh }));
}

export function renderAppRankingTables(ranking: AppRanking): Record<string, string> {
  const { results, base: { study: { languages } } } = ranking;
  const systemOf = systemLookup(ranking);
  const perLanguage = (values: Record<string, number>) => languages.map((language) => score(values[language]));
  const languageHeadings = (locale: Locale) => languages.map((language) => `>${LANGUAGE_LABELS[locale][language]}`);
  const overview = (locale: Locale) => table(
    [
      ...(locale === 'en' ? ['>Rank', 'System', 'Type', '>**Penalty**'] : ['>순위', '시스템', '종류', '>**벌점**']),
      ...languageHeadings(locale),
      locale === 'en' ? '>Natural' : '>자연스러움',
    ],
    results.systems.map((result) => [
      range(result.rankLow, result.rankHigh), labelOf(systemOf(result.id), result.draws), KIND_LABELS[locale][systemOf(result.id).kind],
      `**${score(result.mean)}**`, ...perLanguage(result.languageMeans), score(result.natural),
    ]),
  );
  const details = (rows: readonly AppSystemResult[], nameOf: (result: AppSystemResult) => string) => table(
    ['>Rank', 'System', '>Penalty', '95% interval', '>Critical error', '>Error of 5 or more', '>No error', '>Natural', '>Stiff or odd'],
    rows.map((result) => [
      range(result.rankLow, result.rankHigh), nameOf(result), score(result.mean), `${score(result.ciLow)}–${score(result.ciHigh)}`,
      percent(result.criticalShare), percent(result.seriousShare), percent(result.cleanShare), score(result.natural), percent(result.awkwardShare, 0),
    ]),
  );
  const { hidden, secondJudge } = results.naturalnessChecks;
  return {
    'ranking-en': overview('en'),
    'ranking-ko': overview('ko'),
    details: details(results.systems, (result) => labelOf(systemOf(result.id), result.draws)),
    'second-set': details(results.secondSet, (result) => systemOf(result.id).name),
    languages: table(
      ['System', ...languages.map((language) => `>Penalty ${LANGUAGE_LABELS.en[language]}`), ...languages.map((language) => `>Natural ${LANGUAGE_LABELS.en[language]}`)],
      results.systems.map((result) => [labelOf(systemOf(result.id), result.draws), ...perLanguage(result.languageMeans), ...perLanguage(result.languageNatural)]),
    ),
    planned: plannedTable(results.planned, (id) => systemOf(id).name),
    'context-effect': table(
      ['System', '>Penalty without', '>Penalty with', '>Difference', '95% interval', 'Different'],
      results.contextEffect.map((entry) => [
        systemOf(entry.id).name, score(entry.withoutContext), score(entry.withContext), signed(entry.difference),
        `${signed(entry.ciLow)} to ${signed(entry.ciHigh)}`, entry.different ? 'Yes' : 'Not shown',
      ]),
    ),
    systems: table(
      ['System', 'Model and deployment', 'Earlier turns', 'Prompt'],
      ranking.systems.map((system) => [system.name, system.model, CONTEXT_LABELS[system.context], promptLink(system)]),
    ),
    checks: checksTable(results.judgeChecks),
    'naturalness-checks': table(
      ['Check', '>216 messages', '>144 messages'],
      [
        ['Texts also rated by GPT-6.3 Astra', String(secondJudge.benchmark.texts), String(secondJudge.secondSet.texts)],
        ['Same rating', percent(secondJudge.benchmark.same, 0), percent(secondJudge.secondSet.same, 0)],
        ['At most one point apart', percent(secondJudge.benchmark.withinOne, 0), percent(secondJudge.secondSet.withinOne, 0)],
        ['Rank correlation of the systems', score(secondJudge.benchmark.rankCorrelation), score(secondJudge.secondSet.rankCorrelation)],
      ],
    ),
    'naturalness-hidden': table(
      ['Hidden texts', '>Mean rating'],
      [['Natural translations', score(hidden.natural)], ['The same translations, made stiff on purpose', score(hidden.stiff)]],
    ),
  };
}
