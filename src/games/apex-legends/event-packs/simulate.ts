// Opens packs one by one with real items and none of the maths in exact.ts or lib/pool.ts.

import { pick, pickWeighted, playerRandom, type Random } from '../../../lib/random.ts';
import { raritiesOf, type Params } from './params.ts';

export interface SimResult {
  players: number;
  /** Zeros when the wanted rarity has nothing missing. */
  averagePacks: number;
  averageCost: number;
  withinBudget: number;
  shardPacks: number;
}

export function simulate(p: Params): SimResult {
  let packs = 0;
  let coins = 0;
  let within = 0;
  let shardPacks = 0;
  for (let player = 1; player <= p.players; player++) {
    const random = playerRandom(p.seed, player);
    const run = openUntilWanted(p, random);
    if (run) {
      packs += run.packs;
      coins += run.spent;
      if (run.spent <= p.budget) within++;
    }
    shardPacks += openUntilShards(p, random);
  }
  return {
    players: p.players,
    averagePacks: packs / p.players,
    averageCost: coins / p.players,
    withinBudget: within / p.players,
    shardPacks: shardPacks / p.players,
  };
}

function openUntilWanted(p: Params, random: Random): { packs: number; spent: number } | null {
  const rarities = raritiesOf(p);
  const pools = rarities.map((r) => Array.from({ length: r.items - r.owned }, (_, item) => item));
  if (pools[p.want]!.length === 0) return null;
  let have = rarities.reduce((sum, r) => sum + r.owned, 0);
  let unopened = p.free;
  let packs = 0;
  let spent = 0;
  for (;;) {
    if (unopened > 0) unopened--;
    else spent += have < p.cheapPacks ? p.cheapPrice : p.price;
    packs++;
    have++;
    const rarity = pickWeighted(random, rarities.map((r, i) => (pools[i]!.length > 0 ? r.rate : 0)));
    const pool = pools[rarity]!;
    const [item] = pool.splice(pick(random, pool.length), 1);
    // Item 0 of the wanted rarity stands for the one the player wants.
    if (rarity === p.want && item === 0) return { packs, spent };
  }
}

function openUntilShards(p: Params, random: Random): number {
  let packs = 0;
  let since = p.shardPacks;
  do {
    packs++;
    since++;
  } while (since < p.shardLimit && random() >= p.shardRate / 100);
  return packs;
}
