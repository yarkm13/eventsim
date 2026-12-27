import { compareChance, compareMean, type Comparison } from '../../../lib/compare.ts';
import { mean, quantile, sd, toCdf } from '../../../lib/distribution.ts';
import { dec, plural } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';
import type { SimResult } from './simulate.ts';

export function compare(a: Analysis, s: SimResult): Comparison[] {
  const { players } = s;
  const average = (label: string, pmf: number[], counts: number[]) =>
    compareMean(label, mean(pmf), mean(counts) / players, { sd: sd(pmf), extreme: pmf.length, players, format: dec });
  // A chance in the middle of the range says the most about the shape.
  const half = Math.max(1, quantile(toCdf(a.nextLegendary), 0.4));
  const within = (list: number[]) => list.slice(0, half + 1).reduce((sum, n) => sum + n, 0);
  const rows = [
    average('Packs to the next Legendary, average', a.nextLegendary, s.nextLegendary),
    compareChance(`Next Legendary within ${plural(half, 'pack')}`, Math.min(1, within(a.nextLegendary)), within(s.nextLegendary) / players, players),
    average('Packs to the next Epic, average', a.nextEpic, s.nextEpic),
  ];
  if (a.legendaries.length > 1) {
    rows.push(average('Packs until all wanted Legendaries drop, average', a.legendaries, s.legendaries));
  }
  return rows;
}
