// Opens chests card by card, with real card identities and none of the maths in lib/coverage.ts and plan.ts.
// Only the advice which chest to buy next is taken from there, because it is the thing being checked.

import type { PackSlot } from '../../../lib/collection.ts';
import { pick, pickWeighted, playerRandom, type Random } from '../../../lib/random.ts';

export interface SimInput {
  packs: readonly (readonly PackSlot[])[];
  prices: readonly number[];
  available: readonly number[];
  /** Missing cards by tier. */
  wanted: readonly number[];
  /** Best chest by position: the sum of missing cards times stride. */
  advice: ArrayLike<number>;
  strides: readonly number[];
  /** Second run of each player: this many chests of one kind. */
  only: { chest: number; count: number } | null;
  players: number;
  seed: number;
}

export interface SimResult {
  players: number;
  /** Share of players whose first chest had a wanted card. */
  hit: number;
  /** Average number of chests of the first kind up to the first wanted card. */
  meanNext: number;
  meanCoins: number;
  /** Nine in ten players spent at most this. */
  mostCoins: number;
  /** Share of players who had every card at the end of the second run. */
  finishedOnly: number;
}

/** The missing cards of each tier are simply the first ones: all cards of a tier are equally likely. */
class Album {
  private readonly missing: Uint8Array[];
  readonly left: number[];
  total: number;

  constructor(wanted: readonly number[], available: readonly number[]) {
    this.left = [...wanted];
    this.total = wanted.reduce((a, b) => a + b, 0);
    this.missing = available.map((n, t) => new Uint8Array(n).fill(1, 0, wanted[t]));
  }

  open(pack: readonly PackSlot[], available: readonly number[], random: Random): boolean {
    const before = this.total;
    for (const slot of pack) {
      for (let n = 0; n < slot.draws; n++) {
        const tier = pickWeighted(random, slot.chances);
        const card = pick(random, available[tier]!);
        if (this.missing[tier]![card] === 0) continue;
        this.missing[tier]![card] = 0;
        this.left[tier]!--;
        this.total--;
      }
    }
    return this.total < before;
  }
}

export function simulate(input: SimInput): SimResult {
  const { packs, prices, available, wanted, advice, strides, only, players, seed } = input;
  const spent = new Float64Array(players);
  let firstHits = 0;
  let nextChests = 0;
  let finishedOnly = 0;
  for (let player = 0; player < players; player++) {
    const random = playerRandom(seed, player);
    const album = new Album(wanted, available);
    let opened = 0;
    let found = false;
    while (album.total > 0) {
      const chest = advice[album.left.reduce((sum, n, t) => sum + n * strides[t]!, 0)]!;
      const hit = album.open(packs[chest]!, available, random);
      spent[player]! += prices[chest]!;
      opened++;
      if (hit && !found) {
        found = true;
        nextChests += opened;
        if (opened === 1) firstHits++;
      }
    }
    if (only) {
      const second = new Album(wanted, available);
      for (let n = 0; n < only.count && second.total > 0; n++) second.open(packs[only.chest]!, available, random);
      if (second.total === 0) finishedOnly++;
    }
  }
  const meanCoins = spent.reduce((a, b) => a + b, 0) / players;
  spent.sort();
  return {
    players,
    hit: firstHits / players,
    meanNext: nextChests / players,
    meanCoins,
    mostCoins: spent[Math.ceil(players * 0.9) - 1]!,
    finishedOnly: finishedOnly / players,
  };
}
