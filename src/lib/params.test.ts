import { describe, expect, it } from 'vitest';
import { defineParams, parseNumber } from './params.ts';

const spec = defineParams(
  {
    cards: { label: 'Cards', min: 1, max: 10, fallback: 4 },
    owned: { label: 'Owned', min: 0, max: 10, fallback: 0 },
    rate: { label: 'Rate, %', min: 0, max: 100, fallback: 0.6, decimals: 2 },
  },
  { limits: { owned: (p) => p.cards }, resolve: (p) => (p.cards === 10 ? { ...p, rate: 1 } : p) },
);

describe('parameter definitions', () => {
  it('reads, clamps and writes values', () => {
    expect(spec.defaults).toEqual({ cards: 4, owned: 0, rate: 0.6 });
    expect(spec.parse('?cards=3.9&owned=9&rate=1.239')).toEqual({ cards: 3, owned: 3, rate: 1.23 });
    expect(spec.parse('rate=101&cards=x')).toEqual({ cards: 4, owned: 0, rate: 100 });
    expect(spec.serialize({ cards: 4, owned: 2, rate: 0.29 }, false)).toBe('owned=2&rate=0.29');
    expect(spec.serialize(spec.defaults, true)).toBe('cards=4&owned=0&rate=0.6');
    expect(spec.serialize(spec.defaults, false)).toBe('');
  });

  it('applies limits between fields, then the resolve step', () => {
    expect(spec.maxOf('owned', { cards: 3, owned: 0, rate: 0 })).toBe(3);
    expect(spec.maxOf('cards', spec.defaults)).toBe(10);
    expect(spec.parse('cards=10&owned=99')).toEqual({ cards: 10, owned: 10, rate: 1 });
  });

  it('cuts digits without rounding errors', () => {
    expect(parseNumber('0.29', 2)).toBe(0.29);
    expect(parseNumber('-1.999', 2)).toBe(-1.99);
    expect(parseNumber('1.999')).toBe(1);
    expect(Object.is(parseNumber('-0.5'), 0)).toBe(true);
    for (const bad of [null, '', '1e3', '.5', '1.', 'NaN']) expect(parseNumber(bad, 2)).toBeNull();
  });
});
