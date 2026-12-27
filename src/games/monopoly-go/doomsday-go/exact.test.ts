import { describe, expect, it } from 'vitest';
import { analyse, estimateMissing } from './exact.ts';
import { compare } from './compare.ts';
import { packContents, swapOdds } from './packs.ts';
import { albumParams, missingOf, type Params } from './params.ts';
import { albumTiers, FIRST_ALBUM, PRESTIGE_ALBUM, TIERS } from './rules.ts';
import { simulate } from './simulate.ts';

const params = (changes: Partial<Params> = {}): Params => albumParams.resolve({ ...albumParams.defaults, days: 31, ...changes });
const none = { green: 0, orange: 0, pink: 0, blue: 0, purple: 0, red: 0 };
const full = { m1: 0, m2: 0, m3: 0, m4: 0, g4: 0, m5: 0, g5: 0, m6: 0 };
const sum = (v: readonly number[]) => v.reduce((a, b) => a + b, 0);

describe('rules', () => {
  it('the album adds up to the published totals', () => {
    expect(sum(PRESTIGE_ALBUM)).toBe(207);
    expect(sum(FIRST_ALBUM)).toBe(198);
    expect(PRESTIGE_ALBUM[4] + PRESTIGE_ALBUM[6]).toBe(33);
    // Sum of the star totals of the 23 sets on monopolygo.wiki.
    const sets = [9, 9, 12, 15, 18, 18, 20, 23, 24, 25, 28, 31, 32, 33, 36, 37, 41, 42, 42, 43, 43, 44, 34];
    expect(sum(PRESTIGE_ALBUM.map((n, t) => n * TIERS[t]!.stars))).toBe(sum(sets));
  });

  it('chances add up to 100% in every pack', () => {
    for (const c of packContents(params())) {
      expect(sum(c.odds)).toBeCloseTo(1, 9);
      expect(sum(c.sureOdds)).toBeCloseTo(1, 9);
    }
    expect(packContents(params())[0]!.odds[0]).toBeCloseTo(0.5789, 9);
    expect(sum(swapOdds(params()))).toBeCloseTo(1, 9);
  });
});

describe('exact', () => {
  it('one red pack a week and one 6-star sticker missing: 1 - (5/6 of all six, five free draws at 0.3%)', () => {
    const a = analyse(params({ ...none, ...full, red: 1, m6: 1, days: 7 }));
    const chance = 1 - (5 / 6) * (1 - 0.003 / 6) ** 5;
    expect(a.tiers[7]!.complete).toBeCloseTo(chance, 10);
    expect(a.finish).toBeCloseTo(chance, 10);
    expect(a.missingByDay.at(-1)).toBeCloseTo(1 - chance, 10);
    expect(a.sdMissing).toBeCloseTo(Math.sqrt(chance * (1 - chance)), 10);
    expect(a.bottleneck?.tier).toBe(7);
  });

  it('a full album turns every sticker into stars', () => {
    const a = analyse(params({ ...none, ...full, pink: 7, days: 1, stars: 100 }));
    // One guaranteed 3-star, and one free sticker of the pink pack.
    const free = 50.82 + 2 * 34.06 + 3 * 9.04 + 4 * 2.42 + 8 * 1.49 + 5 * 1.05 + 10 * 0.73 + 6 * 0.39;
    expect(a.starsByDay[1]).toBeCloseTo(100 + 3 + free / 100, 9);
    expect(a.missing).toBe(0);
    expect(a.finish).toBe(1);
  });

  it('estimates an album between new and complete', () => {
    expect(estimateMissing(params(), 0)).toEqual([...FIRST_ALBUM]);
    const later = estimateMissing(params(), 32);
    later.forEach((m, t) => expect(m).toBeLessThanOrEqual(FIRST_ALBUM[t]!));
    expect(sum(later)).toBeLessThan(150);
  });
});

const corners: Partial<Params>[] = [
  {},
  { days: 0 },
  { ...full },
  { ...none },
  { ...none, days: 0, stars: 5000, wilds: 50 },
  { ...full, m6: 2, red: 1, trades: 0, days: 63 },
  { ...full, g5: 2, g4: 1, purple: 4, stars: 650 },
  { album: 1, days: 63, green: 50, orange: 50, pink: 50, blue: 50, purple: 50, red: 50, stars: 5000, trades: 35, v2: 50, v3: 50, v3swap: 10, v3purple: 10, v3blue: 10 },
  Object.fromEntries(albumParams.keys.filter((k) => /[2-6]g?$/.test(k) && /^(green|orange|pink|blue|purple)/.test(k)).map((k) => [k, 0])),
  { purple2: 0, purple3: 0, purple4: 100, goldshare: 100 },
  Object.fromEntries(albumParams.keys.map((k) => [k, albumParams.fields[k].min])),
  Object.fromEntries(albumParams.keys.map((k) => [k, albumParams.fields[k].max])),
];

describe('exact against simulated', () => {
  it.each(corners.map((c, i) => [i, c] as const))('case %i', (_, changes) => {
    const p = params({ players: 3000, ...changes });
    const a = analyse(p);
    const s = simulate(p);
    expect(JSON.stringify([a, s])).not.toMatch(/null,null|NaN/);
    for (const plan of Object.values(s.plans)) {
      for (const v of [...Object.values(plan).flat()]) expect(Number.isFinite(v)).toBe(true);
      expect(sum(plan.missingByTier)).toBeCloseTo(plan.meanMissing, 6);
    }
    for (const row of compare(a, s)) expect(row, row.label).toMatchObject({ agrees: true });
    missingOf(p).forEach((m, t) => expect(m).toBeLessThanOrEqual(albumTiers(p.album)[t]!));
  });

  it('trades, Wild Stickers and vaults only help', () => {
    const near = { ...full, m5: 1, g5: 1, days: 14, stars: 1500, purple: 5 };
    const base = simulate(params(near)).plans;
    const helped = simulate(params({ ...near, trades: 0, wilds: 1 })).plans;
    expect(base.top.finish).toBeGreaterThan(base.none.finish);
    expect(helped.none.finish).toBeGreaterThan(base.none.finish);
    expect(simulate(params({ ...near, wilds: 2 })).plans.top.finish).toBe(1);
  });

  it('opens at most one vault a day, and the last one on the last day', () => {
    const { plans } = simulate(params({ ...none, days: 2, stars: 5000 }));
    expect(plans.middle.vaults).toEqual([0, 3, 0]);
    expect(plans.top.vaults).toEqual([0, 0, 3]);
    expect(simulate(params({ ...none, days: 2, stars: 460 })).plans.top.vaults).toEqual([0, 1, 0]);
  });
});
