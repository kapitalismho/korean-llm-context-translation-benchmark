import * as fs from 'node:fs';

import type { ContextRuntimeSample } from '../context-benchmark-types.js';

export type TargetLanguageCode = 'en' | 'ja' | 'zh-Hans';

const MQM_ERROR_CLASSES = [
  'accuracy/addition',
  'accuracy/mistranslation',
  'accuracy/omission',
  'accuracy/untranslated text',
  'fluency/character encoding',
  'fluency/grammar',
  'fluency/inconsistency',
  'fluency/punctuation',
  'fluency/register',
  'fluency/spelling',
  'style/awkward',
  'terminology/inappropriate for context',
  'terminology/inconsistent use',
  'non-translation',
  'other',
] as const;
export type MqmErrorClass = (typeof MQM_ERROR_CLASSES)[number];

/** Minor, major, critical. */
export const PENALTIES = [1, 5, 25] as const;
export type Penalty = (typeof PENALTIES)[number];

export interface AnswerPoint {
  id: string;
  quote: string;
  requirement: string;
}

export interface Answer {
  points: readonly AnswerPoint[];
  /** Readings and renderings that are right although a strict judge might object. */
  accept: readonly string[];
}

export type AnswerKey = ReadonlyMap<string, Answer>;

export interface Problem {
  class: MqmErrorClass;
  penalty: Penalty;
  /** The meaning point that is lost. */
  point: string | null;
  source: string | null;
  /** The part of the translation concerned; null where something is missing. */
  target: string | null;
  problem: string;
}

const PROBLEM_KEYS = ['class', 'penalty', 'point', 'problem', 'source', 'target'];
const ERROR_CLASSES: ReadonlySet<string> = new Set(MQM_ERROR_CLASSES);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, sortedKeys: readonly string[]): boolean {
  const keys = Object.keys(value).sort();
  return keys.length === sortedKeys.length && keys.every((key, index) => key === sortedKeys[index]);
}

export function loadAnswerKey(filePath: string, samples: readonly ContextRuntimeSample[]): AnswerKey {
  const file = JSON.parse(fs.readFileSync(filePath, 'utf8')) as {
    items: Array<{ sourceId: string; points: AnswerPoint[]; accept: string[] }>;
  };
  const key = new Map(file.items.map(({ sourceId, points, accept }) => [sourceId, { points, accept }]));
  if (key.size !== file.items.length) throw new Error('Answer key contains duplicate source ids');

  for (const sample of samples) {
    const { points, accept } = key.get(sample.sampleId) ?? { points: [], accept: [] };
    if (points.length === 0) throw new Error(`Answer key has no points for ${sample.sampleId}`);
    if (!Array.isArray(accept) || !accept.every((entry) => entry.trim())) throw new Error(`Answer key accept entries are invalid for ${sample.sampleId}`);
    points.forEach((point, index) => {
      if (point.id !== `P${index + 1}`) throw new Error(`Answer key point ids must run P1..Pn for ${sample.sampleId}`);
      if (!point.requirement.trim()) throw new Error(`Answer key requirement is empty for ${sample.sampleId}`);
      if (!point.quote || !sample.currentSource.sourceText.includes(point.quote)) {
        throw new Error(`Answer key quote is not in the current message of ${sample.sampleId}: ${point.quote}`);
      }
    });
  }
  return key;
}

function normalize(text: string): string {
  return text.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]+/gu, '');
}

export function checkProblems(
  problems: unknown,
  input: { source: string; pointIds: readonly string[]; translation: string },
): Problem[] {
  if (!Array.isArray(problems)) throw new TypeError('Invalid judgment: expected problems');

  return problems.map((entry: unknown, index): Problem => {
    const at = `problems[${index}]`;
    if (!isRecord(entry) || !hasExactKeys(entry, PROBLEM_KEYS)) throw new TypeError(`Invalid judgment: ${at} has wrong keys`);
    const { class: errorClass, penalty, point, target, problem } = entry;
    if (typeof errorClass !== 'string' || !ERROR_CLASSES.has(errorClass)) throw new TypeError(`Invalid judgment: ${at}.class is invalid`);
    if (!(PENALTIES as readonly unknown[]).includes(penalty)) throw new TypeError(`Invalid judgment: ${at}.penalty is invalid`);
    if (point !== null && !(input.pointIds as readonly unknown[]).includes(point)) throw new TypeError(`Invalid judgment: ${at}.point is unknown`);
    if (typeof problem !== 'string' || !problem.trim()) throw new TypeError(`Invalid judgment: ${at}.problem is empty`);
    // The source quote only locates omissions, so a loose quote matters only when the translation has no part to show.
    const source = typeof entry.source === 'string' && entry.source.trim() && input.source.includes(entry.source) ? entry.source : null;
    if (target === null) {
      if (source === null) throw new TypeError(`Invalid judgment: ${at} has no location`);
    } else if (typeof target !== 'string' || !target.trim()
      || !(input.translation.includes(target) || (normalize(target) && normalize(input.translation).includes(normalize(target))))) {
      throw new TypeError(`Invalid judgment: ${at} quotes text that is not in the translation`);
    }
    return { class: errorClass as MqmErrorClass, penalty: penalty as Penalty, point: point as string | null, source, target, problem: problem.trim() };
  });
}
