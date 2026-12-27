import { defineParams, type Values } from '../../../lib/params.ts';
import { DEFAULT_DONE, DEFAULT_PACK, PACKS, published } from './rules.ts';

const start = published(DEFAULT_PACK, DEFAULT_DONE);

export const MAX_MISSING = 200;

export const snapParams = defineParams(
  {
    pack: { label: 'Pack', min: 0, max: PACKS.length - 1, fallback: DEFAULT_PACK },
    done: { label: 'Series complete', min: 0, max: 2, fallback: DEFAULT_DONE },
    missing: { label: 'Cards you miss in this pack', min: 1, max: MAX_MISSING, fallback: PACKS[DEFAULT_PACK]!.missing },
    want: { label: 'How many of them you want', min: 1, max: MAX_MISSING, fallback: 1 },
    held: { label: 'Tokens you have', min: 0, max: 1_000_000, fallback: 0 },
    income: { label: 'Tokens you earn per week', min: 0, max: 100_000, fallback: 4000 },
    price: { label: 'Price of a pack', min: 1, max: 100_000, fallback: start.price },
    direct: { label: 'Price of a card', min: 1, max: 100_000, fallback: start.direct },
    chance: { label: 'Bonus card, % per roll', min: 0, max: 10, fallback: start.chance, decimals: 2 },
    bonus: { label: 'Bonus tokens per pack', min: 0, max: 1000, fallback: start.bonus, decimals: 1 },
    value: { label: 'Worth of a card you did not want', min: 0, max: 100_000, fallback: 0 },
    players: { label: 'Simulated players', min: 100, max: 50_000, fallback: 10_000 },
    seed: { label: 'Seed', min: 0, max: 999_999_999, fallback: 1 },
  },
  {
    limits: {
      done: (p) => PACKS[p.pack]!.bonus.length - 1,
      want: (p) => p.missing,
      bonus: (p) => p.price,
      value: (p) => p.price,
    },
  },
);

export type ParamKey = (typeof snapParams.keys)[number];
export type Params = Values<ParamKey>;
