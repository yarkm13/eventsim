import { compareChance, compareMean, type Comparison } from '../../../lib/compare.ts';
import type { Analysis } from './analysis.ts';
import { chestCount, coins } from './format.ts';
import type { SimResult } from './simulate.ts';

export function compare(a: Analysis, s: SimResult): Comparison[] {
  const best = a.best!;
  const next = best.next!;
  const sd = a.plan.sd[a.start]!;
  const rows = [
    compareChance(`A card you miss in one ${best.name.toLowerCase()} chest`, best.hit, s.hit, s.players),
    compareMean('Chests until the next card you miss, on average', next.meanChests, s.meanNext, {
      sd: Math.sqrt(1 - best.hit) / best.hit,
      extreme: next.meanChests * 10,
      players: s.players,
      format: chestCount,
    }),
    compareMean('Coins for the whole list, on average', a.planCoins, s.meanCoins, {
      sd,
      extreme: a.planCoins + 10 * sd,
      players: s.players,
      format: coins,
    }),
  ];
  const { single } = a;
  if (single?.all) {
    const label = `Whole list within ${single.all.most.toLocaleString('en-US')} ${single.name.toLowerCase()} chests`;
    rows.push(compareChance(label, single.chanceAll(single.all.most), s.finishedOnly, s.players));
  }
  return rows;
}
