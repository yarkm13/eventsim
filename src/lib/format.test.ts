import { expect, it } from 'vitest';
import { finePct, joinList } from './format.ts';

it('finePct keeps small chances readable', () => {
  expect([0, 0.00005, 0.0006, 0.0468, 0.05, 0.1234, 1].map(finePct)).toEqual(['0%', 'under 0.01%', '0.06%', '4.68%', '5.0%', '12.3%', '100%']);
});

it('joinList reads like a sentence', () => {
  expect([[], ['a'], ['a', 'b'], ['a', 'b', 'c']].map((parts) => joinList(parts))).toEqual(['', 'a', 'a and b', 'a, b and c']);
  expect(joinList(['a', 'b'], 'or')).toBe('a or b');
});
