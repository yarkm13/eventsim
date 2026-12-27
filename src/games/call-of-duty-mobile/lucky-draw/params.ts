import { defineParams, type Field, type Values } from '../../../lib/params.ts';
import { PRICES, PRIZES, SLOTS } from './rules.ts';

type Slot = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type WonKey = `won${Slot}`;
export type OddsKey = `odds${Slot}`;
export type PriceKey = `price${Slot}`;

const slots = Array.from({ length: SLOTS }, (_, i) => (i + 1) as Slot);
export const WON_KEYS = slots.map((n): WonKey => `won${n}`);
export const ODDS_KEYS = slots.map((n): OddsKey => `odds${n}`);
export const PRICE_KEYS = slots.map((n): PriceKey => `price${n}`);

const fieldsOf = <K extends string>(keys: K[], field: (i: number) => Field) =>
  Object.fromEntries(keys.map((key, i) => [key, field(i)])) as Record<K, Field>;

export const luckyDrawParams = defineParams({
  /** Number of the wanted prize, from 1. */
  want: { label: 'Prize you want', min: 1, max: SLOTS, fallback: 1 },
  budget: { label: 'CP you are willing to spend', min: 0, max: 1_000_000, fallback: 1000 },
  /** 0 = not entered. */
  rate: { label: 'Price of 100 CP in your money', min: 0, max: 1_000_000, fallback: 0, decimals: 4 },
  ...fieldsOf(WON_KEYS, (i) => ({ label: PRIZES[i]!.name, min: 0, max: 1, fallback: 0 })),
  ...fieldsOf(ODDS_KEYS, (i) => ({
    label: `${PRIZES[i]!.name}, %`,
    min: 0.001,
    max: 100,
    fallback: PRIZES[i]!.odds,
    decimals: 3,
  })),
  ...fieldsOf(PRICE_KEYS, (i) => ({ label: `Draw ${i + 1}, CP`, min: 0, max: 100_000, fallback: PRICES[i]! })),
  players: { label: 'Simulated players', min: 100, max: 100_000, fallback: 20_000 },
  seed: { label: 'Seed', min: 0, max: 999_999_999, fallback: 1 },
});

export type ParamKey = (typeof luckyDrawParams.keys)[number];
export type Params = Values<ParamKey>;
