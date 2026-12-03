// Static, theme-aware SVG figures for the current publications: a faceted
// horizontal-bar leaderboard and an ASR x translation-model matrix. Colors are
// the validated categorical/sequential reference palette (light + dark steps).

const FONT = 'system-ui, -apple-system, &quot;Segoe UI&quot;, Helvetica, Arial, sans-serif';

export const PANEL_COLORS = ['hosted', 'local', 'service', 'other', 'speech'] as const;
export type PanelColor = typeof PANEL_COLORS[number];

const CATEGORICAL: Record<PanelColor, { light: string; dark: string }> = {
  hosted: { light: '#2a78d6', dark: '#3987e5' },
  local: { light: '#eb6834', dark: '#d95926' },
  service: { light: '#1baf7a', dark: '#199e70' },
  speech: { light: '#eda100', dark: '#c98500' },
  other: { light: '#e87ba4', dark: '#d55181' },
};
const SEQUENTIAL = ['#cde2fb', '#b7d3f6', '#9ec5f4', '#86b6ef', '#6da7ec', '#5598e7', '#3987e5', '#2a78d6', '#256abf', '#1c5cab', '#184f95', '#104281', '#0d366b'];

function escapeXml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function themeStyle(extra: string): string {
  const light = `.bg{fill:#fcfcfb}.ink{fill:#0b0b0b}.ink2{fill:#52514e}.muted{fill:#898781}.grid{stroke:#e1e0d9}.axis{stroke:#c3c2b7}.empty{stroke:#c3c2b7}`;
  const dark = `.bg{fill:#1a1a19}.ink{fill:#ffffff}.ink2{fill:#c3c2b7}.muted{fill:#898781}.grid{stroke:#2c2c2a}.axis{stroke:#383835}.empty{stroke:#383835}`;
  const cats = Object.entries(CATEGORICAL);
  const catLight = cats.map(([key, color]) => `.c-${key}{fill:${color.light}}`).join('');
  const catDark = cats.map(([key, color]) => `.c-${key}{fill:${color.dark}}`).join('');
  return `<style>text{font-family:${FONT}}${light}${catLight}${extra}@media (prefers-color-scheme: dark){${dark}${catDark}${darkSequential()}}</style>`;
}

function lightSequential(): string {
  return SEQUENTIAL.map((fill, index) => `.s${index}{fill:${fill}}.st${index}{fill:${index >= 7 ? '#ffffff' : '#0b0b0b'}}`).join('');
}

// Dark mode keeps "more ink = higher penalty" by mirroring the ramp against the dark surface.
function darkSequential(): string {
  return SEQUENTIAL.map((_, index) => {
    const step = SEQUENTIAL.length - 1 - index;
    return `.s${index}{fill:${SEQUENTIAL[step]}}.st${index}{fill:${step >= 7 ? '#ffffff' : '#0b0b0b'}}`;
  }).join('');
}

function niceMax(value: number): number {
  return Math.max(1, Math.ceil(value));
}

/** detail: optional small second label line (e.g. quantization); such rows are taller. */
export interface PanelRow { label: string; detail?: string; value: number }
export interface PanelGroup { title: string; color: PanelColor; rows: PanelRow[] }
export interface PanelLeaderboardOptions { title: string; subtitle: string; groups: PanelGroup[]; axisLabel?: string }

export function renderPanelLeaderboardSvg(options: PanelLeaderboardOptions): string {
  const groups = options.groups.filter((group) => group.rows.length > 0).map((group) => ({ ...group, rows: [...group.rows].sort((a, b) => a.value - b.value || a.label.localeCompare(b.label)) }));
  for (const group of groups) for (const row of group.rows) if (!Number.isFinite(row.value)) throw new Error(`Non-finite value: ${row.label}`);
  const width = 860;
  const x0 = 236;
  const x1 = 780;
  const rowHeight = 24;
  const detailRowHeight = 34;
  const barHeight = rowHeight - 8;
  const max = niceMax(Math.max(...groups.flatMap((group) => group.rows.map((row) => row.value))));
  const scale = (value: number): number => x0 + ((x1 - x0) * value) / max;
  const parts: string[] = [];
  let y = 78;
  for (const group of groups) {
    parts.push(`<text x="24" y="${y + 14}" class="ink" font-size="14" font-weight="700">${escapeXml(group.title)}</text>`);
    y += 24;
    const top = y;
    const bars: string[] = [];
    for (const row of group.rows) {
      const height = row.detail ? detailRowHeight : rowHeight;
      const barWidth = Math.max(2, scale(row.value) - x0);
      if (row.detail) {
        bars.push(`<text x="${x0 - 10}" y="${y + height / 2 - 1}" class="ink" font-size="13" text-anchor="end">${escapeXml(row.label)}</text>`);
        bars.push(`<text x="${x0 - 10}" y="${y + height / 2 + 13}" class="muted" font-size="10.5" text-anchor="end">${escapeXml(row.detail)}</text>`);
      } else {
        bars.push(`<text x="${x0 - 10}" y="${y + height / 2 + 4}" class="ink" font-size="13" text-anchor="end">${escapeXml(row.label)}</text>`);
      }
      bars.push(`<rect x="${x0}" y="${y + (height - barHeight) / 2}" width="${barWidth.toFixed(1)}" height="${barHeight}" rx="4" class="c-${group.color}"/>`);
      bars.push(`<text x="${(x0 + barWidth + 6).toFixed(1)}" y="${y + height / 2 + 4}" class="ink" font-size="12" font-weight="600">${row.value.toFixed(2)}</text>`);
      y += height;
    }
    for (let tick = 0; tick <= max; tick += 1) parts.push(`<line x1="${scale(tick).toFixed(1)}" y1="${top}" x2="${scale(tick).toFixed(1)}" y2="${y}" class="grid"/>`);
    parts.push(...bars);
    y += 12;
  }
  for (let tick = 0; tick <= max; tick += 1) parts.push(`<text x="${scale(tick).toFixed(1)}" y="${y + 4}" class="muted" font-size="11" text-anchor="middle">${tick}</text>`);
  parts.push(`<text x="${((x0 + x1) / 2).toFixed(1)}" y="${y + 24}" class="ink2" font-size="12" text-anchor="middle">${escapeXml(options.axisLabel ?? 'Mean MQM penalty (lower is better)')}</text>`);
  const height = y + 40;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(options.title)}">${themeStyle('')}<rect width="100%" height="100%" class="bg"/>`
    + `<text x="24" y="34" class="ink" font-size="20" font-weight="700">${escapeXml(options.title)}</text>`
    + `<text x="24" y="56" class="ink2" font-size="13">${escapeXml(options.subtitle)}</text>${parts.join('')}</svg>`;
}

export interface MatrixOptions {
  title: string;
  subtitle: string;
  rowHeader: string;
  rows: string[];
  columns: string[];
  /** values[row][column]; null = combination not measured */
  values: (number | null)[][];
  extraTitle: string;
  extra: { label: string; value: number }[];
  scaleMax: number;
}

export function renderAsrMtMatrixSvg(options: MatrixOptions): string {
  const x0 = 220;
  const cellWidth = 150;
  const rowHeight = 46;
  const width = x0 + cellWidth * Math.max(options.columns.length, options.extra.length) + 24;
  const bucket = (value: number): number => Math.min(SEQUENTIAL.length - 1, Math.floor((SEQUENTIAL.length * Math.min(value, options.scaleMax - 1e-9)) / options.scaleMax));
  const cell = (x: number, y: number, value: number | null): string => {
    if (value === null) return `<rect x="${x + 1}" y="${y + 1}" width="${cellWidth - 2}" height="${rowHeight - 2}" rx="4" fill="none" class="empty" stroke-dasharray="4 3"/>`;
    if (!Number.isFinite(value)) throw new Error('Non-finite matrix value');
    const index = bucket(value);
    return `<rect x="${x + 1}" y="${y + 1}" width="${cellWidth - 2}" height="${rowHeight - 2}" rx="4" class="s${index}"/>`
      + `<text x="${x + cellWidth / 2}" y="${y + rowHeight / 2 + 5}" class="st${index}" font-size="15" font-weight="600" text-anchor="middle">${value.toFixed(2)}</text>`;
  };
  const parts: string[] = [];
  const top = 104;
  parts.push(`<text x="${x0 - 12}" y="${top - 12}" class="ink2" font-size="12" text-anchor="end">${escapeXml(options.rowHeader)}</text>`);
  options.columns.forEach((column, index) => parts.push(`<text x="${x0 + index * cellWidth + cellWidth / 2}" y="${top - 12}" class="ink" font-size="13" font-weight="600" text-anchor="middle">${escapeXml(column)}</text>`));
  options.rows.forEach((row, rowIndex) => {
    const y = top + rowIndex * rowHeight;
    parts.push(`<text x="${x0 - 12}" y="${y + rowHeight / 2 + 4}" class="ink" font-size="13" text-anchor="end">${escapeXml(row)}</text>`);
    options.columns.forEach((_, columnIndex) => parts.push(cell(x0 + columnIndex * cellWidth, y, options.values[rowIndex][columnIndex])));
  });
  let y = top + options.rows.length * rowHeight + 40;
  parts.push(`<text x="24" y="${y - 12}" class="ink" font-size="14" font-weight="700">${escapeXml(options.extraTitle)}</text>`);
  options.extra.forEach((item, index) => {
    parts.push(`<text x="${x0 + index * cellWidth + cellWidth / 2}" y="${y + 8}" class="ink2" font-size="12" text-anchor="middle">${escapeXml(item.label)}</text>`);
    parts.push(cell(x0 + index * cellWidth, y + 14, item.value));
  });
  y += 14 + rowHeight + 24;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${y}" viewBox="0 0 ${width} ${y}" role="img" aria-label="${escapeXml(options.title)}">${themeStyle(lightSequential())}<rect width="100%" height="100%" class="bg"/>`
    + `<text x="24" y="34" class="ink" font-size="20" font-weight="700">${escapeXml(options.title)}</text>`
    + `<text x="24" y="56" class="ink2" font-size="13">${escapeXml(options.subtitle)}</text>${parts.join('')}</svg>`;
}
