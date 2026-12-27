// Opens packs card by card. Shares no maths with exact.ts, only the description of the position.

import { playerRandom, type Random } from '../../../lib/random.ts';
import type { Position, Timer } from './exact.ts';
import { COMMON, EPIC, LEGENDARY, PACK_CARDS, RARE } from './rules.ts';

export interface SimInput {
  position: Position;
  players: number;
  seed: number;
}

/** Lists by pack count: how many players got there on that pack exactly. */
export interface SimResult {
  players: number;
  nextLegendary: number[];
  nextEpic: number[];
  /** All wanted Legendaries dropped. */
  legendaries: number[];
  /** The dust covers everything still missing from the goal. */
  craft: number[];
  /** Everything in the goal dropped, without crafting. */
  open: number[];
  /** Average dust still short after n packs; 0 for players who can already finish. */
  short: number[];
  /** Average copies crafted at the end, by rarity. */
  crafted: number[];
}

/** Far above what the limits of the settings allow. */
const MAX_PACKS = 10_000;

class Clock {
  private since: number;
  private cap: number;
  private readonly timer: Timer;
  private readonly random: Random;

  constructor(timer: Timer, random: Random) {
    this.timer = timer;
    this.random = random;
    this.since = timer.since;
    this.cap = timer.nextCap;
  }

  hit(): boolean {
    this.since++;
    if (this.since < this.cap && this.random() >= this.timer.rate) return false;
    this.since = 0;
    this.cap = this.timer.cap;
    return true;
  }
}

export function simulate({ position: start, players, seed }: SimInput): SimResult {
  const { craft, disenchant, golden, goldenDust, melt, rareRate } = start;
  const result: SimResult = {
    players, nextLegendary: [], nextEpic: [], legendaries: [], craft: [], open: [], short: [], crafted: [0, 0, 0, 0],
  };

  for (let player = 1; player <= players; player++) {
    const random = playerRandom(seed, player);
    const legendary = new Clock(start.legendary, random);
    const epic = new Clock(start.epic, random);
    const missing = [...start.missing];
    const wanted = [...start.wanted];
    let dust = start.dust;

    const receive = (rarity: number) => {
      const left = missing[rarity]!;
      if (left === 0) {
        dust += disenchant[rarity]!;
        return;
      }
      if (random() * left < wanted[rarity]!) wanted[rarity]!--;
      else if (melt) dust += disenchant[rarity]!;
      missing[rarity]!--;
    };

    let sawLegendary = false;
    let sawEpic = false;
    let gotLegendaries = false;
    let canCraft = false;
    let gotAll = false;
    for (let pack = 0; pack <= MAX_PACKS; pack++) {
      if (pack > 0) {
        let cards = PACK_CARDS;
        for (let g = 0; g < golden.length; g++) {
          if (random() < golden[g]!) {
            dust += goldenDust[g]!;
            cards--;
          }
        }
        const hasLegendary = legendary.hit();
        const hasEpic = epic.hit();
        if (hasLegendary) {
          receive(LEGENDARY);
          cards--;
          if (!sawLegendary) count(result.nextLegendary, pack);
          sawLegendary = true;
        }
        if (hasEpic) {
          receive(EPIC);
          cards--;
          if (!sawEpic) count(result.nextEpic, pack);
          sawEpic = true;
        }
        if (!hasLegendary && !hasEpic) {
          receive(RARE);
          cards--;
        }
        for (; cards > 0; cards--) receive(random() < rareRate ? RARE : COMMON);
      }

      if (!gotLegendaries && wanted[LEGENDARY] === 0) {
        gotLegendaries = true;
        count(result.legendaries, pack);
      }
      if (!canCraft) {
        let cost = 0;
        for (let r = 0; r < 4; r++) cost += wanted[r]! * craft[r]!;
        if (dust >= cost) {
          canCraft = true;
          count(result.craft, pack);
          for (let r = 0; r < 4; r++) result.crafted[r]! += wanted[r]! / players;
        } else {
          result.short[pack] = (result.short[pack] ?? 0) + (cost - dust) / players;
        }
      }
      if (!gotAll && wanted.every((n) => n === 0)) {
        gotAll = true;
        count(result.open, pack);
      }
      if (gotAll && canCraft && sawLegendary && sawEpic) break;
    }
  }
  for (const list of [result.nextLegendary, result.nextEpic, result.legendaries, result.craft, result.open, result.short]) {
    for (let n = 0; n < list.length; n++) list[n] ??= 0;
  }
  return result;
}

function count(list: number[], pack: number): void {
  list[pack] = (list[pack] ?? 0) + 1;
}
