import { compareChance, compareMean, type Comparison } from '../../../lib/compare.ts';
import { mean, sd, toPmf } from '../../../lib/distribution.ts';
import { dec, int, plural } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';
import { ROLLS } from './rules.ts';
import type { SimInput, SimResult } from './simulate.ts';

export function compare(a: Analysis, input: SimInput, s: SimResult): Comparison[] {
  const { players } = s;
  const pmf = toPmf(a.packsCdf);
  const sdPacks = sd(pmf);
  // Spread of a sum with a random number of packs in it.
  const perRoll = a.rules.bonusTokens / ROLLS;
  const variance = input.tokenPrizes.reduce((sum, t) => sum + t.chance * t.amount ** 2, 0) - perRoll ** 2;
  const sdBonus = Math.sqrt(mean(pmf) * ROLLS * Math.max(0, variance) + sdPacks ** 2 * a.rules.bonusTokens ** 2);
  const topPrize = Math.max(...input.tokenPrizes.map((t) => t.amount));
  return [
    compareMean('Packs needed, only packs', a.packs.packs, s.packs, { sd: sdPacks, extreme: a.missing, players, format: dec }),
    compareChance(`Done within ${plural(input.within, 'pack')}`, a.packsCdf[input.within]!, s.withinChance, players),
    compareMean('Bonus tokens, only packs', a.packs.packs * a.rules.bonusTokens, s.bonusTokens, {
      sd: sdBonus,
      // Two top prizes, and the rounding of the published average to one decimal.
      extreme: 2 * topPrize + 0.05 * a.packs.packs * players,
      players,
      format: dec,
    }),
    ...(a.buyNow
      ? []
      : [
          compareMean('Tokens paid, cheapest plan', a.best.gross, s.spend, {
            sd: a.best.sdGross,
            extreme: a.best.worst,
            players,
            format: int,
          }),
          compareChance('Cheapest plan ends with a direct purchase', a.switchChance, s.switchChance, players),
        ]),
  ];
}
