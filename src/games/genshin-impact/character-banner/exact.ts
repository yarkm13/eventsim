// Wishes needed for the featured character, from the player's position. Exact, no randomness.

import { convolve, mean, quantile, sd, toCdf } from '../../../lib/distribution.ts';
import { attemptsToGoal, hitChance, type Pity } from '../../../lib/pity.ts';
import { periodsToSave } from '../../../lib/saving.ts';
import type { Params } from './params.ts';
import { averageShare, fiveStarsNeeded, nextShare } from './rounds.ts';

export interface Target {
  wishes: number;
  /** Primogems still missing today. */
  missing: number;
  /** Days of income until they are saved; null without income. */
  days: number | null;
}

export interface Analysis {
  params: Params;
  pity: Pity;
  /** Wishes that can be made today, and by the end of the banner with the daily income. */
  wishesNow: number;
  wishes: number;
  /** Chance to have all wanted copies within n wishes. */
  chanceWithin: (n: number) => number;
  chanceNow: number;
  chance: number;
  /** Wishes made on average when stopping at the last wanted copy or when the wishes run out. */
  used: number;
  /** Wishes to the goal without a limit. */
  mean: number;
  sd: number;
  half: Target;
  nine: Target;
  /** Enough whatever happens. */
  certain: Target;
  /** Chance that the next 5-star is the featured character. */
  nextShare: number;
  /** Long-run averages of these rules, to hold against the published ones. */
  averages: { rate: number; share: number; featured: number };
}

export function pityOf(p: Pick<Params, 'rate' | 'softFrom' | 'softStep' | 'hard'>): Pity {
  return { rate: p.rate / 100, softFrom: p.softFrom, softStep: p.softStep / 100, hard: p.hard };
}

export function analyse(p: Params): Analysis {
  const pity = pityOf(p);
  const perFiveStar = attemptsToGoal(pity);
  const needed = fiveStarsNeeded(p);

  // The first 5-star starts from the player's counter, each later one from zero.
  let wishesToNth = attemptsToGoal(pity, { since: p.since });
  let pmf: number[] = [0];
  let most = 0;
  needed.forEach((chance, k) => {
    if (k === 0) return;
    if (k > 1) wishesToNth = convolve(wishesToNth, perFiveStar);
    if (chance === 0) return;
    pmf = wishesToNth.map((x, n) => (pmf[n] ?? 0) + chance * x);
    most = k;
  });
  const cdf = toCdf(pmf);

  // The PMF leaves out what is less likely than one in a trillion, so the certain number is counted separately.
  let last = 1;
  while (hitChance(pity, last) < 1) last++;
  const certain = Math.max(1, last - p.since) + (most - 1) * last;
  const chanceWithin = (n: number) => (n >= certain ? 1 : Math.min(cdf[n] ?? 1, 1 - 1e-9));

  const wishesNow = Math.floor(p.primogems / p.cost) + p.fates;
  const wishes = Math.floor((p.primogems + p.income * p.days) / p.cost) + p.fates;
  let used = 0;
  for (let n = 0; n < Math.min(wishes, certain); n++) used += 1 - chanceWithin(n);

  const target = (n: number): Target => {
    const cost = (n - p.fates) * p.cost;
    return { wishes: n, missing: Math.max(0, cost - p.primogems), days: periodsToSave(cost, p.primogems, p.income) };
  };
  const rate = 1 / mean(perFiveStar);
  const share = averageShare(p);

  return {
    params: p,
    pity,
    wishesNow,
    wishes,
    chanceWithin,
    chanceNow: chanceWithin(wishesNow),
    chance: chanceWithin(wishes),
    used,
    mean: mean(pmf),
    sd: sd(pmf),
    half: target(quantile(cdf, 0.5)),
    nine: target(quantile(cdf, 0.9)),
    certain: target(certain),
    nextShare: nextShare(p),
    averages: { rate, share, featured: rate / (2 - share) },
  };
}
