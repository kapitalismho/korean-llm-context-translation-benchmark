import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { computePenalty, countBySeverity, type NormalizedJudgeRecord, type TargetLanguageCode } from './benchmark-types.js';
import type { ParticipantDefinition } from './participant-registry.js';
import { renderAsrMtMatrixSvg, renderPanelLeaderboardSvg, type PanelColor } from './leaderboard-figures.js';
import { renderColumnLeaderboardChartSvg, type RenderColumnLeaderboardChartOptions } from './ranking-chart.js';
import { buildBenchmarkReports, buildCommonCellReports, type BenchmarkReports, type CommonCellLeaderboardRow } from './reporting.js';

// Publication-only code: reads frozen artifacts, never imports the runner or any provider.
const DATASET_SHA256 = '765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879';
const JUDGE_MODEL = 'gpt-6-astra-effort-high';
const JUDGE_PROMPT = 'gemba-mqm-context-v2-compact';
const BASE_PROMPT_SHA256 = '4a358267c36bd929a3b2de1c70a2b3d1a3419dc56d6f50bb3b5786a49712fcb4';
const INDEX_ID = 'index-translate-35b-a3b-free-api-production';
const PREPARE_RUN = 'index-translate-35b-production-prepare-20261017-001';
const LANGUAGE_CODES: TargetLanguageCode[] = ['en', 'ja', 'zh-Hans'];
const CORE_ARTIFACTS = ['translations.jsonl', 'judge-normalized.jsonl', 'judge-raw.jsonl', 'translation-failures.jsonl', 'judge-failures.jsonl', 'translation-metrics.jsonl', 'judge-metrics.jsonl'];
const JUDGE_FILES = ['manifest.json', 'system.md', 'user-template.md', 'few-shot-messages.json', 'response-schema.json'];
const GEMINI4_LIVE_ID = 'gemini4-live-translate-two-voice';
// The three direct-speech systems of the October-November snapshots, in their saved report order.
const LEGACY_SPEECH_IDS = ['gemini35-live-translate-two-voice', 'qwen38-live-translate-two-voice', 'soniox-translate-two-voice'] as const;
// December snapshot: Gemini 3.5 Live re-collected with Gemini 4 Live under one client protocol, in report order.
const CURRENT_SPEECH_IDS = ['gemini35-live-translate-two-voice', 'qwen38-live-translate-two-voice', 'soniox-translate-two-voice', GEMINI4_LIVE_ID] as const;
const SPEECH_IDS: Record<string, true> = Object.fromEntries(CURRENT_SPEECH_IDS.map((id) => [id, true]));
const HISTORICAL_CASCADE_IDS = ['gpt6luna-none-asr-gemini35', 'gemma26b-asr-qwen06', 'gemma26b-asr-qwen17', 'gemma26b-asr-gemini35', 'gemma-asr-soniox-pure-stt-v5', 'luna-asr-soniox-pure-stt-v5'] as const;
const NEW_CASCADE_IDS = ['gemma26b-asr-funmlt-q8-current', 'index35b-asr-funmlt-q8-current', 'index35b-asr-gemini35'] as const;
const CASCADE_IDS: Record<string, true> = Object.fromEntries([...HISTORICAL_CASCADE_IDS, ...NEW_CASCADE_IDS].map((id) => [id, true]));
const CURRENT_CASCADE_RUN = 'fullstack-3arm-current-20261107-001';
const HISTORICAL_CASCADE_RUN = 'fullstack-6arm-astra-high-20261008-001';
const ASR_SOURCES = {
  local: { runId: 'asr-funmlt-current-20261107-001', participantId: 'fun-asr-mlt-nano', model: 'fun-asr-mlt-nano-2512-q8-0-transcribe-cpu' },
  gemini: { runId: 'asr-fourway-frozen-20260927-001', participantId: 'gemini35-transcribe', model: 'gemini-3.5-transcribe-live' },
} as const;
const CURRENT_CASCADE_EVIDENCE = [
  { source: `output/${CURRENT_CASCADE_RUN}/manifest.json`, local: 'evidence/new-cascades/manifest.json' },
  { source: `output/${CURRENT_CASCADE_RUN}/fullstack-provenance.json`, local: 'evidence/new-cascades/fullstack-provenance.json' },
  ...Object.entries(ASR_SOURCES).flatMap(([name, source]) => ['manifest.json', 'translation-inputs.jsonl'].map((file) => ({
    source: `output/${source.runId}/${file}`, local: `inputs/asr/${name}/${file}`,
  }))),
  ...['experiment-summary.json', 'asr-ready-provenance.json', 'collection-status.json'].map((file) => ({
    source: `output/${ASR_SOURCES.local.runId}/${file}`, local: `evidence/asr/${file}`,
  })),
];
const CURRENT_CER_INPUTS = ['audio-current-cer-le5-astra-high.json', 'audio-current-cer-le5-cells.jsonl'];
const TEXT_PRIMARY_CONDITION = 'unfiltered-all-system-common-631';
const TEXT_AVAILABLE_CONDITION = 'own-available-successful';
const SPEECH_PRIMARY_CONDITION = 'own-current-cer-le5-successful';
const PRIMARY_SELECTION = {
  text: '12 text systems retain their unfiltered 631 all-system common source-language cells each.',
  speech: 'Each of the 3 speech systems uses its own full-grid cells with available recognition, unrounded current-utterance CER <= 0.05, successful translation and status-ok MQM judgment.',
  comparison: 'Mixed denominators and sample composition; not an all-15-system matched comparison. No context-CER requirement or shared clean intersection.',
  cerMethod: 'Unicode-codepoint Levenshtein / trimmed reference codepoint length; trim only, no other normalization.',
  fullGridSpeechCells: 1944,
  selectedSpeechCells: 867,
  selectedObservations: 8439,
  selectedCellsReport: 'reports/primary-selected-cells.jsonl',
  unfilteredAudit: 'commonCellRanking and availableCellRanking retain the unfiltered historical summaries.',
};
const PRIMARY_SELECTION_22 = {
  text: '19 text systems each use all of their own successfully judged cells: 648 each, except DeepL 644 (4 historical unresolved translations).',
  speech: PRIMARY_SELECTION.speech,
  comparison: 'Mixed denominators and sample composition; not an all-22-system matched comparison. Text systems are not restricted to the 631-cell all-system intersection. No context-CER requirement or shared clean intersection.',
  cerMethod: PRIMARY_SELECTION.cerMethod,
  fullGridSpeechCells: 1944,
  selectedSpeechCells: 867,
  selectedObservations: 18 * 648 + 644 + 867,
  selectedCellsReport: 'reports/primary-selected-cells.jsonl',
  unfilteredAudit: 'commonCellRanking (631 all-system cells) and availableCellRanking retain the unfiltered summaries.',
};
const PRIMARY_SELECTION_23 = {
  text: PRIMARY_SELECTION_22.text,
  speech: 'Each of the 4 speech systems uses its own full-grid cells with available recognition, unrounded current-utterance CER <= 0.05, successful translation and status-ok MQM judgment.',
  comparison: 'Mixed denominators and sample composition; not an all-23-system matched comparison. Text systems are not restricted to the all-system intersection. No context-CER requirement or shared clean intersection.',
  cerMethod: PRIMARY_SELECTION.cerMethod,
  fullGridSpeechCells: 4 * 648,
  selectedSpeechCells: 1291,
  selectedObservations: 18 * 648 + 644 + 1291,
  selectedCellsReport: 'reports/primary-selected-cells.jsonl',
  unfilteredAudit: 'commonCellRanking (637 all-system cells) and availableCellRanking retain the unfiltered summaries.',
};
const PRIMARY_SELECTION_25 = {
  text: '21 text systems each use all of their own successfully judged cells: 648 each, except DeepL 644 (4 historical unresolved translations).',
  speech: PRIMARY_SELECTION_23.speech,
  comparison: 'Mixed denominators and sample composition; not an all-25-system matched comparison. Text systems are not restricted to the all-system intersection. No context-CER requirement or shared clean intersection.',
  cerMethod: PRIMARY_SELECTION.cerMethod,
  fullGridSpeechCells: 4 * 648,
  selectedSpeechCells: 1291,
  selectedObservations: 20 * 648 + 644 + 1291,
  selectedCellsReport: 'reports/primary-selected-cells.jsonl',
  unfilteredAudit: 'commonCellRanking (637 all-system cells) and availableCellRanking retain the unfiltered summaries.',
};
// Own current-CER <= 5% speech selections: participants in source report order, per-participant counts, export rows.
const LEGACY_SPEECH_PRIMARY = { ids: LEGACY_SPEECH_IDS, counts: { 'gemini35-live-translate-two-voice': 224, 'qwen38-live-translate-two-voice': 286, 'soniox-translate-two-voice': 357 }, exportRows: 867 };
const CURRENT_SPEECH_PRIMARY = { ids: CURRENT_SPEECH_IDS, counts: { 'gemini35-live-translate-two-voice': 264, 'qwen38-live-translate-two-voice': 286, 'soniox-translate-two-voice': 357, [GEMINI4_LIVE_ID]: 384 }, exportRows: 1291 };
// Current-publication figure groupings and short labels (historical snapshots keep their original charts).
// A [label, detail] pair renders the detail (local weights/quantization) as a small second line.
const INTEGRATED_PANELS: Array<{ title: string; color: PanelColor; ids: Record<string, string | [string, string]> }> = [
  { title: 'Hosted LLM', color: 'hosted', ids: { 'gpt6-luna-openrouter': 'GPT-6 Luna', 'deepseek-v4.1-flash-openrouter': 'DeepSeek V4.1 Flash', 'muse-ember-1.1-free-openrouter-minimal': ['Muse Ember 1.1', 'free · reasoning minimal'], 'gemma-4-26b-openrouter': 'Gemma 4 26B A4B', 'deepseek-v4-flash-0731-openrouter': 'DeepSeek V4 Flash 0731', 'k-exaone-2.5-reasoning-low': 'K-EXAONE 2.5', [INDEX_ID]: 'Index-Translate 35B-A3B', 'claude-haiku-5.5-openrouter': 'Claude Haiku 5.5', 'inkling-2-mini-openrouter': 'Inkling 2 Mini' } },
  { title: 'Local model', color: 'local', ids: { 'gemma4-e4b-qat-q4': ['Gemma 4 E4B QAT', 'UD-Q4_K_XL'], 'hymt3-7b-q8': ['Hy-MT3 7B', 'Q8_0'], 'hymt2-7b-q4xl': ['Hy-MT2 7B', 'UD-Q4_K_XL'], 'plamo3-translate-2b-q4km': ['PLaMo 3 Translate 2B', 'Q4_K_M'], 'milmmt-4b-native': ['MiLMMT 46-4B', 'F16'], 'plamo3-translate-0.8b-q4km': ['PLaMo 3 Translate 0.8B', 'Q4_K_M'], 'hymt3-1.8b-q8-default': ['Hy-MT3 1.8B', 'Q8_0'], 'hymt2-1.8b-q4km-default': ['Hy-MT2 1.8B', 'Q4_K_M'] } },
  { title: 'MT service', color: 'service', ids: { 'papago-web': 'Papago', 'deepl-api': 'DeepL', 'google-cloud-translate-basic': 'Google Cloud Translation' } },
  { title: 'Other service', color: 'other', ids: { 'vrcls-server': 'VRCLS' } },
  { title: 'Direct speech', color: 'speech', ids: { 'qwen38-live-translate-two-voice': 'Qwen 3.8 Live Translate', [GEMINI4_LIVE_ID]: 'Gemini 4 Live Translate', 'gemini35-live-translate-two-voice': 'Gemini 3.5 Live Translate', 'soniox-translate-two-voice': 'Soniox STT-RT v5' } },
];
const FULLSTACK_MATRIX = {
  rows: ['Gemini 3.5 Transcribe', 'Soniox STT v5', 'Qwen3-ASR 1.7B', 'Fun-ASR-MLT-Nano'],
  columns: ['GPT-6 Luna', 'Gemma 4 26B A4B', 'Index-Translate 35B'],
  ids: [
    ['gpt6luna-none-asr-gemini35', 'gemma26b-asr-gemini35', 'index35b-asr-gemini35'],
    ['luna-asr-soniox-pure-stt-v5', 'gemma-asr-soniox-pure-stt-v5', null],
    [null, 'gemma26b-asr-qwen17', null],
    [null, 'gemma26b-asr-funmlt-q8-current', 'index35b-asr-funmlt-q8-current'],
  ] as (string | null)[][],
};
const LEGACY_MATRIX_DIRECT = [['qwen38-live-translate-two-voice', 'Qwen 3.8 Live'], ['gemini35-live-translate-two-voice', 'Gemini 3.5 Live'], ['soniox-translate-two-voice', 'Soniox STT-RT v5']] as const;
const CURRENT_MATRIX_DIRECT = [['qwen38-live-translate-two-voice', 'Qwen 3.8 Live'], [GEMINI4_LIVE_ID, 'Gemini 4 Live'], ['gemini35-live-translate-two-voice', 'Gemini 3.5 Live'], ['soniox-translate-two-voice', 'Soniox STT-RT v5']] as const;
type MatrixDirect = ReadonlyArray<readonly [string, string]>;

function panelFigure(rows: ReadonlyArray<{ participant_id: string; mean_penalty: number | null }>, title: string, subtitle: string, speechTitle: string): string {
  const means = new Map(rows.map((row) => [row.participant_id, row.mean_penalty]));
  const placed = INTEGRATED_PANELS.flatMap((panel) => Object.keys(panel.ids)).filter((id) => means.has(id));
  assert.deepEqual(new Set(placed), new Set(means.keys()), 'Every charted participant needs a figure panel');
  const groups = INTEGRATED_PANELS.map((panel) => ({
    title: panel.color === 'speech' ? speechTitle : panel.title, color: panel.color,
    rows: Object.entries(panel.ids).filter(([id]) => means.has(id)).map(([id, label]) => (typeof label === 'string' ? { label, value: means.get(id)! } : { label: label[0], detail: label[1], value: means.get(id)! })),
  }));
  return `${renderPanelLeaderboardSvg({ title, subtitle, groups })}\n`;
}

function matrixFigure(rows: ReadonlyArray<{ participant_id: string; mean_penalty: number | null }>, title: string, subtitle: string, direct: MatrixDirect): string {
  const means = new Map(rows.map((row) => [row.participant_id, row.mean_penalty]));
  const value = (id: string): number => { const mean = means.get(id); assert(typeof mean === 'number', `Missing matrix value: ${id}`); return mean; };
  const used = [...FULLSTACK_MATRIX.ids.flat().filter((id): id is string => id !== null), ...direct.map(([id]) => id)];
  assert.deepEqual(new Set(used), new Set(means.keys()), 'Every Experiment 2 participant needs a matrix cell');
  return `${renderAsrMtMatrixSvg({
    title, subtitle, rowHeader: 'ASR × translation model', rows: FULLSTACK_MATRIX.rows, columns: FULLSTACK_MATRIX.columns,
    values: FULLSTACK_MATRIX.ids.map((row) => row.map((id) => (id === null ? null : value(id)))),
    extraTitle: 'All-in-one speech translation', extra: direct.map(([id, label]) => ({ label, value: value(id) })), scaleMax: 5,
  })}\n`;
}

const INTEGRATED_PRIMARY = {
  common: { textCondition: TEXT_PRIMARY_CONDITION, selection: PRIMARY_SELECTION, textSubtitle: 'Text: 631 common cells each', speech: LEGACY_SPEECH_PRIMARY },
  available: { textCondition: TEXT_AVAILABLE_CONDITION, selection: PRIMARY_SELECTION_22, textSubtitle: 'Text: own valid cells (648; DeepL 644)', speech: LEGACY_SPEECH_PRIMARY },
  available23: { textCondition: TEXT_AVAILABLE_CONDITION, selection: PRIMARY_SELECTION_23, textSubtitle: 'Text: own valid cells (648; DeepL 644)', speech: CURRENT_SPEECH_PRIMARY },
  available25: { textCondition: TEXT_AVAILABLE_CONDITION, selection: PRIMARY_SELECTION_25, textSubtitle: 'Text: own valid cells (648; DeepL 644)', speech: CURRENT_SPEECH_PRIMARY },
} as const;
const LIMITATIONS_22 = [
  'The 15 systems of the preserved October snapshot (unified-15arm-astra-high-20261017-001) are carried without rejudging; seven text systems are appended from separate translation-only runs plus Astra high rejudge-from-run judgments.',
  'Eighteen judgments of the November additions first exhausted three attempts on HTTP 429 rate limits and were re-requested with --resume; every final judgment is status ok. Those transient rows stay in the private source runs and are listed in evidence/assembly-provenance.json (resolvedJudgeFailureHistoryOmitted), not in evidence/judge-failures.jsonl.',
  'Speech CER inputs are carried from the 15-system snapshot with only the run identity retargeted; the three direct-speech translations and judgments are identical to that snapshot.',
];
const LIMITATIONS_23 = [
  'The 19 text systems and the Qwen and Soniox direct-speech systems of the preserved 22-system snapshot (unified-22arm-astra-high-20261125-001) are carried without rejudging. Gemini 3.5 Live is replaced by a December re-collection and Gemini 4 Live is appended, both from translation run exp1-gemini-live-35-vs-4-20261203-002 plus Astra high rejudge-from-run judgments.',
  'The December Gemini Live client streams 3,000 ms of trailing silence per turn; the October Gemini 3.5 Live row preserved in the 22-system snapshot used 700 ms. The two Gemini 3.5 rows are different collections, not a replication.',
  'Two Gemini 4 Live cells produced no translation text in ten attempts and remain unresolved translation failures, excluded from every score. The source judge run also scored them as empty translations (25 penalty each) for sensitivity only; those judgments are listed in evidence/assembly-provenance.json, not in the canonical evidence.',
  'Speech CER inputs were recomputed with the existing offline reporter for all four direct-speech systems; the Qwen and Soniox measurements and selected rows equal the 22-system snapshot after run-identity retargeting.',
];
const LIMITATIONS_25 = [
  'The 23 systems of the preserved 23-system snapshot (unified-23arm-astra-high-20261204-001) are carried without rejudging. Inkling 2 Mini and Muse Ember 1.1 are appended from separate translation-only runs plus Astra high rejudge-from-run judgments (648 status-ok judgments each, no judge or translation failures).',
  'Muse Ember 1.1 ran on the OpenRouter free endpoint (meta/muse-ember-1.1:free) at reasoning effort minimal; the endpoint rejects disabled reasoning. Its published display name states both conditions; the source participant snapshot differs only in displayName (evidence/assembly-provenance.json displayNameOverrides).',
  'Speech CER inputs are carried from the 23-system snapshot with only the run identity retargeted; the four direct-speech translations and judgments are identical to that snapshot.',
];

export const SAVED_EXPERIMENTS = [
  {
    directory: '2026-10-astra-integrated-15-system', runId: 'unified-15arm-astra-high-20261017-001',
    expected: 9720, assessed: 9703, common: 631, historicalFailures: 22, unresolved: 17, benchmarkValid: false,
    sourceStatusExpected: 9720, provenanceFile: 'assembly-provenance.json', comparison: 'integrated', textPrimary: 'common', figure: 'column', importLimitations: [],
    participantIds: ['gemma4-e4b-qat-q4', 'milmmt-4b-native', 'gemma-4-26b-openrouter', 'google-cloud-translate-basic', 'deepl-api', 'papago-web', 'deepseek-v4-flash-0731-openrouter', 'gemini35-live-translate-two-voice', 'hymt2-7b-q4xl', 'gpt6-luna-openrouter', 'qwen38-live-translate-two-voice', 'soniox-translate-two-voice', 'deepseek-v4.1-flash-openrouter', 'claude-haiku-5.5-openrouter', INDEX_ID],
  },
  {
    directory: '2026-11-astra-integrated-22-system', runId: 'unified-22arm-astra-high-20261125-001',
    expected: 14256, assessed: 14239, common: 631, historicalFailures: 22, unresolved: 17, benchmarkValid: false,
    sourceStatusExpected: 14256, provenanceFile: 'assembly-provenance.json', comparison: 'integrated', textPrimary: 'available', figure: 'panel', importLimitations: LIMITATIONS_22,
    participantIds: ['gemma4-e4b-qat-q4', 'milmmt-4b-native', 'gemma-4-26b-openrouter', 'google-cloud-translate-basic', 'deepl-api', 'papago-web', 'deepseek-v4-flash-0731-openrouter', 'gemini35-live-translate-two-voice', 'hymt2-7b-q4xl', 'gpt6-luna-openrouter', 'qwen38-live-translate-two-voice', 'soniox-translate-two-voice', 'deepseek-v4.1-flash-openrouter', 'claude-haiku-5.5-openrouter', INDEX_ID, 'hymt2-1.8b-q4km-default', 'plamo3-translate-0.8b-q4km', 'vrcls-server', 'k-exaone-2.5-reasoning-low', 'hymt3-7b-q8', 'hymt3-1.8b-q8-default', 'plamo3-translate-2b-q4km'],
  },
  {
    directory: '2026-12-astra-integrated-23-system', runId: 'unified-23arm-astra-high-20261204-001',
    expected: 14904, assessed: 14893, common: 637, historicalFailures: 18, unresolved: 11, benchmarkValid: false,
    sourceStatusExpected: 14904, provenanceFile: 'assembly-provenance.json', comparison: 'integrated', textPrimary: 'available23', figure: 'panel', importLimitations: LIMITATIONS_23,
    participantIds: ['gemma4-e4b-qat-q4', 'milmmt-4b-native', 'gemma-4-26b-openrouter', 'google-cloud-translate-basic', 'deepl-api', 'papago-web', 'deepseek-v4-flash-0731-openrouter', 'gemini35-live-translate-two-voice', 'hymt2-7b-q4xl', 'gpt6-luna-openrouter', 'qwen38-live-translate-two-voice', 'soniox-translate-two-voice', 'deepseek-v4.1-flash-openrouter', 'claude-haiku-5.5-openrouter', INDEX_ID, 'hymt2-1.8b-q4km-default', 'plamo3-translate-0.8b-q4km', 'vrcls-server', 'k-exaone-2.5-reasoning-low', 'hymt3-7b-q8', 'hymt3-1.8b-q8-default', 'plamo3-translate-2b-q4km', GEMINI4_LIVE_ID],
  },
  {
    directory: '2026-12-astra-integrated-25-system', runId: 'unified-25arm-astra-high-20261209-001',
    expected: 16200, assessed: 16189, common: 637, historicalFailures: 18, unresolved: 11, benchmarkValid: false,
    sourceStatusExpected: 16200, provenanceFile: 'assembly-provenance.json', comparison: 'integrated', textPrimary: 'available25', figure: 'panel', importLimitations: LIMITATIONS_25,
    participantIds: ['gemma4-e4b-qat-q4', 'milmmt-4b-native', 'gemma-4-26b-openrouter', 'google-cloud-translate-basic', 'deepl-api', 'papago-web', 'deepseek-v4-flash-0731-openrouter', 'gemini35-live-translate-two-voice', 'hymt2-7b-q4xl', 'gpt6-luna-openrouter', 'qwen38-live-translate-two-voice', 'soniox-translate-two-voice', 'deepseek-v4.1-flash-openrouter', 'claude-haiku-5.5-openrouter', INDEX_ID, 'hymt2-1.8b-q4km-default', 'plamo3-translate-0.8b-q4km', 'vrcls-server', 'k-exaone-2.5-reasoning-low', 'hymt3-7b-q8', 'hymt3-1.8b-q8-default', 'plamo3-translate-2b-q4km', GEMINI4_LIVE_ID, 'inkling-2-mini-openrouter', 'muse-ember-1.1-free-openrouter-minimal'],
  },
  {
    directory: '2026-10-astra-fullstack-9-system', runId: 'fullstack-9arm-astra-high-20261008-001',
    expected: 5832, assessed: 5819, common: 635, historicalFailures: 13, unresolved: 13, benchmarkValid: false,
    sourceStatusExpected: 5819, provenanceFile: 'preparation.json', comparison: 'speech-input',
    participantIds: ['gpt6luna-none-asr-gemini35', 'gemma26b-asr-qwen06', 'gemma26b-asr-qwen17', 'gemma26b-asr-gemini35', 'gemma-asr-soniox-pure-stt-v5', 'luna-asr-soniox-pure-stt-v5', 'gemini35-live-translate-two-voice', 'qwen38-live-translate-two-voice', 'soniox-translate-two-voice'],
  },
  {
    directory: '2026-11-astra-fullstack-9-system', runId: 'fullstack-9arm-current-20261107-001',
    expected: 5832, assessed: 5832, common: 648, historicalFailures: 0, unresolved: 0, benchmarkValid: true,
    sourceStatusExpected: 5832, provenanceFile: 'assembly-provenance.json', comparison: 'all-cascades',
    participantIds: [...HISTORICAL_CASCADE_IDS, ...NEW_CASCADE_IDS],
  },
] as const;
const SELECTED_CASCADE_IDS = [...HISTORICAL_CASCADE_IDS.filter((id) => id !== 'gemma26b-asr-qwen06'), ...NEW_CASCADE_IDS];
const CASCADE_SOURCE = {
  directory: '2026-11-astra-fullstack-9-system', runId: 'fullstack-9arm-current-20261107-001', role: 'eight-selected-cascades',
  participantIds: SELECTED_CASCADE_IDS, expected: 5184, assessed: 5184, unresolved: 0,
} as const;
const COMPOSED_AVAILABLE_COMPARISON = 'Every saved status-ok judgment for each selected participant, retaining unequal direct-speech coverage.';
// Publication-owned compositions of bundled snapshots (Experiment 2). The last entry is the current one.
export const COMPOSED_EXPERIMENTS = [
  {
    directory: '2026-11-astra-fullstack-11-system', runId: 'fullstack-11arm-publication-20261107',
    expected: 7128, assessed: 7115, common: 635, historicalFailures: 13, unresolved: 13, benchmarkValid: false,
    comparison: 'composed-fullstack', provenanceFile: 'assembly-provenance.json',
    cascadeExpected: 5184, cascadeAssessed: 5184, directExpected: 1944, directAssessed: 1931,
    sources: [CASCADE_SOURCE, {
      directory: '2026-10-astra-fullstack-9-system', runId: 'fullstack-9arm-astra-high-20261008-001', role: 'three-unfiltered-direct-speech-systems',
      participantIds: LEGACY_SPEECH_IDS, expected: 1944, assessed: 1931, unresolved: 13,
    }],
    sourceRunIds: ['fullstack-9arm-current-20261107-001', 'fullstack-9arm-astra-high-20261008-001'],
    participantIds: [...SELECTED_CASCADE_IDS, ...LEGACY_SPEECH_IDS],
    directFailures: { 'gemini35-live-translate-two-voice': 8, 'qwen38-live-translate-two-voice': 0, 'soniox-translate-two-voice': 5 },
    selection: {
      participantIds: [...SELECTED_CASCADE_IDS, ...LEGACY_SPEECH_IDS], excludedParticipantIds: ['gemma26b-asr-qwen06'],
      cascades: 'Eight complete November cascades, excluding the Qwen3-ASR 0.6B cascade.',
      directSpeech: 'All saved October direct-speech cells, equivalent to Experiment 1 evidence; no CER or recognition filter.',
      primaryComparison: 'Identical source-language cells with status-ok judgments for all eleven systems.',
      availableComparison: COMPOSED_AVAILABLE_COMPARISON,
    },
    matrixDirect: LEGACY_MATRIX_DIRECT,
  },
  {
    directory: '2026-12-astra-fullstack-12-system', runId: 'fullstack-12arm-publication-20261204',
    expected: 7776, assessed: 7769, common: 641, historicalFailures: 7, unresolved: 7, benchmarkValid: false,
    comparison: 'composed-fullstack', provenanceFile: 'assembly-provenance.json',
    cascadeExpected: 5184, cascadeAssessed: 5184, directExpected: 2592, directAssessed: 2585,
    sources: [CASCADE_SOURCE, {
      directory: '2026-10-astra-fullstack-9-system', runId: 'fullstack-9arm-astra-high-20261008-001', role: 'two-unfiltered-direct-speech-systems',
      participantIds: ['qwen38-live-translate-two-voice', 'soniox-translate-two-voice'], expected: 1296, assessed: 1291, unresolved: 5,
    }, {
      directory: '2026-12-astra-integrated-23-system', runId: 'unified-23arm-astra-high-20261204-001', role: 'two-unfiltered-gemini-live-systems',
      participantIds: ['gemini35-live-translate-two-voice', GEMINI4_LIVE_ID], expected: 1296, assessed: 1294, unresolved: 2,
    }],
    sourceRunIds: ['fullstack-9arm-current-20261107-001', 'fullstack-9arm-astra-high-20261008-001', 'unified-23arm-astra-high-20261204-001'],
    participantIds: [...SELECTED_CASCADE_IDS, 'qwen38-live-translate-two-voice', 'soniox-translate-two-voice', 'gemini35-live-translate-two-voice', GEMINI4_LIVE_ID],
    directFailures: { 'gemini35-live-translate-two-voice': 0, 'qwen38-live-translate-two-voice': 0, 'soniox-translate-two-voice': 5, [GEMINI4_LIVE_ID]: 2 },
    selection: {
      participantIds: [...SELECTED_CASCADE_IDS, 'qwen38-live-translate-two-voice', 'soniox-translate-two-voice', 'gemini35-live-translate-two-voice', GEMINI4_LIVE_ID], excludedParticipantIds: ['gemma26b-asr-qwen06'],
      cascades: 'Eight complete November cascades, excluding the Qwen3-ASR 0.6B cascade.',
      directSpeech: 'All saved October Qwen and Soniox direct-speech cells, plus all saved December Gemini 3.5 and Gemini 4 Live cells from the 23-system Experiment 1 evidence; no CER or recognition filter. The October Gemini 3.5 Live collection is not used.',
      primaryComparison: 'Identical source-language cells with status-ok judgments for all twelve systems.',
      availableComparison: COMPOSED_AVAILABLE_COMPARISON,
    },
    matrixDirect: CURRENT_MATRIX_DIRECT,
  },
] as const;
type ImportedExperiment = typeof SAVED_EXPERIMENTS[number];
type ComposedExperiment = typeof COMPOSED_EXPERIMENTS[number];
type Experiment = ImportedExperiment | ComposedExperiment;
type ArtifactContents = ReadonlyMap<string, string | Buffer>;
type JsonObject = Record<string, unknown>;
interface Participant extends JsonObject {
  participantId: string; displayName: string; provider: string; providerModelId: string;
  promptFile?: string; promptFingerprintSha256?: string;
}
interface Manifest extends JsonObject {
  runId: string; datasetFingerprintSha256: string; promptVersion: string; promptFingerprintSha256: string;
  judgeModelId: string; judgeBackend: string; judgePromptSetId: string; judgePromptVersion: string;
  targetLanguages: TargetLanguageCode[]; participants: Participant[];
}
interface Sample {
  sampleId: string; contextTurnCount: number; speakerMode: string; contextExpectation: string; primaryPhenomenon: string;
  currentSource: { sourceText: string; speakerRole: string }; contextTurns: Array<{ sourceText: string; speakerRole: string }>;
}
interface CellRecord extends JsonObject {
  stable_key: string; source_id: string; target_language: TargetLanguageCode; participant_id: string; participant_model_id: string;
}
interface Translation extends CellRecord { source: string; translation: string }
interface RawJudge extends CellRecord { raw_judge_output: string }
interface Metric extends JsonObject { stable_key: string; provider: string; model: string; phase: string; latencyMs: number | null }
interface SavedExperimentInputs {
  manifest: Manifest; dataset: Sample[]; judges: NormalizedJudgeRecord[]; translations: Translation[];
  translationByKey: Map<string, Translation>; judgeByKey: Map<string, NormalizedJudgeRecord>;
  unresolved: CellRecord[]; translationMetrics: Metric[]; judgeMetrics: Metric[];
}
export interface FileMapping {
  source: string; local: string; sourceSha256: string; localSha256: string; sourceBytes: number; localBytes: number;
  transformation: 'byte-identical' | 'sanitized-json' | 'sanitized-jsonl';
}
export interface Provenance {
  schemaVersion: number; runId: string; mode: string; files: FileMapping[]; exclusions: string[]; limitations: string[];
}
interface AsrInputTurn {
  transcript: string; speakerRole: string; referenceTextSha256: string; audioSha256: string; audioRelativePath: string; turnIndex?: number;
}
interface AsrInput {
  sourceId: string; participantId: string; model: string; inputTextOrigin: string; judgeReferenceSource: string; speakerRoleSource: string;
  completeness: { status: string; expectedTurnCount: number; availableTurnCount: number; failedTurnCount: number; missingTurnCount: number };
  contextTurns: AsrInputTurn[]; currentSource: AsrInputTurn;
}
interface CascadeProvenance {
  runId: string; historicalComparisonRunId: string; datasetSha256: string; promptSha256: string; sampleCount: number;
  targetLanguages: string[]; participants: Participant[]; candidates: Array<{ participantId: string; source: keyof typeof ASR_SOURCES }>;
  judge: { backend: string; model: string; reasoningEffort: string; promptSetId: string; assetsSha256: string };
  sources: Record<keyof typeof ASR_SOURCES, {
    runId: string; directory: string; participantId: string; model: string; manifestSha256: string; translationInputsSha256: string;
    datasetSha256: string; audioManifestSha256: string; collectorSha256: string; asrRuntimeFingerprint: string; asrRuntime: JsonObject; reusePolicy?: string;
  }>;
  policy: { rendering: string; emptyTranscripts: string; judgeReference: string; latency: string };
}

export interface CurrentCerSelectionCell {
  translated?: boolean;
  translationFailed?: boolean;
  recognition?: string;
  currentCer?: number | null;
  judgeStatus?: string;
}
interface AudioCerCell extends CurrentCerSelectionCell {
  sourceId: string; language: TargetLanguageCode; stableKey: string;
  contextCer: number | null; penalty: number | null;
}
interface AudioCerReport {
  runId: string; datasetFingerprintSha256: string; judge: { modelId: string; backend: string };
  participants: Array<{
    participantId: string; cells: AudioCerCell[];
    currentCleanLe5Inclusive: { judgedOkCells: number; meanPenalty: number };
  }>;
}
interface SelectedAudioCell extends CellRecord {
  run_id: string; current_reference: string; current_transcript: string;
  current_cer: number; context_cer: number | null; translation: string;
  judge_model_id: string; penalty: number; context_behavior: NormalizedJudgeRecord['context_behavior'];
  errors: NormalizedJudgeRecord['errors'];
}

export function isCurrentCerPrimaryCell(cell: CurrentCerSelectionCell): boolean {
  return cell.recognition === 'available'
    && cell.translated === true && cell.translationFailed === false && cell.judgeStatus === 'ok'
    && typeof cell.currentCer === 'number' && Number.isFinite(cell.currentCer)
    && cell.currentCer >= 0 && cell.currentCer <= 0.05;
}

// The saved source report specifies trim-only Unicode codepoints, not UTF-16 code units.
export function computeTrimmedCodepointCer(reference: string, transcript: string): number | null {
  const expected = Array.from(reference.trim());
  if (expected.length === 0) return null;
  const recognized = Array.from(transcript.trim());
  const distances = Array.from({ length: recognized.length + 1 }, (_, index) => index);
  for (let row = 1; row <= expected.length; row += 1) {
    let diagonal = distances[0];
    distances[0] = row;
    for (let column = 1; column <= recognized.length; column += 1) {
      const above = distances[column];
      distances[column] = Math.min(above + 1, distances[column - 1] + 1, diagonal + (expected[row - 1] === recognized[column - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return distances[recognized.length] / expected.length;
}

export const jsonText = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;
export const jsonlText = (rows: readonly unknown[]): string => rows.length ? `${rows.map((row) => JSON.stringify(row)).join('\n')}\n` : '';
export const sha256 = (value: string | Buffer): string => createHash('sha256').update(value).digest('hex');
const slash = (value: string): string => value.replaceAll('\\', '/');
export const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) as T;
export const readRows = <T>(file: string): T[] => readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line) as T);

export function writeChanged(file: string, contents: string | Buffer): void {
  const bytes = typeof contents === 'string' ? Buffer.from(contents, 'utf8') : contents;
  if (existsSync(file) && readFileSync(file).equals(bytes)) return;
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, bytes);
}

export function inside(root: string, relative: string): string {
  assert(!relative.includes('\\') && !path.isAbsolute(relative), `Not a relative public path: ${relative}`);
  const resolved = path.resolve(root, relative);
  const remainder = path.relative(root, resolved);
  assert(remainder !== '' && !remainder.startsWith('..') && !path.isAbsolute(remainder), `Path escapes root: ${relative}`);
  return resolved;
}

// No private originals (including compressed originals) enter the public tree.
const MACHINE_PATH = /\b[A-Za-z]:[\\/](?:[^\s\n\r"<>|])*|\/(?:Users|home)\/[^\s\n\r"<>|]*/g;
const SECRET = /\b(?:AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z_-]{20,}|Bearer [0-9A-Za-z._-]{20,})|BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/;
const OMIT_FIELDS: Record<string, true> = { credentialProbes: true, vertexProject: true, vertexRegion: true, llamaCppServerUrl: true, excludedByUser: true };

function sanitize(value: unknown): unknown {
  if (typeof value === 'string') return value.replace(MACHINE_PATH, (original) => {
    const normalized = slash(original);
    for (const [marker, label] of [['/prompt-ab-tester/', 'source-repository/'], ['/puripuly_heart/', 'production-app/']] as const) {
      const offset = normalized.indexOf(marker);
      if (offset >= 0) return label + normalized.slice(offset + marker.length);
    }
    return `external/${normalized.split('/').at(-1)}`;
  });
  if (Array.isArray(value)) return value.map(sanitize);
  if (value !== null && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([key]) => !OMIT_FIELDS[key]).map(([key, item]) => [sanitize(key) as string, sanitize(item)]));
  return value;
}

export function copyEvidence(sourceRoot: string, experimentRoot: string, source: string, local: string, files: FileMapping[]): void {
  const bytes = readFileSync(inside(sourceRoot, source));
  let localBytes = bytes;
  let transformation: FileMapping['transformation'] = 'byte-identical';
  if (/\.jsonl?$/.test(source)) {
    const text = bytes.toString('utf8').replace(/^\uFEFF/, '');
    const isLines = source.endsWith('.jsonl');
    const original: unknown = isLines ? text.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line)) : JSON.parse(text);
    const sanitized = sanitize(original);
    if (JSON.stringify(sanitized) !== JSON.stringify(original)) {
      transformation = isLines ? 'sanitized-jsonl' : 'sanitized-json';
      localBytes = Buffer.from(isLines ? jsonlText(sanitized as unknown[]) : jsonText(sanitized));
    }
  }
  assert(!SECRET.test(localBytes.toString('utf8')), `Refusing sensitive-looking evidence: ${source}`);
  assert(!MACHINE_PATH.test(localBytes.toString('utf8')), `Unredacted machine path in ${source}`);
  MACHINE_PATH.lastIndex = 0;
  writeChanged(inside(experimentRoot, local), localBytes);
  files.push({ source, local, sourceSha256: sha256(bytes), localSha256: sha256(localBytes), sourceBytes: bytes.length, localBytes: localBytes.length, transformation });
}

function snapshotPrompts(sourceRoot: string, experimentRoot: string, manifest: Manifest, files: FileMapping[]): void {
  for (const file of JUDGE_FILES) copyEvidence(sourceRoot, experimentRoot, `data/judge-prompts/${JUDGE_PROMPT}/${file}`, `inputs/judge-prompts/${JUDGE_PROMPT}/${file}`, files);
  const names = new Set([manifest.promptVersion, ...manifest.participants.filter((row) => row.participantId !== INDEX_ID && row.promptFile).map((row) => slash(row.promptFile!).split('/').at(-1)!)]);
  for (const name of [...names].sort()) copyEvidence(sourceRoot, experimentRoot, `data/prompts/${name}`, `inputs/prompts/${name}`, files);
  if (!manifest.participants.some((row) => row.participantId === INDEX_ID)) return;
  const preparation = `output/${PREPARE_RUN}`;
  const provenance = readJson<{ assets: Array<{ snapshot: string; sha256: string }> }>(inside(sourceRoot, `${preparation}/provenance.json`));
  copyEvidence(sourceRoot, experimentRoot, `${preparation}/provenance.json`, 'evidence/index-production/provenance.json', files);
  copyEvidence(sourceRoot, experimentRoot, `${preparation}/requests.jsonl`, 'evidence/index-production/requests.jsonl', files);
  for (const asset of provenance.assets) {
    const source = slash(asset.snapshot);
    assert(source.startsWith(`${preparation}/prompts/`), `Unexpected frozen production asset: ${source}`);
    assert.equal(sha256(readFileSync(inside(sourceRoot, source))), asset.sha256, `Frozen production prompt changed: ${source}`);
    copyEvidence(sourceRoot, experimentRoot, source, `evidence/index-production/${source.slice(preparation.length + 1)}`, files);
  }
}

export function importSavedExperiments(projectRoot: string, sourceRoot: string): void {
  assert(path.resolve(sourceRoot) !== path.resolve(projectRoot), 'Source repository must be separate from publication repository');
  for (const experiment of SAVED_EXPERIMENTS) {
    const root = path.join(projectRoot, 'experiments', experiment.directory);
    const source = `output/${experiment.runId}`;
    const previous = existsSync(path.join(root, 'import-provenance.json')) ? readJson<Provenance>(path.join(root, 'import-provenance.json')).files : [];
    const files: FileMapping[] = [];
    const manifest = readJson<Manifest>(inside(sourceRoot, `${source}/manifest.json`));
    assert.equal(manifest.runId, experiment.runId);
    copyEvidence(sourceRoot, root, `${source}/manifest.json`, 'manifest.json', files);
    copyEvidence(sourceRoot, root, 'data/datasets/gemba-mqm-context-v1/runtime.json', 'inputs/runtime.json', files);
    for (const name of CORE_ARTIFACTS) copyEvidence(sourceRoot, root, `${source}/${name}`, `evidence/${name}`, files);
    for (const name of ['assembly-provenance.json', 'preparation.json', 'diagnostics-provenance.json', 'input-fingerprints.json', 'verification.json', 'completion.json']) {
      if (existsSync(inside(sourceRoot, `${source}/${name}`))) copyEvidence(sourceRoot, root, `${source}/${name}`, `evidence/${name}`, files);
    }
    if (experiment.comparison === 'all-cascades') {
      copyEvidence(sourceRoot, root, `${source}/experiment-summary.json`, 'evidence/experiment-summary.json', files);
      for (const entry of CURRENT_CASCADE_EVIDENCE) copyEvidence(sourceRoot, root, entry.source, entry.local, files);
    }
    for (const entry of readdirSync(inside(sourceRoot, `${source}/reports`), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      assert(entry.isFile() && /\.jsonl?$/.test(entry.name), `Unexpected source report (review allowlist): ${entry.name}`);
      copyEvidence(sourceRoot, root, `${source}/reports/${entry.name}`, `evidence/source-reports/${entry.name}`, files);
    }
    snapshotPrompts(sourceRoot, root, manifest, files);
    const imported = new Set(files.map((entry) => entry.local));
    for (const entry of previous) if (!imported.has(entry.local)) rmSync(inside(root, entry.local), { force: true });
    const provenance: Provenance = {
      schemaVersion: 1, runId: experiment.runId, mode: 'offline-saved-artifact-publication', files: files.sort((a, b) => a.local.localeCompare(b.local)),
      exclusions: ['Provider raw payloads and translation-provider-details.jsonl', 'Console logs, launch scripts, OAuth/credentials, local server URLs and project/region identifiers', 'Source harness and model/ASR/TTS binaries or audio waveforms'],
      limitations: ['Exact source bytes are retained except explicitly mapped sanitized JSON/JSONL. Original source hashes for transformed files cannot be independently reconstructed without the private source; local hashes remain verifiable.', 'Source input-fingerprint/lineage hashes are historical claims, not a claim that every upstream run is bundled.', 'Rebuild recomputes saved MQM summaries/intersections, not translation, model judgment, ASR inference, or fresh end-to-end latency.', ...(experiment.comparison === 'speech-input' ? ['Source run-status.totalExpected=5819 is a legacy available-translation counter. The independently enumerated full grid is 5832, corroborated by preparation.expectedCells and fullstack-comparison.status.expectedSlots.', 'Source verification.json is a historical pre-flight check (liveRunNotYetStarted), not final completion. completion.json records benchmark/report exit codes; final imported normalized judgments and reports establish observed coverage.', 'The three direct-speech systems reuse the same saved translations and Astra judgments as the integrated experiment; they are not independent replications.'] : [])],
    };
    if ('importLimitations' in experiment) provenance.limitations.push(...experiment.importLimitations);
    if (experiment.comparison === 'all-cascades') provenance.limitations.push(
      'Six historical cascades retain 3888 saved Astra scores without rejudging; the old judge audit was skipped at the user request. Only the three added arms have 1944 new translations/judgments.',
      'Saved Fun Q8_0 and Gemini transcript inputs and runtime/model provenance are bundled; raw ASR/provider payloads, binaries and audio are excluded. Gemini recognition is a reused September snapshot, not a new cloud ASR run.',
      'ASR decode and MT-request latency are separate source measurements, not measured integrated ASR-to-MT latency. Source summary MT percentiles use R7 interpolation; rebuilt metric-capture percentiles use nearest-rank.',
    );
    writeChanged(path.join(root, 'import-provenance.json'), jsonText(provenance));
  }
  rebuildSavedExperiments(projectRoot);
}

function uniqueRows<T extends { stable_key: string }>(rows: T[], label: string): Map<string, T> {
  const result = new Map(rows.map((row) => [row.stable_key, row]));
  assert.equal(result.size, rows.length, `Duplicate stable key in ${label}`);
  return result;
}

function validateInputs(root: string, experiment: Experiment, artifacts?: ArtifactContents): SavedExperimentInputs {
  const inputText = (relative: string): string => {
    if (!artifacts) return readFileSync(inside(root, relative), 'utf8');
    const contents = artifacts.get(relative);
    assert(contents !== undefined, `Missing assembled input: ${relative}`);
    return contents.toString();
  };
  const inputJson = <T>(relative: string): T => JSON.parse(inputText(relative).replace(/^\uFEFF/, '')) as T;
  const inputRows = <T>(relative: string): T[] => inputText(relative).replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line) as T);
  const manifest = inputJson<Manifest>('manifest.json');
  assert.equal(manifest.runId, experiment.runId);
  assert.equal(manifest.datasetFingerprintSha256, DATASET_SHA256);
  assert.equal(sha256(inputText('inputs/runtime.json')), DATASET_SHA256);
  assert.equal(manifest.judgeModelId, JUDGE_MODEL);
  assert.equal(manifest.judgeBackend, 'codex-oauth');
  assert.equal(manifest.judgePromptSetId, JUDGE_PROMPT);
  assert.equal(manifest.judgePromptVersion, JUDGE_PROMPT);
  assert.equal(manifest.promptFingerprintSha256, BASE_PROMPT_SHA256);
  assert.deepEqual(manifest.targetLanguages, LANGUAGE_CODES);
  assert.deepEqual(manifest.participants.map((row) => row.participantId), [...experiment.participantIds]);
  const dataset = inputJson<Sample[]>('inputs/runtime.json');
  assert.equal(dataset.length, 216);
  const samples = new Map(dataset.map((sample) => [sample.sampleId, sample]));
  assert.equal(samples.size, 216);
  const participants = new Map(manifest.participants.map((participant) => [participant.participantId, participant]));
  assert.equal(sha256(inputText(`inputs/prompts/${manifest.promptVersion}`)), manifest.promptFingerprintSha256);
  for (const participant of manifest.participants) {
    if (!participant.promptFile) continue;
    const name = slash(participant.promptFile).split('/').at(-1)!;
    const promptPath = participant.participantId === INDEX_ID ? `evidence/index-production/prompts/${name}` : `inputs/prompts/${name}`;
    assert.equal(sha256(inputText(promptPath)), participant.promptFingerprintSha256, `Prompt identity: ${participant.participantId}`);
  }
  const expected = new Set(dataset.flatMap((sample) => LANGUAGE_CODES.flatMap((language) => manifest.participants.map((participant) => `${experiment.runId}::${sample.sampleId}::${language}::${participant.participantId}`))));
  assert.equal(expected.size, experiment.expected);
  const translations = inputRows<Translation>('evidence/translations.jsonl');
  const judges = inputRows<NormalizedJudgeRecord>('evidence/judge-normalized.jsonl');
  const raw = inputRows<RawJudge>('evidence/judge-raw.jsonl');
  const failures = inputRows<CellRecord>('evidence/translation-failures.jsonl');
  const translationByKey = uniqueRows(translations, 'translations');
  const judgeByKey = uniqueRows(judges, 'normalized judges');
  const rawByKey = uniqueRows(raw, 'raw judges');
  assert.equal(translations.length, experiment.assessed);
  assert.equal(judges.length, experiment.assessed);
  assert.equal(raw.length, experiment.assessed);
  assert.equal(failures.length, experiment.historicalFailures);
  assert.equal(inputRows('evidence/judge-failures.jsonl').length, 0);
  for (const record of [...translations, ...judges, ...raw, ...failures]) {
    assert(expected.has(record.stable_key), `Unexpected cell ${record.stable_key}`);
    assert.equal(record.stable_key, `${experiment.runId}::${record.source_id}::${record.target_language}::${record.participant_id}`);
    assert.equal(record.participant_model_id, participants.get(record.participant_id)?.providerModelId);
  }
  const metadata = [['context_turn_count', 'contextTurnCount'], ['speaker_mode', 'speakerMode'], ['context_expectation', 'contextExpectation'], ['primary_phenomenon', 'primaryPhenomenon']] as const;
  for (const record of translations) {
    const sample = samples.get(record.source_id)!;
    assert.equal(record.source, sample.currentSource.sourceText, `Source mismatch: ${record.stable_key}`);
    assert(typeof record.translation === 'string' && record.translation.trim().length > 0);
    for (const [rowKey, sampleKey] of metadata) assert.equal(record[rowKey], sample[sampleKey]);
  }
  for (const judge of judges) {
    assert(translationByKey.has(judge.stable_key));
    assert.equal(judge.run_id, experiment.runId);
    assert.equal(judge.status, 'ok');
    assert.equal(judge.judge_model_id, JUDGE_MODEL);
    const sample = samples.get(judge.source_id)!;
    for (const [rowKey, sampleKey] of metadata) assert.equal(judge[rowKey], sample[sampleKey]);
    assert(judge.summary);
    assert(judge.errors.every((error) => ['minor', 'major', 'critical'].includes(error.severity)));
    const counts = countBySeverity(judge.errors);
    assert.equal(judge.summary.total_penalty, computePenalty(judge.errors));
    assert.equal(judge.summary.minor_count, counts.minor);
    assert.equal(judge.summary.major_count, counts.major);
    assert.equal(judge.summary.critical_count, counts.critical);
    assert.equal(judge.summary.has_no_error, judge.errors.length === 0);
    assert.equal(rawByKey.get(judge.stable_key)?.raw_judge_output, judge.raw_judge_output);
    const compact = JSON.parse(judge.raw_judge_output) as { b: string; e: Array<[string, string, string | null]> };
    assert.equal(compact.b, judge.context_behavior);
    assert.deepEqual(compact.e, judge.errors.map((error) => [error.severity, error.class, error.target_span_text]));
  }
  const unresolved = [...new Map(failures.filter((row) => !translationByKey.has(row.stable_key)).map((row) => [row.stable_key, row])).values()];
  assert.equal(unresolved.length, experiment.unresolved);
  assert.deepEqual(new Set([...translationByKey.keys(), ...unresolved.map((row) => row.stable_key)]), expected);
  if (experiment.comparison !== 'composed-fullstack') {
    const sourceStatus = inputJson<JsonObject>('evidence/source-reports/run-status.json');
    for (const [key, value] of Object.entries({ benchmarkValid: experiment.benchmarkValid, totalExpected: experiment.sourceStatusExpected, totalNormalized: experiment.assessed, commonCellCount: experiment.common, translationFailureHistoricalCount: experiment.historicalFailures, translationFailureUnresolvedCount: experiment.unresolved })) assert.equal(sourceStatus[key], value, `Source status: ${key}`);
  } else {
    uniqueRows(failures, 'assembled translation failures');
    assert.equal(translations.filter((row) => !SPEECH_IDS[row.participant_id]).length, experiment.cascadeAssessed);
    assert.equal(translations.filter((row) => SPEECH_IDS[row.participant_id]).length, experiment.directAssessed);
    assert.deepEqual(Object.fromEntries(Object.keys(experiment.directFailures).map((id) => [id, failures.filter((row) => row.participant_id === id).length])), experiment.directFailures);
    for (const row of [...translations, ...judges, ...raw, ...failures]) {
      assert.equal(row.run_id, experiment.runId);
      assert('extraction_lineage' in row && row.extraction_lineage, `Missing publication extraction lineage: ${row.stable_key}`);
    }
  }
  if (experiment.comparison === 'speech-input') {
    const preparation = readJson<JsonObject>(path.join(root, 'evidence/preparation.json'));
    for (const [key, value] of Object.entries({ runId: experiment.runId, expectedCells: expected.size, existingTranslationCells: translations.length, existingTranslationFailures: failures.length, reusedDirectSpeechJudgeScores: 1931, plannedJudgeCells: 3888 })) assert.equal(preparation[key], value, `Source preparation: ${key}`);
    assert.deepEqual(preparation.participantIds, [...experiment.participantIds]);
    const comparison = readJson<{ runId: string; status: JsonObject; sameAudioDiagnostics: JsonObject }>(path.join(root, 'evidence/source-reports/fullstack-comparison.json'));
    assert.equal(comparison.runId, experiment.runId);
    for (const [key, value] of Object.entries({ expectedSlots: expected.size, preservedTranslations: translations.length, unresolvedTranslationFailures: unresolved.length, successfulNewCascadeJudges: 3888, failedNewCascadeJudges: 0, missingNewCascadeJudges: 0, allPreservedTranslationsJudgedSuccessfully: true, fullExpectedGridSuccessful: false })) assert.equal(comparison.status[key], value, `Source fullstack comparison: ${key}`);
    assert.equal(comparison.sameAudioDiagnostics.sharedTranslatedCells, experiment.common);
    const completion = readJson<JsonObject>(path.join(root, 'evidence/completion.json'));
    assert.equal(completion.runId, experiment.runId);
    assert.equal(completion.benchmarkExitCode, 0);
    assert.equal(completion.reportExitCode, 0);
  }
  const translationMetrics = inputRows<Metric>('evidence/translation-metrics.jsonl');
  const judgeMetrics = inputRows<Metric>('evidence/judge-metrics.jsonl');
  for (const [phase, rows] of [['translation', translationMetrics], ['judge', judgeMetrics]] as const) {
    uniqueRows(rows, `${phase} metrics`);
    for (const row of rows) {
      assert(judgeByKey.has(row.stable_key), `Metric without assessed cell: ${row.stable_key}`);
      assert.equal(row.phase, phase);
      if (phase === 'judge') { assert.equal(row.provider, 'codex-oauth'); assert.equal(row.model, JUDGE_MODEL); }
      assert(row.latencyMs === null || (Number.isFinite(row.latencyMs) && row.latencyMs >= 0));
      if (experiment.comparison === 'composed-fullstack') {
        assert.equal(row.run_id, experiment.runId);
        assert(row.extraction_lineage, `Missing publication metric lineage: ${row.stable_key}`);
      }
    }
  }
  assert.equal(judgeMetrics.length, experiment.assessed);
  if (participants.has(INDEX_ID)) validateProductionRequests(root, dataset);
  return { manifest, dataset, judges, translations, translationByKey, judgeByKey, unresolved, translationMetrics, judgeMetrics };
}

function validateCurrentCascades(root: string, experiment: Experiment, data: SavedExperimentInputs, reports: BenchmarkReports) {
  const summary = readJson<JsonObject & {
    judge: CascadeProvenance['judge']; ranking: Array<CommonCellLeaderboardRow & { rank: number }>;
    newCandidates: Array<Participant & { expectedCells: number; successfulTranslations: number; successfulJudgments: number; meanMqmPenalty: number; rankAmongNine: number; byLanguage: Record<string, JsonObject> }>;
    asrRecognition: { model: string; successfulTurns: number; currentMeanCer: number; overallMeanCer: number; decodeLatency: unknown };
  }>(path.join(root, 'evidence/experiment-summary.json'));
  for (const [key, value] of Object.entries({
    runId: experiment.runId, mergedRunId: experiment.runId, benchmarkValid: true, participants: 9,
    expectedCells: experiment.expected, assessedCells: data.judges.length, commonCells: experiment.common,
    unresolvedTranslationFailures: 0, newApiCallsDuringAssembly: 0, newRunId: CURRENT_CASCADE_RUN,
    asrRunId: ASR_SOURCES.local.runId, oldJudgeAuditSkippedAtUserRequest: true, oldScoresReusedWithoutRejudging: 3888,
    newCloudAsrCalls: 0, newTranslationCount: 1944, newSuccessfulJudgmentCount: 1944, newTranslationFailures: 0, newJudgeFailures: 0,
  })) assert.equal(summary[key], value, `Source experiment summary: ${key}`);
  assert(data.manifest.participants.every((participant) => CASCADE_IDS[participant.participantId] && !SPEECH_IDS[participant.participantId]));
  const status = readJson<JsonObject>(path.join(root, 'evidence/source-reports/run-status.json'));
  assert.equal(status.unjudgedTranslationCount, 0);
  assert.deepEqual(status.unjudgedParticipantIds, []);
  assert.deepEqual(status.commonCellParticipantIds, [...experiment.participantIds]);
  const assembly = readJson<JsonObject & { sourceRuns: Array<JsonObject & { artifactSha256: Record<string, string> }> }>(path.join(root, 'evidence/assembly-provenance.json'));
  for (const [key, value] of Object.entries({
    runId: experiment.runId, judgeReasoningEffort: 'high', forkFromRun: false, resume: false, allowUnjudged: false,
    carriedTranslationCount: 3888, carriedJudgeCount: 3888, carriedHistoricalTranslationFailureCount: 0,
    carriedUnresolvedTranslationCount: 0, carriedFailedJudgeCount: 0, reusedTranslationCount: 5832, reusedJudgeCount: 5832,
    unjudgedTranslationCount: 0, historicalTranslationFailureCount: 0, unresolvedTranslationCount: 0, failedJudgeCount: 0, newApiCallCount: 0,
  })) assert.equal(assembly[key], value, `Source assembly: ${key}`);
  assert.equal(assembly.sourceRuns.length, 2);
  for (const [index, runId] of [HISTORICAL_CASCADE_RUN, CURRENT_CASCADE_RUN].entries()) {
    const source = assembly.sourceRuns[index];
    assert(source);
    for (const [key, value] of Object.entries({ runId, role: index === 0 ? 'base' : 'source', benchmarkValid: true, translationCount: index === 0 ? 3888 : 1944, historicalTranslationFailureCount: 0, unresolvedTranslationCount: 0, failedJudgeCount: 0 })) assert.equal(source[key], value, `Assembly source ${runId}: ${key}`);
    for (const file of CORE_ARTIFACTS) assert(/^[a-f0-9]{64}$/.test(source.artifactSha256[file]), `Missing source artifact hash: ${runId}/${file}`);
  }
  const provenance = readJson<CascadeProvenance>(path.join(root, 'evidence/new-cascades/fullstack-provenance.json'));
  assert.equal(provenance.runId, CURRENT_CASCADE_RUN);
  assert.equal(provenance.historicalComparisonRunId, HISTORICAL_CASCADE_RUN);
  assert.equal(provenance.datasetSha256, DATASET_SHA256);
  assert.equal(provenance.promptSha256, BASE_PROMPT_SHA256);
  assert.equal(provenance.sampleCount, data.dataset.length);
  assert.deepEqual(provenance.targetLanguages, LANGUAGE_CODES);
  const newParticipants = data.manifest.participants.filter((participant) => (NEW_CASCADE_IDS as readonly string[]).includes(participant.participantId));
  assert.deepEqual(provenance.participants, newParticipants);
  assert.deepEqual(provenance.candidates, NEW_CASCADE_IDS.map((participantId) => ({ participantId, source: participantId === 'index35b-asr-gemini35' ? 'gemini' : 'local' })));
  assert.deepEqual(provenance.judge, { backend: 'codex-oauth', model: JUDGE_MODEL, reasoningEffort: 'high', promptSetId: JUDGE_PROMPT, assetsSha256: '1a558a309e9f4ac01c5e07ea890e1c9c0b99752c5b087043d066ef0cbaca77a1' });
  assert.deepEqual(summary.judge, provenance.judge);
  assert.deepEqual(provenance.policy, { rendering: 'asr-current-plus-all-ordered-context-v1', emptyTranscripts: 'preserve-exactly-no-reference-fallback', judgeReference: 'canonical-runtime-dataset-unchanged', latency: 'MT-only; saved ASR latency remains in source transcripts' });
  const imported = readJson<Provenance>(path.join(root, 'import-provenance.json'));
  const sourceHash = (local: string): string => {
    const mapping = imported.files.find((file) => file.local === local);
    assert(mapping, `Missing source hash mapping: ${local}`);
    return mapping.sourceSha256;
  };
  const newManifest = readJson<Manifest>(path.join(root, 'evidence/new-cascades/manifest.json'));
  assert.equal(newManifest.runId, CURRENT_CASCADE_RUN);
  assert.deepEqual(newManifest.participants, newParticipants);
  for (const field of ['datasetFingerprintSha256', 'promptVersion', 'promptFingerprintSha256', 'judgeBackend', 'judgeModelId', 'judgePromptVersion', 'judgePromptSetId', 'targetLanguages'] as const) assert.deepEqual(newManifest[field], data.manifest[field], `New cascade manifest identity: ${field}`);
  assert.equal(assembly.sourceRuns[1]?.manifestSha256, sourceHash('evidence/new-cascades/manifest.json'));
  assert.deepEqual(summary.newCandidates.map((candidate) => candidate.participantId), [...NEW_CASCADE_IDS]);
  for (const candidate of summary.newCandidates) {
    const participant = newParticipants.find((row) => row.participantId === candidate.participantId)!;
    for (const field of ['displayName', 'provider', 'providerModelId'] as const) assert.equal(candidate[field], participant[field]);
    assert.equal(candidate.expectedCells, 648);
    assert.equal(candidate.successfulTranslations, data.translations.filter((row) => row.participant_id === candidate.participantId).length);
    assert.equal(candidate.successfulJudgments, data.judges.filter((row) => row.participant_id === candidate.participantId).length);
    const ranking = summary.ranking.find((row) => row.participant_id === candidate.participantId)!;
    assert.equal(candidate.meanMqmPenalty, ranking.mean_penalty);
    assert.equal(candidate.rankAmongNine, ranking.rank);
    for (const language of LANGUAGE_CODES) assert.deepEqual(candidate.byLanguage[language], reports.byLanguage[language].leaderboard.find((row) => row.participant_id === candidate.participantId));
    assert.equal(data.translationMetrics.filter((row) => row.stable_key.endsWith(`::${candidate.participantId}`)).length, 648);
  }
  let currentCerSum = 0;
  let overallCerSum = 0;
  for (const [name, expected] of Object.entries(ASR_SOURCES)) {
    const source = provenance.sources[name as keyof typeof ASR_SOURCES];
    for (const field of ['runId', 'participantId', 'model'] as const) assert.equal(source[field], expected[field], `ASR source ${name}: ${field}`);
    assert.equal(source.directory, `output/${expected.runId}`);
    assert.equal(source.datasetSha256, DATASET_SHA256);
    assert.equal(source.audioManifestSha256, '98779efb78936b92c4b03ab7bb3feb66f0d9124da459bfb24488f0a74c03225f');
    assert.equal(source.manifestSha256, sourceHash(`inputs/asr/${name}/manifest.json`));
    assert.equal(source.translationInputsSha256, sourceHash(`inputs/asr/${name}/translation-inputs.jsonl`));
    const manifest = readJson<{
      runId: string; provenance: { datasetSha256: string; assetManifestSha256: string; collectorSha256: string; asrRuntimeFingerprint: string; asrRuntime: JsonObject };
      inputAssets: Array<{ audioRelativePath: string; audioSha256: string; referenceText: string; referenceTextSha256: string; speakerRole: string }>;
    }>(path.join(root, `inputs/asr/${name}/manifest.json`));
    assert.equal(manifest.runId, expected.runId);
    assert.equal(manifest.provenance.datasetSha256, DATASET_SHA256);
    assert.equal(manifest.provenance.assetManifestSha256, source.audioManifestSha256);
    assert.equal(manifest.provenance.collectorSha256, source.collectorSha256);
    assert.equal(manifest.provenance.asrRuntimeFingerprint, source.asrRuntimeFingerprint);
    assert.equal(source.asrRuntime.fingerprint, source.asrRuntimeFingerprint);
    assert.deepEqual(manifest.provenance.asrRuntime, source.asrRuntime);
    if (name === 'local') {
      assert(Array.isArray(source.asrRuntime.models));
      const model = (source.asrRuntime.models as JsonObject[]).find((row) => row.participantId === source.participantId);
      assert(model);
      assert.equal(model.model, ASR_SOURCES.local.model);
      assert.equal(model.backend, 'puripuly-local-cpp-transcribe.cpp-cpu');
      const details = model.details as { runtimeConfig: { quantization: string; languageHint: string; sampleRateHz: number }; worker: { contractVersion: number } };
      assert.equal(details.runtimeConfig.quantization, 'Q8_0');
      assert.equal(details.runtimeConfig.languageHint, 'ko');
      assert.equal(details.runtimeConfig.sampleRateHz, 16000);
      assert.equal(details.worker.contractVersion, 3);
    }
    const assets = new Map(manifest.inputAssets.map((asset) => [asset.audioRelativePath, asset]));
    const rows = readRows<AsrInput>(path.join(root, `inputs/asr/${name}/translation-inputs.jsonl`)).filter((row) => row.participantId === expected.participantId);
    const inputs = new Map(rows.map((row) => [row.sourceId, row]));
    assert.equal(rows.length, 216);
    assert.equal(inputs.size, 216);
    for (const sample of data.dataset) {
      const input = inputs.get(sample.sampleId);
      assert(input, `Missing saved ${name} transcript input: ${sample.sampleId}`);
      assert.equal(input.model, expected.model);
      assert.equal(input.inputTextOrigin, 'asr-transcript');
      assert.equal(input.judgeReferenceSource, 'canonical-runtime-dataset-unchanged');
      assert.equal(input.speakerRoleSource, 'runtime-dataset-metadata-not-diarization');
      assert.deepEqual(input.completeness, { status: 'complete', expectedTurnCount: sample.contextTurns.length + 1, availableTurnCount: sample.contextTurns.length + 1, failedTurnCount: 0, missingTurnCount: 0 });
      assert.equal(input.contextTurns.length, sample.contextTurns.length);
      const turns = [...input.contextTurns, input.currentSource];
      const references = [...sample.contextTurns, sample.currentSource];
      for (const [index, turn] of turns.entries()) {
        const reference = references[index]!;
        assert.equal(typeof turn.transcript, 'string'); // Empty recognition stays empty; never substitute the reference.
        assert.equal(turn.speakerRole, reference.speakerRole);
        assert.equal(turn.referenceTextSha256, sha256(reference.sourceText));
        if (index < sample.contextTurns.length) assert.equal(turn.turnIndex, index);
        const asset = assets.get(turn.audioRelativePath);
        assert(asset, `Missing frozen audio identity: ${turn.audioRelativePath}`);
        assert.equal(turn.audioSha256, asset.audioSha256);
        assert.equal(turn.referenceTextSha256, asset.referenceTextSha256);
        assert.equal(reference.sourceText, asset.referenceText);
        if (name === 'local') {
          const cer = computeTrimmedCodepointCer(reference.sourceText, turn.transcript);
          assert(cer !== null);
          overallCerSum += cer;
          if (index === sample.contextTurns.length) currentCerSum += cer;
        }
      }
    }
  }
  assert.equal(provenance.sources.gemini.reusePolicy, 'saved-snapshot-no-rerecognition');
  const asr = readJson<JsonObject & { coverage: JsonObject; recognition: { current: { meanCer: number }; overall: { meanCer: number } }; decodeLatency: unknown }>(path.join(root, 'evidence/asr/experiment-summary.json'));
  assert.equal(asr.runId, ASR_SOURCES.local.runId);
  assert.equal(asr.model, ASR_SOURCES.local.model);
  assert.equal(asr.runtimeFingerprint, provenance.sources.local.asrRuntimeFingerprint);
  assert.equal(asr.newCloudAsrCalls, 0);
  assert.equal(asr.newTranslationCalls, 0);
  assert.equal(asr.newJudgeCalls, 0);
  assert.deepEqual(asr.coverage, { samples: 216, expectedTurns: 648, successfulTurns: 648, failedTurns: 0, missingTurns: 0 });
  assert(Math.abs(currentCerSum / 216 - asr.recognition.current.meanCer) < 1e-12, 'Saved current-turn CER differs from source');
  assert(Math.abs(overallCerSum / 648 - asr.recognition.overall.meanCer) < 1e-12, 'Saved full-turn CER differs from source');
  assert.deepEqual(summary.asrRecognition, { model: ASR_SOURCES.local.model, successfulTurns: 648, currentMeanCer: asr.recognition.current.meanCer, overallMeanCer: asr.recognition.overall.meanCer, decodeLatency: asr.decodeLatency });
  const ready = readJson<JsonObject>(path.join(root, 'evidence/asr/asr-ready-provenance.json'));
  assert.equal(ready.fingerprint, provenance.sources.local.asrRuntimeFingerprint);
  const collection = readJson<JsonObject>(path.join(root, 'evidence/asr/collection-status.json'));
  for (const [key, value] of Object.entries({ runId: ASR_SOURCES.local.runId, expectedSelectedTurns: 648, successfulSelectedTurns: 648, failedSelectedTurns: 0, missingSelectedTurns: 0, collectorExitCode: 0, runtimeFingerprint: ready.fingerprint })) assert.equal(collection[key], value, `ASR collection: ${key}`);
  return summary;
}

function validateReusedCascades(root: string, experiment: Experiment) {
  const historical = SAVED_EXPERIMENTS.find((entry) => entry.comparison === 'speech-input')!;
  const historicalRoot = path.join(path.dirname(root), historical.directory);
  const originalMappings = readJson<Provenance>(path.join(historicalRoot, 'import-provenance.json'));
  const ignoredFields = ['stable_key', 'run_id', 'source_run_id', 'source_stable_key', 'extraction_lineage'];
  const artifacts = ['translations.jsonl', 'judge-normalized.jsonl', 'judge-raw.jsonl', 'translation-metrics.jsonl', 'judge-metrics.jsonl'].map((name) => {
    const original = readRows<{ stable_key: string; participant_id?: string } & JsonObject>(path.join(historicalRoot, 'evidence', name)).filter((row) => HISTORICAL_CASCADE_IDS.some((id) => row.stable_key.endsWith(`::${id}`)));
    const current = uniqueRows(readRows<{ stable_key: string } & JsonObject>(path.join(root, 'evidence', name)).filter((row) => HISTORICAL_CASCADE_IDS.some((id) => row.stable_key.endsWith(`::${id}`))), `reused cascades/${name}`);
    assert.equal(original.length, 3888, `Historical cascade coverage: ${name}`);
    assert.equal(current.size, original.length, `Reused cascade coverage: ${name}`);
    for (const row of original) {
      const key = `${experiment.runId}::${row.stable_key.slice(historical.runId.length + 2)}`;
      const reused = current.get(key);
      assert(reused, `Missing preserved cascade observation: ${name}/${key}`);
      assert.deepEqual(Object.fromEntries(Object.entries(reused).filter(([field]) => !ignoredFields.includes(field))), Object.fromEntries(Object.entries(row).filter(([field]) => !ignoredFields.includes(field))), `Historical cascade payload changed: ${name}/${key}`);
      assert.equal(reused.source_run_id, historical.runId);
      assert.equal(reused.source_stable_key, row.stable_key);
      const lineage = reused.extraction_lineage as JsonObject;
      assert(lineage, `Missing extraction lineage: ${name}/${key}`);
      assert.equal(lineage.immediateSourceRunId, historical.runId);
      assert.equal(lineage.immediateSourceStableKey, row.stable_key);
      assert.equal(lineage.sourceArtifact, name);
      assert.equal(lineage.sourceArtifactSha256, originalMappings.files.find((file) => file.local === `evidence/${name}`)?.sourceSha256);
      assert.deepEqual(lineage.originalSourceLineage, Object.fromEntries(Object.entries(row).filter(([field]) => field === 'source_run_id' || field === 'source_stable_key')));
    }
    return { artifact: name, equivalentRows: original.length };
  });
  return { schemaVersion: 1, runIds: [historical.runId, experiment.runId], scope: 'All six historical cascades retain the same saved translations, Astra judgments and captured metrics. Extraction lineage preserves the original source identity; this is not rejudging or an independent replication.', ignoredFields, artifacts, oldJudgeAuditSkippedAtUserRequest: true, oldScoresReusedWithoutRejudging: 3888, newProviderCalls: 0 };
}

function validateProductionRequests(root: string, dataset: Sample[]): void {
  interface Request { sourceId: string; targetLanguage: string; systemPrompt: string; userMessage: string; systemPromptSha256: string; userMessageSha256: string; sourceSpecified: boolean; sceneParticipantCount: unknown }
  const requests = readRows<Request>(path.join(root, 'evidence/index-production/requests.jsonl'));
  const provenance = readJson<{ requestCount: number; requestsSha256: string; sourcePromptSha256: string; conditions: { temperature: number; thinkingEnabled: boolean; model: string }; assets: Array<{ snapshot: string; sha256: string }> }>(path.join(root, 'evidence/index-production/provenance.json'));
  assert.equal(requests.length, 648);
  assert.equal(provenance.requestCount, 648);
  assert.equal(provenance.conditions.temperature, 0);
  assert.equal(provenance.conditions.thinkingEnabled, false);
  assert.equal(provenance.conditions.model, 'Index-Translate-35B-A3B');
  assert.equal(provenance.sourcePromptSha256, 'db009e1bda9f8d8a70b1dc0a7eb8dd8ea6a2f3d8a9bb26ffb6b9b645fda754ad');
  assert.equal(sha256(readFileSync(path.join(root, 'evidence/index-production/requests.jsonl'))), provenance.requestsSha256);
  const expected = new Set(dataset.flatMap((sample) => LANGUAGE_CODES.map((language) => `${sample.sampleId}::${language}`)));
  const keys = new Set<string>();
  for (const request of requests) {
    assert.equal(sha256(request.systemPrompt), request.systemPromptSha256);
    assert.equal(sha256(request.userMessage), request.userMessageSha256);
    assert.equal(request.sourceSpecified, true);
    assert.equal(request.sceneParticipantCount, null);
    const key = `${request.sourceId}::${request.targetLanguage}`;
    assert(!keys.has(key), `Duplicate frozen request: ${key}`);
    keys.add(key);
  }
  assert.deepEqual(keys, expected);
  for (const asset of provenance.assets) {
    const marker = `/prompts/`;
    const relative = slash(asset.snapshot).split(marker)[1];
    assert(relative, 'Production asset lacks prompt path');
    assert.equal(sha256(readFileSync(inside(root, `evidence/index-production/prompts/${relative}`))), asset.sha256);
  }
}

function metricCapture(rows: Metric[], participantIds: readonly string[]) {
  return Object.fromEntries(participantIds.map((participantId) => {
    const captured = rows.filter((row) => row.stable_key.endsWith(`::${participantId}`));
    const latencies = captured.flatMap((row) => row.latencyMs === null ? [] : [row.latencyMs]).sort((a, b) => a - b);
    return [participantId, { capturedRows: captured.length, measuredLatencies: latencies.length, meanLatencyMs: latencies.length ? latencies.reduce((sum, value) => sum + value, 0) / latencies.length : null, p50LatencyMs: latencies.length ? latencies[Math.max(0, Math.ceil(latencies.length * 0.5) - 1)] : null, p95LatencyMs: latencies.length ? latencies[Math.max(0, Math.ceil(latencies.length * 0.95) - 1)] : null }];
  }));
}

function selectPrimarySpeechCells(root: string, experiment: Experiment, data: SavedExperimentInputs): Map<string, SelectedAudioCell> {
  const report = readJson<AudioCerReport>(path.join(root, 'evidence/source-reports', CURRENT_CER_INPUTS[0]));
  assert.equal(report.runId, experiment.runId);
  assert.equal(report.datasetFingerprintSha256, DATASET_SHA256);
  assert.equal(report.judge.modelId, JUDGE_MODEL);
  assert.equal(report.judge.backend, 'codex-oauth');
  const speechPrimary = integratedPrimary(experiment).speech;
  assert.deepEqual(report.participants.map((participant) => participant.participantId), [...speechPrimary.ids]);
  const exported = uniqueRows(readRows<SelectedAudioCell>(path.join(root, 'evidence/source-reports', CURRENT_CER_INPUTS[1])), 'source selected CER export');
  assert.equal(exported.size, speechPrimary.exportRows);
  const samples = new Map(data.dataset.map((sample) => [sample.sampleId, sample]));
  const unresolved = new Set(data.unresolved.map((row) => row.stable_key));
  const selected = new Map<string, SelectedAudioCell>();
  const expectedCounts: Record<string, number> = speechPrimary.counts;
  for (const participant of report.participants) {
    const expectedKeys = new Set(data.dataset.flatMap((sample) => LANGUAGE_CODES.map((language) => `${experiment.runId}::${sample.sampleId}::${language}::${participant.participantId}`)));
    assert.equal(participant.cells.length, 648);
    const seen = new Set<string>();
    let count = 0;
    let totalPenalty = 0;
    for (const cell of participant.cells) {
      assert(expectedKeys.has(cell.stableKey), `Unexpected CER full-grid key: ${cell.stableKey}`);
      assert(!seen.has(cell.stableKey), `Duplicate CER full-grid key: ${cell.stableKey}`);
      seen.add(cell.stableKey);
      assert.equal(cell.stableKey, `${experiment.runId}::${cell.sourceId}::${cell.language}::${participant.participantId}`);
      const translation = data.translationByKey.get(cell.stableKey);
      const judge = data.judgeByKey.get(cell.stableKey);
      assert.equal(cell.translated, translation !== undefined, `CER translation status: ${cell.stableKey}`);
      assert.equal(cell.translationFailed, unresolved.has(cell.stableKey), `CER failure status: ${cell.stableKey}`);
      assert.equal(cell.judgeStatus === 'ok', judge?.status === 'ok', `CER judge status: ${cell.stableKey}`);
      assert.equal(cell.penalty, judge?.summary?.total_penalty ?? null, `CER full-grid penalty: ${cell.stableKey}`);
      if (!isCurrentCerPrimaryCell(cell)) continue;
      assert(translation && judge?.status === 'ok' && judge.summary, `Selected CER cell lacks authoritative score: ${cell.stableKey}`);
      const corroboration = exported.get(cell.stableKey);
      assert(corroboration, `Selected CER cell absent from source export: ${cell.stableKey}`);
      assert.equal(corroboration.run_id, experiment.runId);
      assert.equal(corroboration.participant_id, participant.participantId);
      assert.equal(corroboration.source_id, cell.sourceId);
      assert.equal(corroboration.target_language, cell.language);
      assert.equal(corroboration.current_reference, samples.get(cell.sourceId)?.currentSource.sourceText, `CER reference differs from runtime: ${cell.stableKey}`);
      assert.equal(corroboration.current_cer, cell.currentCer, `Selected CER differs from full grid: ${cell.stableKey}`);
      assert.equal(computeTrimmedCodepointCer(corroboration.current_reference, corroboration.current_transcript), cell.currentCer, `Recomputed transcript CER: ${cell.stableKey}`);
      assert.equal(corroboration.context_cer, cell.contextCer);
      assert.equal(corroboration.translation, translation.translation);
      assert.equal(corroboration.judge_model_id, judge.judge_model_id);
      assert.equal(corroboration.penalty, judge.summary.total_penalty);
      assert.equal(corroboration.context_behavior, judge.context_behavior);
      assert.deepEqual(corroboration.errors, judge.errors);
      selected.set(cell.stableKey, corroboration);
      count += 1;
      totalPenalty += judge.summary.total_penalty;
    }
    assert.deepEqual(seen, expectedKeys);
    assert.equal(count, expectedCounts[participant.participantId], `Own current-clean count: ${participant.participantId}`);
    assert.equal(count, participant.currentCleanLe5Inclusive.judgedOkCells);
    assert.equal(totalPenalty / count, participant.currentCleanLe5Inclusive.meanPenalty);
  }
  assert.deepEqual(new Set(selected.keys()), new Set(exported.keys()), `Full-grid selection must equal the complete ${speechPrimary.exportRows}-row source export`);
  return selected;
}

function integratedPrimary(experiment: Experiment) {
  assert('textPrimary' in experiment, `Not an integrated experiment: ${experiment.directory}`);
  return INTEGRATED_PRIMARY[experiment.textPrimary];
}

function buildIntegratedPrimary(root: string, experiment: Experiment, data: SavedExperimentInputs, common: CommonCellLeaderboardRow[], available: CommonCellLeaderboardRow[], commonKeys: string[]) {
  const config = integratedPrimary(experiment);
  const useAvailable = config.textCondition === TEXT_AVAILABLE_CONDITION;
  const speech = selectPrimarySpeechCells(root, experiment, data);
  const commonSet = new Set(commonKeys);
  const selectedJudges = data.judges.filter((judge) => SPEECH_IDS[judge.participant_id]
    ? speech.has(judge.stable_key)
    : useAvailable || commonSet.has(`${judge.source_id}::${judge.target_language}`));
  assert.equal(selectedJudges.length, config.selection.selectedObservations);
  const summarize = (rows: NormalizedJudgeRecord[]) => data.manifest.participants.map((participant) => {
    const selected = rows.filter((row) => row.participant_id === participant.participantId);
    return {
      participant_id: participant.participantId, participant_display_name: participant.displayName,
      mean_penalty: selected.length ? selected.reduce((sum, row) => sum + row.summary!.total_penalty, 0) / selected.length : null,
      samples: selected.length,
      condition: SPEECH_IDS[participant.participantId] ? SPEECH_PRIMARY_CONDITION : config.textCondition,
    };
  });
  const overall = summarize(selectedJudges);
  for (const row of overall.filter((row) => !SPEECH_IDS[row.participant_id])) {
    const original = (useAvailable ? available : common).find((entry) => entry.participant_id === row.participant_id)!;
    assert.equal(row.samples, original.samples);
    assert.equal(row.mean_penalty, original.mean_penalty, `Text primary mean must remain unchanged: ${row.participant_id}`);
  }
  const byLanguage = Object.fromEntries(LANGUAGE_CODES.map((language) => [language, summarize(selectedJudges.filter((judge) => judge.target_language === language))]));
  const cells = selectedJudges.map((judge) => {
    const translation = data.translationByKey.get(judge.stable_key)!;
    const audio = speech.get(judge.stable_key);
    return {
      stable_key: judge.stable_key, source_id: judge.source_id, target_language: judge.target_language,
      participant_id: judge.participant_id, participant_display_name: data.manifest.participants.find((participant) => participant.participantId === judge.participant_id)!.displayName,
      condition: audio ? SPEECH_PRIMARY_CONDITION : config.textCondition,
      source: translation.source, translation: translation.translation, judge_status: judge.status,
      judge_model_id: judge.judge_model_id, penalty: judge.summary!.total_penalty,
      ...(audio ? { recognition: 'available', current_reference: audio.current_reference, current_transcript: audio.current_transcript, current_cer: audio.current_cer, context_cer: audio.context_cer } : {}),
    };
  });
  return { overall, byLanguage, cells };
}

function buildOutputs(root: string, experiment: Experiment, artifacts?: ArtifactContents): Map<string, string> {
  const data = validateInputs(root, experiment, artifacts);
  const { manifest, dataset, judges } = data;
  // Only use the pure reporting module: the older local runner is NOT an Astra runner.
  const participants = manifest.participants as ParticipantDefinition[];
  const reports = buildBenchmarkReports(judges, participants, LANGUAGE_CODES);
  const common = buildCommonCellReports(judges, participants, LANGUAGE_CODES);
  assert.equal(common.commonCellCount, experiment.common);
  const outputs = new Map<string, string>();
  const emit = (name: string, value: unknown): void => { outputs.set(`reports/${name}`, jsonText(value)); };
  const sourceMatch = (name: string, value: unknown): void => {
    if (experiment.comparison !== 'composed-fullstack') assert.deepEqual(readJson(path.join(root, 'evidence/source-reports', name)), value, `Recomputed report differs from source: ${name}`);
    emit(name, value);
  };
  sourceMatch('summary-overall.penalty.json', reports.summaryOverallPenalty);
  sourceMatch('summary-overall.penalty.common-cell.json', common.overall);
  sourceMatch('summary-overall.normalized.json', reports.summaryOverallNormalized);
  sourceMatch('leaderboard.by-language.json', reports.byLanguage);
  sourceMatch('leaderboard.by-language.common-cell.json', common.byLanguage);
  sourceMatch('leaderboard.by-context-expectation.common-cell.json', common.byContextExpectation);
  sourceMatch('context-behavior.rates.json', reports.contextBehaviorRates);
  sourceMatch('context-behavior.counts.json', reports.contextBehavior);
  for (const [name, value] of Object.entries({ 'leaderboard.by-context-turn-count.json': reports.byContextTurnCount, 'leaderboard.by-speaker-mode.json': reports.bySpeakerMode, 'leaderboard.by-context-turn-count-and-speaker-mode.json': reports.byContextTurnCountAndSpeakerMode, 'leaderboard.by-primary-phenomenon.json': reports.byPrimaryPhenomenon, 'leaderboard.by-context-expectation.json': reports.byContextExpectation })) sourceMatch(name, value);
  const commonKeys = dataset.flatMap((sample) => LANGUAGE_CODES.map((language) => `${sample.sampleId}::${language}`)).filter((key) => manifest.participants.every((participant) => data.judgeByKey.has(`${experiment.runId}::${key}::${participant.participantId}`)));
  emit('common-cell-keys.json', commonKeys);
  emit('translation-failures.unresolved.json', data.unresolved);
  const rank = <T extends { mean_penalty: number | null; participant_id: string }>(rows: T[]) => [...rows].sort((a, b) => (a.mean_penalty ?? Infinity) - (b.mean_penalty ?? Infinity) || a.participant_id.localeCompare(b.participant_id)).map((row, index) => ({ rank: index + 1, ...row }));
  const cascadeSummary = experiment.comparison === 'all-cascades' ? validateCurrentCascades(root, experiment, data, reports) : undefined;
  if (cascadeSummary) {
    assert.deepEqual(cascadeSummary.ranking, rank(common.overall), 'Source experiment-summary ranking differs from recomputed full-grid MQM');
    emit('reused-cascade-observations.json', validateReusedCascades(root, experiment));
  }
  const available = reports.summaryOverallPenalty.map((row) => ({ ...row, samples: judges.filter((judge) => judge.participant_id === row.participant_id).length }));
  const primary = experiment.comparison === 'integrated' ? buildIntegratedPrimary(root, experiment, data, common.overall, available, commonKeys) : undefined;
  if (primary) {
    emit('summary-overall.penalty.primary.json', primary.overall);
    emit('leaderboard.by-language.primary.json', primary.byLanguage);
    outputs.set('reports/primary-selected-cells.jsonl', jsonlText(primary.cells));
  }
  const publicationIdentity = experiment.comparison === 'composed-fullstack'
    ? { publicationAssembly: true, upstreamCollectionRun: false, sourceRunIds: experiment.sourceRunIds }
    : { sourceStatusTotalExpected: experiment.sourceStatusExpected };
  emit('ranking-summary.json', { runId: experiment.runId, judgeModelId: JUDGE_MODEL, judgeBackend: 'codex-oauth', judgePromptSetId: JUDGE_PROMPT, datasetSha256: DATASET_SHA256, benchmarkValid: experiment.benchmarkValid, totalExpected: experiment.expected, ...publicationIdentity, assessedCells: judges.length, commonCellCount: common.commonCellCount, commonCellCountsByLanguage: Object.fromEntries(LANGUAGE_CODES.map((language) => [language, common.byLanguage[language][0].samples])), mixedParticipantPromptCondition: manifest.participants.some((participant) => participant.participantId === INDEX_ID), ...(primary ? { primaryIsMatchedComparison: false, primarySelection: integratedPrimary(experiment).selection, primaryRanking: rank(primary.overall) } : {}), ...(cascadeSummary ? { comparison: '9 ASR-then-translation cascades; no direct-speech translators', sourceExperimentSummary: 'evidence/experiment-summary.json', oldJudgeAuditSkippedAtUserRequest: true, oldScoresReusedWithoutRejudging: 3888, newSuccessfulJudgmentCount: 1944 } : {}), ...(experiment.comparison === 'composed-fullstack' ? { comparison: '8 ASR-then-translation cascades + 3 saved direct-speech systems; no CER filter', assemblyProvenance: 'assembly-provenance.json', primaryIsMatchedComparison: true } : {}), commonCellRanking: rank(common.overall), availableCellRanking: rank(available), noProviderCalls: true });
  emit('run-status.json', { benchmarkValid: experiment.benchmarkValid, totalExpected: experiment.expected, ...publicationIdentity, ...(experiment.comparison === 'composed-fullstack' ? { runId: experiment.runId, judgeFailureCount: 0, unjudgedTranslationCount: 0, unjudgedParticipantIds: [], cascadeAssessedCells: experiment.cascadeAssessed, directSpeechAssessedCells: experiment.directAssessed } : { sourceStatusTotalExpectedScope: experiment.sourceStatusExpected === experiment.expected ? 'Full participant grid' : 'Legacy available-translation counter, not the full participant grid; preparation.expectedCells and fullstack-comparison.status.expectedSlots corroborate the full grid' }), totalTranslations: data.translations.length, totalNormalized: judges.length, translationFailureHistoricalCount: experiment.historicalFailures, translationFailureUnresolvedCount: data.unresolved.length, commonCellCount: common.commonCellCount, newApiCallCount: 0, newApiSpendUsd: 0 });
  emit('metric-capture-summary.json', { scope: 'Historical captured per-request translation/judge latency only; not fresh end-to-end/ASR/TTS latency or a controlled speed comparison. Missing metric rows remain missing.', quantiles: 'nearest-rank', translation: metricCapture(data.translationMetrics, experiment.participantIds), judge: metricCapture(data.judgeMetrics, experiment.participantIds) });
  const chart = (rows: typeof common.overall, subtitle: string, title: string, annotations?: RenderColumnLeaderboardChartOptions['annotations']) => `${renderColumnLeaderboardChartSvg({ rows, title, subtitle, annotations, judgeLabel: 'GPT-6 Astra · high effort · compact context-v2 MQM' })}\n`;
  const panelIntegrated = experiment.comparison === 'integrated' && experiment.figure === 'panel';
  const composed = experiment.comparison === 'composed-fullstack';
  outputs.set('assets/leaderboard.svg', panelIntegrated && primary
    ? panelFigure(primary.overall, `Experiment 1 — ${manifest.participants.length} translation systems`, 'Mean MQM penalty, lower is better · text: all valid cells · speech: current-utterance CER ≤ 5% cells', 'Direct speech (CER ≤ 5% cells)')
    : composed
      ? matrixFigure(common.overall, 'Experiment 2 — speech-input translation', `Mean MQM penalty on ${common.commonCellCount} matched cells, lower is better`, experiment.matrixDirect)
      : primary
    ? chart(primary.overall, `${integratedPrimary(experiment).textSubtitle} · Speech: own current-CER ≤ 5% subsets · Mixed denominators, not matched`, 'Experiment 1: mixed-denominator MQM penalty (lower is better)', Object.fromEntries(primary.overall.map((row) => [row.participant_id, SPEECH_IDS[row.participant_id] ? `CER ≤ 5% · n=${row.samples}` : `n=${row.samples}`])))
    : chart(common.overall, `${common.commonCellCount} identical source-language cells per system · Saved MQM penalty · Lower is better`, experiment.comparison === 'all-cascades' ? 'Nine ASR-then-translation cascades (no direct translators)' : 'Nine speech-input systems (6 cascades + 3 direct)'));
  const minAvailable = Math.min(...available.map((row) => row.samples));
  const maxAvailable = Math.max(...available.map((row) => row.samples));
  const availableCoverage = minAvailable === maxAvailable ? `${minAvailable}` : `${minAvailable}–${maxAvailable}`;
  const unequalCoverage = minAvailable === maxAvailable ? '' : ' · Unequal coverage';
  outputs.set('reports/leaderboard.available.svg', panelIntegrated
    ? panelFigure(available, 'Experiment 1 — all valid cells (audit)', 'Mean MQM penalty, lower is better · no CER condition', 'Direct speech (all valid cells)')
    : composed
      ? matrixFigure(available, 'Experiment 2 — all valid cells (audit)', 'Mean MQM penalty on each system\'s own valid cells, lower is better', experiment.matrixDirect)
      : chart(available, `${availableCoverage} available cells per system${unequalCoverage} · Lower is better`, experiment.comparison === 'integrated' ? 'Unfiltered available-cell MQM penalty (audit only)' : 'Available-cell MQM penalty (coverage diagnostic)'));
  if (experiment.comparison === 'integrated') {
    const textParticipants = participants.filter((participant) => !SPEECH_IDS[participant.participantId]);
    const text = buildCommonCellReports(judges, textParticipants, LANGUAGE_CODES);
    emit('text-only/summary-overall.penalty.common-cell.json', text.overall);
    emit('text-only/ranking-summary.json', { scope: `${textParticipants.length} text systems only; mixed participant prompt conditions remain`, commonCellCount: text.commonCellCount, ranking: rank(text.overall) });
    outputs.set('reports/text-only/leaderboard.common-cell.svg', panelIntegrated
      ? panelFigure(text.overall, `Text systems — ${text.commonCellCount} shared cells (audit)`, 'Mean MQM penalty, lower is better', 'Direct speech')
      : chart(text.overall, `${text.commonCellCount} shared text-system source-language cells · Mixed prompts · Lower is better`, `Text-only ${textParticipants.length}-system comparison (audit only)`));
  }
  const cells = dataset.flatMap((sample) => LANGUAGE_CODES.flatMap((language) => manifest.participants.map((participant) => {
    const key = `${experiment.runId}::${sample.sampleId}::${language}::${participant.participantId}`;
    const original = experiment.comparison === 'composed-fullstack' ? data.translationByKey.get(key) ?? data.unresolved.find((row) => row.stable_key === key) : undefined;
    const lineage = original ? {
      source_run_id: original.source_run_id, source_stable_key: original.source_stable_key,
      translation_lineage: original.extraction_lineage,
      judge_lineage: (data.judgeByKey.get(key) as (NormalizedJudgeRecord & JsonObject) | undefined)?.extraction_lineage ?? null,
    } : {};
    return { stable_key: key, source_id: sample.sampleId, target_language: language, participant_id: participant.participantId, participant_model_id: participant.providerModelId, dataset_sha256: DATASET_SHA256, judge_model_id: JUDGE_MODEL, judge_backend: 'codex-oauth', judge_prompt_set_id: JUDGE_PROMPT, prompt_sha256: participant.promptFingerprintSha256 ?? manifest.promptFingerprintSha256, modality: SPEECH_IDS[participant.participantId] ? 'direct-speech-audio-history' : CASCADE_IDS[participant.participantId] ? 'asr-then-translation' : 'text-history', translation_status: data.translationByKey.has(key) ? 'ok' : 'unresolved_failure', judge_status: data.judgeByKey.has(key) ? 'ok' : 'unavailable_translation', in_all_system_common_cells: commonKeys.includes(`${sample.sampleId}::${language}`), ...lineage };
  })));
  outputs.set('evidence/cell-manifest.jsonl', jsonlText(cells));
  return outputs;
}

function verifyMappings(root: string, experiment: ImportedExperiment): void {
  const provenance = readJson<Provenance>(path.join(root, 'import-provenance.json'));
  assert.equal(provenance.schemaVersion, 1);
  assert.equal(provenance.runId, experiment.runId);
  const localPaths = new Set<string>();
  for (const entry of provenance.files) {
    assert(!localPaths.has(entry.local), `Duplicate mapping: ${entry.local}`);
    localPaths.add(entry.local);
    const bytes = readFileSync(inside(root, entry.local));
    assert.equal(sha256(bytes), entry.localSha256, `Local artifact changed: ${entry.local}`);
    assert.equal(bytes.length, entry.localBytes);
    assert(/^[0-9a-f]{64}$/.test(entry.sourceSha256));
    if (entry.transformation === 'byte-identical') { assert.equal(entry.sourceSha256, entry.localSha256); assert.equal(entry.sourceBytes, entry.localBytes); }
    else assert(['sanitized-json', 'sanitized-jsonl'].includes(entry.transformation));
  }
  for (const name of ['manifest.json', 'inputs/runtime.json', ...CORE_ARTIFACTS.map((name) => `evidence/${name}`), ...JUDGE_FILES.map((name) => `inputs/judge-prompts/${JUDGE_PROMPT}/${name}`), `evidence/${experiment.provenanceFile}`, 'evidence/source-reports/run-status.json', 'evidence/source-reports/summary-overall.penalty.json', 'evidence/source-reports/summary-overall.penalty.common-cell.json', ...(experiment.comparison === 'speech-input' ? ['evidence/completion.json', 'evidence/verification.json', 'evidence/source-reports/fullstack-comparison.json', 'evidence/source-reports/fullstack-current-cer-le5-comparison.json', 'evidence/source-reports/fullstack-current-cer-le5-cells.jsonl'] : [])]) assert(localPaths.has(name), `Unmapped required evidence: ${name}`);
  if (experiment.comparison === 'all-cascades') {
    for (const entry of [
      { source: `output/${experiment.runId}/experiment-summary.json`, local: 'evidence/experiment-summary.json' },
      ...CURRENT_CASCADE_EVIDENCE,
    ]) {
      assert(localPaths.has(entry.local), `Unmapped required cascade evidence: ${entry.local}`);
      assert.equal(provenance.files.find((file) => file.local === entry.local)?.source, entry.source, `Unexpected cascade evidence source: ${entry.local}`);
    }
  }
  if (experiment.comparison === 'integrated') {
    for (const name of CURRENT_CER_INPUTS) assert(localPaths.has(`evidence/source-reports/${name}`), `Unmapped required CER input: ${name}`);
  }
  for (const entry of readdirSync(path.join(root, 'evidence/source-reports'))) assert(localPaths.has(`evidence/source-reports/${entry}`), `Unmapped source report: ${entry}`);
}

function sharedDirectObservationOutput(projectRoot: string): [string, string] {
  // Fixed pair: the 22-system snapshot and the October speech-input snapshot share the same October direct-speech observations.
  const integrated = SAVED_EXPERIMENTS.find((experiment) => experiment.directory === '2026-11-astra-integrated-22-system')!;
  const speech = SAVED_EXPERIMENTS.find((experiment) => experiment.comparison === 'speech-input')!;
  const identityFields: Record<string, true> = { stable_key: true, run_id: true, source_run_id: true, source_stable_key: true, preparation_source_run_id: true, preparation_source_stable_key: true, preparation_original_lineage: true };
  const expectedCounts: Record<string, number> = { 'gemini35-live-translate-two-voice': 640, 'qwen38-live-translate-two-voice': 648, 'soniox-translate-two-voice': 643 };
  const artifacts = ['translations.jsonl', 'judge-normalized.jsonl', 'judge-raw.jsonl'].map((name) => {
    const [left, right] = [integrated, speech].map((experiment) => new Map(readRows<CellRecord>(path.join(projectRoot, 'experiments', experiment.directory, 'evidence', name)).filter((row) => SPEECH_IDS[row.participant_id]).map((row) => [`${row.source_id}::${row.target_language}::${row.participant_id}`, row])));
    assert.equal(left.size, 1931, `Integrated shared direct observation count: ${name}`);
    assert.equal(right.size, left.size, `Speech-input shared direct observation count: ${name}`);
    for (const [key, row] of left) {
      const other = right.get(key);
      assert(other, `Missing shared direct observation: ${name}/${key}`);
      assert.deepEqual(Object.fromEntries(Object.entries(other).filter(([field]) => !identityFields[field])), Object.fromEntries(Object.entries(row).filter(([field]) => !identityFields[field])), `Shared saved payload differs: ${name}/${key}`);
    }
    const byParticipant = Object.fromEntries(LEGACY_SPEECH_IDS.map((id) => [id, [...left.values()].filter((row) => row.participant_id === id).length]));
    assert.deepEqual(byParticipant, expectedCounts, `Shared direct coverage: ${name}`);
    return { artifact: name, equivalentRows: left.size, byParticipant };
  });
  return [`experiments/${speech.directory}/reports/shared-direct-observations.json`, jsonText({ schemaVersion: 1, runIds: [integrated.runId, speech.runId], scope: 'The same saved direct-speech observations are reused across experiments, not independently replicated. Payload equality excludes only publication run identity and preparation lineage; original lineage is retained in imported evidence.', ignoredFields: Object.keys(identityFields), artifacts, independentReplication: false, newProviderCalls: 0 })];
}

function buildComposedOutputs(projectRoot: string, experiment: ComposedExperiment): Map<string, string | Buffer> {
  const root = path.join(projectRoot, 'experiments', experiment.directory);
  const outputs = new Map<string, string | Buffer>();
  const sourceRuns: JsonObject[] = [];
  const artifacts = new Map(CORE_ARTIFACTS.map((name) => [name, [] as Array<JsonObject & { stable_key: string }>]));
  const participants: Participant[] = [];
  let referenceManifest: Manifest | undefined;
  const retainInput = (relative: string, bytes: Buffer): void => {
    const previous = outputs.get(relative);
    if (previous !== undefined) assert((typeof previous === 'string' ? Buffer.from(previous, 'utf8') : previous).equals(bytes), `Different source input identities: ${relative}`);
    else outputs.set(relative, bytes);
  };
  for (const [sourceIndex, source] of experiment.sources.entries()) {
    const directory = source.directory;
    const sourceExperiment = SAVED_EXPERIMENTS.find((entry) => entry.directory === directory);
    assert(sourceExperiment, `Missing imported source configuration: ${directory}`);
    assert.equal(sourceExperiment.runId, source.runId);
    assert.equal(sourceExperiment.runId, experiment.sourceRunIds[sourceIndex]);
    const sourceDirectory = `experiments/${directory}`;
    const sourceRoot = inside(projectRoot, sourceDirectory);
    const importBytes = readFileSync(path.join(sourceRoot, 'import-provenance.json'));
    const imported = JSON.parse(importBytes.toString('utf8')) as Provenance;
    const pinnedFiles: JsonObject[] = [{
      path: `${sourceDirectory}/import-provenance.json`, sha256: sha256(importBytes), bytes: importBytes.length,
    }];
    const sourceFiles = new Map<string, Buffer>();
    const readSource = (relative: string): Buffer => {
      const previous = sourceFiles.get(relative);
      if (previous) return previous;
      const bytes = readFileSync(inside(sourceRoot, relative));
      const mapping = imported.files.find((entry) => entry.local === relative);
      assert(mapping, `Unmapped assembly source: ${sourceDirectory}/${relative}`);
      assert.equal(sha256(bytes), mapping.localSha256, `Assembly source changed: ${sourceDirectory}/${relative}`);
      pinnedFiles.push({
        path: `${sourceDirectory}/${relative}`, sha256: mapping.localSha256, bytes: bytes.length,
        upstreamPath: mapping.source, upstreamSha256: mapping.sourceSha256, importTransformation: mapping.transformation,
      });
      sourceFiles.set(relative, bytes);
      return bytes;
    };
    const manifest = JSON.parse(readSource('manifest.json').toString('utf8')) as Manifest;
    assert.equal(manifest.runId, sourceExperiment.runId);
    if (referenceManifest) {
      for (const field of ['benchmarkId', 'datasetVersion', 'datasetKind', 'datasetFingerprintSha256', 'promptVersion', 'promptFingerprintSha256', 'judgeBackend', 'judgeModelId', 'judgePromptVersion', 'judgePromptSetId', 'targetLanguages', 'targetLanguageLabels', 'vendoredGembaCommit'] as const) {
        assert.deepEqual(manifest[field], referenceManifest[field], `Assembly source identity differs: ${field}`);
      }
    } else referenceManifest = manifest;
    const selectedIds: string[] = experiment.participantIds.filter((id) => (source.participantIds as readonly string[]).includes(id));
    const selected = manifest.participants.filter((participant) => selectedIds.includes(participant.participantId));
    assert.deepEqual(selected.map((participant) => participant.participantId), selectedIds);
    participants.push(...selected);
    retainInput('inputs/runtime.json', readSource('inputs/runtime.json'));
    for (const file of JUDGE_FILES) {
      const relative = `inputs/judge-prompts/${JUDGE_PROMPT}/${file}`;
      retainInput(relative, readSource(relative));
    }
    const promptNames = new Set([manifest.promptVersion, ...selected.flatMap((participant) => participant.promptFile ? [slash(participant.promptFile).split('/').at(-1)!] : [])]);
    for (const name of [...promptNames].sort()) retainInput(`inputs/prompts/${name}`, readSource(`inputs/prompts/${name}`));
    const selectedCounts: Record<string, number> = {};
    let omittedFailureHistoryRows = 0;
    for (const name of CORE_ARTIFACTS) {
      const relative = `evidence/${name}`;
      const bytes = readSource(relative);
      const mapping = imported.files.find((entry) => entry.local === relative)!;
      const rows = bytes.toString('utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line) as JsonObject & { stable_key: string });
      let chosen = rows.filter((row) => selectedIds.includes(row.stable_key.split('::')[3]));
      // A failure history may hold several attempts per unresolved cell; the composition keeps the latest row per cell.
      if (name === 'translation-failures.jsonl') {
        const latest = new Map<string, JsonObject & { stable_key: string }>();
        for (const row of chosen) {
          const previous = latest.get(row.stable_key);
          if (!previous || String(previous.recorded_at) <= String(row.recorded_at)) latest.set(row.stable_key, row);
        }
        const omitted = chosen.length - latest.size;
        chosen = chosen.filter((row) => latest.get(row.stable_key) === row);
        if (omitted > 0) omittedFailureHistoryRows = omitted;
      }
      selectedCounts[name] = chosen.length;
      for (const row of chosen) {
        const [runId, sourceId, language, participantId, extra] = row.stable_key.split('::');
        assert.equal(runId, sourceExperiment.runId);
        assert(sourceId && LANGUAGE_CODES.includes(language as TargetLanguageCode) && selectedIds.includes(participantId) && extra === undefined, `Invalid assembly source key: ${row.stable_key}`);
        if (row.participant_id !== undefined) assert.equal(row.participant_id, participantId);
        if (row.run_id !== undefined) assert.equal(row.run_id, sourceExperiment.runId);
        const stableKey = `${experiment.runId}::${sourceId}::${language}::${participantId}`;
        artifacts.get(name)!.push({
          ...row, stable_key: stableKey, run_id: experiment.runId,
          source_run_id: sourceExperiment.runId, source_stable_key: row.stable_key,
          extraction_lineage: {
            immediateSourceRunId: sourceExperiment.runId, immediateSourceStableKey: row.stable_key,
            sourceArtifact: name, bundledSourcePath: `${sourceDirectory}/${relative}`,
            sourceArtifactSha256: mapping.localSha256,
            upstreamSourceArtifactSha256: mapping.sourceSha256,
            originalPayloadSha256: sha256(JSON.stringify(row)),
            originalTopLevelIdentity: { stable_key: row.stable_key, ...(row.run_id !== undefined ? { run_id: row.run_id } : {}) },
            originalSourceLineage: Object.fromEntries(Object.entries(row).filter(([field]) => field !== 'run_id' && (field.endsWith('_run_id') || field.endsWith('_stable_key') || field.includes('lineage')))),
          },
        });
      }
    }
    const assessed = source.assessed;
    for (const name of ['translations.jsonl', 'judge-normalized.jsonl', 'judge-raw.jsonl', 'judge-metrics.jsonl']) assert.equal(selectedCounts[name], assessed, `Selected source coverage: ${directory}/${name}`);
    assert.equal(selectedCounts['translation-failures.jsonl'], source.unresolved);
    assert.equal(selectedCounts['judge-failures.jsonl'], 0);
    sourceRuns.push({
      runId: sourceExperiment.runId, directory: sourceDirectory, role: source.role,
      selectedParticipantIds: selectedIds, expectedCells: source.expected,
      assessedCells: assessed, selectedArtifactRows: selectedCounts,
      ...(omittedFailureHistoryRows > 0 ? { omittedEarlierFailureHistoryRows: omittedFailureHistoryRows } : {}),
      files: pinnedFiles.sort((a, b) => String(a.path).localeCompare(String(b.path))),
    });
  }
  assert(referenceManifest);
  assert.deepEqual(participants.map((participant) => participant.participantId), [...experiment.participantIds]);
  const manifest: Manifest = {
    manifestVersion: 3, runId: experiment.runId, publicationAssembly: true, upstreamCollectionRun: false,
    sourceRunIds: experiment.sourceRunIds, assemblyProvenance: 'assembly-provenance.json',
    benchmarkId: referenceManifest.benchmarkId, datasetVersion: referenceManifest.datasetVersion, datasetKind: referenceManifest.datasetKind,
    datasetFingerprintSha256: referenceManifest.datasetFingerprintSha256,
    promptVersion: referenceManifest.promptVersion, promptFingerprintSha256: referenceManifest.promptFingerprintSha256,
    judgePromptVersion: referenceManifest.judgePromptVersion, judgePromptSetId: referenceManifest.judgePromptSetId,
    judgeBackend: referenceManifest.judgeBackend, judgeModelId: referenceManifest.judgeModelId,
    targetLanguages: referenceManifest.targetLanguages, targetLanguageLabels: referenceManifest.targetLanguageLabels,
    limitApplied: 216, participants, vendoredGembaCommit: referenceManifest.vendoredGembaCommit,
  };
  outputs.set('manifest.json', jsonText(manifest));
  for (const [name, rows] of artifacts) {
    uniqueRows(rows, `composed ${name}`);
    outputs.set(`evidence/${name}`, jsonlText(rows));
  }
  for (const [relative, contents] of buildOutputs(root, experiment, outputs)) outputs.set(relative, contents);
  for (const excluded of experiment.selection.excludedParticipantIds) {
    for (const [relative, contents] of outputs) assert(!contents.toString().includes(excluded), `Excluded participant in current artifact: ${relative}`);
  }
  outputs.set('assembly-provenance.json', jsonText({
    schemaVersion: 1, runId: experiment.runId, mode: 'offline-bundled-evidence-composition',
    publicationOwnedIdentity: true, upstreamCollectionRun: false, independentReplication: false,
    datasetSha256: DATASET_SHA256, judge: { backend: 'codex-oauth', model: JUDGE_MODEL, reasoningEffort: 'high', promptSetId: JUDGE_PROMPT },
    selection: experiment.selection,
    expectedCells: experiment.expected, assessedCells: experiment.assessed, commonCells: experiment.common,
    cascadeAssessedCells: experiment.cascadeAssessed, directSpeechAssessedCells: experiment.directAssessed,
    unresolvedTranslationFailures: experiment.unresolved,
    translationFailuresByParticipant: Object.fromEntries(Object.entries(experiment.directFailures).filter(([, count]) => count > 0)),
    judgeFailures: 0, unjudgedSuccessfulTranslations: 0, benchmarkValid: experiment.benchmarkValid,
    newProviderCalls: 0, newTranslationCalls: 0, newJudgeCalls: 0, newAsrCalls: 0, newApiSpendUsd: 0,
    sourceRuns,
    lineagePolicy: 'Publication stable_key and run_id are rebased consistently in every canonical artifact. source_run_id/source_stable_key identify the immediate bundled source; extraction_lineage preserves its original identity, parsed-row JSON SHA-256 and all prior source/preparation/extraction lineage. Source artifact SHA-256 pins bundled bytes; upstream hashes retain imported historical claims.',
    limitations: [
      'This is a publication-owned composition, not an upstream collection run, new inference, rejudging or independent replication.',
      'No source-reports are synthesized: all reports and charts are recomputed from the selected bundled observations.',
      'Source snapshots and original imported artifacts remain unchanged. Historical lineage hashes do not imply every upstream run is bundled.',
      'Captured request latency is reused, not fresh integrated ASR-to-translation latency or a controlled speed comparison.',
    ],
    generatedArtifacts: [...outputs].sort(([left], [right]) => left.localeCompare(right)).map(([relative, contents]) => ({ path: relative, sha256: sha256(contents), bytes: Buffer.byteLength(contents) })),
  }));
  return outputs;
}

function verifyComposedInventory(root: string, outputs: ArtifactContents): void {
  assert(!existsSync(path.join(root, 'import-provenance.json')), 'A composition is not an imported upstream run');
  const visit = (relative: string): void => {
    const absolute = inside(root, relative);
    if (!existsSync(absolute)) return;
    for (const entry of readdirSync(absolute, { withFileTypes: true })) {
      const child = `${relative}/${entry.name}`;
      assert(!entry.isSymbolicLink(), `Unexpected current publication symlink: ${child}`);
      if (entry.isDirectory()) {
        assert([...outputs.keys()].some((name) => name.startsWith(`${child}/`)), `Unexpected current publication directory: ${child}`);
        visit(child);
      } else assert(entry.isFile() && outputs.has(child), `Unexpected current publication artifact: ${child}`);
    }
  };
  for (const relative of ['inputs', 'evidence', 'reports', 'assets']) visit(relative);
}

export function rebuildSavedExperiments(projectRoot: string): void {
  for (const experiment of SAVED_EXPERIMENTS) {
    const root = path.join(projectRoot, 'experiments', experiment.directory);
    verifyMappings(root, experiment);
    for (const [relative, contents] of buildOutputs(root, experiment)) writeChanged(inside(root, relative), contents);
  }
  const [relative, contents] = sharedDirectObservationOutput(projectRoot);
  writeChanged(inside(projectRoot, relative), contents);
  for (const experiment of COMPOSED_EXPERIMENTS) {
    const composedRoot = path.join(projectRoot, 'experiments', experiment.directory);
    const composed = buildComposedOutputs(projectRoot, experiment);
    verifyComposedInventory(composedRoot, composed);
    for (const [name, bytes] of composed) writeChanged(inside(composedRoot, name), bytes);
  }
}

export function verifySavedExperiments(projectRoot: string): void {
  for (const experiment of SAVED_EXPERIMENTS) {
    const root = path.join(projectRoot, 'experiments', experiment.directory);
    verifyMappings(root, experiment);
    for (const [relative, expected] of buildOutputs(root, experiment)) assert.equal(readFileSync(inside(root, relative), 'utf8'), expected, `Derived artifact changed (run experiments:rebuild): ${experiment.directory}/${relative}`);
  }
  const [relative, expected] = sharedDirectObservationOutput(projectRoot);
  assert.equal(readFileSync(inside(projectRoot, relative), 'utf8'), expected, `Shared direct observation report changed (run experiments:rebuild): ${relative}`);
  for (const experiment of COMPOSED_EXPERIMENTS) {
    const composedRoot = path.join(projectRoot, 'experiments', experiment.directory);
    const composed = buildComposedOutputs(projectRoot, experiment);
    verifyComposedInventory(composedRoot, composed);
    for (const [name, contents] of composed) {
      const bytes = typeof contents === 'string' ? Buffer.from(contents, 'utf8') : contents;
      assert(readFileSync(inside(composedRoot, name)).equals(bytes), `Composed publication artifact changed (run experiments:rebuild): ${experiment.directory}/${name}`);
    }
  }
}
