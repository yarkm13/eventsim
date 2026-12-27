// The numbers of the card chests. Read on 2026-12-27. None of them comes from the publisher's own page:
// https://support.coinmastergame.com/hc/en-us/articles/360030411833-Item-Probabilities refuses automated reading.

export const CHECKED = '2026-12-27';

export const LINKS = {
  official: 'https://support.coinmastergame.com/hc/en-us/articles/360030411833-Item-Probabilities',
  /** Updated 26 June 2023. The only source with a full table for all three chests. */
  odds2023: 'https://gamertweak.com/chests-coin-master',
  /** 28 September 2022. Most of the same odds, and the lower one for 5 stars in a golden chest. */
  odds2022: 'https://gemwiregg.blogspot.com/2022/09/coin-master-chests-different-types.html',
  /** 7 June 2025. */
  cards: 'https://techlomedia.in/?p=114516',
  /** Undated, says 3, 6 and 12 cards during the event. */
  boom: 'https://gamewave.fr/coin-master/coin-master-boum-de-cartes-tous-les-details-de-l-evenement/',
  /** 12 January 2023. */
  setSize: 'https://www.pocketgamer.com/coin-master/rarest-cards',
  gold: 'https://levvvel.com/coin-master/cards/gold/',
  joker: 'https://levvvel.com/coin-master/cards/joker/',
  /** 3 December 2021. */
  duplicates: 'https://simplegameguide.co.uk/trade-duplicate-cards-for-chests-coin-master',
} as const;

export const STARS = [1, 2, 3, 4, 5] as const;
/** Position of the gold cards in every list by tier; 0 to 4 are the normal cards of 1 to 5 stars. */
export const GOLD = 5;

export interface ChestRule {
  name: string;
  /** Cards per chest: LINKS.cards. */
  cards: number;
  /** Percent of chests with at least one card of 1, 2, 3, 4 and 5 stars. */
  odds: readonly [number, number, number, number, number];
}

export const CHESTS: readonly [ChestRule, ChestRule, ChestRule] = [
  // LINKS.odds2023. The 2022 guide repeats all but the 2-star figure, for which it has no number.
  { name: 'Wooden', cards: 2, odds: [86, 48, 18, 15, 2] },
  // LINKS.odds2023, except 5 stars: that table repeats the 4-star figure there (35.87), LINKS.odds2022 has 5.95.
  { name: 'Golden', cards: 4, odds: [60.4, 77.74, 99.5, 35.87, 5.95] },
  // LINKS.odds2023, repeated in LINKS.odds2022.
  { name: 'Magical', cards: 8, odds: [79.21, 94.29, 99.5, 99.5, 23.6] },
];

/** Card Boom gives 50% more cards: LINKS.boom. */
export const BOOM = 1.5;

/** Placeholders, in million coins: the same price per card in each chest. Real prices depend on the village. */
export const EXAMPLE_PRICES = [1, 2, 4] as const;
/** Placeholder: no source counts the cards by star level. */
export const EXAMPLE_AVAILABLE = 20;
