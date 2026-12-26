// Exact solution of the collection event. No UI, no randomness.
//
// A position is (owned, dupes), stored as index = owned * exchange + dupes.
// One random piece moves it to
//   index + exchange  with chance (total - owned) / total: a new piece
//   index + 1         otherwise: one more duplicate, or an exchange when the counter fills up
// Any index >= total * exchange is a full collection. Since the index always grows, one
// sweep from high to low solves every "what happens from here" question.

import type { Params } from './params.ts';

export const STOP = 0;
export const SINGLE = 1;
export const BUNDLE = 2;
export type Action = typeof STOP | typeof SINGLE | typeof BUNDLE;

export type Rules = Pick<Params, 'daily' | 'exchange' | 'price' | 'bundle' | 'bundlePrice' | 'prize'> & {
  total: number;
};

export interface Shop {
  /** Best action when no free pieces are left and only the prize matters. */
  action: Uint8Array;
  /** Expected prize minus spending when following `action`. */
  value: Float64Array;
  spend: Float64Array;
  bought: Float64Array;
  finish: Float64Array;
  /** Cheapest way on average to finish whatever it takes. */
  mustAction: Uint8Array;
  mustSpend: Float64Array;
  mustBought: Float64Array;
  /** Most that `mustAction` can cost with the worst luck. */
  mustWorst: Float64Array;
  /** By duplicates held: the most missing pieces with which buying still pays; 0 = never. */
  thresholds: number[];
}

type Mix = (chanceNew: number, ifNew: number, ifDuplicate: number) => number;
const average: Mix = (p, a, b) => p * a + (1 - p) * b;
const worst: Mix = (p, a, b) => (p === 1 ? a : p === 0 ? b : Math.max(a, b));

/**
 * Value of every position. `decide` sees the value after buying one piece and after a
 * bundle; a bundle's leftover pieces are wasted once the collection is full.
 */
function sweep(
  r: Rules,
  done: number,
  decide: (index: number, afterSingle: number, afterBundle: number) => number,
  mix: Mix = average,
): Float64Array {
  const size = r.total * r.exchange;
  const layers = Array.from({ length: r.bundle + 1 }, () => new Float64Array(size + r.exchange).fill(done, size));
  for (let i = size - 1; i >= 0; i--) {
    const chanceNew = (r.total - Math.floor(i / r.exchange)) / r.total;
    for (let n = 1; n <= r.bundle; n++) {
      const before = layers[n - 1]!;
      layers[n]![i] = mix(chanceNew, before[i + r.exchange]!, before[i + 1]!);
    }
    layers[0]![i] = decide(i, layers[1]![i]!, layers[r.bundle]![i]!);
  }
  return layers[0]!.subarray(0, size);
}

const follow =
  (actions: Uint8Array, single: number, bundle: number) =>
  (i: number, afterSingle: number, afterBundle: number): number =>
    actions[i] === STOP ? 0 : actions[i] === SINGLE ? single + afterSingle : bundle + afterBundle;

const EPS = 1e-9;

export function solveShop(r: Rules): Shop {
  const size = r.total * r.exchange;
  const action = new Uint8Array(size);
  const value = sweep(r, r.prize, (i, afterSingle, afterBundle) => {
    const single = afterSingle - r.price;
    const bundle = afterBundle - r.bundlePrice;
    const best = Math.max(single, bundle);
    if (best <= EPS) return 0;
    action[i] = bundle > single + EPS ? BUNDLE : SINGLE;
    return best;
  });

  const mustAction = new Uint8Array(size);
  const mustSpend = sweep(r, 0, (i, afterSingle, afterBundle) => {
    const single = afterSingle + r.price;
    const bundle = afterBundle + r.bundlePrice;
    mustAction[i] = bundle < single - EPS ? BUNDLE : SINGLE;
    return Math.min(single, bundle);
  });

  const thresholds = Array.from({ length: r.exchange }, (_, dupes) => {
    let missing = r.total;
    while (missing > 0 && action[(r.total - missing) * r.exchange + dupes] === STOP) missing--;
    return missing;
  });

  return {
    action,
    value,
    spend: sweep(r, 0, follow(action, r.price, r.bundlePrice)),
    bought: sweep(r, 0, follow(action, 1, r.bundle)),
    finish: sweep(r, 1, follow(action, 0, 0)),
    mustAction,
    mustSpend,
    mustBought: sweep(r, 0, follow(mustAction, 1, r.bundle)),
    mustWorst: sweep(r, 0, follow(mustAction, r.price, r.bundlePrice), worst),
    thresholds,
  };
}

/** Pieces needed with the worst luck: every one is a duplicate, except the very first piece ever. */
export function worstDraws(total: number, exchange: number, owned: number, dupes: number): number {
  if (owned >= total) return 0;
  if (owned === 0) return 1 + worstDraws(total, exchange, 1, dupes);
  return (total - owned) * exchange - dupes;
}

export interface DayRow {
  day: number;
  /** Chance that free pieces alone have finished the collection by this day. */
  freeChance: number;
  /** Average cost of finishing on this day whatever it takes, bought after the day's free pieces. */
  extraPieces: number;
  gems: number;
  /** Prize minus `gems`. */
  net: number;
}

export interface Risk {
  /** Chance that the plan ends up buying at all. The figures below are for those players only. */
  buyChance: number;
  lossChance: number;
  spendLow: number;
  spendMedian: number;
  spendHigh: number;
}

export interface Analysis {
  rules: Rules;
  owned: number;
  dupes: number;
  days: number;
  complete: boolean;
  shop: Shop;
  /** cdf[day] = chance to have finished with free pieces only; day 0 is now. */
  cdf: number[];
  medianDay: number;
  p10Day: number;
  p90Day: number;
  meanDay: number;
  sdDay: number;
  worstDay: number;
  freeChance: number;
  /** From now to buying as advised after the last free piece. */
  plan: { finish: number; spend: number; bought: number; net: number; sdSpend: number; sdNet: number };
  risk: Risk;
  /** Finishing whatever it takes on day 0, 1, ... up to the last day. */
  byDay: DayRow[];
}

export function rulesOf(p: Params): Rules {
  const { daily, exchange, price, bundle, bundlePrice, prize } = p;
  return { total: p.costumes * p.pieces, daily, exchange, price, bundle, bundlePrice, prize };
}

export function firstDay(cdf: number[], chance: number): number {
  const day = cdf.findIndex((c) => c >= chance - 1e-12);
  return day === -1 ? cdf.length - 1 : day;
}

export function analyse(p: Params): Analysis {
  const r = rulesOf(p);
  const { owned, dupes, days } = p;
  const shop = solveShop(r);
  const size = r.total * r.exchange;
  const complete = owned >= r.total;

  const at = new Float64Array(size);
  let done = complete ? 1 : 0;
  if (!complete) at[owned * r.exchange + dupes] = 1;

  const worstDay = Math.ceil(worstDraws(r.total, r.exchange, owned, dupes) / r.daily);
  const lastDay = Math.min(days, worstDay);
  const cdf: number[] = [];
  const byDay: DayRow[] = [];
  let atDeadline = at;
  for (let day = 0; day <= worstDay; day++) {
    if (day > 0) for (let n = 0; n < r.daily; n++) done += drawOnce(r, at);
    cdf.push(Math.min(1, done));
    if (day <= lastDay) {
      const gems = dot(at, shop.mustSpend);
      byDay.push({ day, freeChance: Math.min(1, done), extraPieces: dot(at, shop.mustBought), gems, net: r.prize - gems });
    }
    if (day === lastDay) atDeadline = at.slice();
  }

  const freeChance = cdf[lastDay]!;
  let meanDay = 0;
  let squares = 0;
  cdf.forEach((c, day) => {
    const chance = c - (cdf[day - 1] ?? 0);
    meanDay += day * chance;
    squares += day * day * chance;
  });

  const spend = dot(atDeadline, shop.spend);
  const net = r.prize * freeChance + dot(atDeadline, shop.value);
  const outcomes = purchaseOutcomes(r, shop.action, atDeadline);
  let spendSquares = 0;
  let netSquares = r.prize ** 2 * freeChance;
  for (const o of outcomes) {
    spendSquares += o.chance * o.spend ** 2;
    netSquares += o.chance * o.net ** 2;
  }

  return {
    rules: r,
    owned,
    dupes,
    days,
    complete,
    shop,
    cdf,
    medianDay: firstDay(cdf, 0.5),
    p10Day: firstDay(cdf, 0.1),
    p90Day: firstDay(cdf, 0.9),
    meanDay,
    sdDay: Math.sqrt(Math.max(0, squares - meanDay ** 2)),
    worstDay,
    freeChance,
    plan: {
      finish: Math.min(1, freeChance + dot(atDeadline, shop.finish)),
      spend,
      bought: dot(atDeadline, shop.bought),
      net,
      sdSpend: Math.sqrt(Math.max(0, spendSquares - spend ** 2)),
      sdNet: Math.sqrt(Math.max(0, netSquares - net ** 2)),
    },
    risk: summariseRisk(outcomes),
    byDay,
  };
}

/** Moves the whole distribution by one random piece, in place. Returns the chance that just finished. */
function drawOnce(r: Rules, at: Float64Array): number {
  let finished = 0;
  for (let i = at.length - 1; i >= 0; i--) {
    const chance = at[i]!;
    if (chance === 0) continue;
    at[i] = 0;
    const chanceNew = (r.total - Math.floor(i / r.exchange)) / r.total;
    if (i + r.exchange >= at.length) finished += chance * chanceNew;
    else at[i + r.exchange]! += chance * chanceNew;
    if (i + 1 >= at.length) finished += chance * (1 - chanceNew);
    else at[i + 1]! += chance * (1 - chanceNew);
  }
  return finished;
}

function dot(a: Float64Array, b: Float64Array): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i]! * b[i]!;
  return sum;
}

interface Outcome {
  spend: number;
  net: number;
  chance: number;
}

const NEGLIGIBLE = 1e-13;

/** Every way the buying phase can end, for players whose advice on the last day is to buy. */
function purchaseOutcomes(r: Rules, action: Uint8Array, start: Float64Array): Outcome[] {
  const size = start.length;
  // pending[i][n]: spend -> chance of standing at i with n pieces of a paid bundle still to open.
  const pending: Map<number, number>[][] = Array.from({ length: size }, () => []);
  const finished = new Map<number, number>();
  const stopped = new Map<number, number>();
  const add = (map: Map<number, number>, spend: number, chance: number) => {
    map.set(spend, (map.get(spend) ?? 0) + chance);
  };
  const move = (to: number, left: number, spend: number, chance: number) => {
    if (chance < NEGLIGIBLE) return;
    if (to >= size) add(finished, spend, chance);
    else add((pending[to]![left] ??= new Map()), spend, chance);
  };

  for (let i = 0; i < size; i++) {
    if (start[i]! > 0 && action[i] !== STOP) add((pending[i]![0] ??= new Map()), 0, start[i]!);
    const chanceNew = (r.total - Math.floor(i / r.exchange)) / r.total;
    const open = (left: number, spend: number, chance: number) => {
      move(i + r.exchange, left, spend, chance * chanceNew);
      move(i + 1, left, spend, chance * (1 - chanceNew));
    };
    pending[i]!.forEach((map, left) => {
      for (const [spend, chance] of map) {
        if (left > 0) open(left - 1, spend, chance);
        else if (action[i] === SINGLE) open(0, spend + r.price, chance);
        else if (action[i] === BUNDLE) open(r.bundle - 1, spend + r.bundlePrice, chance);
        else add(stopped, spend, chance);
      }
    });
    pending[i] = [];
  }
  return [
    ...Array.from(finished, ([spend, chance]) => ({ spend, net: r.prize - spend, chance })),
    ...Array.from(stopped, ([spend, chance]) => ({ spend, net: -spend, chance })),
  ].sort((a, b) => a.spend - b.spend);
}

function summariseRisk(outcomes: Outcome[]): Risk {
  const buyChance = outcomes.reduce((sum, o) => sum + o.chance, 0);
  if (buyChance === 0) return { buyChance: 0, lossChance: 0, spendLow: 0, spendMedian: 0, spendHigh: 0 };
  const quantile = (q: number) => {
    let sum = 0;
    for (const o of outcomes) {
      sum += o.chance;
      if (sum >= q * buyChance - 1e-12) return o.spend;
    }
    return outcomes.at(-1)!.spend;
  };
  const loss = outcomes.reduce((sum, o) => (o.net < 0 ? sum + o.chance : sum), 0);
  return {
    buyChance,
    lossChance: loss / buyChance,
    spendLow: quantile(0.1),
    spendMedian: quantile(0.5),
    spendHigh: quantile(0.9),
  };
}
