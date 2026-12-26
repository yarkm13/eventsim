import { describe, expect, it } from 'vitest';
import { compare } from './compare.ts';
import { analyse } from './exact.ts';
import { DEFAULTS, resolveParams, type Params } from './params.ts';
import { replay, simulate, type SimInput } from './simulate.ts';

const setup = (o: Partial<Params>, players = 20_000, seed = 1) => {
  const p = resolveParams({ ...DEFAULTS, ...o });
  const analysis = analyse(p);
  const input: SimInput = { ...analysis, action: analysis.shop.action, players, seed };
  return { analysis, input };
};

describe('simulation against the exact results', () => {
  const cases: [string, Partial<Params>][] = [
    ['defaults', {}],
    ['mid-event', { owned: 40, dupes: 3, days: 6 }],
    ['nearly free', { days: 37 }],
    ['no days left', { owned: 51, dupes: 2, days: 0 }],
    ['no free finish at all', { days: 5 }],
    ['other rules', { costumes: 3, pieces: 4, daily: 1, exchange: 3, bundle: 4, bundlePrice: 900, days: 14, prize: 3000 }],
    ['exchange size 1', { exchange: 1, days: 17 }],
    ['complete', { owned: 54 }],
  ];
  it.each(cases)('%s', (_, o) => {
    const { analysis, input } = setup(o);
    const result = simulate(input);
    expect(compare(analysis, result).filter((r) => !r.agrees)).toEqual([]);
    expect(Math.abs(result.medianDay - analysis.medianDay)).toBeLessThanOrEqual(1);
    expect(Math.abs(result.buyChance - analysis.risk.buyChance)).toBeLessThan(0.02);
  });

  it('the comparison notices a wrong rule', () => {
    const { input } = setup({});
    const { analysis } = setup({ exchange: 6 });
    expect(compare(analysis, simulate(input)).some((r) => !r.agrees)).toBe(true);
  });

  it('is repeatable by seed', () => {
    const { input } = setup({}, 500);
    expect(simulate(input)).toEqual(simulate(input));
    expect(simulate({ ...input, seed: 2 })).not.toEqual(simulate(input));
  });
});

describe('replay', () => {
  it('follows the rules and matches the same players in the simulation', () => {
    const { input } = setup({ owned: 10, dupes: 2, days: 32 }, 100);
    let spend = 0;
    let finished = 0;
    for (let player = 1; player <= input.players; player++) {
      const run = replay(input, player);
      const owned = new Set(run.start);
      expect(owned.size).toBe(10);
      let dupes = 2;
      for (const step of run.steps) {
        for (const r of step.received) {
          expect(r.isNew).toBe(!owned.has(r.piece));
          owned.add(r.piece);
          if (!r.isNew) dupes++;
          expect(r.exchangedFor !== null).toBe(dupes === 5);
          if (r.exchangedFor !== null) {
            expect(owned.has(r.exchangedFor)).toBe(false);
            owned.add(r.exchangedFor);
            dupes = 0;
          }
        }
        expect(step.dupesAfter).toBe(dupes);
      }
      expect(run.finished).toBe(owned.size === 54);
      spend += run.spend;
      if (run.finished) finished++;
    }
    const result = simulate(input);
    expect(spend / 100).toBeCloseTo(result.spend, 9);
    expect(finished / 100).toBeCloseTo(result.finish, 9);
  });
});
