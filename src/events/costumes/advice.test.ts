import { describe, expect, it } from 'vitest';
import { advise } from './advice.ts';
import { analyse } from './exact.ts';
import { DEFAULTS, resolveParams, type Params } from './params.ts';

const headline = (o: Partial<Params>) => advise(analyse(resolveParams({ ...DEFAULTS, ...o }))).headline;

describe('advice', () => {
  it.each<[string, Partial<Params>, RegExp]>([
    ['defaults', {}, /last day \(day 30\), then buy only if you miss 3 pieces or fewer\.$/],
    ['complete', { owned: 54 }, /complete/],
    ['plenty of time', { days: 89 }, /^Do not buy anything/],
    ['last day, close', { days: 0, owned: 52 }, /^Buy a bundle of 5 now/],
    ['last day, one draw away', { days: 0, owned: 53, dupes: 4 }, /^Buy 1 piece now/],
    ['last day, far off', { days: 0, owned: 20 }, /^Stop here/],
    ['no prize', { prize: 0 }, /do not buy\. The prize never covers/],
    ['huge prize', { prize: 1_000_000 }, /then buy whatever is still missing/],
    ['only with duplicates', { prize: 1000 }, /only 1 piece and hold at least 3 duplicates/],
  ])('%s', (_, o, expected) => {
    expect(headline(o)).toMatch(expected);
  });
});
