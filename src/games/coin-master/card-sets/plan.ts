// The cheapest order of purchases until every wanted item is there, choosing again after each pack. Exact.

import type { PackSlot } from '../../../lib/collection.ts';

export interface Offer {
  price: number;
  pack: readonly PackSlot[];
}

export interface Plan {
  /** Position of "this many still missing, by tier" in the arrays below. */
  indexOf: (missing: readonly number[]) => number;
  /** Average cost from each position when always buying the best offer. */
  cost: Float64Array;
  /** Standard deviation of that cost. */
  sd: Float64Array;
  /** Average number of draws. */
  draws: Float64Array;
  /** Best offer to buy next; -1 when nothing is missing. */
  offer: Int8Array;
}

/**
 * Every tier with missing items must be obtainable from at least one offer.
 * Work grows with the product of (m + 1)(m + 2) / 2 over the tiers; 12 items in 6 tiers take some 10 ms.
 */
export function cheapestPlan(tiers: readonly number[], missing: readonly number[], offers: readonly Offer[]): Plan {
  const strides: number[] = [];
  let size = 1;
  for (const m of missing) {
    strides.push(size);
    size *= m + 1;
  }
  const indexOf = (left: readonly number[]) => left.reduce((sum, n, t) => sum + n * strides[t]!, 0);
  const cost = new Float64Array(size);
  const square = new Float64Array(size);
  const draws = new Float64Array(size);
  const offer = new Int8Array(size).fill(-1);
  const packs = offers.map((o) => ({
    price: o.price,
    draws: o.pack.reduce((sum, s) => sum + s.draws, 0),
    slots: o.pack.map((s) => ({ draws: s.draws, perItem: tiers.map((n, t) => (s.chances[t] ?? 0) / Math.max(1, n)) })),
  }));

  const left = missing.map(() => 0);
  const at = new Float64Array(size);
  for (let state = 1; state < size; state++) {
    for (let t = 0; t < left.length && ++left[t]! > missing[t]!; t++) left[t] = 0;
    const box = smallerPositions(left, strides);
    let best = Infinity;
    packs.forEach((p, o) => {
      for (const b of box) at[b.index] = 0;
      at[state] = 1;
      for (const s of p.slots) for (let n = 0; n < s.draws; n++) drawOnce(at, box, s.perItem, left, strides);
      let moved = 0;
      let nextCost = 0;
      let nextSquare = 0;
      let nextDraws = 0;
      for (const { index } of box) {
        if (index === state) continue;
        moved += at[index]!;
        nextCost += at[index]! * cost[index]!;
        nextSquare += at[index]! * square[index]!;
        nextDraws += at[index]! * draws[index]!;
      }
      if (moved <= 0) return;
      const total = (p.price + nextCost) / moved;
      if (total >= best * (1 - 1e-12)) return;
      best = total;
      cost[state] = total;
      offer[state] = o;
      square[state] = (p.price ** 2 + 2 * p.price * (nextCost + (1 - moved) * total) + nextSquare) / moved;
      draws[state] = (p.draws + nextDraws) / moved;
    });
  }
  return { indexOf, cost, draws, offer, sd: square.map((sq, i) => Math.sqrt(Math.max(0, sq - cost[i]! ** 2))) };
}

interface Position {
  index: number;
  left: number[];
}

/** All positions with at most `left` items missing in each tier, fewest first. */
function smallerPositions(left: readonly number[], strides: readonly number[]): Position[] {
  let all: Position[] = [{ index: 0, left: [] }];
  left.forEach((most, t) => {
    const next: Position[] = [];
    for (let n = 0; n <= most; n++) {
      for (const p of all) next.push({ index: p.index + n * strides[t]!, left: [...p.left, n] });
    }
    all = next;
  });
  return all;
}

/** Upwards and in place: a position only receives from ones with more missing items, which come later. */
function drawOnce(
  at: Float64Array,
  box: readonly Position[],
  perItem: readonly number[],
  start: readonly number[],
  strides: readonly number[],
): void {
  for (const { index, left } of box) {
    let hit = 0;
    let arriving = 0;
    for (let t = 0; t < left.length; t++) {
      hit += left[t]! * perItem[t]!;
      if (left[t]! < start[t]!) arriving += at[index + strides[t]!]! * (left[t]! + 1) * perItem[t]!;
    }
    at[index] = at[index]! * Math.max(0, 1 - hit) + arriving;
  }
}
