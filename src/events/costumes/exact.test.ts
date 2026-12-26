import { describe, expect, it } from 'vitest';
import { analyse, BUNDLE, rulesOf, SINGLE, solveShop, STOP, worstDraws } from './exact.ts';
import { DEFAULTS, resolveParams, type Params } from './params.ts';

const make = (o: Partial<Params>): Params => resolveParams({ ...DEFAULTS, ...o });
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('free finish day', () => {
  it('one piece: finished with the first draw', () => {
    const a = analyse(make({ costumes: 1, pieces: 1, daily: 1 }));
    expect(a.cdf).toEqual([0, 1]);
    expect([a.medianDay, a.meanDay, a.worstDay]).toEqual([1, 1, 1]);
  });

  it('two pieces: a first new one, then coin flips capped by the exchange', () => {
    const a = analyse(make({ costumes: 1, pieces: 2, daily: 1, exchange: 5 }));
    // After the first draw: 1/2, 3/4, 7/8, 15/16, then the fifth duplicate is exchanged.
    [0, 0, 0.5, 0.75, 0.875, 0.9375, 1].forEach((c, day) => expect(a.cdf[day]).toBeCloseTo(c, 12));
    expect(a.meanDay).toBeCloseTo(2.9375, 12);
  });

  it('exchange size 1: every draw gives a new piece', () => {
    const a = analyse(make({ costumes: 1, pieces: 10, daily: 3, exchange: 1 }));
    expect(a.cdf).toEqual([0, 0, 0, 0, 1]);
    expect(a.shop.mustSpend[0]).toBeCloseTo(3200, 9);
  });

  it('is a proper distribution that finishes on the worst day at the latest', () => {
    for (const p of [make({}), make({ owned: 30, dupes: 4 }), make({ costumes: 15, pieces: 10, exchange: 10 })]) {
      const a = analyse(p);
      a.cdf.forEach((c, day) => expect(c).toBeGreaterThanOrEqual((a.cdf[day - 1] ?? 0) - 1e-12));
      expect(a.cdf.at(-1)).toBeCloseTo(1, 10);
      expect(a.cdf).toHaveLength(a.worstDay + 1);
    }
  });

  it('knows the worst number of draws', () => {
    expect(worstDraws(54, 5, 0, 0)).toBe(1 + 53 * 5);
    expect(worstDraws(54, 5, 50, 3)).toBe(4 * 5 - 3);
    expect(worstDraws(54, 5, 54, 3)).toBe(0);
    // One draw a day makes days equal draws: not certain one draw earlier.
    const a = analyse(make({ daily: 1, owned: 50, dupes: 3 }));
    expect(a.cdf[16]).toBeLessThan(1 - 1e-9);
    expect(a.cdf[17]).toBeCloseTo(1, 12);
  });
});

describe('buying', () => {
  const rules = rulesOf(DEFAULTS);
  const shop = solveShop(rules);
  const at = (missing: number, dupes: number) => (54 - missing) * 5 + dupes;

  it('one missing with four duplicates: exactly one piece is needed', () => {
    const i = at(1, 4);
    expect(shop.action[i]).toBe(SINGLE);
    expect(shop.value[i]).toBeCloseTo(4600, 9);
    expect([shop.mustSpend[i], shop.mustWorst[i], shop.bought[i]]).toEqual([400, 400, 1]);
  });

  it('one missing, no duplicates: a bundle always completes it', () => {
    const i = at(1, 0);
    expect(shop.action[i]).toBe(BUNDLE);
    expect(shop.value[i]).toBeCloseTo(3400, 9);
    expect(shop.mustWorst[i]).toBe(1600);
  });

  it('two pieces, singles only: matches the sum by hand', () => {
    // From one owned, 1.9375 draws on average (see above).
    const small = solveShop({ ...rules, total: 2, bundlePrice: 1_000_000 });
    expect(small.mustSpend[5]).toBeCloseTo(1.9375 * 400, 9);
    expect(small.value[5]).toBeCloseTo(5000 - 1.9375 * 400, 9);
  });

  it('is never worse than stopping or than finishing at any cost', () => {
    shop.value.forEach((v, i) => {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeGreaterThanOrEqual(5000 - shop.mustSpend[i]! - 1e-6);
      expect(v).toBeCloseTo(5000 * shop.finish[i]! - shop.spend[i]!, 6);
      expect(shop.mustWorst[i]).toBeGreaterThanOrEqual(shop.mustSpend[i]! - 1e-9);
    });
  });

  it('improves with every piece owned and every duplicate held', () => {
    for (let owned = 0; owned < 54; owned++) {
      for (let d = 0; d < 5; d++) {
        const i = owned * 5 + d;
        if (d < 4) expect(shop.value[i + 1]!).toBeGreaterThanOrEqual(shop.value[i]! - 1e-9);
        if (d < 4) expect(shop.mustSpend[i + 1]!).toBeLessThanOrEqual(shop.mustSpend[i]! + 1e-9);
        if (owned < 53) expect(shop.value[i + 5]!).toBeGreaterThanOrEqual(shop.value[i]! - 1e-9);
        if (owned < 53) expect(shop.mustSpend[i + 5]!).toBeLessThanOrEqual(shop.mustSpend[i]! + 1e-9);
      }
    }
  });

  it('thresholds are clean cut-offs', () => {
    shop.thresholds.forEach((limit, d) => {
      for (let missing = 1; missing <= 54; missing++) {
        expect(shop.action[at(missing, d)] !== STOP).toBe(missing <= limit);
      }
    });
  });

  it('never advises buying without a prize', () => {
    expect(solveShop({ ...rules, prize: 0 }).thresholds).toEqual([0, 0, 0, 0, 0]);
  });
});

describe('the plan from now', () => {
  it('waiting never costs more, day after day', () => {
    const { byDay } = analyse(DEFAULTS);
    expect(byDay).toHaveLength(31);
    byDay.slice(1).forEach((d, i) => expect(d.gems).toBeLessThanOrEqual(byDay[i]!.gems + 1e-9));
  });

  it('adds up: free finish plus buyers and stoppers', () => {
    const a = analyse(DEFAULTS);
    expect(a.plan.net).toBeCloseTo(5000 * a.plan.finish - a.plan.spend, 6);
    expect(a.plan.finish).toBeGreaterThanOrEqual(a.freeChance);
    expect(a.plan.net).toBeGreaterThanOrEqual(5000 * a.freeChance);
    expect(a.risk.buyChance).toBeLessThanOrEqual(1 - a.freeChance);
  });

  it('spending outcomes match a hand-made case', () => {
    // One of two owned, no free pieces, singles only: 400, 800, 1200, 1600, 2000 with 1/2, 1/4, 1/8, 1/16, 1/16.
    const a = analyse(make({ costumes: 1, pieces: 2, owned: 1, days: 0, bundlePrice: 1_000_000, prize: 1000 }));
    expect(a.risk.buyChance).toBeCloseTo(1, 12);
    expect(a.risk.lossChance).toBeCloseTo(0.25, 12);
    expect([a.risk.spendLow, a.risk.spendMedian, a.risk.spendHigh]).toEqual([400, 400, 1600]);
    expect(sum([400 / 2, 800 / 4, 1200 / 8, 1600 / 16, 2000 / 16])).toBeCloseTo(a.plan.spend, 9);
  });

  it('handles no days left and a complete collection', () => {
    const now = analyse(make({ days: 0, owned: 52 }));
    expect(now.byDay).toHaveLength(1);
    expect(now.plan.net).toBeCloseTo(now.shop.value[52 * 5]!, 9);

    const done = analyse(make({ owned: 54, dupes: 3 }));
    expect([done.complete, done.freeChance, done.medianDay, done.plan.spend, done.plan.net]).toEqual([true, 1, 0, 0, 5000]);
  });

  it('stays quick at the largest allowed size', () => {
    const p = make({ costumes: 15, pieces: 10, exchange: 10, bundle: 20, price: 399, bundlePrice: 7001, prize: 10_000_000, days: 0 });
    const started = performance.now();
    analyse(p);
    expect(performance.now() - started).toBeLessThan(1000);
  });
});
