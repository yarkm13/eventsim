// The race for one card: a lucky pull against the pack points that buy it. Exact.

import { atLeastOne, mean, quantile, sd, toPmf } from '../../../lib/distribution.ts';
import { packsByEnd, packsNow, type Params } from './params.ts';
import { copiesPerPack, packModel } from './pack.ts';
import { RARITIES } from './rules.ts';

export interface Race {
  params: Params;
  price: number;
  /** Chance that a pack holds the card at all. */
  perPack: number;
  /** Pack after which points pay for every copy that luck did not bring. 0 = you can take them now. */
  guarantee: number;
  /** Chance to have all copies after n packs, n = 0 to `guarantee`. */
  cdf: number[];
  median: number;
  p90: number;
  mean: number;
  sd: number;
  /** Chance that luck brings all copies before points pay for any that are missing. */
  luckyFirst: number;
  /** Packs until the end of the planned days, and the chance to have the card by then. */
  packs: number;
  byEnd: number;
  /** The same without spending points at all. */
  luckByEnd: number;
  /** Packs after which half of players have it by luck alone; null when luck cannot bring it. */
  luckMedian: number | null;
  /** Average number of packs beyond those that saved hourglasses open today. */
  meanExtra: number;
}

/** `points` may be negative: points spent on something else first. */
export function analyseRace(params: Params, points = params.held): Race {
  const id = RARITIES[params.want]!.id;
  const price = params[`pts_${id}`];
  const { copies, points: perPackPoints } = params;
  const chances = copiesPerPack(packModel(params), params.want);
  const guarantee = Math.max(0, Math.ceil((copies * price - points) / perPackPoints));

  // left[k]: chance to have pulled exactly k copies, for k below the number wanted.
  const left = [1, 0];
  // The same without everyone whose points already cover the rest: they no longer wait for luck.
  const waiting = [1, 0];
  const cdf: number[] = [];
  let luckyFirst = 0;
  for (let n = 0; n <= guarantee; n++) {
    if (n === guarantee) {
      cdf.push(1);
      break;
    }
    const needed = copies - Math.max(0, Math.floor((points + perPackPoints * n) / price));
    if (n > 0) {
      advance(left, chances);
      if (needed < copies) waiting[needed] = 0;
      const before = below(waiting, copies);
      advance(waiting, chances);
      luckyFirst += before - below(waiting, copies);
    }
    cdf.push(1 - below(left, needed));
  }

  const pmf = toPmf(cdf);
  const packs = packsByEnd(params);
  const now = packsNow(params);
  const perPack = 1 - chances[0]!;
  return {
    params,
    price,
    perPack,
    guarantee,
    cdf,
    median: quantile(cdf, 0.5),
    p90: quantile(cdf, 0.9),
    mean: mean(pmf),
    sd: sd(pmf),
    luckyFirst,
    packs,
    byEnd: cdf[Math.min(packs, guarantee)]!,
    luckByEnd: luckAlone(chances, copies, packs),
    luckMedian: perPack > 0 ? luckMedian(chances, copies) : null,
    meanExtra: pmf.reduce((sum, chance, n) => sum + chance * Math.max(0, n - now), 0),
  };
}

function advance(left: number[], chances: readonly number[]): void {
  left[1] = left[1]! * chances[0]! + left[0]! * chances[1]!;
  left[0] = left[0]! * chances[0]!;
}

const below = (left: readonly number[], needed: number) => (needed <= 0 ? 0 : needed === 1 ? left[0]! : left[0]! + left[1]!);

/** Chance of at least `copies` lucky copies in n packs, in closed form. */
export function luckAlone(chances: readonly number[], copies: number, n: number): number {
  const any = atLeastOne(n, 1 - chances[0]!);
  if (copies === 1 || n === 0) return any;
  return Math.max(0, any - n * chances[1]! * chances[0]! ** (n - 1));
}

function luckMedian(chances: readonly number[], copies: number): number {
  let high = 1;
  while (luckAlone(chances, copies, high) < 0.5) high *= 2;
  let low = high / 2;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (luckAlone(chances, copies, middle) < 0.5) low = middle;
    else high = middle;
  }
  return high;
}
