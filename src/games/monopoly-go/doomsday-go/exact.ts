// Everything that has an exact answer: what the player's own packs bring, without vaults, trades and Wild Stickers.

import { expectedMissing, expectedNew, sdMissing, setCompletion, tierCompletion, type CollectionRules, type PackSlot } from '../../../lib/collection.ts';
import { sum } from '../../../lib/distribution.ts';
import { byDay, packContents, SWAP_DRAWS, swapOdds, vaultHauls, type Haul } from './packs.ts';
import { missingOf, type Params } from './params.ts';
import { ALBUM_DAYS, albumTiers, dupeStars, PACKS, TIERS } from './rules.ts';

export interface TierOutlook {
  tier: number;
  missing: number;
  /** Chance that one given missing sticker arrives by the last day. */
  each: number;
  /** Average number still missing on the last day. */
  left: number;
  /** Chance that none of the tier is missing on the last day. */
  complete: number;
}

export interface VaultOffer {
  cost: number;
  rolls: number;
  /** Stickers inside, before any swaps. */
  stickers: number;
  /** Average number of new ones among them, for the current album, before any swaps. */
  fresh: number;
}

export interface PackOffer {
  /** Average number of new stickers in one pack. */
  fresh: number;
  freshGold: number;
  /** Chance that the pack holds nothing new. */
  nothing: number;
}

export interface Analysis {
  params: Params;
  days: number;
  missing: number;
  tiers: TierOutlook[];
  /** The incomplete tier least likely to be completed. null when nothing is missing or no pack is opened. */
  bottleneck: TierOutlook | null;
  /** Average number still missing after each day, from 0 to the last. */
  missingByDay: number[];
  /** Standard deviation of the number missing on the last day. */
  sdMissing: number;
  /** Average stars held after each day if no vault is opened. */
  starsByDay: number[];
  /** First day with enough stars for the top vault on average, or null. */
  topVaultDay: number | null;
  /** Chance to finish with packs alone; null when it takes too long to calculate exactly. */
  finish: number | null;
  vaults: VaultOffer[];
  /** One more pack of each colour, in the order of PACKS. */
  packs: PackOffer[];
}

const MAX_WORK = 2_000_000;

function slots(p: Params, { packs, swaps }: Haul): PackSlot[] {
  const contents = packContents(p);
  return [
    ...contents.flatMap((c, i) => [
      { draws: c.free * packs[i]!, chances: c.odds },
      { draws: c.sure * packs[i]!, chances: c.sureOdds },
    ]),
    { draws: SWAP_DRAWS * swaps, chances: swapOdds(p) },
  ].filter((s) => s.draws > 0);
}

const ownPacks = (p: Params, day: number): Haul => ({ packs: PACKS.map((pack) => byDay(p[pack.key], day)), swaps: 0 });
const starValue = (stickers: readonly number[]) => sum(stickers.map((n, t) => n * dupeStars(t)));

export function analyse(p: Params): Analysis {
  const tiers = albumTiers(p.album);
  const missing = missingOf(p);
  const rulesOn = (day: number): CollectionRules => ({ tiers, missing, pack: slots(p, ownPacks(p, day)) });

  const missingByDay: number[] = [];
  const starsByDay: number[] = [];
  for (let day = 0; day <= p.days; day++) {
    const rules = rulesOn(day);
    const left = expectedMissing(rules, 1);
    const drawn = tiers.map((_, t) => sum(rules.pack.map((s) => s.draws * s.chances[t]!)));
    missingByDay.push(sum(left));
    // Every sticker is either new or adds its stars.
    starsByDay.push(p.stars + starValue(drawn) - starValue(missing.map((m, t) => m - left[t]!)));
  }

  const last = rulesOn(p.days);
  const left = expectedMissing(last, 1);
  const outlook = TIERS.map((_, tier): TierOutlook => ({
    tier,
    missing: missing[tier]!,
    each: missing[tier] === 0 ? 1 : 1 - left[tier]! / missing[tier]!,
    left: left[tier]!,
    complete: tierCompletion(last, tier, 1)[1]!,
  }));
  const open = outlook.filter((t) => t.missing > 0);
  const difficulty = (t: TierOutlook) => t.missing * Math.log(t.each);
  const draws = sum(last.pack.map((s) => s.draws));
  const states = open.reduce((product, t) => product * (t.missing + 1), 1);
  const topVaultDay = starsByDay.findIndex((s) => s >= p.v3 - 1e-9);

  return {
    params: p,
    days: p.days,
    missing: sum(missing),
    tiers: outlook,
    bottleneck: open.length === 0 || draws === 0 ? null : open.reduce((a, b) => (difficulty(b) < difficulty(a) ? b : a)),
    missingByDay,
    sdMissing: sdMissing(last, 1),
    starsByDay,
    topVaultDay: topVaultDay === -1 ? null : topVaultDay,
    finish: states * draws * open.length <= MAX_WORK ? setCompletion(last, 1).cdf[1]! : null,
    vaults: vaultHauls(p).map(({ cost, rolls, haul }) => {
      const pack = slots(p, haul);
      return { cost, rolls, stickers: sum(pack.map((s) => s.draws)), fresh: sum(expectedNew({ tiers, missing, pack }, 1)) };
    }),
    packs: PACKS.map((_, i) => {
      const pack = slots(p, { packs: PACKS.map((_, k) => (k === i ? 1 : 0)), swaps: 0 });
      const fresh = expectedNew({ tiers, missing, pack }, 1);
      const isNew = (s: PackSlot) => sum(tiers.map((n, t) => (s.chances[t]! * missing[t]!) / n));
      return {
        fresh: sum(fresh),
        freshGold: sum(fresh.filter((_, t) => TIERS[t]!.gold)),
        nothing: pack.reduce((none, s) => none * Math.max(0, 1 - isNew(s)) ** s.draws, 1),
      };
    }),
  };
}

/** Average album of a new player after `days` days of the packs in `p`: a starting point for the missing stickers. */
export function estimateMissing(p: Params, days = ALBUM_DAYS - p.days): number[] {
  const tiers = albumTiers(p.album);
  return expectedMissing({ tiers, pack: slots(p, ownPacks(p, days)) }, 1).map(Math.round);
}
