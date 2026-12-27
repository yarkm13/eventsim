// Hits whose chance depends on the attempts made since the last hit. Exact.

export interface Pity {
  /** Chance of a hit on a normal attempt, 0 to 1. */
  rate: number;
  /** First attempt after a hit with a raised chance, and by how much each attempt from there on adds. */
  softFrom?: number;
  softStep?: number;
  /** The attempt after a hit that always hits. */
  hard?: number;
}

export interface PityGoal {
  /** Wanted hits to collect. Default 1. */
  hits?: number;
  /** Attempts already made since the last hit. Default 0. */
  since?: number;
  /** Chance that a hit is the wanted item. Default 1: every hit counts. */
  wanted?: number;
  /** After this many unwanted hits in a row the next hit is the wanted item. Default: no such guarantee. */
  guaranteeAfter?: number;
  /** Unwanted hits in a row so far. Default 0. */
  misses?: number;
}

/** Chance that attempt number `attempt` since the last hit (1 = the first one) hits. */
export function hitChance({ rate, softFrom, softStep = 0, hard }: Pity, attempt: number): number {
  if (hard !== undefined && attempt >= hard) return 1;
  const raised = softFrom === undefined ? 0 : Math.max(0, attempt - softFrom + 1) * softStep;
  return Math.min(1, rate + raised);
}

/**
 * The flat chance per attempt for which, together with a guaranteed hit on attempt `cap`, a share `average`
 * of all attempts hits in the long run. 0 when the guarantee alone already gives that much.
 */
export function rateForAverage(average: number, cap: number): number {
  // Average gap between two hits: sum of the chances to still wait, (1 - (1 - p)^cap) / p. It falls as p grows.
  const gap = (p: number) => -Math.expm1(cap * Math.log1p(-p)) / p;
  if (average * cap <= 1) return 0;
  let low = 0;
  let high = average;
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (gap(middle) > 1 / average) low = middle;
    else high = middle;
  }
  return high;
}

const NEGLIGIBLE = 1e-12;
const MAX_ATTEMPTS = 1_000_000;

/**
 * PMF of the attempts needed from now to reach the goal: pmf[n] is the chance to get there on attempt n exactly.
 * Use toCdf, quantile and mean from distribution.ts on it.
 *
 * Without a guarantee luck has no upper end, so the list stops once less than 1e-12 is left (or after a million
 * attempts). A goal that can never be reached gives [0]: check for it, because its mean means nothing.
 * The work grows with attempts x hits x hard pity x guarantee; common gacha rules take milliseconds.
 */
export function attemptsToGoal(pity: Pity, goal: PityGoal = {}): number[] {
  const { hits = 1, since = 0, wanted = 1, guaranteeAfter, misses = 0 } = goal;
  if (hits <= 0) return [1];
  const span = lastChange(pity);
  const chances = Array.from({ length: span }, (_, s) => hitChance(pity, s + 1));
  const guarantee = guaranteeAfter ?? 0;
  const wantedAt = Array.from({ length: guarantee + 1 }, (_, m) =>
    guaranteeAfter !== undefined && m === guarantee ? 1 : wanted,
  );
  if (chances[span - 1] === 0 || wantedAt[guarantee] === 0) return [0];

  // at[(hits still needed - 1, unwanted hits in a row, attempts since the last hit)] = chance to stand there.
  const size = hits * (guarantee + 1) * span;
  let at = new Float64Array(size);
  let next = new Float64Array(size);
  const index = (needed: number, m: number, s: number) => ((needed - 1) * (guarantee + 1) + m) * span + s;
  at[index(hits, Math.min(misses, guarantee), Math.min(since, span - 1))] = 1;

  const pmf = [0];
  for (let left = 1; left > NEGLIGIBLE && pmf.length <= MAX_ATTEMPTS; ) {
    next.fill(0);
    let reached = 0;
    left = 0;
    for (let needed = 1; needed <= hits; needed++) {
      for (let m = 0; m <= guarantee; m++) {
        let hit = 0;
        for (let s = 0; s < span; s++) {
          const chance = at[index(needed, m, s)]!;
          if (chance === 0) continue;
          hit += chance * chances[s]!;
          next[index(needed, m, Math.min(s + 1, span - 1))]! += chance * (1 - chances[s]!);
          left += chance;
        }
        if (hit === 0) continue;
        const good = hit * wantedAt[m]!;
        if (needed === 1) reached += good;
        else next[index(needed - 1, 0, 0)]! += good;
        next[index(needed, Math.min(m + 1, guarantee), 0)]! += hit - good;
      }
    }
    left -= reached;
    pmf.push(reached);
    [at, next] = [next, at];
  }
  return pmf;
}

/** The attempt from which on the chance no longer changes. */
function lastChange({ rate, softFrom, softStep = 0, hard }: Pity): number {
  if (hard !== undefined) return Math.max(1, hard);
  if (softFrom === undefined || softStep <= 0) return 1;
  return Math.max(1, softFrom - 1 + Math.ceil((1 - rate) / softStep));
}
