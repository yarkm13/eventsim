// Published numbers of the five Snap Packs. All checked on 2026-12-27.
// Prices: https://marvelsnap.com/snap-packs-are-here/ (April 2025, the same in a guide of 10 November 2026).
// Odds: https://marvelsnap.com/mv93gh47z20g/ ("Snap Packs Details and Drop Rates").

export const CHECKED = '2026-12-27';

export const URLS = {
  prices: 'https://marvelsnap.com/snap-packs-are-here/',
  odds: 'https://marvelsnap.com/mv93gh47z20g/',
  guide: 'https://esportsguides.co.uk/2026/11/10/marvel-snap-series-pools/',
  pools: 'https://snap.fan/packs/alltime/',
  bonusPool: 'https://snapcomplete.com/faq/snap-packs',
  income: 'https://snap.fan/news/card-monetization-marvel-snap/',
};

/** Every pack has this many bonus rolls, each on its own. */
export const ROLLS = 2;

/** One published column of odds, in percent per bonus roll. */
export interface BonusOdds {
  /** Another card of the pack's own series. */
  card: number;
  /** [tokens, percent] */
  tokens: readonly (readonly [number, number])[];
}

export interface Pack {
  name: string;
  series: 3 | 4 | 5;
  price: number;
  /** Price of one card of this series without a pack. */
  direct: number;
  pool: string;
  /** Starting value for the cards missing, and whether anyone counted it. */
  missing: number;
  missingSource: 'reported' | 'assumed';
  /** By how many of the lower series are complete: none, Series 3, Series 3 and 4. */
  bonus: readonly BonusOdds[];
}

const odds = (card: number, t25: number, t50: number, t100: number, top: number, topChance: number): BonusOdds => ({
  card,
  tokens: [[25, t25], [50, t50], [100, t100], [top, topChance]],
});

/** The order is part of shared links: only add at the end. */
export const PACKS: readonly Pack[] = [
  {
    name: "Series 5 Collector's",
    series: 5,
    price: 4000,
    direct: 6000,
    pool: 'older Series 5 cards',
    missing: 30,
    missingSource: 'assumed',
    bonus: [odds(1.33, 13.33, 6.67, 3.33, 1000, 0.67), odds(1.23, 13.64, 6.82, 3.41, 1000, 0.68), odds(1.93, 13.81, 6.91, 3.45, 1000, 0.69)],
  },
  {
    name: 'Seasonal Series 5',
    series: 5,
    price: 5000,
    direct: 6000,
    pool: 'recent Series 5 cards',
    missing: 12,
    missingSource: 'reported',
    bonus: [odds(1.3, 12.99, 6.49, 3.25, 1000, 0.65), odds(1.35, 13.47, 6.73, 3.37, 1000, 0.67), odds(2.74, 13.7, 6.85, 3.42, 1000, 0.68)],
  },
  {
    name: "Series 4 Collector's",
    series: 4,
    price: 2000,
    direct: 3000,
    pool: 'older Series 4 cards',
    missing: 20,
    missingSource: 'assumed',
    bonus: [odds(0.78, 15.69, 7.84, 3.14, 500, 0.78), odds(0.95, 15.91, 7.96, 3.18, 500, 0.8)],
  },
  {
    name: 'Seasonal Series 4',
    series: 4,
    price: 2500,
    direct: 3000,
    pool: 'recent Series 4 cards',
    missing: 6,
    missingSource: 'reported',
    bonus: [odds(1.17, 15.56, 7.78, 3.11, 500, 0.78), odds(1.11, 15.82, 7.91, 3.16, 500, 0.79)],
  },
  {
    name: "Series 3 Collector's",
    series: 3,
    price: 650,
    direct: 1000,
    pool: 'Series 3 cards',
    missing: 20,
    missingSource: 'assumed',
    bonus: [odds(0.81, 16.16, 8.08, 3.23, 250, 0.81)],
  },
];

/** The Seasonal Series 5 pack: newly released cards are the usual reason to ask. */
export const DEFAULT_PACK = 1;
/** Series 3 and 4 complete. */
export const DEFAULT_DONE = 2;

/** Tokens a pack gives back on average, to one decimal. */
export const averageBonus = ({ tokens }: BonusOdds): number =>
  Math.round(((ROLLS * tokens.reduce((sum, [amount, percent]) => sum + amount * percent, 0)) / 100) * 10) / 10;

/** The published values that a choice of pack fills into the settings. */
export function published(packIndex: number, done: number) {
  const pack = PACKS[packIndex]!;
  const bonus = pack.bonus[Math.min(done, pack.bonus.length - 1)]!;
  return { price: pack.price, direct: pack.direct, chance: bonus.card, bonus: averageBonus(bonus) };
}
