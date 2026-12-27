import { describe, expect, it } from 'vitest';
import { expectedMissing, expectedNew, sdMissing, setCompletion, tierCompletion, type CollectionRules } from './collection.ts';
import { pick, pickWeighted, playerRandom } from './random.ts';

describe('collection from packs', () => {
  it('two equal items, one draw a pack: 1 - 2 / 2^k', () => {
    const rules: CollectionRules = { tiers: [2], pack: [{ draws: 1, chances: [1] }] };
    [0, 0, 0.5, 0.75, 0.875].forEach((c, k) => expect(tierCompletion(rules, 0, 4)[k]).toBeCloseTo(c, 12));
    expect(expectedMissing(rules, 2)[0]).toBeCloseTo(0.5, 12);
    expect(expectedNew(rules, 2)[0]).toBeCloseTo(1.5, 12);
    expect(expectedNew({ ...rules, missing: [1] }, 1)[0]).toBeCloseTo(0.5, 12);
  });

  it('a guaranteed slot is a slot with other chances', () => {
    const rules: CollectionRules = {
      tiers: [1, 1],
      pack: [
        { draws: 2, chances: [0.5, 0.1] },
        { draws: 1, chances: [0, 1] },
      ],
    };
    expect(tierCompletion(rules, 0, 1)[1]).toBeCloseTo(0.75, 12);
    expect(tierCompletion(rules, 1, 1)[1]).toBeCloseTo(1, 12);
    expect(setCompletion(rules, 1).cdf[1]).toBeCloseTo(0.75, 12);
  });

  it('knows that tiers compete for the same draws', () => {
    const rules: CollectionRules = { tiers: [1, 1], pack: [{ draws: 1, chances: [0.5, 0.5] }] };
    const { cdf, exact } = setCompletion(rules, 2);
    expect(exact).toBe(true);
    // Independent tiers would give 0.25 after one pack.
    [0, 0, 0.5].forEach((c, k) => expect(cdf[k]).toBeCloseTo(c, 12));
  });

  it('says so when it approximates, slightly above the exact answer', () => {
    const rules: CollectionRules = { tiers: [60, 50, 40], pack: [{ draws: 5, chances: [0.6, 0.3, 0.1] }] };
    const { cdf, exact } = setCompletion(rules, 400);
    expect(exact).toBe(false);
    cdf.forEach((c, k) => expect(c).toBeGreaterThanOrEqual((cdf[k - 1] ?? 0) - 1e-12));
    expect(cdf.at(-1)).toBeLessThanOrEqual(1);
  });

  it('is complete from the start when nothing is missing', () => {
    const rules: CollectionRules = { tiers: [3, 0], missing: [0, 0], pack: [{ draws: 1, chances: [1, 0] }] };
    expect(setCompletion(rules, 1)).toEqual({ cdf: [1, 1], exact: true });
    expect(expectedMissing(rules, 5)).toEqual([0, 0]);
  });

  it('allocates nothing when nothing is drawn, however much is missing', () => {
    // Far more states than fit in any array.
    const tiers = [1000, 1000, 1000, 1000, 1000, 1000];
    const never = { cdf: [0, 0], exact: true };
    expect(setCompletion({ tiers, pack: [] }, 1)).toEqual(never);
    expect(setCompletion({ tiers, pack: [{ draws: 0, chances: [1] }] }, 1)).toEqual(never);
  });

  it('agrees with random play', () => {
    const rules: CollectionRules = {
      tiers: [6, 4],
      missing: [5, 4],
      pack: [
        { draws: 3, chances: [0.8, 0.15] },
        { draws: 1, chances: [0, 1] },
      ],
    };
    const packs = 8;
    const players = 20_000;
    const missing = [0, 0];
    let first = 0;
    let all = 0;
    for (let player = 1; player <= players; player++) {
      const random = playerRandom(1, player);
      const need = rules.tiers.map((n, t) => new Set(Array.from({ length: n }, (_, i) => i).slice(0, rules.missing![t])));
      for (let k = 0; k < packs; k++) {
        for (const s of rules.pack) {
          for (let n = 0; n < s.draws; n++) {
            const rest = 1 - s.chances.reduce((a, b) => a + b);
            const t = pickWeighted(random, [...s.chances, rest]);
            need[t]?.delete(pick(random, rules.tiers[t] ?? 1));
          }
        }
      }
      need.forEach((set, t) => (missing[t]! += set.size));
      if (need[0]!.size === 0) first++;
      if (need.every((set) => set.size === 0)) all++;
    }
    expectedMissing(rules, packs).forEach((m, t) => expect(Math.abs(missing[t]! / players - m)).toBeLessThan(0.03));
    expect(Math.abs(first / players - tierCompletion(rules, 0, packs)[packs]!)).toBeLessThan(0.015);
    expect(Math.abs(all / players - setCompletion(rules, packs).cdf[packs]!)).toBeLessThan(0.015);
  });
});

it('sdMissing matches a hand calculation', () => {
  // One wanted item of two, two draws: missing with chance 1/4.
  expect(sdMissing({ tiers: [2], missing: [1], pack: [{ draws: 1, chances: [1] }] }, 2)).toBeCloseTo(Math.sqrt(3 / 16), 12);
  // Both wanted, one draw: always exactly one left.
  expect(sdMissing({ tiers: [2], pack: [{ draws: 1, chances: [1] }] }, 1)).toBeCloseTo(0, 12);
});
