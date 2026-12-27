import { expect, it } from 'vitest';
import { marginPoints, simulatedPct } from './simulated.ts';

it('never calls a simulated chance impossible or certain', () => {
  expect(simulatedPct(0, 1000)).toBe('under 0.3%');
  expect(simulatedPct(0, 4000)).toBe('under 0.1%');
  expect(simulatedPct(1, 1000)).toBe('over 99.7%');
  expect(simulatedPct(1, 4000)).toBe('over 99.9%');
  expect(simulatedPct(0.25, 4000)).toBe('25.0%');
});

it('gives the margin of a simulated chance', () => {
  expect(marginPoints(0.5, 4000)).toBe('1.5');
  expect(marginPoints(0, 1000)).toBe('0.3');
});
