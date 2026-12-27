import { describe, expect, it } from 'vitest';
import { DEFAULTS, PARAM_KEYS, parseParams, resolveParams, serializeParams, type Params } from './params.ts';

describe('parameters', () => {
  it('round-trips through the URL', () => {
    const p: Params = {
      costumes: 4, pieces: 12, daily: 2, exchange: 7, price: 350, bundle: 10, bundlePrice: 3000,
      prize: 8000, days: 12, owned: 31, dupes: 6, players: 5000, seed: 42,
    };
    expect(parseParams(serializeParams(p, true))).toEqual(p);
    expect(parseParams(serializeParams(p, false))).toEqual(p);
  });

  it('writes nothing for defaults, or everything on request', () => {
    expect(serializeParams(DEFAULTS, false)).toBe('');
    expect([...new URLSearchParams(serializeParams(DEFAULTS, true)).keys()]).toEqual(PARAM_KEYS);
    expect(parseParams('')).toEqual(DEFAULTS);
  });

  it('falls back to defaults on garbage', () => {
    expect(parseParams('costumes=abc&days=&owned=1e9&price=NaN&dupes=0x3&prize=%00&seed=Infinity&other=1')).toEqual(DEFAULTS);
  });

  it('clamps out-of-range values and cuts fractions', () => {
    const p = parseParams(`costumes=999&pieces=999&daily=0&days=-5&players=${'9'.repeat(400)}&prize=12.9`);
    expect(p).toMatchObject({ costumes: 20, pieces: 7, daily: 1, days: 0, players: 100_000, prize: 12 });
  });

  it('keeps dependent limits consistent', () => {
    expect(parseParams('costumes=2&pieces=3&owned=50&exchange=2&dupes=9')).toMatchObject({ owned: 6, dupes: 1 });
    expect(resolveParams({ ...DEFAULTS, exchange: 1, dupes: 4 }).dupes).toBe(0);
  });
});
