import { describe, expect, it } from 'vitest';
import { setCompletion } from './collection.ts';
import { coverage } from './coverage.ts';
import { firstReaching } from './distribution.ts';

describe('coverage', () => {
  it('matches a hand calculation: two items, one draw each', () => {
    const c = coverage({ tiers: [2], pack: [{ draws: 1, chances: [1] }] });
    expect(c.meanAll).toBeCloseTo(3, 12);
    expect(c.meanAny).toBe(1);
    expect(c.chanceAll(2)).toBeCloseTo(0.5, 12);
    expect(firstReaching(c.chanceAll, 0.9)).toBe(5);
  });

  it('matches the pack by pack calculation of collection.ts', () => {
    const rules = {
      tiers: [20, 20, 20, 20],
      missing: [2, 1, 3, 2],
      pack: [
        { draws: 6, chances: [0.5, 0.3, 0.15, 0.05] },
        { draws: 2, chances: [0, 0, 0.6, 0.1] },
      ],
    };
    const { cdf, exact } = setCompletion(rules, 300);
    const { chanceAll } = coverage(rules);
    expect(exact).toBe(true);
    for (const n of [0, 1, 5, 40, 150, 300]) expect(chanceAll(n)).toBeCloseTo(cdf[n]!, 9);
  });

  it('knows what can never happen', () => {
    const c = coverage({ tiers: [2, 2], pack: [{ draws: 1, chances: [1, 0] }] });
    expect([c.meanAll, c.meanAny, c.chanceAll(1000)]).toEqual([null, 1, 0]);
  });
});
