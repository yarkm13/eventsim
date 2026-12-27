// The numbers of the game, each with its source. All were checked on 27 December 2026.
// The player can overwrite every one of them except the points cap and the trade prices.

export const CHECKED = '2026-12-27';

export const URLS = {
  serebii: 'https://serebii.net/tcgpocket/boosterpacks.shtml',
  shop: 'https://serebii.net/tcgpocket/shop.shtml',
  trades: 'https://serebii.net/tcgpocket/trades.shtml',
  rates: 'https://pocketcards.net/pull-rates',
  set: 'https://pocketcards.net/set/legend-of-the-silver-ocean',
  dexerto: 'https://dexerto.com/pokemon/rarest-cards-in-pokemon-tcg-pocket-pull-rates-2971330',
  official: 'https://tcgpocket.pokemon.com/en-us/',
  officialPoints: 'https://retrododo.com/pokemon-tcg-pocket-shatters-our-pack-point-collecting-dreams-with-latest-update-2',
  cap: 'https://win.gg/cant-open-pokemon-tcg-pocket-packs-why/',
  pity: 'https://www.techtimes.com/articles/321608/20260725/pokemon-tcg-pocket-adds-pity-system-july-29-ending-pure-rng-pack-luck.htm',
  pityCount: 'https://everycardcollected.github.io/',
} as const;

export const SET_NAME = 'Legend of the Silver Ocean';

/** Short codes of the ten rarities, as used in the URL keys: d = diamond, s = star, w = shiny star, cr = crown. */
export type Rarity = 'd1' | 'd2' | 'd3' | 'd4' | 's1' | 's2' | 's3' | 'w1' | 'w2' | 'cr';

export interface RarityRule {
  id: Rarity;
  /** "2 stars" */
  name: string;
  /** "2-star", as in "a 2-star card" */
  adj: string;
  /** Different cards of this rarity in the only pack of Legend of the Silver Ocean. URLS.set */
  cards: number;
  /** Pack points for one card. URLS.serebii, the shiny prices from URLS.rates; 2 shiny stars also in URLS.dexerto. */
  price: number;
  /** Chance in percent that card 4 or card 5 of a regular pack has this rarity. URLS.rates */
  fourth: number;
  fifth: number;
  /** Shinedust to receive one in a trade; null = cannot be traded. URLS.trades */
  shinedust: number | null;
}

// Cards 1 to 3 are always 1 diamond, and 2 diamonds get what the other rarities leave of cards 4 and 5.
export const RARITIES: readonly RarityRule[] = [
  { id: 'd1', name: '1 diamond', adj: '1-diamond', cards: 44, price: 35, fourth: 0, fifth: 0, shinedust: 0 },
  { id: 'd2', name: '2 diamonds', adj: '2-diamond', cards: 28, price: 70, fourth: 90, fifth: 60, shinedust: 0 },
  { id: 'd3', name: '3 diamonds', adj: '3-diamond', cards: 10, price: 150, fourth: 5, fifth: 20, shinedust: 1200 },
  { id: 'd4', name: '4 diamonds', adj: '4-diamond', cards: 6, price: 500, fourth: 1.666, fifth: 6.664, shinedust: 5000 },
  { id: 's1', name: '1 star', adj: '1-star', cards: 11, price: 400, fourth: 2.572, fifth: 10.288, shinedust: 4000 },
  { id: 's2', name: '2 stars', adj: '2-star', cards: 15, price: 1250, fourth: 0.5, fifth: 2, shinedust: 25_000 },
  { id: 's3', name: '3 stars', adj: '3-star', cards: 2, price: 1500, fourth: 0.222, fifth: 0.888, shinedust: null },
  { id: 'w1', name: '1 shiny star', adj: '1-shiny-star', cards: 10, price: 1000, fourth: 0, fifth: 0, shinedust: 10_000 },
  { id: 'w2', name: '2 shiny stars', adj: '2-shiny-star', cards: 4, price: 1350, fourth: 0, fifth: 0, shinedust: 30_000 },
  { id: 'cr', name: 'Crown', adj: 'crown', cards: 2, price: 2500, fourth: 0.04, fifth: 0.16, shinedust: null },
];

export const DIAMONDS = [0, 1, 2, 3] as const;
/** Position of the first rarity a rare pack can hold. */
export const FIRST_SECRET = 4;

/** Points you can hold per expansion. At the cap no more packs can be opened until some are spent. URLS.cap (2025) */
export const POINTS_CAP = 2500;

export const PACK = {
  /** URLS.serebii */
  points: 5,
  /** Percent. A rare pack: five cards, every card of 1 star or better equally likely. URLS.serebii */
  rare: 0.05,
  /** Percent of regular packs with a sixth card, always a shiny one. URLS.rates */
  bonus: 5.238,
  /** Percent of sixth cards with 2 shiny stars. URLS.rates; another site has 25.42 for Mega Shine. */
  bonusTwo: 31.818,
  /** Free packs a day. URLS.official */
  perDay: 2,
  /** One hourglass takes 1 hour off a 12-hour wait, one Poke Gold 2 hours. URLS.serebii */
  hourglasses: 12,
  gold: 6,
  /** USD for 100 Poke Gold. URLS.shop */
  goldPrice: 19.99,
} as const;
