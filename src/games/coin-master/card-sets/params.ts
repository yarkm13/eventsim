import { defineParams, type Field, type Values } from '../../../lib/params.ts';
import { CHESTS, EXAMPLE_AVAILABLE, EXAMPLE_PRICES } from './rules.ts';

/** Keeps the plan, which looks at every combination of missing cards, fast enough for a phone. */
export const MAX_MISSING = 12;

const need = (label: string, fallback: number): Field => ({ label, min: 0, max: MAX_MISSING, fallback });
const all = (label: string): Field => ({ label, min: 1, max: 200, fallback: EXAMPLE_AVAILABLE });
const price = (label: string, fallback: number): Field => ({ label, min: 0.01, max: 100_000, fallback, decimals: 2 });
const odds = (chest: number, star: number): Field => ({
  label: `${CHESTS[chest]!.name}, ${star}-star`,
  min: 0,
  max: 100,
  fallback: CHESTS[chest]!.odds[star - 1]!,
  decimals: 2,
});
const gold = (chest: number): Field => ({ label: `${CHESTS[chest]!.name}, gold`, min: 0, max: 99, fallback: 0, decimals: 2 });

const NEEDS = ['need1', 'need2', 'need3', 'need4', 'need5', 'needGold'] as const;
type Need = (typeof NEEDS)[number];
/** No more missing cards than exist, and no more than MAX_MISSING together with the fields before. */
const needLimit = (key: Need, available: string) => (values: Record<string, number>) =>
  Math.min(values[available]!, MAX_MISSING - NEEDS.slice(0, NEEDS.indexOf(key)).reduce((sum, k) => sum + values[k]!, 0));

export const cardSetsParams = defineParams(
  {
    all1: all('1-star cards'),
    all2: all('2-star cards'),
    all3: all('3-star cards'),
    all4: all('4-star cards'),
    all5: all('5-star cards'),
    allGold: all('Gold cards'),
    need1: need('1-star', 0),
    need2: need('2-star', 0),
    need3: need('3-star', 1),
    need4: need('4-star', 2),
    need5: need('5-star', 1),
    needGold: need('Gold', 0),
    wooden: price('Wooden chest', EXAMPLE_PRICES[0]),
    golden: price('Golden chest', EXAMPLE_PRICES[1]),
    magical: price('Magical chest', EXAMPLE_PRICES[2]),
    coins: { label: 'Coins to spend', min: 0, max: 10_000_000, fallback: 100, decimals: 2 },
    trades: { label: 'Expected trades', min: 0, max: MAX_MISSING, fallback: 0 },
    boom: { label: 'Card Boom', min: 0, max: 1, fallback: 0 },
    w1: odds(0, 1),
    w2: odds(0, 2),
    w3: odds(0, 3),
    w4: odds(0, 4),
    w5: odds(0, 5),
    wg: gold(0),
    g1: odds(1, 1),
    g2: odds(1, 2),
    g3: odds(1, 3),
    g4: odds(1, 4),
    g5: odds(1, 5),
    gg: gold(1),
    m1: odds(2, 1),
    m2: odds(2, 2),
    m3: odds(2, 3),
    m4: odds(2, 4),
    m5: odds(2, 5),
    mg: gold(2),
    players: { label: 'Simulated players', min: 100, max: 50_000, fallback: 10_000 },
    seed: { label: 'Seed', min: 0, max: 999_999_999, fallback: 1 },
  },
  {
    limits: {
      need1: needLimit('need1', 'all1'),
      need2: needLimit('need2', 'all2'),
      need3: needLimit('need3', 'all3'),
      need4: needLimit('need4', 'all4'),
      need5: needLimit('need5', 'all5'),
      needGold: needLimit('needGold', 'allGold'),
      trades: (p) => p.need1 + p.need2 + p.need3 + p.need4 + p.need5,
    },
  },
);

export type ParamKey = (typeof cardSetsParams.keys)[number];
export type Params = Values<ParamKey>;

// By tier: 1 to 5 stars, then gold.
export const missingOf = (p: Params) => [p.need1, p.need2, p.need3, p.need4, p.need5, p.needGold];
export const availableOf = (p: Params) => [p.all1, p.all2, p.all3, p.all4, p.all5, p.allGold];
export const pricesOf = (p: Params) => [p.wooden, p.golden, p.magical];
/** Percent of chests with at least one card of the tier, by chest. */
export const oddsOf = (p: Params) => [
  [p.w1, p.w2, p.w3, p.w4, p.w5, p.wg],
  [p.g1, p.g2, p.g3, p.g4, p.g5, p.gg],
  [p.m1, p.m2, p.m3, p.m4, p.m5, p.mg],
];
