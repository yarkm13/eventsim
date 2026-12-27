import { describe, expect, it } from 'vitest';
import { mean, toPmf } from '../../../lib/distribution.ts';
import { compare } from './compare.ts';
import { analyse, fewestWanted, netCost } from './exact.ts';
import { snapParams, type Params } from './params.ts';
import { averageBonus, PACKS, published } from './rules.ts';
import { simInput } from './simInput.ts';
import { simulate } from './simulate.ts';

const setup = (p: Partial<Params>) => snapParams.resolve({ ...snapParams.defaults, ...p });
const plain = { price: 4000, direct: 6000, chance: 0, bonus: 0 };

describe('without bonus prizes, by hand', () => {
  it('one wanted card of 10 takes 1 to 10 packs, all equally likely', () => {
    const a = analyse(setup({ ...plain, missing: 10, want: 1 }));
    expect(a.packs.packs).toBeCloseTo(5.5, 9);
    expect(a.packs.unlucky).toBe(36_000);
    expect(a.packs.worst).toBe(40_000);
    expect(a.packsCdf[3]).toBeCloseTo(0.3, 9);
    expect(a.buyNow).toBe(true);
  });

  it('all of w wanted cards take w(k + 1) / (w + 1) packs', () => {
    const a = analyse(setup({ ...plain, missing: 10, want: 4 }));
    expect(a.packs.packs).toBeCloseTo((4 * 11) / 5, 9);
    expect(a.packs.others).toBeCloseTo((4 * 11) / 5 - 4, 9);
  });

  it('two missing, one wanted: 4,000 plus half of the next 4,000 equals 6,000', () => {
    const a = analyse(setup({ ...plain, missing: 2, want: 1 }));
    expect(a.packs.cost).toBeCloseTo(6000, 6);
    expect(a.buyNow).toBe(true);
    // Any refund tips it to packs.
    expect(analyse(setup({ ...plain, bonus: 1, missing: 2, want: 1 })).buyNow).toBe(false);
  });

  it('three missing, two wanted, with the option to stop', () => {
    // Pack 1 hits 2 of 3 times and leaves 1 of 2 (6,000 either way); a miss leaves 2 of 2 (8,000).
    const a = analyse(setup({ ...plain, missing: 3, want: 2 }));
    expect(a.best.cost).toBeCloseTo(4000 + (2 / 3) * 6000 + (1 / 3) * 8000, 6);
  });
});

it('a certain bonus card on each roll gives three cards per pack', () => {
  const p = { ...snapParams.defaults, chance: 100, missing: 7, want: 7 };
  expect(analyse(p).packs.packs).toBeCloseTo(3, 9);
});

it('counts the worth of unwanted cards', () => {
  const p = setup({ missing: 12, want: 1 });
  const { evenValue } = analyse(p);
  const a = analyse({ ...p, value: evenValue! });
  expect(netCost(a.rules, a.packs)).toBeCloseTo(6000, 6);
});

it('backward and forward calculation agree, and the best plan is never worse', () => {
  for (const [missing, want] of [[12, 1], [12, 10], [40, 30], [200, 100], [200, 200]] as const) {
    const a = analyse(setup({ missing, want }));
    expect(a.packsCdf.at(-1)).toBeCloseTo(1, 9);
    expect(mean(toPmf(a.packsCdf))).toBeCloseTo(a.packs.packs, 6);
    expect(a.best.cost).toBeLessThanOrEqual(Math.min(a.packs.cost, a.direct.cost) + 1e-6);
  }
});

it('wanting more cards never turns the advice from packs to buying directly', () => {
  const a = analyse(setup({ pack: 0, ...published(0, 2), missing: 60 }));
  for (let k = 1; k <= 60; k++) {
    const from = fewestWanted(a, k) ?? k + 1;
    for (let w = from; w <= k; w++) expect(a.cheapest.stop(k, w)).toBe(false);
  }
});

it('matches the published odds: every column has a sensible average', () => {
  expect(averageBonus(PACKS[1]!.bonus[2]!)).toBe(34.1);
  expect(averageBonus(PACKS[0]!.bonus[2]!)).toBe(34.5);
  expect(averageBonus(PACKS[4]!.bonus[0]!)).toBe(26.7);
});

describe('exact against simulated', () => {
  it.each([
    { missing: 12, want: 1 },
    { missing: 12, want: 11 },
    { pack: 0, ...published(0, 2), missing: 25, want: 20 },
    { missing: 30, want: 25, chance: 10, bonus: 500, price: 3000 },
    { pack: 4, ...published(4, 0), missing: 1, want: 1 },
  ])('%o', (p) => {
    const params = setup({ ...p, players: 20_000 });
    const a = analyse(params);
    const input = simInput(a, params);
    const rows = compare(a, input, simulate(input));
    expect(rows.filter((r) => !r.agrees)).toEqual([]);
  });
});
