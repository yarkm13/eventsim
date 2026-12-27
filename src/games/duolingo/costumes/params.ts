import { defineParams, type Values } from '../../../lib/params.ts';

/** Keeps every exact calculation and simulation fast enough for a phone. */
export const MAX_TOTAL = 150;

export const costumesParams = defineParams(
  {
    costumes: { label: 'Costumes', min: 1, max: 20, fallback: 6 },
    pieces: { label: 'Pieces per costume', min: 1, max: 30, fallback: 9 },
    daily: { label: 'Free pieces per day', min: 1, max: 50, fallback: 3 },
    exchange: { label: 'Duplicates per exchange', min: 1, max: 10, fallback: 5 },
    price: { label: 'Price of 1 piece', min: 0, max: 1_000_000, fallback: 400 },
    bundle: { label: 'Pieces in a bundle', min: 1, max: 20, fallback: 5 },
    bundlePrice: { label: 'Price of a bundle', min: 0, max: 1_000_000, fallback: 1600 },
    prize: { label: 'Prize for a full collection', min: 0, max: 10_000_000, fallback: 5000 },
    days: { label: 'Days left', min: 0, max: 365, fallback: 30 },
    owned: { label: 'Pieces owned', min: 0, max: MAX_TOTAL, fallback: 0 },
    dupes: { label: 'Duplicates held', min: 0, max: 9, fallback: 0 },
    players: { label: 'Simulated players', min: 100, max: 100_000, fallback: 10_000 },
    seed: { label: 'Seed', min: 0, max: 999_999_999, fallback: 1 },
  },
  {
    limits: {
      pieces: (p) => Math.floor(MAX_TOTAL / p.costumes),
      owned: (p) => p.costumes * p.pieces,
      dupes: (p) => p.exchange - 1,
    },
  },
);

export type ParamKey = (typeof costumesParams.keys)[number];
export type Params = Values<ParamKey>;

export const {
  defaults: DEFAULTS,
  keys: PARAM_KEYS,
  parse: parseParams,
  resolve: resolveParams,
  serialize: serializeParams,
} = costumesParams;

export const totalPieces = (p: Params): number => p.costumes * p.pieces;
