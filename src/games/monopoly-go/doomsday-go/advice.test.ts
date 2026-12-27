import { describe, expect, it } from 'vitest';
import { advise, chooseVault } from './advice.ts';
import { analyse } from './exact.ts';
import { albumParams, type Params } from './params.ts';
import { simulate } from './simulate.ts';

const gone = { m1: 0, m2: 0, m3: 0, m4: 0, g4: 0, m5: 0, g5: 0, m6: 0 };
const answer = (changes: Partial<Params>) => {
  const p = albumParams.resolve({ ...albumParams.defaults, days: 31, players: 2000, ...changes });
  const sim = simulate(p);
  const { headline, details } = advise(analyse(p), sim);
  const text = [headline, ...details].join(' ');
  expect(text).not.toMatch(/NaN|Infinity|undefined/);
  return { headline, text, vault: chooseVault(sim) };
};

describe('advice', () => {
  it.each([
    [{}, 'At this pace you will not finish the album: about 88 stickers will still be missing.'],
    [{ ...gone, m1: 1 }, 'You will very likely finish'],
    [{ ...gone, m2: 30, m3: 30, m5: 10, stars: 1400, purple: 3 }, 'Open the 700-star vault now.'],
    [{ ...gone, m2: 30, m3: 30, m5: 10, stars: 500, purple: 3 }, 'Save your stars for the 700-star vault.'],
    [{ days: 0, stars: 460 }, 'Open the 450-star vault today.'],
    [{ ...gone, m6: 3, days: 0, stars: 100 }, 'The album ends unfinished: about 3 stickers'],
  ])('%j', (changes, text) => expect(answer(changes).headline).toContain(text));

  it('says so when no vault is in reach', () => {
    const { text, vault } = answer({ stars: 0 });
    expect(vault).toBe('none');
    expect(text).toContain('too few for a vault with packs');
  });
});
