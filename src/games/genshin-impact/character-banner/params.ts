import { defineParams, type Values } from '../../../lib/params.ts';
import { BANNER_DAYS, CERTAIN_AFTER, FITTED, MEASURED, PRIMOGEMS_PER_WISH, PUBLISHED } from './rules.ts';

/** Value of `streak` for players who do not know theirs. */
export const UNKNOWN = -1;

export const bannerParams = defineParams(
  {
    primogems: { label: 'Primogems saved', min: 0, max: 1_000_000, fallback: 14_400 },
    fates: { label: 'Intertwined Fates', min: 0, max: 5000, fallback: 0 },
    hard: { label: 'A 5-star is certain on wish', min: 10, max: 200, fallback: PUBLISHED.hard },
    since: { label: 'Wishes since your last 5-star', min: 0, max: 199, fallback: 0 },
    copies: { label: 'Copies wanted', min: 1, max: 7, fallback: 1 },
    days: { label: 'Days until the banner ends', min: 0, max: 365, fallback: BANNER_DAYS },
    income: { label: 'Primogems earned per day', min: 0, max: 5000, fallback: 0 },
    guaranteed: { label: 'Next 5-star is guaranteed', min: 0, max: 1, fallback: 0 },
    streak: { label: 'Lost rounds in a row', min: UNKNOWN, max: CERTAIN_AFTER, fallback: UNKNOWN },
    rate: { label: 'Chance of a 5-star, %', min: 0.1, max: 100, fallback: PUBLISHED.rate, decimals: 3 },
    softFrom: { label: 'Chance rises from wish', min: 1, max: 200, fallback: MEASURED.softFrom },
    softStep: { label: 'Rise per wish, points', min: 0, max: 100, fallback: MEASURED.softStep, decimals: 3 },
    share: { label: 'Featured after 0 or 1 lost rounds, %', min: 0, max: 100, fallback: FITTED.share, decimals: 3 },
    shareTwo: { label: 'Featured after 2 lost rounds, %', min: 0, max: 100, fallback: FITTED.shareAfterTwo, decimals: 3 },
    cost: { label: 'Primogems per wish', min: 1, max: 10_000, fallback: PRIMOGEMS_PER_WISH },
    price: { label: 'Real price of 1 wish', min: 0, max: 100_000, fallback: 0, decimals: 2 },
    players: { label: 'Simulated players', min: 100, max: 50_000, fallback: 10_000 },
    seed: { label: 'Seed', min: 0, max: 999_999_999, fallback: 1 },
  },
  {
    limits: {
      since: (p) => p.hard - 1,
      // A certain round cannot have been lost, so nobody holds a guarantee after three lost rounds.
      streak: (p) => (p.guaranteed ? CERTAIN_AFTER - 1 : CERTAIN_AFTER),
      softFrom: (p) => p.hard,
    },
  },
);

export type ParamKey = (typeof bannerParams.keys)[number];
export type Params = Values<ParamKey>;

export const { defaults: DEFAULTS, parse: parseParams, resolve: resolveParams, serialize: serializeParams } = bannerParams;
