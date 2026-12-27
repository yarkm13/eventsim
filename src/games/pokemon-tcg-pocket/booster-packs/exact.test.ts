import { describe, expect, it } from 'vitest';
import { analyseCollection, expectedNewCards } from './collect.ts';
import { analyseWithCheck } from './check.ts';
import { copiesPerPack, packModel } from './pack.ts';
import { packParams, type Params } from './params.ts';
import { analyseRace, luckAlone } from './race.ts';

const setup = (o: Partial<Params> = {}) => packParams.resolve({ ...packParams.defaults, ...o });
const CROWN = 9;

describe('one pack', () => {
  it('matches the chances worked out by hand for a 2-star card', () => {
    const regular = 1 - (1 - 0.005 / 15) * (1 - 0.02 / 15);
    const rare = 1 - (1 - 1 / 30) ** 5;
    expect(1 - copiesPerPack(packModel(setup()), 5)[0]!).toBeCloseTo(0.9995 * regular + 0.0005 * rare, 12);
  });

  it('gives the published rare pack table and card 4 and 5 odds for 2 diamonds', () => {
    const { secret, regular } = packModel(setup());
    expect([secret[4]! * 11, secret[5]! * 15, secret[6]! * 2, secret[9]! * 2].map((x) => +x.toFixed(4))).toEqual([
      0.3667, 0.5, 0.0667, 0.0667,
    ]);
    expect(secret[7]).toBe(0);
    expect(regular[3]![1]! * 28).toBeCloseTo(0.9, 9);
    expect(regular[4]![1]! * 28).toBeCloseTo(0.6, 9);
  });

  it('a player study puts the median of a typical crown near 630 packs', () => {
    const luck = analyseRace(setup({ want: CROWN })).luckMedian!;
    expect(luck).toBeGreaterThan(600);
    expect(luck).toBeLessThan(670);
  });
});

describe('race', () => {
  it('ends at the pack the points allow', () => {
    expect(analyseRace(setup()).guarantee).toBe(250);
    expect(analyseRace(setup({ held: 1248 })).guarantee).toBe(1);
    expect(analyseRace(setup({ held: 1250 }))).toMatchObject({ guarantee: 0, byEnd: 1, mean: 0, luckyFirst: 0 });
    expect(analyseRace(setup({ copies: 2, held: 1250 })).guarantee).toBe(250);
    expect(analyseRace(setup(), -500).guarantee).toBe(350);
  });

  it('is plain repeated luck before that', () => {
    const r = analyseRace(setup());
    expect(r.cdf[60]).toBeCloseTo(1 - (1 - r.perPack) ** 60, 12);
    expect(r.byEnd).toBe(r.cdf[60]);
    expect(r.luckyFirst).toBeCloseTo(1 - (1 - r.perPack) ** 249, 12);
    expect(luckAlone([0.5, 0.5], 2, 2)).toBeCloseTo(0.25, 12);
  });
});

describe('collection', () => {
  it('is certain when nothing is missing or the points already cover it', () => {
    expect(analyseCollection(setup({ goal: 1, own_s2: 15 })).withPoints).toEqual([1]);
    expect(analyseCollection(setup({ goal: 1, own_s2: 13, held: 2500 })).withPoints).toEqual([1]);
  });

  it('with one missing card equals the race for that card', () => {
    const p = setup({ goal: 1, own_s2: 14 });
    const race = analyseRace(p);
    const c = analyseCollection(p);
    expect(c.withPoints[100]).toBeCloseTo(race.cdf[100]!, 9);
    expect(c.withPoints[250]).toBeCloseTo(1, 9);
  });

  it('counts new cards on average', () => {
    const p = setup({ rare: 0 });
    expect(expectedNewCards(p, 0, 10)).toBeCloseTo(44 * (1 - (43 / 44) ** 30), 9);
    expect(expectedNewCards(p, 5, 0)).toBe(0);
  });
});

describe('simulation agrees', () => {
  const cases: [string, Partial<Params>][] = [
    ['defaults', {}],
    ['2 diamonds, 2 copies', { want: 1, copies: 2, days: 10 }],
    ['1 shiny star, whole rarity', { want: 7, goal: 1, own_w1: 6 }],
    ['1 star rarity from zero', { want: 4, goal: 1 }],
    ['2 stars at the points cap', { want: 5, goal: 1, own_s2: 9, held: 2450, days: 5 }],
    ['many rare packs', { rare: 5, held: 300, want: 3, days: 60 }],
    ['older set with shiny cards 4 and 5', { want: 8, bonus: 0, c4_w1: 0.714, c5_w1: 2.857, c4_w2: 0.333, c5_w2: 1.333, days: 100 }],
  ];
  it.each(cases)('%s', { timeout: 20_000 }, (_, o) => {
    expect(analyseWithCheck(setup(o)).comparison.filter((r) => !r.agrees)).toEqual([]);
  });
});

it('stays finite and quick at the limits', { timeout: 30_000 }, () => {
  const { fields } = packParams;
  const extreme = (side: 'min' | 'max') =>
    Object.fromEntries(packParams.keys.map((k) => [k, fields[k][side]])) as Params;
  for (const p of [
    { ...extreme('min'), n_d1: 120, players: 100 },
    { ...extreme('max'), players: 100 },
    { ...extreme('max'), players: 100, copies: 2, held: 0, points: 2, own_d1: 0, own_d2: 0, own_d3: 0, own_d4: 0, goal: 0 },
    { ...packParams.defaults, players: 100, c4_cr: 0, c5_cr: 0, want: CROWN, goal: 1 },
  ]) {
    const params = packParams.resolve(p);
    const race = analyseRace(params);
    const { collection } = analyseWithCheck(params);
    const numbers = [race.mean, race.sd, race.byEnd, race.luckByEnd, race.luckMedian ?? 0, race.meanExtra, ...race.cdf];
    expect([...numbers, ...collection.withPoints, ...collection.luckOnly].every(Number.isFinite)).toBe(true);
    expect(collection.withPoints.every((c, i, all) => c >= 0 && c <= 1 && c >= (all[i - 1] ?? 0) - 1e-9)).toBe(true);
  }
});
