import { compareChance, compareMean, type Comparison } from '../../../lib/compare.ts';
import { dec, int } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';
import type { SimResult } from './simulate.ts';

export function compare(a: Analysis, s: SimResult): Comparison[] {
  const chance = (label: string, wishes: number, simulated: number) =>
    compareChance(label, a.chanceWithin(wishes), simulated, s.players);
  return [
    chance('Chance with your wishes', a.wishes, s.withinWishes),
    chance(`Chance within ${int(a.half.wishes)} wishes (even odds)`, a.half.wishes, s.withinHalf),
    chance(`Chance within ${int(a.nine.wishes)} wishes (9 in 10)`, a.nine.wishes, s.withinNine),
    compareMean('Average wishes to get there', a.mean, s.meanWishes, {
      sd: a.sd,
      extreme: a.certain.wishes,
      players: s.players,
      format: dec,
    }),
  ];
}
