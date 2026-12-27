import { mean, quantile, sd, toCdf, valueStats } from '../../../lib/distribution.ts';
import { drawsToItem, drawsToTierItem } from '../../../lib/pool.ts';
import { raritiesOf, type Params, type Rarity } from './params.ts';

/** What it takes to get one given item. */
export interface Chase {
  /** By number of packs: the chance to have the item by then. */
  cdf: number[];
  average: number;
  sd: number;
  median: number;
  p90: number;
  averageCost: number;
  sdCost: number;
}

export interface RarityResult extends Rarity {
  missing: number;
  /** Chance that the next pack holds one given missing item. */
  next: number;
  /** null when nothing of this rarity is missing. */
  chase: Chase | null;
}

export interface Shards {
  average: number;
  sd: number;
  /** Packs until the guarantee. */
  worst: number;
  /** Chance that luck brings them before the guaranteed pack. */
  early: number;
}

export interface Analysis {
  params: Params;
  rarities: RarityResult[];
  wanted: RarityResult;
  total: number;
  owned: number;
  /** Items, and so packs, to the full set. */
  missing: number;
  /** costs[n]: Apex Coins for the next n packs. */
  costs: number[];
  /** Packs within the budget, unopened ones included. */
  affordable: number;
  budgetChance: number;
  /** Chance with the unopened packs alone. */
  freeChance: number;
  /** Average packs if every item kept its own weight instead. null without a chase. */
  otherReading: number | null;
  shards: Shards;
}

export function analyse(params: Params): Analysis {
  const rarities = raritiesOf(params);
  const total = rarities.reduce((sum, r) => sum + r.items, 0);
  const owned = rarities.reduce((sum, r) => sum + r.owned, 0);
  const missing = total - owned;
  const costs = packCosts(params, owned, missing);
  const pmfs = drawsToTierItem(rarities.map((r) => ({ items: r.items - r.owned, chance: r.rate })));
  const results = rarities.map((r, i): RarityResult => {
    const left = r.items - r.owned;
    const pmf = pmfs[i]!;
    return { ...r, missing: left, next: pmf[1] ?? 0, chase: left > 0 ? chase(pmf, costs) : null };
  });
  const wanted = results[params.want]!;
  const affordable = costs.findLastIndex((c) => c <= params.budget);
  const free = Math.min(params.free, missing);
  return {
    params,
    rarities: results,
    wanted,
    total,
    owned,
    missing,
    costs,
    affordable,
    budgetChance: wanted.chase?.cdf[affordable] ?? 0,
    freeChance: wanted.chase?.cdf[free] ?? 0,
    otherReading: wanted.chase
      ? mean(
          drawsToItem(
            results.map((r) => ({ items: r.missing, weight: r.rate / Math.max(1, r.items) })),
            params.want,
          ),
        )
      : null,
    shards: shardOdds(params),
  };
}

/** Every pack adds one item, so the price of a pack follows from the items owned before it. */
function packCosts(p: Params, owned: number, missing: number): number[] {
  const costs = [0];
  for (let n = 0; n < missing; n++) {
    const price = n < p.free ? 0 : owned + n < p.cheapPacks ? p.cheapPrice : p.price;
    costs.push(costs[n]! + price);
  }
  return costs;
}

function chase(pmf: number[], costs: number[]): Chase {
  const cdf = toCdf(pmf);
  const cost = valueStats(pmf, costs);
  return {
    cdf,
    average: mean(pmf),
    sd: sd(pmf),
    median: quantile(cdf, 0.5),
    p90: quantile(cdf, 0.9),
    averageCost: cost.mean,
    sdCost: cost.sd,
  };
}

function shardOdds({ shardPacks, shardRate, shardLimit }: Params): Shards {
  const worst = shardLimit - shardPacks;
  const p = shardRate / 100;
  const pmf = [0];
  let without = 1;
  for (let n = 1; n < worst; n++) {
    pmf.push(without * p);
    without *= 1 - p;
  }
  pmf.push(without);
  return { average: mean(pmf), sd: sd(pmf), worst, early: 1 - without };
}
