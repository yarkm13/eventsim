import { compareChance, compareMean, type Comparison } from '../../../lib/compare.ts';
import { dec, int } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';
import type { SimResult } from './simulate.ts';

export function compare(a: Analysis, s: SimResult): Comparison[] {
  const { players } = s;
  const { chase } = a.wanted;
  const shards = compareMean('Average standard packs to Heirloom Shards', a.shards.average, s.shardPacks, {
    sd: a.shards.sd,
    extreme: a.shards.worst,
    players,
    format: dec,
  });
  if (!chase) return [shards];
  return [
    compareMean('Average packs until the item', chase.average, s.averagePacks, {
      sd: chase.sd,
      extreme: a.missing,
      players,
      format: dec,
    }),
    compareMean('Average cost, Apex Coins', chase.averageCost, s.averageCost, {
      sd: chase.sdCost,
      extreme: a.costs.at(-1)!,
      players,
      format: int,
    }),
    compareChance('Item found within the budget', a.budgetChance, s.withinBudget, players),
    shards,
  ];
}
