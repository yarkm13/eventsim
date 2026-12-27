import { expect, it } from 'vitest';
import { chanceByPeriod, periodsToSave } from './saving.ts';

it('saving up', () => {
  expect(periodsToSave(6000, 0, 4000)).toBe(2);
  expect(periodsToSave(6000, 6000, 0)).toBe(0);
  expect(periodsToSave(6000, 0, 0)).toBeNull();
  expect(chanceByPeriod([0, 0.5, 1], { price: 4000, held: 0, income: 3000 }, 4)).toEqual([0, 0, 0.5, 1, 1]);
});
