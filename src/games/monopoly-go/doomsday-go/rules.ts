// The numbers of the album. Page.tsx lists the same sources for the player, in SourceList.tsx.

/** Sticker tiers from common to rare. Gold ones are tiers of their own: other odds, other stars, no normal trades. */
export const TIERS = [
  { key: 'm1', name: '1 star', stars: 1, gold: false },
  { key: 'm2', name: '2 stars', stars: 2, gold: false },
  { key: 'm3', name: '3 stars', stars: 3, gold: false },
  { key: 'm4', name: '4 stars', stars: 4, gold: false },
  { key: 'g4', name: '4 stars, gold', stars: 4, gold: true },
  { key: 'm5', name: '5 stars', stars: 5, gold: false },
  { key: 'g5', name: '5 stars, gold', stars: 5, gold: true },
  { key: 'm6', name: '6 stars', stars: 6, gold: false },
] as const;

export const [T1, T2, T3, T4, G4, T5, G5, T6] = [0, 1, 2, 3, 4, 5, 6, 7] as const;

/**
 * Stickers per tier in the Prestige album, all 23 sets. From the checklist audit on ggwtb.com (27, 44, 47, 31 + 17 gold,
 * 18 + 16 gold, 6, and one sticker without a level: Hela, 5 stars on supercheats.com). Cross-check: these add up to
 * 659 stars, exactly the sum of the 23 set totals on monopolygo.wiki.
 */
export const PRESTIGE_ALBUM = [27, 44, 47, 31, 17, 19, 16, 6] as const;

/** The first album has no set 23 (Help Center). That set: three 3-star, four 4-star, one gold 4-star, one 5-star. */
export const FIRST_ALBUM = [27, 44, 44, 27, 16, 18, 16, 6] as const;

export const albumTiers = (prestige: number): readonly number[] => (prestige === 1 ? PRESTIGE_ALBUM : FIRST_ALBUM);

/** What a duplicate is worth at the vaults: its stars, twice that for gold (Help Center). */
export const dupeStars = (tier: number): number => TIERS[tier]!.stars * (TIERS[tier]!.gold ? 2 : 1);

/** Pack sizes and guarantees: Help Center. */
export const PACKS = [
  { key: 'green', name: 'Green', stickers: 1, guaranteed: null },
  { key: 'orange', name: 'Orange', stickers: 2, guaranteed: 2 },
  { key: 'pink', name: 'Pink', stickers: 2, guaranteed: 3 },
  { key: 'blue', name: 'Blue', stickers: 4, guaranteed: 4 },
  { key: 'purple', name: 'Purple', stickers: 6, guaranteed: 5 },
  { key: 'red', name: 'Red', stickers: 6, guaranteed: 6 },
] as const;

export const SWAP_STICKERS = 4;
export const SWAPS = 3;

/**
 * Chances in percent of each sticker that is not guaranteed, tiers 2 stars and up; 1 star takes the rest.
 * IGGM guide of 31 July 2025: https://sportiveme.com/how-to-get-various-sticker-packs-in-monopoly-go-guide-by-iggm-com/
 * It splits 6 stars into regular and gold. This album has no gold 6-star sticker, so the two are added up here.
 */
export const ODDS = {
  green: [29.95, 10.05, 1.01, 0.63, 0.21, 0.14, 0.12],
  orange: [29.14, 13.23, 2.42, 1.49, 0.63, 0.44, 0.24],
  pink: [34.06, 9.04, 2.42, 1.49, 1.05, 0.73, 0.39],
  blue: [35, 16, 1.48, 0.91, 1.06, 0.73, 0.37],
  purple: [28, 17, 2.1, 1.3, 0.7, 0.49, 0.3],
} as const;

export const ALBUM_DAYS = 63;
/** Help Center: at the end unused stars become rolls, at most 750 for 700 stars or more. */
export const ROLLOVER = { stars: 700, rolls: 750 } as const;
export const ALBUM_ROLLS = 15_000;
