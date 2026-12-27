import { describe, expect, it } from 'vitest';
import { mean, toCdf } from './distribution.ts';
import { costOfDraws, drawsToItem, drawsToTierItem, expectedCost } from './pool.ts';
import { pickWeighted, playerRandom } from './random.ts';

describe('pool without replacement', () => {
  it('equal items: every position is equally likely', () => {
    const pmf = drawsToItem([{ items: 5, weight: 3 }], 0);
    expect(pmf).toHaveLength(6);
    pmf.forEach((p, n) => expect(p).toBeCloseTo(n === 0 ? 0 : 0.2, 12));
  });

  it('matches a hand-made case, grouped or not', () => {
    // Weights 1 (wanted), 3, 3: 1/7, then 6/7 * 1/4, then the rest.
    const expected = [0, 1 / 7, 6 / 28, 1 - 1 / 7 - 6 / 28];
    const grouped = drawsToItem([{ items: 2, weight: 3 }, { items: 1, weight: 1 }], 1);
    const single = drawsToItem([{ items: 1, weight: 1 }, { items: 1, weight: 3 }, { items: 1, weight: 3 }], 0);
    expected.forEach((p, n) => {
      expect(grouped[n]).toBeCloseTo(p, 12);
      expect(single[n]).toBeCloseTo(p, 12);
    });
  });

  it('adds up prices, and repeats the last one', () => {
    expect([0, 1, 2, 4].map((n) => costOfDraws([10, 20], n))).toEqual([0, 10, 30, 70]);
    expect(expectedCost([0, 0.5, 0.25, 0.25], [10, 20])).toBeCloseTo(0.5 * 10 + 0.25 * 30 + 0.25 * 50, 12);
  });

  it('never draws an item without a chance', () => {
    expect(drawsToItem([{ items: 1, weight: 0 }, { items: 1, weight: 1 }], 0)).toEqual([0, 0, 0]);
  });

  it('agrees with random play for 40 items in 4 tiers', () => {
    const groups = [{ items: 20, weight: 4 }, { items: 12, weight: 2 }, { items: 6, weight: 0.5 }, { items: 2, weight: 0.1 }];
    const pmf = drawsToItem(groups, 3);
    expect(toCdf(pmf).at(-1)).toBeCloseTo(1, 9);
    const weights = groups.flatMap((g) => Array.from({ length: g.items }, () => g.weight));
    const players = 20_000;
    let sum = 0;
    let early = 0;
    for (let player = 1; player <= players; player++) {
      const random = playerRandom(1, player);
      const left = [...weights];
      let n = 1;
      for (let i = pickWeighted(random, left); i !== 39; i = pickWeighted(random, left), n++) left[i] = 0;
      sum += n;
      if (n <= 30) early++;
    }
    expect(Math.abs(sum / players - mean(pmf))).toBeLessThan(0.3);
    expect(Math.abs(early / players - toCdf(pmf)[30]!)).toBeLessThan(0.015);
  });
});

describe('drawsToTierItem', () => {
  it('matches a hand calculation: two common items at 90%, one rare at 10%', () => {
    const [common, rare] = drawsToTierItem([
      { items: 2, chance: 90 },
      { items: 1, chance: 10 },
    ]);
    [0, 0.1, 0.09, 0.81].forEach((p, n) => expect(rare![n]).toBeCloseTo(p, 12));
    // Draw 2: 0.9 * 0.9 / 2 after a common one, 0.1 / 2 after the rare one.
    [0, 0.45, 0.455, 0.095].forEach((p, n) => expect(common![n]).toBeCloseTo(p, 12));
  });

  it('is uniform with one tier and empty without items', () => {
    const [only, none] = drawsToTierItem([
      { items: 4, chance: 5 },
      { items: 0, chance: 95 },
    ]);
    only!.slice(1).forEach((p) => expect(p).toBeCloseTo(0.25, 12));
    expect(none).toEqual([0, 0, 0, 0, 0]);
  });
});
