import { describe, expect, it } from 'vitest';
import { mean, quantile, toCdf } from '../../../lib/distribution.ts';
import { advise, simulatedPacks } from './advice.ts';
import { compare } from './compare.ts';
import { analyse, wantedLegendaries, type Position } from './exact.ts';
import { packParams } from './params.ts';
import { simulate } from './simulate.ts';

const run = (query: string, players = 2000) => {
  const params = packParams.parse(query);
  const analysis = analyse(params);
  return { params, analysis, result: simulate({ position: analysis.position, players, seed: 7 }) };
};

/** Every pack holds a Legendary and an Epic; the other 3 cards are Commons. */
const certain: Position = {
  legendary: { rate: 1, cap: 1, since: 0, nextCap: 1 },
  epic: { rate: 1, cap: 1, since: 0, nextCap: 1 },
  rareRate: 0,
  golden: [0, 0, 0, 0, 0],
  goldenDust: [0, 0, 0, 0, 0],
  missing: [6, 0, 4, 3],
  wanted: [6, 0, 4, 3],
  craft: [40, 100, 400, 1600],
  disenchant: [5, 20, 100, 400],
  melt: false,
  dust: 0,
};

describe('exact Legendaries', () => {
  it('averages 20 packs per Legendary, and exactly 10 at most for the first', () => {
    const found = analyse(packParams.parse('found=1'));
    expect(mean(found.nextLegendary)).toBeCloseTo(20, 6);
    expect(found.nextLegendary).toHaveLength(41);
    const fresh = analyse(packParams.parse(''));
    expect(fresh.nextLegendary).toHaveLength(11);
    // 24 more Legendaries of 20 packs each after the first one.
    expect(mean(fresh.legendaries)).toBeCloseTo(mean(fresh.nextLegendary) + 24 * 20, 4);
  });

  it('finds one chosen Legendary halfway through the pool on average', () => {
    const a = analyse(packParams.parse('goal=1&found=1'));
    expect(mean(a.legendaries)).toBeCloseTo(13 * 20, 4);
  });

  it('is certain at the guarantee', () => {
    expect(analyse(packParams.parse('found=1&sinceleg=39')).nextLegendary[1]).toBe(1);
    expect(wantedLegendaries(certain)).toEqual([0, 0, 0, 1]);
  });
});

describe('simulation', () => {
  it('matches a hand count when nothing is random', () => {
    // Missing at the start: 6 x 40 + 4 x 400 + 3 x 1,600 = 6,640 dust. Each pack removes 3 Commons, 1 Epic, 1 Legendary.
    // After pack 3 only an Epic is missing (400) and 3 spare Commons gave 15 dust, so pack 4 finishes.
    const s = simulate({ position: certain, players: 3, seed: 1 });
    expect(s.short).toEqual([6640, 4520, 2400, 385]);
    expect(s.craft).toEqual([0, 0, 0, 0, 3]);
    expect(s.open).toEqual([0, 0, 0, 0, 3]);
    // With 385 dust more, crafting works one pack earlier and covers that Epic.
    const rich = simulate({ position: { ...certain, dust: 385 }, players: 3, seed: 1 });
    expect(rich.craft).toEqual([0, 0, 0, 3]);
    expect(rich.crafted).toEqual([0, 0, 1, 0]);
  });

  it.each(['', 'goal=1&wantleg=2&melt=1&found=1&sinceleg=20&sinceepic=6', 'goal=2&ownleg=15&meltgold=0', 'goal=0&ownleg=25'])(
    'agrees with the exact answers: %s',
    (query) => {
      const { analysis, result } = run(query);
      expect(compare(analysis, result).filter((r) => !r.agrees)).toEqual([]);
    },
  );

  it('keeps the known number of Commons per pack', () => {
    // 200 missing Commons and nothing else wanted: all found after about 200 / 3.5 packs.
    const { result } = run('commons=100&goal=1&wantleg=0&wantcommon=200&craftc=10000&meltgold=0');
    expect(mean(result.open) / 2000).toBeGreaterThan(200 / 3.5 - 1.5);
    expect(mean(result.open) / 2000).toBeLessThan(200 / 3.5 + 1.5);
  });

  it('crafting the rest beats waiting for everything to drop', () => {
    const { result } = run('');
    const craft = simulatedPacks(result.craft, 2000);
    expect(craft.mean).toBeGreaterThan(265);
    expect(craft.mean).toBeLessThan(278);
    expect(quantile(toCdf(result.open.map((n) => n / 2000)), 0.5)).toBeGreaterThan(450);
  });
});

describe('advice', () => {
  const headline = (query: string) => {
    const { params, analysis, result } = run(query, 500);
    return advise(params, analysis, simulatedPacks(result.craft, 500)).headline;
  };

  it('answers for the position', () => {
    expect(headline('')).toMatch(/^Open about 2[67]\d packs, then stop/);
    expect(headline('dust=72640')).toMatch(/^Stop opening/);
    expect(headline('dust=72639')).toBe('Open about 1 pack, then stop and craft the rest.');
    expect(headline('ownleg=25&goal=2')).toMatch(/already own/);
    expect(headline('goal=1&wantleg=0')).toMatch(/^Enter the cards/);
    expect(headline('goal=0&found=1&sinceleg=39')).toMatch(/next pack holds a guaranteed/);
    expect(headline('goal=0&found=1&sinceleg=30')).toBe('Your next Legendary comes within 10 packs at the latest.');
  });

  it('stays finite in the corners of the settings', () => {
    for (const end of ['min', 'max'] as const) {
      for (const goal of [0, 1, 2, 3]) {
        const values = { ...packParams.defaults };
        for (const k of packParams.keys) values[k] = packParams.fields[k][end];
        const params = packParams.resolve({ ...values, goal, ownleg: 0, ownepic: 0, ownrare: 0, owncommon: 0, dust: 0, wantleg: 99 });
        const analysis = analyse(params);
        const result = simulate({ position: analysis.position, players: 20, seed: 1 });
        const text = JSON.stringify([advise(params, analysis, simulatedPacks(result.craft, 20)), compare(analysis, result)]);
        expect(text).not.toMatch(/NaN|Infinity|undefined|null/);
        expect(result.open.reduce((sum, n) => sum + n, 0)).toBe(20);
      }
    }
  });
});
