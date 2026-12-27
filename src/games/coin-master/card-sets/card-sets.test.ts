import { describe, expect, it } from 'vitest';
import { coverage } from '../../../lib/coverage.ts';
import { analyse, packsOf } from './analysis.ts';
import { chestSlots } from './chest.ts';
import { compare } from './compare.ts';
import { cardSetsParams, type Params } from './params.ts';
import { cheapestPlan } from './plan.ts';
import { CHESTS } from './rules.ts';
import { simInput } from './simInput.ts';
import { simulate } from './simulate.ts';

const { defaults, fields, keys, resolve, parse } = cardSetsParams;
const setup = (o: Partial<Params>) => analyse(resolve({ ...defaults, ...o }));

describe('from chest odds to card odds', () => {
  const inChest = (percent: number[], cards: number, tier: number) =>
    1 - chestSlots(percent, cards, 0).reduce((none, s) => none * (1 - s.chances[tier]!) ** s.draws, 1);

  it('leads back to the listed odds', () => {
    for (const c of [1, 2]) {
      CHESTS[c]!.odds.forEach((odds, t) => {
        if (odds < 99) expect(inChest([...CHESTS[c]!.odds, 0], CHESTS[c]!.cards, t)).toBeCloseTo(odds / 100, 10);
        else expect(inChest([...CHESTS[c]!.odds, 0], CHESTS[c]!.cards, t)).toBe(1);
      });
    }
    // More than two cards' worth of odds: scaled down, by hand 1 - (1 - 0.0100505 / 1.08728)^2.
    expect(inChest([...CHESTS[0].odds, 0], 2, 4)).toBeCloseTo(0.0184, 4);
  });

  it('includes the entered gold odds and always fills the chest', () => {
    expect(inChest([...CHESTS[2].odds, 5], 8, 5)).toBeCloseTo(0.05, 10);
    for (const percent of [[100, 100, 100, 100, 100, 99], [0, 0, 0, 0, 0.01, 0], [99, 99, 99, 0, 0, 5], [50, 0, 0, 0, 0, 0]]) {
      for (const cards of [2, 4, 8]) {
        const slots = chestSlots(percent, cards, cards / 2);
        expect(slots.reduce((sum, s) => sum + s.draws, 0)).toBe(cards * 1.5);
        for (const s of slots) expect(s.chances.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
      }
    }
    expect(chestSlots([0, 0, 0, 0, 0, 50], 2, 0)).toEqual([]);
  });
});

describe('plan', () => {
  it('costs the same as one kind of chest when there is only one', () => {
    const pack = packsOf(defaults, false)[2]!;
    const tiers = [20, 20, 20, 20, 20, 20];
    const missing = [1, 0, 2, 2, 1, 0];
    const plan = cheapestPlan(tiers, missing, [{ price: 4, pack }]);
    expect(plan.cost.at(-1)).toBeCloseTo(4 * coverage({ tiers, missing, pack }).meanAll!, 8);
  });

  it('switches chests when that is cheaper, by hand', () => {
    // Offer 0 only has the first item, for 1. Offer 1 has both, half the time each, for 3.
    const offers = [
      { price: 1, pack: [{ draws: 1, chances: [1, 0] }] },
      { price: 3, pack: [{ draws: 1, chances: [0.5, 0.5] }] },
    ];
    const plan = cheapestPlan([1, 1], [1, 1], offers);
    expect([...plan.cost]).toEqual([0, 1, 6, 6.5]);
    expect([...plan.offer]).toEqual([-1, 0, 1, 1]);
  });
});

describe('analysis', () => {
  it('has these answers at the defaults', () => {
    const a = setup({});
    expect(a.best?.name).toBe('Magical');
    expect(a.single?.name).toBe('Magical');
    // By hand: 1 - (1 - 1/20)(1 - 2/20)(1 - q)^6 with q = (0.173175 + 2 * 0.173175 + 0.043873) / 20.
    expect(a.chests[2]!.hit).toBeCloseTo(1 - 0.95 * 0.9 * (1 - 0.563398 / 20) ** 6, 5);
    expect(setup({ g5: 35.87 }).best?.name).toBe('Golden');
  });

  it('uses trades for the most expensive cards and never pays more for a shorter list', () => {
    const before = setup({});
    const after = setup({ trades: 1 });
    expect(after.traded).toEqual([0, 0, 0, 0, 1, 0]);
    expect(after.planCoins).toBeCloseTo(before.afterTrade!.coins, 9);
    expect(after.planCoins).toBeLessThan(before.planCoins);
    expect(setup({ trades: 12 }).best).toBeNull();
  });

  it('sets gold cards aside while their odds are not known', () => {
    const a = setup({ needGold: 2 });
    expect([a.unobtainable[5], a.wanted[5]]).toEqual([2, 0]);
    expect(a.planCoins).toBeCloseTo(setup({}).planCoins, 9);
    expect(setup({ needGold: 2, mg: 5 }).wanted[5]).toBe(2);
  });
});

describe('simulation against the exact results', () => {
  const cases: [string, Partial<Params>][] = [
    ['defaults', {}],
    ['one easy card', { need3: 1, need4: 0, need5: 0 }],
    ['switching chests, with Card Boom', { need1: 3, need2: 3, need3: 2, need4: 1, need5: 0, wooden: 0.3, boom: 1 }],
    ['gold cards', { needGold: 2, wg: 2, gg: 5, mg: 20, allGold: 8 }],
    ['few cards in the villages', { all1: 2, all2: 3, all3: 3, all4: 4, all5: 2, need1: 2, need2: 3, need5: 2 }],
  ];
  it.each(cases)('%s', (_, o) => {
    const a = setup(o);
    const result = simulate(simInput(a, 10_000, 1)!);
    expect(compare(a, result).filter((r) => !r.agrees)).toEqual([]);
  });

  it('the comparison notices wrong odds', () => {
    const result = simulate(simInput(setup({}), 10_000, 1)!);
    expect(compare(setup({ m5: 30 }), result).some((r) => !r.agrees)).toBe(true);
  });
});

it('stays finite and fast in the corners', () => {
  const extreme = (pickValue: (k: (typeof keys)[number]) => number) => resolve(Object.fromEntries(keys.map((k) => [k, pickValue(k)])) as Params);
  const cases = [
    extreme((k) => fields[k].min),
    extreme((k) => fields[k].max),
    parse('?need1=2&need2=2&need3=2&need4=2&need5=2&needGold=2&wg=0.01&gg=0.01&mg=0.01&allGold=200&magical=100000'),
    parse('?need5=12&need3=0&need4=0&w5=0.01&g5=0.01&m5=0.01&all5=200&golden=100000&magical=100000&wooden=100000'),
  ];
  for (const p of cases) {
    const started = performance.now();
    const a = analyse(p);
    expect(performance.now() - started).toBeLessThan(500);
    const numbers = [a.planCoins, a.otherBoomCoins, ...a.chests.flatMap((c) => [c.hit, c.all?.mostCoins ?? 0, c.next?.meanCoins ?? 0])];
    for (const n of numbers) expect(Number.isFinite(n) && n >= 0).toBe(true);
  }
});
