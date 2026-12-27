import { compareChance, compareMean, type Comparison } from '../../../lib/compare.ts';
import { dec } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';
import type { SimResult } from './simulate.ts';

/** The spread of one player has no exact formula here, so the simulated one sets the margin. */
export function compare(a: Analysis, { check, players }: SimResult): Comparison[] {
  const { position: p } = a;
  return [
    compareMean('Stickers missing at the reset, no vaults', a.missingEnd, check.missingMean, {
      sd: check.missingSd,
      extreme: 5,
      players,
      format: dec,
    }),
    compareMean('Stars at the reset, no raffle started', a.starsEnd, check.starsMean, {
      sd: check.starsSd,
      extreme: 5 * Math.max(...p.dupe),
      players,
      format: dec,
    }),
    ...a.complete.map((chance, l) =>
      compareChance(`Every ${l + 1}-star sticker found, no vaults`, chance, check.complete[l]!, players),
    ),
  ];
}
