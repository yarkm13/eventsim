import { describe, expect, it } from 'vitest';
import { analyse } from './exact.ts';
import { DEFAULTS, parseParams, resolveParams, serializeParams, type Params } from './params.ts';
import { averageShare, fiveStarsNeeded, nextShare } from './rounds.ts';
import { PUBLISHED } from './rules.ts';

const params = (o: Partial<Params>) => resolveParams({ ...DEFAULTS, ...o });
const at = (o: Partial<Params>) => analyse(params(o));
/** Every wish is a 5-star, so wishes and 5-stars are the same. */
const everyWish = { rate: 100, share: 50, shareTwo: 80 };

describe('against the published averages', () => {
  const { averages } = at({});
  it('gives 1.6% 5-stars, 55% featured and 1.103% featured per wish', () => {
    expect(averages.rate * 100).toBeCloseTo(PUBLISHED.averageRate, 1);
    expect(Math.abs(averages.rate * 100 - PUBLISHED.averageRate)).toBeLessThan(0.01);
    expect(averages.share * 100).toBeCloseTo(PUBLISHED.averageShare, 3);
    expect(Math.abs(averages.featured * 100 - PUBLISHED.averageFeatured)).toBeLessThan(0.006);
  });
  it('gives players who do not know their streak the published 55%', () => {
    expect(nextShare(DEFAULTS)).toBeCloseTo(0.55, 5);
    expect(fiveStarsNeeded(DEFAULTS)[1]).toBeCloseTo(0.55, 5);
  });
});

describe('5-stars needed, by hand', () => {
  it.each<[string, Partial<Params>, number[]]>([
    ['one copy', { streak: 0 }, [0, 0.5, 0.5]],
    ['after two lost rounds', { streak: 2 }, [0, 0.8, 0.2]],
    ['after three', { streak: 3 }, [0, 1, 0]],
    ['guaranteed', { guaranteed: 1 }, [0, 1, 0]],
    ['two copies after three lost rounds', { streak: 3, copies: 2 }, [0, 0, 0.5, 0.5, 0]],
    ['guaranteed after two, then certain', { guaranteed: 1, streak: 2, copies: 2 }, [0, 0, 1, 0, 0]],
    // Two lost rounds: win-lose-lose, lose-win-lose, and lose-lose-win at 80%.
    ['three copies', { streak: 0, copies: 3 }, [0, 0, 0, 0.125, 0.375, 0.125 + 0.125 + 0.25 * 0.8, 0.05]],
  ])('%s', (_, o, expected) => {
    const result = fiveStarsNeeded(params({ ...everyWish, ...o }));
    expect(result).toHaveLength(expected.length);
    result.forEach((x, k) => expect(x).toBeCloseTo(expected[k]!, 12));
  });
  it('averages the rounds', () => {
    // 1 + 1/2 + 1/4 + 1/4 * 0.2 rounds per win.
    expect(averageShare({ share: 50, shareTwo: 80 })).toBeCloseTo(1 / 1.8, 12);
  });
});

describe('wishes', () => {
  it('knows the certain number', () => {
    expect(at({}).certain.wishes).toBe(180);
    expect(at({ since: 60 }).certain.wishes).toBe(120);
    expect(at({ guaranteed: 1, since: 89 }).certain.wishes).toBe(1);
    expect(at({ streak: 3 }).certain.wishes).toBe(90);
    // Three lost rounds, a certain one, three lost rounds.
    expect(at({ copies: 7, streak: 0 }).certain.wishes).toBe(13 * 90);
  });

  it('adds up savings and income', () => {
    const a = at({ primogems: 1000, fates: 4, income: 100, days: 10 });
    expect([a.wishesNow, a.wishes]).toEqual([10, 16]);
    expect(a.certain).toEqual({ wishes: 180, missing: 176 * 160 - 1000, days: 272 });
    expect(at({ primogems: 0, fates: 0 }).chance).toBe(0);
    expect(at({ fates: 180, primogems: 0 }).chance).toBe(1);
    expect(at({ fates: 179, primogems: 0 }).chance).toBeLessThan(1);
  });

  it('is geometric without a rise', () => {
    const a = at({ rate: 1, softStep: 0, guaranteed: 1 });
    expect(a.chanceWithin(50)).toBeCloseTo(1 - 0.99 ** 50, 12);
    expect(a.chanceWithin(89)).toBeCloseTo(1 - 0.99 ** 89, 12);
    expect(a.chanceWithin(90)).toBe(1);
  });
});

describe('parameters', () => {
  it('keeps the position possible', () => {
    expect(parseParams('hard=50&since=80&softFrom=74')).toMatchObject({ since: 49, softFrom: 50 });
    expect(parseParams('guaranteed=1&streak=3').streak).toBe(2);
    expect(parseParams('streak=-1')).toEqual(DEFAULTS);
  });
  it('round-trips through the URL', () => {
    const p = params({ streak: 2, guaranteed: 1, price: 2.75, share: 51.234, copies: 3, since: 12 });
    expect(parseParams(serializeParams(p, true))).toEqual(p);
    expect(parseParams(serializeParams(p, false))).toEqual(p);
  });
});
