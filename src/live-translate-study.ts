import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

import type { NormalizedJudgeRecord, TargetLanguageCode } from './benchmark-types.js';
import { renderPanelLeaderboardSvg } from './leaderboard-figures.js';
import {
  computeTrimmedCodepointCer, copyEvidence, inside, jsonText, readJson, readRows, sha256, writeChanged,
  type FileMapping, type Provenance,
} from './saved-experiments.js';

// Gemini Live Translate 3.5 vs 4 study (Experiment 3). Publication-only: reads frozen artifacts, never a provider.
// Quality comes from the bundled 23-system Experiment 1 evidence; text-arrival timing from the bundled transcript extract.
const LANGUAGE_CODES: TargetLanguageCode[] = ['en', 'ja', 'zh-Hans'];
const GEMINI35 = 'gemini35-live-translate-two-voice';
const GEMINI4 = 'gemini4-live-translate-two-voice';
export const LIVE_STUDY = {
  directory: '2026-12-gemini-live-translate-35-vs-4',
  studyId: 'gemini-live-35-vs-4-study-20261204',
  translationRunId: 'exp1-gemini-live-35-vs-4-20261203-002',
  judgeRunId: 'exp1-gemini-live-35-vs-4-astra-high-20261203-001',
  extractId: 'gemini-live-35-vs-4-text-timing-20261204-001',
  diagnosisRunId: 'exp1-gemini-live-timing-prepare-20261203-001',
  qualitySnapshot: { directory: '2026-12-astra-integrated-23-system', runId: 'unified-23arm-astra-high-20261204-001' },
  participants: [
    { participantId: GEMINI35, label: 'Gemini 3.5 Live Translate', model: 'gemini-3.5-live-translate-preview' },
    { participantId: GEMINI4, label: 'Gemini 4 Live Translate', model: 'gemini-4-live-translate' },
  ],
  sessions: { [GEMINI35]: 648, [GEMINI4]: 646 },
  bootstrap: { seed: 20261204, resamples: 10000 },
} as const;
const IMPORTS = [
  [`output/${LIVE_STUDY.translationRunId}/manifest.json`, 'evidence/translation-run/manifest.json'],
  [`output/${LIVE_STUDY.translationRunId}/translation-failures.jsonl`, 'evidence/translation-run/translation-failures.jsonl'],
  [`output/${LIVE_STUDY.translationRunId}/reports/live-timing-turns.jsonl`, 'evidence/source-reports/live-timing-turns.jsonl'],
  [`output/${LIVE_STUDY.translationRunId}/reports/live-timing-summary.json`, 'evidence/source-reports/live-timing-summary.json'],
  [`output/${LIVE_STUDY.judgeRunId}/manifest.json`, 'evidence/judge-run/manifest.json'],
  [`output/${LIVE_STUDY.extractId}/live-transcript-timing.jsonl`, 'evidence/text-timing/live-transcript-timing.jsonl'],
  [`output/${LIVE_STUDY.extractId}/extraction-provenance.json`, 'evidence/text-timing/extraction-provenance.json'],
  [`output/${LIVE_STUDY.extractId}/extract.ts`, 'evidence/text-timing/extract.ts'],
  [`output/${LIVE_STUDY.diagnosisRunId}/probe-failed-cells.ts`, 'evidence/failure-diagnosis/probe-failed-cells.ts'],
  // *.log is gitignored in this repository; the console capture is published byte-identical under a .txt name.
  [`output/${LIVE_STUDY.diagnosisRunId}/probe-failed-cells.log`, 'evidence/failure-diagnosis/probe-failed-cells.log.txt'],
] as const;

// Text-arrival metrics: identical definitions to the collection harness report (scripts/summarize-live-timing.ts).
const TEXT_LAG_SHARES = [0.25, 0.5, 0.75, 1] as const;
const METRICS = [
  'source_text_first_ms', 'source_text_final_ms', 'translation_text_first_ms', 'translation_text_final_ms',
  'translation_lag_mean_ms', 'translation_lag_p25_ms', 'translation_lag_p50_ms', 'translation_lag_p75_ms', 'translation_lag_p100_ms',
  'translation_vs_source_first_ms', 'translation_updates_after_source_final', 'source_text_updates', 'translation_text_updates',
] as const;
type Metric = typeof METRICS[number];
const METRIC_DEFINITIONS: Record<Metric, string> = {
  source_text_first_ms: 'First non-empty source-text (input transcription) fragment minus speech onset.',
  source_text_final_ms: 'Last source-text fragment minus speech end: when the source text is complete.',
  translation_text_first_ms: 'First non-empty translation-text (output transcription) fragment minus speech onset.',
  translation_text_final_ms: 'Last translation-text fragment minus speech end: when the translation text is complete.',
  translation_lag_mean_ms: 'Mean of translation_lag_p25..p100: how far the translation text trails the source text while both stream.',
  translation_lag_p25_ms: 'Arrival of the fragment that brings the translation to 25% of its final content characters minus the same for the source text.',
  translation_lag_p50_ms: 'As translation_lag_p25_ms at 50%.',
  translation_lag_p75_ms: 'As translation_lag_p25_ms at 75%.',
  translation_lag_p100_ms: 'Translation text complete minus source text complete.',
  translation_vs_source_first_ms: 'First translation-text fragment minus first source-text fragment.',
  translation_updates_after_source_final: 'Translation-text fragments arriving after the last source-text fragment.',
  source_text_updates: 'Non-empty source-text fragments in the turn.',
  translation_text_updates: 'Non-empty translation-text fragments in the turn.',
};
const HEADLINE_METRICS: Metric[] = ['source_text_first_ms', 'source_text_final_ms', 'translation_text_first_ms', 'translation_text_final_ms', 'translation_lag_mean_ms', 'translation_lag_p100_ms', 'translation_vs_source_first_ms', 'translation_updates_after_source_final'];

type JsonObject = Record<string, unknown>;
interface TranscriptEvent { turnKind: 'context' | 'current'; turnIndex: number | null; text: string; receivedAtMs: number }
interface TurnTiming { turnKind: 'context' | 'current'; turnIndex: number | null; speechOnsetMs: number | null; speechEndMs: number | null }
interface Session {
  stable_key: string; source_id: string; target_language: TargetLanguageCode; participant_id: string; model: string; trailing_silence_ms: number;
  turn_timings: TurnTiming[]; input_transcription_events: TranscriptEvent[];
  context_output_transcription_events: TranscriptEvent[]; current_output_transcription_events: TranscriptEvent[];
}
interface TurnRow {
  stableKey: string; participantId: string; model: string; targetLanguage: string; turnKind: 'context' | 'current';
  turnIndex: number | null; speechDurationMs: number; metrics: Record<Metric, number | null>;
}
interface Stats { count: number; meanMs: number; p50Ms: number; p90Ms: number; p95Ms: number; minMs: number; maxMs: number }
interface CerCell { sourceId: string; language: TargetLanguageCode; stableKey: string; currentCer: number | null; judgeStatus: string; penalty: number | null }

export function accumulateTranscript(fragments: readonly string[]): string {
  let accumulated = '';
  for (const fragment of fragments) {
    if (fragment.length === 0) continue;
    if (fragment.startsWith(accumulated)) accumulated = fragment;
    else if (accumulated.endsWith(fragment)) continue;
    else accumulated += fragment;
  }
  return accumulated;
}

function contentProgress(events: readonly TranscriptEvent[]): number[] {
  const fragments: string[] = [];
  return events.map((event) => {
    fragments.push(event.text);
    return accumulateTranscript(fragments).normalize('NFKC').replace(/[\s\p{P}\p{S}]+/gu, '').length;
  });
}

function reachedShareAt(events: readonly TranscriptEvent[], progress: readonly number[], share: number): number | null {
  const finalLength = progress.at(-1) ?? 0;
  if (finalLength === 0) return null;
  return events[progress.findIndex((length) => length >= finalLength * share)]!.receivedAtMs;
}

export function turnMetrics(timing: TurnTiming, input: readonly TranscriptEvent[], output: readonly TranscriptEvent[]): Record<Metric, number | null> {
  const minus = (left: number | null | undefined, right: number | null | undefined) => (left == null || right == null ? null : left - right);
  const inFirst = input[0]?.receivedAtMs;
  const inLast = input.at(-1)?.receivedAtMs;
  const outFirst = output[0]?.receivedAtMs;
  const outLast = output.at(-1)?.receivedAtMs;
  const inputProgress = contentProgress(input);
  const outputProgress = contentProgress(output);
  const textLags = TEXT_LAG_SHARES.map((share) => minus(reachedShareAt(output, outputProgress, share), reachedShareAt(input, inputProgress, share)));
  const knownLags = textLags.filter((lag): lag is number => lag !== null);
  return {
    source_text_first_ms: minus(inFirst, timing.speechOnsetMs),
    source_text_final_ms: minus(inLast, timing.speechEndMs),
    translation_text_first_ms: minus(outFirst, timing.speechOnsetMs),
    translation_text_final_ms: minus(outLast, timing.speechEndMs),
    translation_lag_mean_ms: knownLags.length === TEXT_LAG_SHARES.length ? knownLags.reduce((sum, lag) => sum + lag, 0) / knownLags.length : null,
    translation_lag_p25_ms: textLags[0]!,
    translation_lag_p50_ms: textLags[1]!,
    translation_lag_p75_ms: textLags[2]!,
    translation_lag_p100_ms: textLags[3]!,
    translation_vs_source_first_ms: minus(outFirst, inFirst),
    translation_updates_after_source_final: inLast === undefined ? null : output.filter((event) => event.receivedAtMs > inLast).length,
    source_text_updates: input.length,
    translation_text_updates: output.length,
  };
}

function turnRows(session: Session): TurnRow[] {
  const output = [...session.context_output_transcription_events, ...session.current_output_transcription_events];
  return session.turn_timings.map((timing) => {
    const inTurn = (event: TranscriptEvent) => event.turnKind === timing.turnKind && event.turnIndex === timing.turnIndex && event.text.trim().length > 0;
    return {
      stableKey: session.stable_key, participantId: session.participant_id, model: session.model, targetLanguage: session.target_language,
      turnKind: timing.turnKind, turnIndex: timing.turnIndex,
      speechDurationMs: timing.speechOnsetMs === null || timing.speechEndMs === null ? 0 : timing.speechEndMs - timing.speechOnsetMs,
      metrics: turnMetrics(timing, session.input_transcription_events.filter(inTurn), output.filter(inTurn)),
    };
  });
}

/** R7 percentiles with the collection report's rounding. */
function stats(values: readonly number[]): Stats {
  if (values.length === 0) return { count: 0, meanMs: 0, p50Ms: 0, p90Ms: 0, p95Ms: 0, minMs: 0, maxMs: 0 };
  const sorted = [...values].sort((left, right) => left - right);
  const percentile = (quantile: number): number => {
    if (sorted.length === 1) return sorted[0]!;
    const position = (sorted.length - 1) * quantile;
    const lower = Math.floor(position);
    const upper = Math.ceil(position);
    return lower === upper ? sorted[lower]! : sorted[lower]! + ((sorted[upper]! - sorted[lower]!) * (position - lower));
  };
  return {
    count: sorted.length, meanMs: Math.round(sorted.reduce((sum, value) => sum + value, 0) / sorted.length),
    p50Ms: Math.round(percentile(0.5)), p90Ms: Math.round(percentile(0.9)), p95Ms: Math.round(percentile(0.95)),
    minMs: sorted[0]!, maxMs: sorted.at(-1)!,
  };
}

function groupTurns(rows: readonly TurnRow[]): Record<string, TurnRow[]> {
  // A session's first turn also absorbs model start-up, so it is reported apart from later context turns.
  const groups: Record<string, TurnRow[]> = {
    current: rows.filter((row) => row.turnKind === 'current'),
    context_first: rows.filter((row) => row.turnKind === 'context' && row.turnIndex === 0),
    context_rest: rows.filter((row) => row.turnKind === 'context' && row.turnIndex !== 0),
  };
  for (const language of [...new Set(rows.map((row) => row.targetLanguage))].sort()) groups[`current:${language}`] = groups.current!.filter((row) => row.targetLanguage === language);
  return groups;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length;

function pairedSummary(cells: ReadonlyArray<{ cell: string; language: string; gemini35: number; gemini4: number }>) {
  const summarize = (rows: typeof cells) => {
    const differences = rows.map((row) => row.gemini4 - row.gemini35);
    const random = mulberry32(LIVE_STUDY.bootstrap.seed);
    const resampled = Array.from({ length: LIVE_STUDY.bootstrap.resamples }, () => {
      let sum = 0;
      for (let index = 0; index < differences.length; index += 1) sum += differences[Math.floor(random() * differences.length)]!;
      return sum / differences.length;
    }).sort((left, right) => left - right);
    const rank = (quantile: number) => resampled[Math.ceil(quantile * resampled.length) - 1]!;
    return {
      pairedCells: rows.length,
      meanPenalty: { [GEMINI35]: mean(rows.map((row) => row.gemini35)), [GEMINI4]: mean(rows.map((row) => row.gemini4)) },
      meanDifferenceGemini4MinusGemini35: mean(differences),
      bootstrap95: [rank(0.025), rank(0.975)],
      gemini4Better: differences.filter((value) => value < 0).length,
      gemini4Worse: differences.filter((value) => value > 0).length,
      tied: differences.filter((value) => value === 0).length,
    };
  };
  return {
    ...summarize(cells),
    byLanguage: Object.fromEntries(LANGUAGE_CODES.map((language) => {
      const rows = cells.filter((row) => row.language === language);
      return [language, { pairedCells: rows.length, meanPenalty: { [GEMINI35]: mean(rows.map((row) => row.gemini35)), [GEMINI4]: mean(rows.map((row) => row.gemini4)) } }];
    })),
  };
}

/** Diagnostic CER: NFC, then Unicode whitespace and punctuation removed; otherwise the same codepoint Levenshtein. */
function normalizedCer(reference: string, transcript: string): number | null {
  const normalize = (value: string) => Array.from(value.normalize('NFC')).filter((character) => !/[\p{White_Space}\p{P}]/u.test(character)).join('');
  return computeTrimmedCodepointCer(normalize(reference), normalize(transcript));
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

function buildOutputs(projectRoot: string): Map<string, string> {
  const root = path.join(projectRoot, 'experiments', LIVE_STUDY.directory);
  const imported = readJson<Provenance>(path.join(root, 'import-provenance.json'));
  const local = (relative: string): string => {
    const mapping = imported.files.find((file) => file.local === relative);
    assert(mapping, `Unmapped study evidence: ${relative}`);
    const bytes = readFileSync(inside(root, relative));
    assert.equal(sha256(bytes), mapping.localSha256, `Study evidence changed: ${relative}`);
    return bytes.toString('utf8');
  };
  const rows = <T>(text: string): T[] => text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line) as T);

  // Quality evidence: pinned bytes of the bundled 23-system snapshot.
  const snapshotDirectory = `experiments/${LIVE_STUDY.qualitySnapshot.directory}`;
  const snapshotRoot = inside(projectRoot, snapshotDirectory);
  const snapshotImport = readJson<Provenance>(path.join(snapshotRoot, 'import-provenance.json'));
  const pinned: JsonObject[] = [];
  const snapshot = (relative: string): string => {
    const mapping = snapshotImport.files.find((file) => file.local === relative);
    assert(mapping, `Unmapped snapshot evidence: ${relative}`);
    const bytes = readFileSync(inside(snapshotRoot, relative));
    assert.equal(sha256(bytes), mapping.localSha256, `Snapshot evidence changed: ${relative}`);
    pinned.push({ path: `${snapshotDirectory}/${relative}`, sha256: mapping.localSha256, bytes: bytes.length });
    return bytes.toString('utf8');
  };
  const dataset = JSON.parse(snapshot('inputs/runtime.json')) as Array<{ sampleId: string; currentSource: { sourceText: string } }>;
  const reference = new Map(dataset.map((sample) => [sample.sampleId, sample.currentSource.sourceText]));
  const judges = rows<NormalizedJudgeRecord>(snapshot('evidence/judge-normalized.jsonl')).filter((row) => row.participant_id === GEMINI35 || row.participant_id === GEMINI4);
  const penalty = new Map(judges.map((row) => [`${row.source_id}::${row.target_language}::${row.participant_id}`, row.summary!.total_penalty]));
  assert.equal(judges.length, LIVE_STUDY.sessions[GEMINI35] + LIVE_STUDY.sessions[GEMINI4]);
  const cerReport = JSON.parse(snapshot('evidence/source-reports/audio-current-cer-le5-astra-high.json')) as { runId: string; participants: Array<{ participantId: string; cells: CerCell[] }> };
  assert.equal(cerReport.runId, LIVE_STUDY.qualitySnapshot.runId);
  const cer = new Map<string, CerCell>(cerReport.participants.filter((row) => row.participantId === GEMINI35 || row.participantId === GEMINI4).flatMap((participant) => participant.cells.map((cell) => [`${cell.sourceId}::${cell.language}::${participant.participantId}`, cell] as const)));
  const assembly = JSON.parse(snapshot('evidence/assembly-provenance.json')) as { liveTranslateSources: { translationRunId: string; judgeRunId: string; protocol: JsonObject; excludedEmptyTranslationJudgments: { judgments: Array<{ cell: string; summary: { total_penalty: number } }> } } };
  assert.equal(assembly.liveTranslateSources.translationRunId, LIVE_STUDY.translationRunId);
  assert.equal(assembly.liveTranslateSources.judgeRunId, LIVE_STUDY.judgeRunId);

  // Timing evidence.
  const sessions = rows<Session>(local('evidence/text-timing/live-transcript-timing.jsonl'));
  const extraction = JSON.parse(local('evidence/text-timing/extraction-provenance.json')) as { sourceRunId: string; outputSha256: string; sessions: number };
  assert.equal(extraction.sourceRunId, LIVE_STUDY.translationRunId);
  assert.equal(extraction.outputSha256, sha256(readFileSync(inside(root, 'evidence/text-timing/live-transcript-timing.jsonl'))));
  assert.equal(extraction.sessions, sessions.length);
  for (const participant of LIVE_STUDY.participants) {
    const own = sessions.filter((session) => session.participant_id === participant.participantId);
    assert.equal(own.length, LIVE_STUDY.sessions[participant.participantId]);
    assert(own.every((session) => session.model === participant.model && session.trailing_silence_ms === 3000));
  }
  const failures = rows<JsonObject & { stable_key: string; recorded_at: string }>(local('evidence/translation-run/translation-failures.jsonl'));
  const sessionKeys = new Set(sessions.map((session) => session.stable_key));
  const latestFailure = new Map<string, JsonObject & { stable_key: string; recorded_at: string }>();
  for (const failure of failures) if (!latestFailure.has(failure.stable_key) || latestFailure.get(failure.stable_key)!.recorded_at <= failure.recorded_at) latestFailure.set(failure.stable_key, failure);
  const unresolved = [...latestFailure.values()].filter((failure) => !sessionKeys.has(failure.stable_key));
  assert.equal(unresolved.length, 2);

  // Per-turn text timing, recomputed and checked against the collection report.
  const turns = sessions.flatMap(turnRows);
  assert.deepEqual(turns, rows<TurnRow>(local('evidence/source-reports/live-timing-turns.jsonl')), 'Recomputed text-timing turns differ from the collection report');
  const sourceSummary = JSON.parse(local('evidence/source-reports/live-timing-summary.json')) as { runId: string; percentileMethod: string; summary: Record<string, Record<string, Record<Metric, Stats>>> };
  assert.equal(sourceSummary.runId, LIVE_STUDY.translationRunId);
  assert.equal(sourceSummary.percentileMethod, 'r7-linear-interpolation');
  const timing: Record<string, Record<string, Record<Metric, Stats>>> = {};
  const turnCounts: Record<string, Record<string, number>> = {};
  for (const participant of LIVE_STUDY.participants) {
    const groups = groupTurns(turns.filter((row) => row.participantId === participant.participantId));
    timing[participant.participantId] = Object.fromEntries(Object.entries(groups).map(([group, groupRows]) => [group, Object.fromEntries(METRICS.map((metric) => {
      const computed = stats(groupRows.flatMap((row) => row.metrics[metric] === null ? [] : [row.metrics[metric]!]));
      const saved = sourceSummary.summary[participant.participantId]![group]![metric];
      for (const field of ['count', 'meanMs', 'p50Ms', 'p90Ms', 'p95Ms', 'minMs', 'maxMs'] as const) assert.equal(computed[field], saved[field], `Text-timing summary ${participant.participantId}/${group}/${metric}/${field}`);
      return [metric, computed];
    }))])) as Record<string, Record<Metric, Stats>>;
    turnCounts[participant.participantId] = Object.fromEntries(Object.entries(groups).map(([group, groupRows]) => [group, groupRows.length]));
  }
  const headline = Object.fromEntries(['current', 'context_first', 'context_rest'].map((group) => [group, Object.fromEntries(HEADLINE_METRICS.map((metric) => [metric, Object.fromEntries(LIVE_STUDY.participants.map((participant) => {
    const value = timing[participant.participantId]![group]![metric];
    return [participant.participantId, { p50: value.p50Ms, p90: value.p90Ms, mean: value.meanMs, n: value.count }];
  }))]))]));

  // Quality: matched cells, recognition-conditioned subsets, and the empty-translation sensitivity.
  const cells = dataset.flatMap((sample) => LANGUAGE_CODES.map((language) => `${sample.sampleId}::${language}`));
  const transcript = new Map(sessions.map((session) => [`${session.source_id}::${session.target_language}::${session.participant_id}`, accumulateTranscript(session.input_transcription_events.filter((event) => event.turnKind === 'current' && event.turnIndex === null && typeof event.text === 'string').map((event) => event.text)).trim()]));
  const recognition = new Map<string, { raw: number | null; normalized: number | null }>();
  for (const [key, text] of transcript) {
    const sourceId = key.split('::')[0]!;
    const saved = cer.get(key);
    assert(saved, `Missing CER cell: ${key}`);
    const raw = text ? computeTrimmedCodepointCer(reference.get(sourceId)!, text) : null;
    assert.equal(raw, saved.currentCer, `Transcript CER differs from the snapshot CER report: ${key}`);
    recognition.set(key, { raw, normalized: text ? normalizedCer(reference.get(sourceId)!, text) : null });
  }
  const pairs = cells.flatMap((cell) => {
    const left = penalty.get(`${cell}::${GEMINI35}`);
    const right = penalty.get(`${cell}::${GEMINI4}`);
    return left === undefined || right === undefined ? [] : [{ cell, language: cell.split('::')[1]!, gemini35: left, gemini4: right }];
  });
  const clean = (cell: string, kind: 'raw' | 'normalized') => LIVE_STUDY.participants.every((participant) => {
    const value = recognition.get(`${cell}::${participant.participantId}`)?.[kind];
    return typeof value === 'number' && value <= 0.05;
  });
  const own = (kind: 'raw' | 'normalized') => Object.fromEntries(LIVE_STUDY.participants.map((participant) => {
    const selected = cells.flatMap((cell) => {
      const value = recognition.get(`${cell}::${participant.participantId}`)?.[kind];
      const score = penalty.get(`${cell}::${participant.participantId}`);
      return typeof value === 'number' && value <= 0.05 && score !== undefined ? [score] : [];
    });
    return [participant.participantId, { cells: selected.length, meanPenalty: mean(selected) }];
  }));
  const excluded = assembly.liveTranslateSources.excludedEmptyTranslationJudgments.judgments;
  assert.equal(excluded.length, 2);
  const allValid = Object.fromEntries(LIVE_STUDY.participants.map((participant) => {
    const scores = judges.filter((row) => row.participant_id === participant.participantId).map((row) => row.summary!.total_penalty);
    const withEmpty = participant.participantId === GEMINI4 ? [...scores, ...excluded.map((row) => row.summary.total_penalty)] : scores;
    return [participant.participantId, { cells: scores.length, meanPenalty: mean(scores), withEmptyTranslationsScored: { cells: withEmpty.length, meanPenalty: mean(withEmpty) } }];
  }));
  const recognitionSummary = Object.fromEntries(LIVE_STUDY.participants.map((participant) => {
    const values = [...recognition].filter(([key]) => key.endsWith(`::${participant.participantId}`)).map(([, value]) => value);
    return [participant.participantId, {
      translatedCells: values.length, recognitionAvailable: values.filter((value) => value.raw !== null).length,
      medianCurrentCer: median(values.flatMap((value) => value.raw === null ? [] : [value.raw])),
      medianNormalizedCurrentCer: median(values.flatMap((value) => value.normalized === null ? [] : [value.normalized])),
    }];
  }));

  const outputs = new Map<string, string>();
  outputs.set('reports/paired-quality.json', jsonText({
    studyId: LIVE_STUDY.studyId, judge: 'gpt-6-astra-effort-high', metric: 'Saved MQM total penalty (minor 1, major 5, critical 25); lower is better.',
    sources: { snapshot: LIVE_STUDY.qualitySnapshot, pinnedFiles: pinned },
    allValidCells: allValid,
    matchedAllCells: pairedSummary(pairs),
    matchedBothCurrentCerLe5: { cerMethod: 'Trim-only Unicode-codepoint Levenshtein, as Experiment 1.', ...pairedSummary(pairs.filter((pair) => clean(pair.cell, 'raw'))) },
    matchedBothNormalizedCurrentCerLe5: { cerMethod: 'Diagnostic: NFC, Unicode whitespace and punctuation removed before the same Levenshtein.', ...pairedSummary(pairs.filter((pair) => clean(pair.cell, 'normalized'))) },
    ownCurrentCerLe5: own('raw'), ownNormalizedCurrentCerLe5: own('normalized'),
    recognition: recognitionSummary,
    bootstrap: { method: 'Paired cell resampling with replacement; nearest-rank 2.5%/97.5% of resampled mean differences.', ...LIVE_STUDY.bootstrap },
    notes: [
      'Both systems received the same saved two-voice audio. Recognition differs per system, so own-CER subsets select different cells; the matched both-CER subsets compare identical cells.',
      'Current CER <= 5% permits residual recognition errors and does not constrain context-turn recognition.',
      'withEmptyTranslationsScored adds the two Gemini 4 cells without output as empty translations judged by the same Astra prompt (25 each); every other figure excludes them.',
    ],
  }));
  outputs.set('reports/text-timing.summary.json', jsonText({
    studyId: LIVE_STUDY.studyId, sourceRunId: LIVE_STUDY.translationRunId,
    scope: 'Arrival of source text (input transcription) and translation text (output transcription) in the Live session; output audio is not evaluated.',
    clock: 'Milliseconds relative to capture-equivalent speech onset/end of each turn (first/last voiced 10 ms window at -40 dBFS RMS of the saved input audio, streamed in real time). Negative values mean text arrived before that instant.',
    protocol: assembly.liveTranslateSources.protocol,
    percentileMethod: 'r7-linear-interpolation', groups: { current: 'Scored current utterance', context_first: 'First turn of the session (includes session start-up)', context_rest: 'Later context turns' },
    metrics: METRIC_DEFINITIONS, sessions: LIVE_STUDY.sessions, turns: turnCounts,
    headline, summary: timing,
    verification: 'Every per-turn metric and every summary statistic equals the collection report bundled in evidence/source-reports.',
  }));
  outputs.set('reports/translation-failures.json', jsonText({
    studyId: LIVE_STUDY.studyId, policy: 'Unresolved translation failures are excluded from scores.',
    unresolved: unresolved.map((failure) => ({ stableKey: failure.stable_key, participantId: failure.participant_id, sourceId: failure.source_id, targetLanguage: failure.target_language, attemptsUsed: failure.attempts_used, finalDisposition: failure.final_disposition, errorClass: failure.error_class, lastError: failure.last_error_summary })),
    attemptHistoryRows: failures.length,
    diagnosis: 'evidence/failure-diagnosis/probe-failed-cells.log.txt: a later rerun of both cells per model. Gemini 4 transcribed the Korean audio of the failing turn as Japanese kana and emitted no translation text until the client timed out; Gemini 3.5 translated both cells.',
  }));
  const figureMetrics: Array<[Metric, string]> = [
    ['source_text_final_ms', 'Source text complete · after speech end'],
    ['translation_text_final_ms', 'Translation text complete · after speech end'],
    ['translation_lag_mean_ms', 'Translation text behind source text · while streaming'],
    ['translation_text_first_ms', 'First translation text · after speech onset'],
  ];
  outputs.set('assets/text-timing.svg', `${renderPanelLeaderboardSvg({
    title: 'Gemini Live Translate — when the text arrives',
    subtitle: `Median seconds over scored current utterances (n=${LIVE_STUDY.sessions[GEMINI35]} / ${LIVE_STUDY.sessions[GEMINI4]}), lower is earlier`,
    axisLabel: 'Seconds (median)',
    groups: figureMetrics.map(([metric, title]) => ({
      title, color: 'speech' as const,
      rows: LIVE_STUDY.participants.map((participant) => {
        const value = timing[participant.participantId]!.current![metric].p50Ms;
        assert(value >= 0, `Negative median in figure: ${metric}`);
        return { label: participant.label, value: value / 1000 };
      }),
    })),
  })}\n`);
  outputs.set('manifest.json', jsonText({
    studyId: LIVE_STUDY.studyId, publicationOwnedIdentity: true, upstreamCollectionRun: false,
    participants: LIVE_STUDY.participants, sourceRunIds: { translation: LIVE_STUDY.translationRunId, judge: LIVE_STUDY.judgeRunId, textTimingExtract: LIVE_STUDY.extractId, qualitySnapshot: LIVE_STUDY.qualitySnapshot.runId },
    generatedArtifacts: [...outputs].sort(([left], [right]) => left.localeCompare(right)).map(([relative, contents]) => ({ path: relative, sha256: sha256(contents), bytes: Buffer.byteLength(contents) })),
    newProviderCalls: 0,
  }));
  return outputs;
}

function verifyStudyMappings(root: string): void {
  const provenance = readJson<Provenance>(path.join(root, 'import-provenance.json'));
  assert.equal(provenance.runId, LIVE_STUDY.studyId);
  assert.deepEqual(provenance.files.map((file) => file.local).sort(), IMPORTS.map(([, local]) => local).sort());
  for (const entry of provenance.files) {
    const bytes = readFileSync(inside(root, entry.local));
    assert.equal(sha256(bytes), entry.localSha256, `Local artifact changed: ${entry.local}`);
    assert.equal(bytes.length, entry.localBytes);
    if (entry.transformation === 'byte-identical') assert.equal(entry.sourceSha256, entry.localSha256);
  }
}

function verifyStudyInventory(root: string, outputs: ReadonlyMap<string, string>): void {
  const provenance = readJson<Provenance>(path.join(root, 'import-provenance.json'));
  const allowed = new Set(['README.md', 'import-provenance.json', ...provenance.files.map((file) => file.local), ...outputs.keys()]);
  const visit = (relative: string): void => {
    for (const entry of readdirSync(relative ? inside(root, relative) : root, { withFileTypes: true })) {
      const child = relative ? `${relative}/${entry.name}` : entry.name;
      assert(!entry.isSymbolicLink(), `Unexpected study symlink: ${child}`);
      if (entry.isDirectory()) visit(child);
      else assert(allowed.has(child), `Unexpected study artifact: ${child}`);
    }
  };
  visit('');
}

export function importLiveStudy(projectRoot: string, sourceRoot: string): void {
  const root = path.join(projectRoot, 'experiments', LIVE_STUDY.directory);
  const previous = existsSync(path.join(root, 'import-provenance.json')) ? readJson<Provenance>(path.join(root, 'import-provenance.json')).files : [];
  const files: FileMapping[] = [];
  for (const [source, local] of IMPORTS) copyEvidence(sourceRoot, root, source, local, files);
  const imported = new Set(files.map((entry) => entry.local));
  for (const entry of previous) if (!imported.has(entry.local)) rmSync(inside(root, entry.local), { force: true });
  writeChanged(path.join(root, 'import-provenance.json'), jsonText({
    schemaVersion: 1, runId: LIVE_STUDY.studyId, mode: 'offline-saved-artifact-publication', files: files.sort((a, b) => a.local.localeCompare(b.local)),
    exclusions: ['Provider raw payloads, usage metadata, audio waveforms and output-audio timing', 'Console logs, launch scripts and credentials'],
    limitations: [
      'Quality figures are recomputed from the bundled 23-system Experiment 1 evidence; this directory adds no judgments.',
      'Text timing is recomputed from the bundled transcript extract and checked against the collection report; it is one collection on one network path, not a controlled latency benchmark.',
      'The failure-diagnosis log is a later rerun of the two failing cells and is descriptive only.',
    ],
  }));
  rebuildLiveStudy(projectRoot);
}

export function rebuildLiveStudy(projectRoot: string): void {
  const root = path.join(projectRoot, 'experiments', LIVE_STUDY.directory);
  verifyStudyMappings(root);
  const outputs = buildOutputs(projectRoot);
  for (const [relative, contents] of outputs) writeChanged(inside(root, relative), contents);
  verifyStudyInventory(root, outputs);
}

export function verifyLiveStudy(projectRoot: string): void {
  const root = path.join(projectRoot, 'experiments', LIVE_STUDY.directory);
  verifyStudyMappings(root);
  const outputs = buildOutputs(projectRoot);
  verifyStudyInventory(root, outputs);
  for (const [relative, expected] of outputs) assert.equal(readFileSync(inside(root, relative), 'utf8'), expected, `Derived study artifact changed (run experiments:rebuild): ${LIVE_STUDY.directory}/${relative}`);
}
