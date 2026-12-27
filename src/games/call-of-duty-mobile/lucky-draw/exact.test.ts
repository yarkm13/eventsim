import { describe, expect, it } from 'vitest';
import { compare, simInput } from './compare.ts';
import { analyse } from './exact.ts';
import { luckyDrawParams, ODDS_KEYS, PRICE_KEYS, WON_KEYS, type Params } from './params.ts';
import { PRICES, PRIZES, TOTALS } from './rules.ts';
import { simulate } from './simulate.ts';

const setup = (o: Partial<Params> = {}) => analyse(luckyDrawParams.resolve({ ...luckyDrawParams.defaults, ...o }));
const won = (...slots: number[]) => Object.fromEntries(slots.map((n) => [WON_KEYS[n - 1]!, 1])) as Partial<Params>;
const allBut = (...slots: number[]) => won(...PRIZES.map((_, i) => i + 1).filter((n) => !slots.includes(n)));

describe('rules', () => {
  it('odds add up to 100% and prices to the reported total', () => {
    expect(PRIZES.reduce((sum, p) => sum + p.odds, 0)).toBeCloseTo(100, 9);
    expect(PRICES.reduce((sum, p) => sum + p, 0)).toBe(TOTALS[0].legendary);
  });
});

describe('exact results', () => {
  it('starts with the listed odds and ends with certainty', () => {
    const a = setup();
    expect(a.wanted!.pmf[1]).toBeCloseTo(0.0008, 12);
    expect(a.wanted!.cdf[10]).toBeCloseTo(1, 12);
    expect(a.costs).toEqual([0, 10, 40, 90, 210, 410, 730, 1250, 2050, 3150, 4950]);
    expect(a.affordable).toBe(6);
  });

  it('two prizes left, by hand', () => {
    // 0.08 against 1.25: 8 in 133 on the ninth draw for 1,100, otherwise 1,100 + 1,800.
    const w = setup({ ...allBut(1, 2), budget: 1100 }).wanted!;
    expect(w.nextOdds).toBeCloseTo(8 / 133, 12);
    expect(w.lastChance).toBeCloseTo(125 / 133, 12);
    expect(w.meanCost).toBeCloseTo(1100 + (1800 * 125) / 133, 9);
    expect(w.budget.chance).toBeCloseTo(8 / 133, 12);
    expect(w.budget.meanCost).toBeCloseTo(1100, 9);
  });

  it('equal odds: every place is equally likely', () => {
    const w = setup(Object.fromEntries(ODDS_KEYS.map((k) => [k, 10]))).wanted!;
    expect(w.lastChance).toBeCloseTo(0.1, 12);
    expect(w.meanDraws).toBeCloseTo(5.5, 12);
    expect(w.meanCost).toBeCloseTo(setup().costs.slice(1).reduce((s, c) => s + c, 0) / 10, 8);
  });

  it('budget edges', () => {
    expect(setup({ budget: 9 }).wanted!.budget).toMatchObject({ chance: 0, meanCost: 0, maxCost: 0 });
    expect(setup({ budget: 4949 }).affordable).toBe(9);
    expect(setup({ budget: 4950 }).wanted!.budget.chance).toBeCloseTo(1, 12);
  });

  it('already owned, and everything owned', () => {
    expect(setup(won(1)).wanted).toBeNull();
    expect(setup(allBut())).toMatchObject({ left: 0, rest: 0, spent: 4950, outlooks: [] });
  });
});

describe('simulation against the exact results', () => {
  it.each<[string, Partial<Params>]>([
    ['defaults', {}],
    ['a common prize', { want: 9 }],
    ['operator, large budget', { want: 2, budget: 3200 }],
    ['half way', { ...won(5, 7, 8, 9, 10), budget: 1500 }],
    ['last prize', { ...allBut(1), budget: 0 }],
    ['free draws', Object.fromEntries(PRICE_KEYS.map((k) => [k, 0]))],
  ])('%s', (_, o) => {
    const a = setup(o);
    const result = simulate(simInput(a, a.wanted!, 20_000, 1));
    expect(compare(a, a.wanted!, result).filter((r) => !r.agrees)).toEqual([]);
  });

  it('notices wrong odds', () => {
    const a = setup({ want: 9 });
    const other = setup({ want: 9, odds9: 20 });
    expect(compare(a, a.wanted!, simulate(simInput(other, other.wanted!, 20_000, 1))).some((r) => !r.agrees)).toBe(true);
  });
});
