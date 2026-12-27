import { describe, expect, it } from 'vitest';
import { convolve, mean, sd } from './distribution.ts';
import { attemptsToGoal, hitChance, rateForAverage, type Pity, type PityGoal } from './pity.ts';
import { playerRandom } from './random.ts';

const close = (actual: number[], expected: number[]) => {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((x, i) => expect(x).toBeCloseTo(expected[i]!, 12));
};
const ramp: Pity = { rate: 0.006, softFrom: 74, softStep: 0.06, hard: 90 };

describe('pity', () => {
  it('raises the chance from the soft pity on', () => {
    expect([1, 73, 90, 95].map((n) => hitChance(ramp, n))).toEqual([0.006, 0.006, 1, 1]);
    expect(hitChance(ramp, 74)).toBeCloseTo(0.066, 12);
    expect(hitChance(ramp, 75)).toBeCloseTo(0.126, 12);
  });

  it('matches hand-made cases', () => {
    close(attemptsToGoal({ rate: 0.5, hard: 3 }), [0, 0.5, 0.25, 0.25]);
    close(attemptsToGoal({ rate: 0.5, hard: 3 }, { since: 1 }), [0, 0.5, 0.5]);
    close(attemptsToGoal({ rate: 0.5, hard: 3 }, { since: 9 }), [0, 1]);
    close(attemptsToGoal({ rate: 0, softFrom: 2, softStep: 0.5 }), [0, 0, 0.5, 0.5]);
    close(attemptsToGoal({ rate: 1 }, { hits: 3 }), [0, 0, 0, 1]);
    // Every attempt hits: wanted at once, or guaranteed on the second hit.
    close(attemptsToGoal({ rate: 1 }, { wanted: 0.5, guaranteeAfter: 1 }), [0, 0.5, 0.5]);
    close(attemptsToGoal({ rate: 1 }, { wanted: 0.5, guaranteeAfter: 1, misses: 1 }), [0, 1]);
    close(attemptsToGoal({ rate: 1 }, { wanted: 0.5, guaranteeAfter: 1, hits: 2 }), [0, 0, 0.25, 0.5, 0.25]);
  });

  it('a flat rate is geometric, however small', () => {
    const pmf = attemptsToGoal({ rate: 0.01 });
    expect(pmf[3]).toBeCloseTo(0.99 ** 2 * 0.01, 12);
    expect(mean(pmf)).toBeCloseTo(100, 6);
    expect(mean(attemptsToGoal({ rate: 0.0005 }, { hits: 4 }))).toBeCloseTo(8000, 3);
  });

  it('several hits are the sum of single ones', () => {
    const one = attemptsToGoal(ramp);
    const two = attemptsToGoal(ramp, { hits: 2 });
    convolve(one, one).forEach((p, n) => expect(two[n] ?? 0).toBeCloseTo(p, 12));
    // 1.6% including pity.
    expect(1 / mean(one)).toBeCloseTo(0.016, 3);
  });

  it('knows a goal that cannot be reached', () => {
    expect(attemptsToGoal({ rate: 0 })).toEqual([0]);
    expect(attemptsToGoal({ rate: 0.5 }, { wanted: 0 })).toEqual([0]);
    expect(attemptsToGoal({ rate: 0.5 }, { hits: 0 })).toEqual([1]);
  });

  it('agrees with random play', () => {
    const goal: Required<PityGoal> = { hits: 2, since: 40, wanted: 0.4, guaranteeAfter: 2, misses: 1 };
    const pmf = attemptsToGoal(ramp, goal);
    expect(pmf.reduce((a, b) => a + b)).toBeCloseTo(1, 9);
    const players = 20_000;
    let sum = 0;
    for (let player = 1; player <= players; player++) {
      const random = playerRandom(1, player);
      let { hits, since, misses } = goal;
      while (hits > 0) {
        sum++;
        since++;
        if (random() >= hitChance(ramp, since)) continue;
        since = 0;
        if (misses >= goal.guaranteeAfter || random() < goal.wanted) {
          hits--;
          misses = 0;
        } else misses++;
      }
    }
    expect(Math.abs(sum / players - mean(pmf))).toBeLessThan((4 * sd(pmf)) / Math.sqrt(players));
  });
});

it('rateForAverage gives the average back with the guarantee', () => {
  const p = rateForAverage(0.05, 40);
  expect((1 - (1 - p) ** 40) / p).toBeCloseTo(20, 9);
  expect(rateForAverage(0.05, 20)).toBe(0);
  expect(rateForAverage(0.5, 2)).toBe(0);
});
