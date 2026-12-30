import type { Penalty, Problem } from './contract.js';

export interface CellScore {
  penalty: number;
  critical: number;
  major: number;
  minor: number;
  problems: readonly Problem[];
}

const SEVERITY: Record<Penalty, 'minor' | 'major' | 'critical'> = { 1: 'minor', 5: 'major', 25: 'critical' };

export function scoreProblems(problems: readonly Problem[]): CellScore {
  const score: CellScore = { penalty: 0, critical: 0, major: 0, minor: 0, problems };
  for (const { penalty } of problems) {
    score.penalty += penalty;
    score[SEVERITY[penalty]] += 1;
  }
  return score;
}

export interface Observation {
  participantId: string;
  sourceId: string;
  /** Source and language. */
  item: string;
  penalty: number;
}

export interface SystemComparison {
  /** rankLow to rankHigh holds the system's rank in 95% of the resampled sets of messages. */
  systems: Array<{ participantId: string; items: number; mean: number; ciLow: number; ciHigh: number; rankLow: number; rankHigh: number; tier: number }>;
  pairs: Array<{ better: string; worse: string; difference: number; ciLow: number; ciHigh: number; z: number; separated: boolean }>;
}

export interface PlannedComparison {
  better: string;
  worse: string;
  difference: number;
  ciLow: number;
  ciHigh: number;
  /** Two-sided, adjusted for the number of planned comparisons (Holm). */
  adjustedP: number;
  different: boolean;
}

/** A weighted sum of system means, such as A - B or (A - B) - (C - D). Negative when the first is better. */
export interface Contrast {
  name: string;
  weights: Record<string, number>;
}

export interface ContrastResult {
  name: string;
  difference: number;
  ciLow: number;
  ciHigh: number;
  /** Two-sided, adjusted for the number of contrasts tested together (Holm). */
  adjustedP: number;
  different: boolean;
}

/** Two-sided p value of a standard normal z (Abramowitz and Stegun 26.2.17, error below 1.5e-7). */
function twoSidedP(z: number): number {
  const x = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * x);
  const series = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return Math.min(1, 2 * (Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)) * series);
}

/** Tests only the comparisons fixed in advance, so their number can be corrected for. */
export function testPlanned({ pairs }: SystemComparison, planned: ReadonlyArray<readonly [string, string]>): PlannedComparison[] {
  const tested = planned.map((ids) => {
    const pair = pairs.find(({ better, worse }) => ids.includes(better) && ids.includes(worse));
    if (!pair) throw new Error(`Planned comparison of unknown systems: ${ids.join(', ')}`);
    return { pair, p: twoSidedP(pair.z) };
  }).sort((a, b) => a.p - b.p);
  let adjustedP = 0;
  return tested.map(({ pair: { better, worse, difference, ciLow, ciHigh }, p }, index) => {
    adjustedP = Math.max(adjustedP, Math.min(1, p * (tested.length - index)));
    return { better, worse, difference, ciLow, ciHigh, adjustedP, different: adjustedP < 0.05 };
  });
}

function quantile(sorted: Float64Array, share: number): number {
  const position = (sorted.length - 1) * share;
  const low = Math.floor(position);
  return sorted[low] + (sorted[Math.ceil(position)] - sorted[low]) * (position - low);
}

/** Fixed seed: the same scores must always give the same results. */
function randomIndexes(length: number): () => number {
  let state = 0x6d716d33;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return Math.floor((((value ^ (value >>> 14)) >>> 0) / 4294967296) * length);
  };
}

/** The items for which every one of the systems has a score. */
export function sharedItems(observations: readonly Observation[], ids: readonly string[]): Set<string> {
  const counts = new Map<string, number>();
  for (const { participantId, item } of observations) if (ids.includes(participantId)) counts.set(item, (counts.get(item) ?? 0) + 1);
  return new Set([...counts].filter(([, count]) => count === ids.length).map(([item]) => item));
}

/** Tests contrasts fixed in advance, with the resampling of compareSystems, on the items that all systems of a contrast have. */
export function testContrasts(observations: readonly Observation[], contrasts: readonly Contrast[], iterations = 2000): ContrastResult[] {
  const allSourceIds = [...new Set(observations.map((row) => row.sourceId))];
  const tested = contrasts.map(({ name, weights }) => {
    const ids = Object.keys(weights);
    const shared = sharedItems(observations, ids);
    if (shared.size === 0) throw new Error(`No item has a score for every system of: ${name}`);
    const perSource = new Map<string, { sum: number; items: Set<string> }>();
    for (const { participantId, sourceId, item, penalty } of observations) {
      if (!(participantId in weights) || !shared.has(item)) continue;
      const source = perSource.get(sourceId) ?? { sum: 0, items: new Set() };
      source.sum += weights[participantId] * penalty;
      source.items.add(item);
      perSource.set(sourceId, source);
    }
    const sources = allSourceIds.flatMap((id) => perSource.get(id) ?? []);
    const sums = Float64Array.from(sources, ({ sum }) => sum);
    const counts = Float64Array.from(sources, ({ items }) => items.size);
    const items = shared.size;
    const nextIndex = randomIndexes(sources.length);
    const samples = Float64Array.from({ length: iterations }, () => {
      let total = 0;
      let count = 0;
      for (let draw = 0; draw < sums.length; draw += 1) {
        const source = nextIndex();
        total += sums[source];
        count += counts[source];
      }
      return total / count;
    }).sort();
    const average = samples.reduce((total, value) => total + value, 0) / iterations;
    const deviation = Math.sqrt(samples.reduce((total, value) => total + (value - average) ** 2, 0) / iterations);
    const difference = sums.reduce((total, value) => total + value, 0) / items;
    return { name, difference, ciLow: quantile(samples, 0.025), ciHigh: quantile(samples, 0.975), p: twoSidedP(difference / deviation) };
  }).sort((a, b) => a.p - b.p);
  let adjustedP = 0;
  return tested.map(({ p, ...result }, index) => {
    adjustedP = Math.max(adjustedP, Math.min(1, p * (tested.length - index)));
    return { ...result, adjustedP, different: adjustedP < 0.05 };
  });
}

/**
 * The mean of every system over its own items; pass only shared items to compare like with like. Bootstrap over source
 * messages, because one message contributes three correlated languages.
 */
export function compareSystems(
  observations: readonly Observation[],
  participantIds: readonly string[],
  iterations = 2000,
): SystemComparison {
  const systemIndex = new Map(participantIds.map((id, index) => [id, index]));
  const own = observations.filter((row) => systemIndex.has(row.participantId));
  const sourceIds = [...new Set(own.map((row) => row.sourceId))];
  const sourceIndex = new Map(sourceIds.map((id, index) => [id, index]));
  const counts = participantIds.map(() => new Float64Array(sourceIds.length));
  const sums = participantIds.map(() => new Float64Array(sourceIds.length));
  for (const { participantId, sourceId, penalty } of own) {
    const system = systemIndex.get(participantId) as number;
    const source = sourceIndex.get(sourceId) as number;
    counts[system][source] += 1;
    sums[system][source] += penalty;
  }
  const items = counts.map((perSource) => perSource.reduce((total, value) => total + value, 0));
  if (items.includes(0)) throw new Error('A compared system has no scored message');

  const nextIndex = randomIndexes(sourceIds.length);
  const samples = participantIds.map(() => new Float64Array(iterations));
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const count = new Float64Array(participantIds.length);
    const totals = new Float64Array(participantIds.length);
    for (let draw = 0; draw < sourceIds.length; draw += 1) {
      const source = nextIndex();
      for (let system = 0; system < totals.length; system += 1) {
        count[system] += counts[system][source];
        totals[system] += sums[system][source];
      }
    }
    totals.forEach((total, system) => { samples[system][iteration] = total / count[system]; });
  }

  const ranks = participantIds.map(() => new Float64Array(iterations));
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    participantIds.map((_, system) => system).sort((a, b) => samples[a][iteration] - samples[b][iteration])
      .forEach((system, position) => { ranks[system][iteration] = position + 1; });
  }

  const ranked = participantIds.map((participantId, system) => {
    const sorted = Float64Array.from(samples[system]).sort();
    const sortedRanks = ranks[system].sort();
    const mean = sums[system].reduce((total, value) => total + value, 0) / items[system];
    return {
      participantId,
      items: items[system],
      system,
      mean,
      ciLow: quantile(sorted, 0.025),
      ciHigh: quantile(sorted, 0.975),
      rankLow: Math.floor(quantile(sortedRanks, 0.025)),
      rankHigh: Math.ceil(quantile(sortedRanks, 0.975)),
      tier: 1,
    };
  }).sort((a, b) => a.mean - b.mean);

  const pairs: SystemComparison['pairs'] = [];
  const separated = new Set<string>();
  ranked.forEach((better, index) => {
    for (const worse of ranked.slice(index + 1)) {
      const differences = Float64Array.from(samples[worse.system], (value, i) => value - samples[better.system][i]).sort();
      const average = differences.reduce((total, value) => total + value, 0) / iterations;
      const deviation = Math.sqrt(differences.reduce((total, value) => total + (value - average) ** 2, 0) / iterations);
      const difference = worse.mean - better.mean;
      const ciLow = quantile(differences, 0.025);
      const isSeparated = ciLow > 0;
      if (isSeparated) separated.add(`${better.participantId}\n${worse.participantId}`);
      pairs.push({
        better: better.participantId,
        worse: worse.participantId,
        difference,
        ciLow,
        ciHigh: quantile(differences, 0.975),
        z: deviation > 0 ? difference / deviation : 0,
        separated: isSeparated,
      });
    }
  });

  // A tier starts at the first system that is clearly worse than the best one of the current tier.
  let leader = ranked[0];
  for (const system of ranked.slice(1)) {
    const startsTier = separated.has(`${leader.participantId}\n${system.participantId}`);
    system.tier = leader.tier + Number(startsTier);
    if (startsTier) leader = system;
  }
  return {
    systems: ranked.map(({ system: _, ...result }) => result),
    pairs,
  };
}
