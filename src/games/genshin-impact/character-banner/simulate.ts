// Plays the banner wish by wish. Shares no maths with exact.ts and rounds.ts.

import { pick, playerRandom, type Random } from '../../../lib/random.ts';
import { UNKNOWN, type Params } from './params.ts';

export interface SimInput {
  params: Params;
  /** Wishes that can be made, and two more counts whose chance is checked. */
  wishes: number;
  half: number;
  nine: number;
}

export interface SimResult {
  players: number;
  withinWishes: number;
  withinHalf: number;
  withinNine: number;
  meanWishes: number;
}

/** Is an open 5-star the featured character? */
function wins(p: Params, streak: number, random: Random): boolean {
  if (streak >= 3) return true;
  return random() * 100 < (streak === 2 ? p.shareTwo : p.share);
}

/** For players who do not know their streak: play earlier rounds until the position fits. */
function pastStreak(p: Params, random: Random): number {
  for (let attempt = 0; attempt < 200; attempt++) {
    let streak = 0;
    // An uneven number of rounds, or rules that lose every time would always end on the same streak.
    for (let round = 40 + pick(random, 4); round > 0; round--) streak = wins(p, streak, random) ? 0 : streak + 1;
    if (!p.guaranteed || !wins(p, streak, random)) return streak;
  }
  return 0; // These rules practically never lose a round.
}

function wishesNeeded(p: Params, random: Random): number {
  let streak = p.streak === UNKNOWN ? pastStreak(p, random) : p.streak;
  let guaranteed = p.guaranteed === 1;
  let counter = p.since;
  let copies = 0;
  let wishes = 0;
  while (copies < p.copies) {
    wishes++;
    counter++;
    const chance = p.rate + (counter >= p.softFrom ? (counter - p.softFrom + 1) * p.softStep : 0);
    if (counter < p.hard && random() * 100 >= chance) continue;
    counter = 0;
    if (guaranteed) {
      guaranteed = false;
      streak++;
      copies++;
    } else if (wins(p, streak, random)) {
      streak = 0;
      copies++;
    } else guaranteed = true;
  }
  return wishes;
}

export function simulate({ params, wishes, half, nine }: SimInput): SimResult {
  const { players, seed } = params;
  const count = { wishes: 0, half: 0, nine: 0 };
  let total = 0;
  for (let player = 1; player <= players; player++) {
    const needed = wishesNeeded(params, playerRandom(seed, player));
    total += needed;
    if (needed <= wishes) count.wishes++;
    if (needed <= half) count.half++;
    if (needed <= nine) count.nine++;
  }
  return {
    players,
    withinWishes: count.wishes / players,
    withinHalf: count.half / players,
    withinNine: count.nine / players,
    meanWishes: total / players,
  };
}
