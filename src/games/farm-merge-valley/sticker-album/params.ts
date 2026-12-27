import { defineParams, type Field, type Values } from '../../../lib/params.ts';
import * as R from './rules.ts';

/** All packs of a week: 12 a day, a little above the 10 daily challenges. Also keeps the calculation fast. */
export const MAX_PACKS = 84;

/** Five fields, one per star level: prefix1 to prefix5. */
function perLevel<P extends string>(prefix: P, fallback: readonly number[], field: (level: number) => Omit<Field, 'fallback'>) {
  return Object.fromEntries(fallback.map((f, i) => [`${prefix}${i + 1}`, { ...field(i + 1), fallback: f }])) as Record<
    `${P}${1 | 2 | 3 | 4 | 5}`,
    Field
  >;
}

export const albumParams = defineParams(
  {
    ...perLevel('size', R.SIZE, (n) => ({ label: `${n}-star stickers in the album`, min: 1, max: 60 })),
    ...perLevel('missing', R.SIZE, (n) => ({ label: `${n}-star stickers missing`, min: 0, max: 60 })),
    stars: { label: 'Stars held', min: 0, max: 100_000, fallback: 0 },
    days: { label: 'Days left', min: 0, max: 60, fallback: R.ALBUM_DAYS },
    ...perLevel('pack', R.PACKS_PER_WEEK, (n) => ({ label: `${R.NAMES[n - 1]} packs`, min: 0, max: MAX_PACKS })),
    raffle: { label: 'Raffle a duplicate', min: 0, max: 1, fallback: 1 },
    enter: { label: 'Raffles you check per day', min: 0, max: 30, fallback: 5 },
    entrants: { label: 'Players in each raffle', min: 1, max: 10_000, fallback: R.ENTRANTS },
    ...perLevel('cards', R.CARDS, (n) => ({ label: `Stickers per ${R.NAMES[n - 1]} pack`, min: 1, max: 8 })),
    ...perLevel('odds', R.ODDS, (n) => ({ label: `Weight of ${n}-star`, min: 0, max: 100, decimals: 2 })),
    ...perLevel('dupe', R.DUPE_STARS, (n) => ({ label: `Stars for a ${n}-star duplicate`, min: 0, max: 1000 })),
    ...perLevel('price', R.VAULT_PRICE, (n) => ({ label: `Price of the ${n}-star vault`, min: 1, max: 100_000 })),
    boost: { label: 'Raffle multiplier', min: 1, max: 10, fallback: R.RAFFLE_BOOST },
    from: { label: 'Lowest level to raffle', min: 1, max: 5, fallback: R.RAFFLE_FROM },
    players: { label: 'Simulated players', min: 100, max: 5000, fallback: 2000 },
    seed: { label: 'Seed', min: 0, max: 999_999_999, fallback: 1 },
  },
  {
    limits: {
      missing1: (p) => p.size1,
      missing2: (p) => p.size2,
      missing3: (p) => p.size3,
      missing4: (p) => p.size4,
      missing5: (p) => p.size5,
      pack2: (p) => MAX_PACKS - p.pack1,
      pack3: (p) => MAX_PACKS - p.pack1 - p.pack2,
      pack4: (p) => MAX_PACKS - p.pack1 - p.pack2 - p.pack3,
      pack5: (p) => MAX_PACKS - p.pack1 - p.pack2 - p.pack3 - p.pack4,
    },
    // Without any weight there would be no stickers to draw.
    resolve: (p) => (p.odds1 + p.odds2 + p.odds3 + p.odds4 + p.odds5 > 0 ? p : { ...p, odds1: 1 }),
  },
);

export type ParamKey = (typeof albumParams.keys)[number];
export type Params = Values<ParamKey>;

/** The same settings with one list per star level. */
export interface Position {
  size: number[];
  missing: number[];
  packs: number[];
  cards: number[];
  /** Chance of each level for a sticker that is not the guaranteed one. Adds up to 1. */
  odds: number[];
  dupe: number[];
  price: number[];
  stars: number;
  days: number;
  raffle: boolean;
  enter: number;
  entrants: number;
  boost: number;
  /** Lowest level that can be raffled, counted from 0. */
  from: number;
}

export function toPosition(p: Params): Position {
  const weights = [p.odds1, p.odds2, p.odds3, p.odds4, p.odds5];
  const total = weights.reduce((a, b) => a + b, 0);
  return {
    size: [p.size1, p.size2, p.size3, p.size4, p.size5],
    missing: [p.missing1, p.missing2, p.missing3, p.missing4, p.missing5],
    packs: [p.pack1, p.pack2, p.pack3, p.pack4, p.pack5],
    cards: [p.cards1, p.cards2, p.cards3, p.cards4, p.cards5],
    odds: weights.map((w) => w / total),
    dupe: [p.dupe1, p.dupe2, p.dupe3, p.dupe4, p.dupe5],
    price: [p.price1, p.price2, p.price3, p.price4, p.price5],
    stars: p.stars,
    days: p.days,
    raffle: p.raffle === 1,
    enter: p.enter,
    entrants: p.entrants,
    boost: p.boost,
    from: p.from - 1,
  };
}
