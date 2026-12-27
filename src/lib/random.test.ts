import { expect, it } from 'vitest';
import { pick, pickWeighted, playerRandom } from './random.ts';

it('repeats for the same seed and player only', () => {
  const draw = (seed: number, player: number) => Array.from({ length: 5 }, playerRandom(seed, player));
  expect(draw(1, 1)).toEqual(draw(1, 1));
  expect(draw(1, 1)).not.toEqual(draw(1, 2));
  expect(draw(1, 1)).not.toEqual(draw(2, 1));
});

it('picks in proportion', () => {
  const random = playerRandom(1, 1);
  const even = [0, 0, 0, 0];
  const weighted = [0, 0, 0, 0];
  for (let i = 0; i < 40_000; i++) {
    even[pick(random, 4)]!++;
    weighted[pickWeighted(random, [1, 0, 3, 4])]!++;
  }
  for (const n of even) expect(n / 40_000).toBeCloseTo(0.25, 1);
  [0.125, 0, 0.375, 0.5].forEach((p, i) => expect(Math.abs(weighted[i]! / 40_000 - p)).toBeLessThan(0.011));
  expect(weighted[1]).toBe(0);
  expect(pickWeighted(() => 1 - 2 ** -32, [0.1, 0.2, 0])).toBe(1);
});
