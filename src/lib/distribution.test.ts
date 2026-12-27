import { describe, expect, it } from 'vitest';
import { atLeastOne, binomial, convolve, mean, quantile, sd, toCdf, toPmf, valueStats } from './distribution.ts';

const close = (actual: number[], expected: number[]) => {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((x, i) => expect(x).toBeCloseTo(expected[i]!, 12));
};
const die = [0, ...Array.from({ length: 6 }, () => 1 / 6)];

describe('distributions', () => {
  it('describes a die', () => {
    expect(mean(die)).toBeCloseTo(3.5, 12);
    expect(sd(die)).toBeCloseTo(Math.sqrt(35 / 12), 12);
    expect([0.1, 0.5, 0.51, 1].map((q) => quantile(toCdf(die), q))).toEqual([1, 3, 4, 6]);
    close(toPmf(toCdf(die)), die);
    expect(quantile([0, 0.2], 0.9)).toBe(1);
  });

  it('adds two dice', () => {
    const two = convolve(die, die);
    expect(two[7]).toBeCloseTo(6 / 36, 12);
    expect(two[12]).toBeCloseTo(1 / 36, 12);
  });

  it('counts hits', () => {
    close(binomial(3, 0.5), [1 / 8, 3 / 8, 3 / 8, 1 / 8]);
    close(binomial(2, 0.1), [0.81, 0.18, 0.01]);
    expect([binomial(2, 0), binomial(2, 1), binomial(0, 0.3)]).toEqual([[1, 0, 0], [0, 0, 1], [1]]);
    const large = binomial(5000, 0.3);
    expect(mean(large)).toBeCloseTo(1500, 6);
    expect(sd(large)).toBeCloseTo(Math.sqrt(1050), 6);
  });

  it('finds at least one', () => {
    expect(atLeastOne(2, 0.1)).toBeCloseTo(0.19, 12);
    expect([atLeastOne(0, 0.5), atLeastOne(3, 0), atLeastOne(1, 1)]).toEqual([0, 0, 1]);
  });
});

it('valueStats weighs a value by the chance of its number', () => {
  // 10 or 30, equally likely.
  expect(valueStats([0, 0.5, 0.5], [0, 10, 30])).toEqual({ mean: 20, sd: 10 });
  const pmf = binomial(9, 0.3);
  const { mean: average, sd: deviation } = valueStats(pmf, pmf.map((_, n) => n));
  expect(average).toBeCloseTo(mean(pmf), 12);
  expect(deviation).toBeCloseTo(sd(pmf), 12);
});
