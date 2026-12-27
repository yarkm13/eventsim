// Completing many cards at once: one rarity, or all diamond cards. Exact, but slow enough for the worker.
//
// The plan with points: save them, and take the missing cards as soon as the points pay for all of them.

import { binomial, quantile } from '../../../lib/distribution.ts';
import { packModel, RARE_PACK_CARDS, type PackModel } from './pack.ts';
import type { Params } from './params.ts';
import { DIAMONDS, POINTS_CAP, RARITIES } from './rules.ts';

export interface Collection {
  /** Rarities in the goal. */
  tiers: readonly number[];
  missing: number;
  /** Chance to be complete after n packs, n = 0, 1, 2, ..., with and without spending points. */
  withPoints: number[];
  luckOnly: number[];
  /** Packs after which half, and 9 in 10, are complete with points; null = later than the last pack calculated. */
  median: number | null;
  p90: number | null;
  luckMedian: number | null;
}

/** Goals that take longer than this are reported as such. */
export const MAX_PACKS = { rarity: 2500, diamonds: 600 };
const ENOUGH = 0.995;
const settled = (withPoints: number, luck: number) => withPoints >= ENOUGH && luck >= 0.5;

export const goalTiers = (p: Params): readonly number[] => (p.goal === 1 ? [p.want] : DIAMONDS);
export const missingOf = (p: Params, tier: number): number => {
  const { id } = RARITIES[tier]!;
  return p[`n_${id}`] - p[`own_${id}`];
};
export const priceOf = (p: Params, tier: number): number => p[`pts_${RARITIES[tier]!.id}`];

export function analyseCollection(p: Params): Collection {
  const tiers = goalTiers(p);
  const { withPoints, luckOnly } = tiers.length === 1 ? oneRarity(p, tiers[0]!) : diamonds(p);
  const reached = (cdf: number[], chance: number) => (cdf.at(-1)! >= chance ? quantile(cdf, chance) : null);
  return {
    tiers,
    missing: tiers.reduce((sum, t) => sum + missingOf(p, t), 0),
    withPoints,
    luckOnly,
    median: reached(withPoints, 0.5),
    p90: reached(withPoints, 0.9),
    luckMedian: reached(luckOnly, 0.5),
  };
}

/** Average number of new cards of a rarity in the next `packs` packs, without spending points. */
export function expectedNewCards(p: Params, tier: number, packs: number): number {
  const model = packModel(p);
  const none = model.regular.reduce((left, card) => left * (1 - card[tier]!), 1);
  const noneRare = (1 - model.secret[tier]!) ** RARE_PACK_CARDS;
  return missingOf(p, tier) * (1 - ((1 - model.rare) * none + model.rare * noneRare) ** packs);
}

/** One card drawn: at[m] is the chance that m cards are missing. */
function drawOne(at: Float64Array, perCard: number): void {
  if (perCard === 0) return;
  for (let m = 0; m < at.length; m++) {
    const arriving = m + 1 < at.length ? at[m + 1]! * (m + 1) * perCard : 0;
    at[m] = at[m]! * Math.max(0, 1 - m * perCard) + arriving;
  }
}

function openPack(at: Float64Array, model: PackModel, tier: number): Float64Array {
  const regular = at.slice();
  for (const card of model.regular) drawOne(regular, card[tier]!);
  if (model.rare === 0) return regular;
  const rare = at.slice();
  for (let n = 0; n < RARE_PACK_CARDS; n++) drawOne(rare, model.secret[tier]!);
  return regular.map((chance, m) => (1 - model.rare) * chance + model.rare * rare[m]!);
}

function oneRarity(p: Params, tier: number) {
  const model = packModel(p);
  const price = priceOf(p, tier);
  let points = p.held;
  let luck: Float64Array = new Float64Array(missingOf(p, tier) + 1);
  luck[luck.length - 1] = 1;
  let plan: Float64Array = luck.slice();

  const spend = () => {
    // Everything still missing is affordable: done.
    for (let m = 1; m < plan.length && m * price <= points; m++) {
      plan[0]! += plan[m]!;
      plan[m] = 0;
    }
    // At the cap no more packs can be opened, so one card is bought.
    while (points >= POINTS_CAP) {
      points -= price;
      for (let m = 1; m < plan.length; m++) {
        plan[m - 1]! += plan[m]!;
        plan[m] = 0;
      }
    }
  };

  spend();
  const withPoints = [plan[0]!];
  const luckOnly = [luck[0]!];
  while (withPoints[0]! < 1 && !settled(withPoints.at(-1)!, luckOnly.at(-1)!) && withPoints.length <= MAX_PACKS.rarity) {
    luck = openPack(luck, model, tier);
    plan = openPack(plan, model, tier);
    points = Math.min(POINTS_CAP, points + p.points);
    spend();
    withPoints.push(Math.min(1, plan[0]!));
    luckOnly.push(Math.min(1, luck[0]!));
  }
  return { withPoints, luckOnly };
}

/**
 * All diamond cards. Cards 1 to 3 only bring 1 diamond, cards 4 and 5 only the others, so given the number of
 * rare packs (which bring none) the two parts are independent.
 */
function diamonds(p: Params) {
  const model = packModel(p);
  const [m1, m2, m3, m4] = DIAMONDS.map((t) => missingOf(p, t)) as [number, number, number, number];
  const [c1, c2, c3, c4] = DIAMONDS.map((t) => priceOf(p, t)) as [number, number, number, number];
  const ones = new Float64Array(m1 + 1);
  ones[m1] = 1;
  const width2 = m2 + 1;
  const width3 = m3 + 1;
  const others = new Float64Array(width2 * width3 * (m4 + 1));
  others[others.length - 1] = 1;
  const cost = new Float64Array(others.length);
  for (let i = 0; i < cost.length; i++) {
    cost[i] = (i % width2) * c2 + (Math.floor(i / width2) % width3) * c3 + Math.floor(i / width2 / width3) * c4;
  }

  const drawOther = ([, q2, q3, q4]: number[]) => {
    let i = 0;
    for (let d = 0; d <= m4; d++) {
      for (let c = 0; c <= m3; c++) {
        for (let b = 0; b <= m2; b++, i++) {
          let next = others[i]! * Math.max(0, 1 - b * q2! - c * q3! - d * q4!);
          if (b < m2) next += others[i + 1]! * (b + 1) * q2!;
          if (c < m3) next += others[i + width2]! * (c + 1) * q3!;
          if (d < m4) next += others[i + width2 * width3]! * (d + 1) * q4!;
          others[i] = next;
        }
      }
    }
  };

  const budget = (packs: number) => Math.min(POINTS_CAP, p.held + p.points * packs);
  /** Chance that the cards missing now cost at most `points`. */
  const affordable = (points: number): number => {
    let sum = 0;
    const upTo: number[] = [];
    ones.forEach((chance) => upTo.push((sum += chance)));
    let total = 0;
    for (let i = 0; i < others.length; i++) {
      if (cost[i]! <= points) total += others[i]! * upTo[Math.min(m1, Math.floor((points - cost[i]!) / c1))]!;
    }
    return total;
  };

  // Rare packs are so uncommon that a few cover practically every player.
  const rareCounts = (packs: number) => {
    const pmf = binomial(packs, model.rare);
    let last = pmf.length - 1;
    while (last > 0 && pmf[last]! < 1e-9) last--;
    return pmf.slice(0, last + 1);
  };
  const maxRare = rareCounts(MAX_PACKS.diamonds).length;

  // plain[r][k]: complete with k regular packs and r rare ones, whose points still count.
  const plain: number[][] = Array.from({ length: maxRare }, () => []);
  const lucky: number[] = [];
  const withPoints: number[] = [];
  const luckOnly: number[] = [];
  for (let n = 0; n <= MAX_PACKS.diamonds; n++) {
    if (n > 0) {
      for (const card of model.regular) {
        drawOne(ones, card[0]!);
        if (card[1]! + card[2]! + card[3]! > 0) drawOther(card);
      }
    }
    lucky.push(ones[0]! * others[0]!);
    for (let r = 0; r < maxRare; r++) plain[r]!.push(affordable(budget(n + r)));
    const rare = rareCounts(n);
    const mix = (of: (r: number) => number) => Math.min(1, rare.reduce((sum, chance, r) => sum + chance * of(r), 0));
    withPoints.push(mix((r) => plain[r]![n - r]!));
    luckOnly.push(mix((r) => lucky[n - r]!));
    if (withPoints[0] === 1 || settled(withPoints[n]!, luckOnly[n]!)) break;
  }
  return { withPoints, luckOnly };
}
