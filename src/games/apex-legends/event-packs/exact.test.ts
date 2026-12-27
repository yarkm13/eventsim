import { describe, expect, it } from 'vitest';
import { analyse } from './exact.ts';
import { compare } from './compare.ts';
import { stopAt } from './Options.tsx';
import { packParams, type Params } from './params.ts';
import { simulate } from './simulate.ts';

const run = (changes: Partial<Params> = {}) => analyse(packParams.resolve({ ...packParams.defaults, ...changes }));

describe('analyse', () => {
  it('reproduces the per-item chances EA publishes', () => {
    const next = run().rarities.map((r) => r.next * 100);
    [4.684, 2, 0.625, 0.06].forEach((p, i) => expect(next[i]).toBeCloseTo(p, 3));
  });

  it('has a fixed price for the whole set', () => {
    expect(run().costs.at(-1)).toBe(35 * 700);
    // Owns 2, 3 packs unopened, then 5 cheaper ones until 10 are owned.
    const a = run({ epicOwned: 2, free: 3, cheapPacks: 10, cheapPrice: 100 });
    expect(a.costs.at(-1)).toBe(5 * 100 + 25 * 700);
    expect(a.affordable).toBe(3 + 5 + 9);
  });

  it('knows the shard guarantee', () => {
    expect(run({ shardPacks: 499 }).shards).toMatchObject({ average: 1, worst: 1, early: 0 });
    // (1 - 0.99955^500) / 0.00045
    expect(run().shards.average).toBeCloseTo(447.83, 2);
  });

  it('stopping at the last pack costs the same as opening until the item comes', () => {
    const { wanted, costs, missing } = run({ want: 1 });
    expect(stopAt(wanted.chase!.cdf, costs, missing)).toBeCloseTo(wanted.chase!.averageCost, 6);
  });
});

it.each<Partial<Params>>([
  {},
  { want: 1, epicOwned: 9, free: 4, budget: 9000, cheapPacks: 20 },
  { want: 0, epicRate: 0.01, shardPacks: 450 },
  { want: 2, epicOwned: 16, legendaryOwned: 10 },
  { mythicOwned: 1 },
])('the simulation agrees: %o', (changes) => {
  const a = run(changes);
  expect(compare(a, simulate(a.params)).filter((r) => !r.agrees)).toEqual([]);
});
