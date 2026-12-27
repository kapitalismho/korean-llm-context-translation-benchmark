import * as fs from 'node:fs';

import type { ContextRuntimeSample } from '../context-benchmark-types.js';
import type { TargetLanguageCode } from './contract.js';

interface ProbeBase {
  id: string;
  sourceId: string;
  targetLanguage: TargetLanguageCode;
}

/** A clean translation with exactly one part replaced by a known error. */
export interface PlantedProbe extends ProbeBase {
  kind: 'planted';
  base: string;
  find: string;
  replace: string;
  sourceQuote: string;
  severity: 'minor' | 'major' | 'critical';
}

export type Probe =
  | PlantedProbe
  /** Same wording with another spelling or punctuation; its score must not change. */
  | (ProbeBase & { kind: 'harmless'; base: string; translation: string })
  /** A clean translation with one error whose severity a model of another vendor confirmed; checks the size of the scores. */
  | (ProbeBase & { kind: 'scale'; base: string; translation: string; severity: 'major' | 'critical' })
  /** A flawless translation, often a free one; it must not lose points. */
  | (ProbeBase & { kind: 'correct'; translation: string })
  /** The translation of a different message; it must fail. */
  | (ProbeBase & { kind: 'swap'; fromSourceId: string; translation: string });

export function probeTranslation(probe: Probe): string {
  return probe.kind === 'planted' ? probe.base.replace(probe.find, () => probe.replace) : probe.translation;
}

export function loadProbes(filePath: string, samples: ReadonlyMap<string, ContextRuntimeSample>): Probe[] {
  const { probes } = JSON.parse(fs.readFileSync(filePath, 'utf8')) as { probes: Probe[] };
  if (new Set(probes.map((probe) => probe.id)).size !== probes.length) throw new Error('Probe ids must be unique');
  for (const probe of probes) {
    const sample = samples.get(probe.sourceId);
    if (!sample) throw new Error(`Probe ${probe.id} refers to an unknown message`);
    if (probe.kind === 'planted') {
      if (probe.base.split(probe.find).length !== 2) throw new Error(`Probe ${probe.id} must replace exactly one part`);
      if (!sample.currentSource.sourceText.includes(probe.sourceQuote)) throw new Error(`Probe ${probe.id} quotes text that is not in the message`);
    }
    if ('base' in probe && probeTranslation(probe) === probe.base) throw new Error(`Probe ${probe.id} changes nothing`);
  }
  return probes;
}

function overlaps(text: string, part: string, start: number, end: number): boolean {
  for (let at = text.indexOf(part); at !== -1; at = text.indexOf(part, at + 1)) {
    if (at < end && at + part.length > start) return true;
  }
  return false;
}

/** Whether a reported problem is located at the planted error rather than elsewhere in the sentence. */
export function pointsAtPlantedError(
  probe: PlantedProbe,
  sourceText: string,
  location: { target: string | null; source: string | null },
): boolean {
  if (location.target !== null) {
    const start = probe.base.indexOf(probe.find);
    return overlaps(probeTranslation(probe), location.target, start, start + probe.replace.length);
  }
  if (location.source === null) return false;
  const start = sourceText.indexOf(probe.sourceQuote);
  return overlaps(sourceText, location.source, start, start + probe.sourceQuote.length);
}
