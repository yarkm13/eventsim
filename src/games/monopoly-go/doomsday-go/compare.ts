import { compareChance, compareMean, type Comparison } from '../../../lib/compare.ts';
import { dec, int } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';
import { TIERS } from './rules.ts';
import type { SimResult } from './simulate.ts';

/** Packs alone, the part that has an exact answer. */
export function compare(a: Analysis, s: SimResult): Comparison[] {
  const { players } = s;
  const packs = s.plans.packs;
  return [
    ...(a.finish === null ? [] : [compareChance('Album finished', a.finish, packs.finish, players)]),
    compareMean('Stickers still missing', a.missingByDay.at(-1)!, packs.meanMissing, {
      sd: a.sdMissing,
      extreme: a.missing,
      players,
      format: dec,
    }),
    ...a.tiers
      .filter((t) => t.missing > 0)
      .map((t) => {
        const inTier = `Still missing, ${TIERS[t.tier]!.name}`;
        // At most this wide: missing stickers of one tier get in each other's way, they do not cluster.
        const sd = Math.sqrt(t.left * t.each);
        return compareMean(inTier, t.left, packs.missingByTier[t.tier]!, { sd, extreme: t.missing, players, format: dec });
      }),
    compareMean('Stars collected if no vault is opened', a.starsByDay.at(-1)!, packs.meanStars, {
      // The spread of the simulated players: only the average is calculated exactly.
      sd: packs.sdStars,
      extreme: 60,
      players,
      format: int,
    }),
  ];
}
