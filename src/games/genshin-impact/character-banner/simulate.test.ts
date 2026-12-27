import { describe, expect, it } from 'vitest';
import { compare } from './compare.ts';
import { analyse } from './exact.ts';
import { DEFAULTS, resolveParams, type Params } from './params.ts';
import { simulate } from './simulate.ts';
import { simInput } from './useSimulation.ts';

const at = (o: Partial<Params>) => analyse(resolveParams({ ...DEFAULTS, ...o }));

describe('simulation against the exact results', () => {
  it.each<[string, Partial<Params>]>([
    ['defaults', {}],
    ['fresh streak, mid-counter', { streak: 0, since: 70 }],
    ['two lost rounds', { streak: 2, primogems: 25_600 }],
    ['guaranteed, unknown streak, two copies', { guaranteed: 1, copies: 2, primogems: 24_000 }],
    ['seven copies', { copies: 7, fates: 550 }],
    ['every round is lost until the certain one', { share: 0, shareTwo: 0, copies: 2, fates: 200 }],
    ['every round is won', { share: 100, shareTwo: 100, guaranteed: 1, copies: 2 }],
    ['other rules', { rate: 2, hard: 40, softFrom: 30, softStep: 4.5, share: 30, shareTwo: 60, copies: 3 }],
  ])('%s', (_, o) => {
    const a = at(o);
    expect(compare(a, simulate(simInput(a))).filter((r) => !r.agrees)).toEqual([]);
  });

  it('notices a wrong rule', () => {
    const wrong = simulate(simInput(at({ softFrom: 70 })));
    expect(compare(at({}), wrong).some((r) => !r.agrees)).toBe(true);
  });
});
