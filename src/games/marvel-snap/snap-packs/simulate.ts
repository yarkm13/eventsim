// Opens packs one by one with real card identities and none of the maths in exact.ts.
// Only the advice when to stop is taken from there, because it is the thing being checked.

import { pick, pickWeighted, playerRandom, type Random } from '../../../lib/random.ts';
import { ROLLS } from './rules.ts';

export interface SimInput {
  missing: number;
  want: number;
  price: number;
  direct: number;
  /** Chance of one more card, per bonus roll, 0 to 1. */
  cardChance: number;
  tokenPrizes: { amount: number; chance: number }[];
  /** 1 where the advice is to buy the rest directly, by missing * (want + 1) + wanted cards missing. */
  stop: Uint8Array;
  /** Number of packs for the "within n packs" check. */
  within: number;
  players: number;
  seed: number;
}

export interface SimResult {
  players: number;
  packs: number;
  withinChance: number;
  bonusTokens: number;
  /** Tokens paid when following the advice, without bonus tokens. */
  spend: number;
  switchChance: number;
}

interface Run {
  packs: number;
  bonusTokens: number;
  left: number;
}

/** Cards 0 to want - 1 are the wanted ones. */
function play(input: SimInput, random: Random, weights: number[], mayStop: boolean): Run {
  const pool = Array.from({ length: input.missing }, (_, card) => card);
  let left = input.want;
  let packs = 0;
  let bonusTokens = 0;
  const receive = () => {
    if (pool.length === 0) return;
    const slot = pick(random, pool.length);
    if (pool[slot]! < input.want) left--;
    pool[slot] = pool.at(-1)!;
    pool.pop();
  };
  while (left > 0 && !(mayStop && input.stop[pool.length * (input.want + 1) + left] === 1)) {
    packs++;
    receive();
    for (let r = 0; r < ROLLS; r++) {
      const prize = pickWeighted(random, weights);
      if (prize === 0) receive();
      else bonusTokens += input.tokenPrizes[prize - 1]?.amount ?? 0;
    }
  }
  return { packs, bonusTokens, left };
}

export function simulate(input: SimInput): SimResult {
  const { players } = input;
  const chances = [input.cardChance, ...input.tokenPrizes.map((t) => t.chance)];
  const weights = [...chances, Math.max(0, 1 - chances.reduce((sum, c) => sum + c, 0))];
  const total = { packs: 0, within: 0, bonusTokens: 0, spend: 0, switched: 0 };
  for (let player = 1; player <= players; player++) {
    const random = playerRandom(input.seed, player);
    const only = play(input, random, weights, false);
    total.packs += only.packs;
    total.bonusTokens += only.bonusTokens;
    if (only.packs <= input.within) total.within++;
    const advised = play(input, random, weights, true);
    total.spend += advised.packs * input.price + advised.left * input.direct;
    if (advised.left > 0) total.switched++;
  }
  return {
    players,
    packs: total.packs / players,
    withinChance: total.within / players,
    bonusTokens: total.bonusTokens / players,
    spend: total.spend / players,
    switchChance: total.switched / players,
  };
}
