import { describe, expect, it } from 'vitest';
import { advise } from './advice.ts';
import { compare } from './compare.ts';
import { sum } from '../../../lib/distribution.ts';
import { analyse, cheapestFirst } from './exact.ts';
import { albumParams, toPosition, type Params } from './params.ts';
import { ALBUM, CARDS, ODDS, packsOnDay, SIZE } from './rules.ts';
import { simulate } from './simulate.ts';

const settings = (o: Partial<Params>) => albumParams.resolve({ ...albumParams.defaults, ...o });
const position = (o: Partial<Params> = {}) => toPosition(settings(o));
const analysis = (o: Partial<Params> = {}) => analyse(position(o));
const noPacks = { pack1: 0, pack2: 0, pack3: 0, pack4: 0, pack5: 0 };

describe('rules', () => {
  it('add up', () => {
    expect(sum(SIZE)).toBe(ALBUM);
    expect(sum(ODDS)).toBe(100);
    expect(CARDS).toHaveLength(5);
    for (const perWeek of [0, 1, 4, 7, 10]) {
      expect(sum([8, 9, 10, 11, 12, 13, 14].map((day) => packsOnDay(perWeek, day)))).toBe(perWeek);
    }
  });
});

describe('exact results', () => {
  it('match a calculation by hand', () => {
    // One Common pack a day with only its guaranteed sticker, half of two 1-star stickers missing.
    const a = analysis({ ...noPacks, pack1: 7, cards1: 1, size1: 2, missing1: 1, missing2: 0, missing3: 0, missing4: 0, missing5: 0, days: 3, enter: 0, dupe1: 10 });
    expect(a.missingEnd).toBeCloseTo(1 / 8, 12);
    expect(a.complete[0]).toBeCloseTo(7 / 8, 12);
    expect(a.starsEnd).toBeCloseTo(10 * (3 - 7 / 8), 12);
  });

  it('count raffles only for levels the game offers', () => {
    const a = analysis({ ...noPacks, days: 10, enter: 3, entrants: 2 });
    expect(a.byDay.at(-1)!.missing.slice(0, 3)).toEqual([24, 24, 24]);
    // 30 raffles, each for one of 36 stickers, won half of the time.
    expect(a.byDay.at(-1)!.missing[4]).toBeCloseTo(18 * (1 - 1 / 72) ** 30, 9);
  });

  it('spends on the cheapest vaults first', () => {
    expect(cheapestFirst([1, 0, 2, 5, 5], [50, 100, 150, 200, 250], 600)).toEqual([1, 0, 2, 1, 0]);
  });
});

describe('simulation', () => {
  const cases: [string, Partial<Params>][] = [
    ['defaults', {}],
    ['late in the album', { missing1: 0, missing2: 0, missing3: 1, missing4: 4, missing5: 8, stars: 300, days: 12 }],
    ['many raffles', { enter: 30, entrants: 5, from: 1, days: 20 }],
    ['no days left', { days: 0 }],
    ['complete', { missing1: 0, missing2: 0, missing3: 0, missing4: 0, missing5: 0, days: 5 }],
  ];
  it.each(cases)('agrees with the exact results: %s', (_, o) => {
    const a = analysis(o);
    const result = simulate({ position: a.position, players: 3000, seed: 7 });
    expect(compare(a, result).filter((r) => !r.agrees)).toEqual([]);
  });

  it('notices a wrong rule', () => {
    const result = simulate({ position: position({ size5: 14 }), players: 3000, seed: 7 });
    expect(compare(analysis(), result).some((r) => !r.agrees)).toBe(true);
  });

  it.each([{}, { price1: 20, price2: 20, price3: 20, price4: 20, price5: 20 }, { days: 25, stars: 500 }])(
    'holding the stars and using raffles is never worse: %j',
    (o) => {
      const { spend, raffles } = simulate({ position: position(o), players: 1500, seed: 3 });
      for (const other of [spend.never, spend.early, spend.top]) expect(spend.hold.finish).toBeGreaterThanOrEqual(other.finish);
      expect(raffles.start.finish).toBeGreaterThanOrEqual(raffles.none.finish);
      expect(raffles.both.finish).toBeGreaterThanOrEqual(raffles.enter.finish - 0.02);
    },
  );

  it('finishes at once when the stars cover everything, and is repeatable', () => {
    const input = { position: position({ stars: 100_000 }), players: 100, seed: 1 };
    expect(simulate(input).spend.hold.finishedBy[0]).toBe(1);
    expect(simulate(input)).toEqual(simulate(input));
  });
});

describe('advice', () => {
  const last = { missing1: 0, missing2: 0, missing3: 0, missing4: 1, missing5: 2, days: 0 };
  it.each<[Partial<Params>, string]>([
    [{}, 'Hold your stars until'],
    [{ ...last, stars: 700 }, 'You can finish now: open vaults for the 3 stickers'],
    [{ ...last, stars: 699 }, 'They buy 2 new stickers'],
    [{ ...last, stars: 100 }, 'do not cover a useful vault'],
    [{ ...last, missing4: 0, missing5: 0 }, 'complete'],
    [{ price5: 1 }, 'Open vaults as soon as you can'],
  ])('%j', (o, text) => {
    expect(advise(analysis(o)).headline).toContain(text);
  });
});
