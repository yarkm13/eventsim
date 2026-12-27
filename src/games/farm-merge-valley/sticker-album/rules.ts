// The numbers of the sticker album, Reddit version. Checked on 2026-12-27.
// PATCH: the developer's patch notes, https://app.betahub.io/projects/pr-5287410136/releases/<number>
// WIKI: https://farm-merge-valley.fandom.com, which refuses automated reading, so seen only in search excerpts.
// ASSUMED: published nowhere we could read. A plain placeholder that the player should replace.

/** Star levels 1 to 5. WIKI: from Common to Legendary. */
export const LEVELS = [0, 1, 2, 3, 4] as const;
/** Pack and rarity names by level. WIKI, update 1.63.6. */
export const NAMES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'] as const;

/** Stickers in the album. PATCH 1942: "x/108". WIKI: 12 sets of 9. */
export const ALBUM = 108;
/** Stickers of each level. ASSUMED: only the total is known. */
export const SIZE = [24, 24, 24, 18, 18] as const;

/** Stickers in a pack of each level; at least one has the level of the pack. WIKI, update 1.63.6 of June 2025. */
export const CARDS = [2, 3, 4, 5, 6] as const;
/** Level of every other sticker in a pack, as weights. ASSUMED. */
export const ODDS = [40, 30, 15, 10, 5] as const;

/** Stars for a duplicate of each level. ASSUMED: WIKI only says that it depends on the rarity. */
export const DUPE_STARS = [1, 2, 3, 4, 5] as const;
/** Price in stars of a guaranteed new sticker of each level. ASSUMED. */
export const VAULT_PRICE = [50, 100, 150, 200, 250] as const;

/** Stars for starting a raffle, as a multiple of the normal ones. Once a day. PATCH 1821 (1.70.9, October 2025). */
export const RAFFLE_BOOST = 3;
/** Lowest level the game offers to raffle. PATCH 2985 (1.75.0-1, Reddit, March 2026): no longer asked for 1 to 3 stars. */
export const RAFFLE_FROM = 4;
/** Players in one raffle. ASSUMED. */
export const ENTRANTS = 50;

/** Days from one reset to the next. WIKI, update 1.63.6. */
export const ALBUM_DAYS = 50;

/** Packs per week by level. ASSUMED: depends on the player. WIKI: up to 10 daily challenges give packs. */
export const PACKS_PER_WEEK = [14, 7, 4, 2, 1] as const;

/** Packs of one kind on day 1, 2, 3, ... when `perWeek` of them are spread evenly over the week. */
export const packsOnDay = (perWeek: number, day: number): number =>
  Math.floor((day * perWeek) / 7) - Math.floor(((day - 1) * perWeek) / 7);
