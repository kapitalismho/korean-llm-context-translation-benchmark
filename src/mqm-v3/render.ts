import type { JudgeChecks, Results, Study, StudySystem, SystemKind, SystemResult } from './publication.js';
import type { PlannedComparison } from './score.js';

export type Locale = 'en' | 'ko';

export const KIND_LABELS: Record<Locale, Record<SystemKind, string>> = {
  en: { cloud: 'Cloud model', local: 'Local model', service: 'Translation service', speech: 'Speech translation' },
  ko: { cloud: '클라우드 모델', local: '로컬 모델', service: '번역 서비스', speech: '음성 번역' },
};
export const CONTEXT_LABELS: Record<StudySystem['context'], string> = { text: 'Text', speech: 'Speech', none: 'None' };
export const LANGUAGE_LABELS: Record<Locale, Record<string, string>> = {
  en: { en: 'EN', ja: 'JA', 'zh-Hans': 'ZH' },
  ko: { en: '영어', ja: '일본어', 'zh-Hans': '중국어' },
};

export const score = (value: number) => value.toFixed(2);
export const signed = (value: number) => score(value).replace(/^-0\.00$/, '0.00');
export const percent = (value: number | null, digits = 1) => value === null ? '–' : `${(100 * value).toFixed(digits)}%`;
export const range = (low: number, high: number) => low === high ? String(low) : `${low}–${high}`;

/** Columns whose heading starts with ">" are right-aligned. */
export function table(headings: readonly string[], rows: ReadonlyArray<readonly string[]>): string {
  return [
    `| ${headings.map((heading) => heading.replace(/^>/, '')).join(' | ')} |`,
    `| ${headings.map((heading) => heading.startsWith('>') ? '---:' : '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.join(' | ')} |`),
  ].join('\n');
}

/** † one draw; ‡ only messages that the system heard well. */
const labelOf = ({ name, kind }: StudySystem, { draws }: SystemResult) => `${name}${draws === 1 ? ' †' : ''}${kind === 'speech' ? ' ‡' : ''}`;

export const checksTable = (checks: JudgeChecks) => table(
  ['Check', '>Cases', '>Result'],
  [
    ['Planted errors found', String(checks.planted.count), percent(checks.planted.caught)],
    ['Points added by a confirmed critical error, as a share of 25', String(checks.scale.critical.count), percent(checks.scale.critical.addedShare)],
    ['Points added by a confirmed major error, as a share of 5', String(checks.scale.major.count), percent(checks.scale.major.addedShare)],
    ['Correct translations that lost points', String(checks.correct.count), percent(checks.correct.penalized)],
    ['Translations of another message rejected', String(checks.swap.count), percent(checks.swap.rejected)],
    ['Harmless spelling or punctuation changes that changed the verdict', String(checks.harmless.count), percent(checks.harmless.changed)],
  ],
);

/** Tests of pairs of systems. */
export const plannedTable = (planned: readonly PlannedComparison[], nameOf: (id: string) => string) => table(
  ['Better', 'Worse', '>Difference', '95% interval', '>p (Holm)', 'Different'],
  planned.map((pair) => [
    nameOf(pair.better), nameOf(pair.worse), score(pair.difference), `${signed(pair.ciLow)} to ${signed(pair.ciHigh)}`,
    pair.adjustedP < 0.001 ? '<0.001' : pair.adjustedP.toFixed(3), pair.different ? 'Yes' : 'Not shown',
  ]),
);

export const promptLink = ({ prompt }: StudySystem) => prompt === null ? 'None' : prompt.endsWith('.md') ? `[${prompt.split('/').at(-1)}](${prompt})` : prompt;

/** Markdown for each `<!-- name -->` block of the READMEs. */
export function renderTables(study: Study, results: Results): Record<string, string> {
  const systems = new Map(study.systems.map((system) => [system.id, system]));
  const system = (id: string) => systems.get(id) as StudySystem;
  const name = (result: SystemResult) => labelOf(system(result.id), result);
  const languages = (result: SystemResult) => study.languages.map((language) => score(result.languageMeans[language]));
  const ranking = (locale: Locale) => table(
    [
      ...(locale === 'en' ? ['>Rank', 'System', 'Type', '>**Penalty**'] : ['>순위', '시스템', '종류', '>**벌점**']),
      ...study.languages.map((language) => `>${LANGUAGE_LABELS[locale][language]}`),
    ],
    results.systems.map((result) => [
      range(result.rankLow, result.rankHigh), name(result), KIND_LABELS[locale][system(result.id).kind], `**${score(result.mean)}**`, ...languages(result),
    ]),
  );
  return {
    'ranking-en': ranking('en'),
    'ranking-ko': ranking('ko'),
    details: table(
      ['>Rank', 'System', '>Penalty', '95% interval', '>Critical error', '>In any draw', '>No error', '>Draw 1', '>Draw 2', '>Draw 3'],
      results.systems.map((result) => [
        range(result.rankLow, result.rankHigh), name(result), score(result.mean), `${score(result.ciLow)}–${score(result.ciHigh)}`,
        percent(result.criticalShare), percent(result.everCritical), percent(result.cleanShare),
        ...[0, 1, 2].map((index) => index < result.drawMeans.length ? score(result.drawMeans[index]) : '–'),
      ]),
    ),
    speech: table(
      ['System', '>Heard well', '>Pairs', '>Penalty when heard well', '>Penalty on all messages'],
      results.speech.map((result) => [
        system(result.id).name, percent(result.withinLimit), String(result.items), score(result.mean), score(result.meanOfAll),
      ]),
    ),
    planned: plannedTable(results.planned, (id) => system(id).name),
    other: table(
      ['Better', 'Worse', '>Difference', '95% interval'],
      results.other.map((pair) => [system(pair.better).name, system(pair.worse).name, score(pair.difference), `${score(pair.ciLow)} to ${score(pair.ciHigh)}`]),
    ),
    systems: table(
      ['System', 'Model and deployment', 'Earlier turns', 'Prompt'],
      study.systems.map((entry) => [entry.name, entry.model, CONTEXT_LABELS[entry.context], promptLink(entry)]),
    ),
    checks: checksTable(results.judgeChecks),
  };
}

const KIND_COLORS: Record<SystemKind, { light: string; dark: string }> = {
  cloud: { light: '#2a78d6', dark: '#3987e5' },
  local: { light: '#eb6834', dark: '#d95926' },
  service: { light: '#1baf7a', dark: '#199e70' },
  speech: { light: '#eda100', dark: '#c98500' },
};
const kindRules = (theme: 'light' | 'dark') => Object.entries(KIND_COLORS).map(([kind, color]) => `.${kind}{fill:${color[theme]}}`).join('');
/** Follows the reader's light or dark theme. */
const FIGURE_STYLE = '<style>text{font-family:system-ui,-apple-system,"Segoe UI",Helvetica,Arial,sans-serif}'
  + `.bg{fill:#fcfcfb}.ink{fill:#0b0b0b}.ink2{fill:#52514e}.muted{fill:#898781}.grid{stroke:#e1e0d9}.whisker{stroke:#0b0b0b}${kindRules('light')}`
  + `@media (prefers-color-scheme: dark){.bg{fill:#1a1a19}.ink{fill:#ffffff}.ink2{fill:#c3c2b7}.grid{stroke:#2c2c2a}.whisker{stroke:#ffffff}${kindRules('dark')}}</style>`;
const escapeXml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export interface FigureRow { label: string; kind: SystemKind; mean: number; ciLow: number; ciHigh: number }

export const rankingRows = (study: Study, results: Results): FigureRow[] => {
  const systems = new Map(study.systems.map((system) => [system.id, system]));
  return results.systems.map((result) => {
    const system = systems.get(result.id) as StudySystem;
    return { label: labelOf(system, result), kind: system.kind, mean: result.mean, ciLow: result.ciLow, ciHigh: result.ciHigh };
  });
};

export function renderRankingSvg(results: readonly FigureRow[], note: string): string {
  const width = 860;
  const left = 236;
  const right = 780;
  const rowHeight = 26;
  const top = 126;
  const max = Math.ceil(Math.max(...results.map((result) => result.ciHigh)));
  const x = (value: number) => (left + ((right - left) * value) / max).toFixed(1);
  const bottom = top + results.length * rowHeight;
  const height = bottom + 48;
  const title = 'Korean chat translation: mean penalty by system';
  const legend = (Object.keys(KIND_COLORS) as SystemKind[]).map((kind, index) => {
    const start = 24 + index * 160;
    return `<rect x="${start}" y="94" width="12" height="12" rx="3" class="${kind}"/><text x="${start + 18}" y="104" class="ink2" font-size="12">${KIND_LABELS.en[kind]}</text>`;
  });
  const ticks = Array.from({ length: max + 1 }, (_, tick) =>
    `<line x1="${x(tick)}" y1="${top}" x2="${x(tick)}" y2="${bottom}" class="grid"/><text x="${x(tick)}" y="${bottom + 16}" class="muted" font-size="11" text-anchor="middle">${tick}</text>`);
  const rows = results.map((result, index) => {
    const middle = top + index * rowHeight + rowHeight / 2;
    return `<text x="${left - 10}" y="${middle + 4}" class="ink" font-size="13" text-anchor="end">${escapeXml(result.label)}</text>`
      + `<rect x="${left}" y="${middle - 8}" width="${(Number(x(result.mean)) - left).toFixed(1)}" height="16" rx="3" class="${result.kind}"/>`
      + `<line x1="${x(result.ciLow)}" y1="${middle}" x2="${x(result.ciHigh)}" y2="${middle}" class="whisker" stroke-width="1.5"/>`
      + `<text x="${(Number(x(result.ciHigh)) + 8).toFixed(1)}" y="${middle + 4}" class="ink" font-size="12" font-weight="600">${score(result.mean)}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">`
    + `${FIGURE_STYLE}<rect width="100%" height="100%" class="bg"/>`
    + `<text x="24" y="34" class="ink" font-size="20" font-weight="700">${escapeXml(title)}</text>`
    + `<text x="24" y="56" class="ink2" font-size="13">Lower is better. Korean to English, Japanese and Simplified Chinese. Lines: 95% intervals.</text>`
    + `<text x="24" y="74" class="ink2" font-size="13">${escapeXml(note)}</text>`
    + `${legend.join('')}${ticks.join('')}${rows.join('')}`
    + `<text x="${(left + right) / 2}" y="${bottom + 36}" class="ink2" font-size="12" text-anchor="middle">Mean penalty per translation</text></svg>\n`;
}
