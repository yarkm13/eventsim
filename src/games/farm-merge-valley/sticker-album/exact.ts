// What packs and raffles bring by the reset when no vault is opened. Exact.
// The chance to finish with vaults depends on stars and stickers together and is simulated instead.

import { expectedMissing, tierCompletion, type PackSlot } from '../../../lib/collection.ts';
import { sum } from '../../../lib/distribution.ts';
import type { Position } from './params.ts';
import { LEVELS, packsOnDay } from './rules.ts';

export interface DayState {
  day: number;
  /** Average number of stickers of each level still missing. */
  missing: number[];
  /** Average stars, with every duplicate kept for its normal stars. */
  stars: number;
}

export interface Analysis {
  position: Position;
  total: number;
  missingNow: number;
  /** Stars needed to buy every missing sticker today. */
  billNow: number;
  byDay: DayState[];
  /** At the reset, on average. */
  missingEnd: number;
  billEnd: number;
  starsEnd: number;
  /** Chance that packs and raffles complete each level. */
  complete: number[];
  /** Average duplicates of each level in the next 7 days. */
  weeklyDupes: number[];
  /** Waiting never loses: no duplicate pays more than the vault of its level costs. */
  waitingIsBest: boolean;
}

const dot = (a: readonly number[], b: readonly number[]) => sum(a.map((x, i) => x * b[i]!));

/** The stickers of `count(level)` packs of each level: the guaranteed ones, then all others. */
function packSlots(p: Position, count: (level: number) => number): PackSlot[] {
  return [
    ...LEVELS.map((level) => ({ draws: count(level), chances: LEVELS.map((l) => (l === level ? 1 : 0)) })),
    { draws: sum(LEVELS.map((level) => count(level) * (p.cards[level]! - 1))), chances: p.odds },
  ];
}

/** Raffles of other players: any sticker that can be raffled, equally likely, and one winner among the entrants. */
function raffleSlot(p: Position, draws: number): PackSlot {
  const open = sum(LEVELS.filter((l) => l >= p.from).map((l) => p.size[l]!));
  return { draws, chances: LEVELS.map((l) => (l >= p.from ? p.size[l]! / open / p.entrants : 0)) };
}

function run(p: Position, days: number) {
  let missing = [...p.missing];
  let stars = p.stars;
  const dupes = LEVELS.map(() => 0);
  const byDay: DayState[] = [{ day: 0, missing, stars }];
  for (let day = 1; day <= days; day++) {
    const pack = packSlots(p, (level) => packsOnDay(p.packs[level]!, day));
    const afterPacks = expectedMissing({ tiers: p.size, pack, missing }, 1);
    for (const l of LEVELS) {
      const drawn = sum(pack.map((s) => s.draws * s.chances[l]!));
      const extra = Math.max(0, drawn - (missing[l]! - afterPacks[l]!));
      dupes[l]! += extra;
      stars += extra * p.dupe[l]!;
    }
    missing = expectedMissing({ tiers: p.size, pack: [raffleSlot(p, p.enter)], missing: afterPacks }, 1);
    byDay.push({ day, missing, stars });
  }
  return { byDay, dupes };
}

export function analyse(p: Position): Analysis {
  const { byDay } = run(p, p.days);
  const end = byDay.at(-1)!;
  const packsUntilReset = (level: number) => sum(byDay.slice(1).map(({ day }) => packsOnDay(p.packs[level]!, day)));
  const everything = [...packSlots(p, packsUntilReset), raffleSlot(p, p.enter * p.days)];
  const rules = { tiers: p.size, pack: everything, missing: p.missing };
  return {
    position: p,
    total: sum(p.size),
    missingNow: sum(p.missing),
    billNow: dot(p.missing, p.price),
    byDay,
    missingEnd: sum(end.missing),
    billEnd: dot(end.missing, p.price),
    starsEnd: end.stars,
    complete: LEVELS.map((l) => tierCompletion(rules, l, 1)[1]!),
    weeklyDupes: run(p, 7).dupes,
    waitingIsBest: LEVELS.every(
      (l) => p.missing[l] === 0 || p.price[l]! >= p.dupe[l]! * (p.raffle && l >= p.from ? p.boost : 1),
    ),
  };
}

/** How many vaults of each level the stars buy when the cheapest go first: the most stickers possible. */
export function cheapestFirst(missing: readonly number[], price: readonly number[], stars: number): number[] {
  const bought = missing.map(() => 0);
  for (const l of [...LEVELS].sort((a, b) => price[a]! - price[b]!)) {
    bought[l] = Math.min(missing[l]!, Math.floor(stars / price[l]!));
    stars -= bought[l]! * price[l]!;
  }
  return bought;
}
