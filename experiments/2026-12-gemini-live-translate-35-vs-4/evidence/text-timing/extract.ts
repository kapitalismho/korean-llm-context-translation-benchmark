import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import { computeFileSha256, readJsonlRecords } from '../../src/run-artifacts.js';

// Offline extract of the Gemini Live text-arrival evidence for publication: only the per-turn timing
// anchors and the transcript events (text + arrival time) of every saved session. Provider usage
// payloads, audio assets and output-audio timing are not extracted. No network, no provider code.
globalThis.fetch = async () => { throw new Error('Network calls are prohibited during offline extraction'); };
type Row = Record<string, unknown> & { stable_key: string };
const extractDir = fileURLToPath(new URL('./', import.meta.url));
const repoDir = path.resolve(extractDir, '../..');
const extractId = 'gemini-live-35-vs-4-text-timing-20261204-001';
assert.equal(path.basename(extractDir), extractId);
const sourceRunId = 'exp1-gemini-live-35-vs-4-20261203-002';
const sourceDir = path.join(repoDir, 'output', sourceRunId);
const detailsFile = path.join(sourceDir, 'translation-provider-details.jsonl');
const outputFile = path.join(extractDir, 'live-transcript-timing.jsonl');
const provenanceFile = path.join(extractDir, 'extraction-provenance.json');
for (const file of [outputFile, provenanceFile]) assert(!fs.existsSync(file), `Refusing to overwrite ${file}`);

const detailsSha256 = computeFileSha256(detailsFile);
const eventFields = ['turnKind', 'turnIndex', 'text', 'finished', 'languageCode', 'speakerLabel', 'receivedAtMs'] as const;
const timingFields = ['turnKind', 'turnIndex', 'audioStartMs', 'speechOnsetMs', 'speechEndMs', 'audioStreamEndMs', 'collectedMs'] as const;
const pick = <T extends readonly string[]>(row: Record<string, unknown>, fields: T): Record<T[number], unknown> => {
  for (const field of fields) assert(field in row, `Missing field ${field}`);
  return Object.fromEntries(fields.map((field) => [field, row[field]])) as Record<T[number], unknown>;
};
const events = (value: unknown, label: string): Record<string, unknown>[] => {
  assert(Array.isArray(value), `${label} must be an array`);
  return value.map((event) => pick(event as Record<string, unknown>, eventFields));
};
const rows = readJsonlRecords<Row>(detailsFile).map((record) => {
  const [runId, sourceId, targetLanguage, participantId, extra] = record.stable_key.split('::');
  assert.equal(runId, sourceRunId);
  assert(sourceId && targetLanguage && participantId && extra === undefined, `Malformed stable key: ${record.stable_key}`);
  assert.equal(record.provider, 'gemini-live-translate');
  assert.equal(record.trailing_silence_ms, 3000);
  assert(Array.isArray(record.turn_timings));
  return {
    stable_key: record.stable_key, source_id: sourceId, target_language: targetLanguage, participant_id: participantId,
    model: record.model, trailing_silence_ms: record.trailing_silence_ms, setup_complete_ms: record.setup_complete_ms,
    turn_timings: (record.turn_timings as Record<string, unknown>[]).map((timing) => pick(timing, timingFields)),
    input_transcription_events: events(record.input_transcription_events, 'input_transcription_events'),
    context_output_transcription_events: events(record.context_output_transcription_events, 'context_output_transcription_events'),
    current_output_transcription_events: events(record.current_output_transcription_events, 'current_output_transcription_events'),
  };
});
assert.equal(rows.length, 1294);
assert.equal(new Set(rows.map((row) => row.stable_key)).size, rows.length);
fs.writeFileSync(outputFile, `${rows.map((row) => JSON.stringify(row)).join('\n')}\n`, { encoding: 'utf8', flag: 'wx' });
assert.equal(computeFileSha256(detailsFile), detailsSha256, 'Source changed during extraction');
fs.writeFileSync(provenanceFile, `${JSON.stringify({
  extractId, sourceRunId, sourceFile: `output/${sourceRunId}/translation-provider-details.jsonl`, sourceSha256: detailsSha256,
  extractTool: `output/${extractId}/extract.ts`, extractToolSha256: computeFileSha256(fileURLToPath(import.meta.url)),
  outputFile: 'live-transcript-timing.jsonl', outputSha256: computeFileSha256(outputFile), sessions: rows.length,
  sessionsByParticipant: Object.fromEntries([...new Set(rows.map((row) => row.participant_id))].sort().map((id) => [id, rows.filter((row) => row.participant_id === id).length])),
  fields: { session: ['stable_key', 'source_id', 'target_language', 'participant_id', 'model', 'trailing_silence_ms', 'setup_complete_ms'], turnTimings: timingFields, transcriptEvents: eventFields },
  clock: 'All *Ms values are milliseconds since the client opened the Live session. speechOnsetMs/speechEndMs are the capture-equivalent instants of the first/last voiced 10 ms window (-40 dBFS RMS) of each turn\'s input audio, streamed in real time; receivedAtMs is when the client received the transcript fragment.',
  excluded: 'Provider usage metadata, input audio asset descriptors, output-audio timing and token counts.',
  newApiCallCount: 0,
}, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' });
console.log(`Extracted ${rows.length} sessions to ${path.relative(repoDir, outputFile)}`);
