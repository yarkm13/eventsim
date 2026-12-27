// Plays the album sticker by sticker, with real identities and none of the maths in exact.ts.
// Every plan sees the same packs and raffles, so differences between plans are not luck.

import { sum } from '../../../lib/distribution.ts';
import { pick, pickWeighted, playerRandom, type Random } from '../../../lib/random.ts';
import type { Position } from './params.ts';
import { packsOnDay } from './rules.ts';

/**
 * never: keep the stars. early: open the cheapest useful vault as soon as possible. top: save for the highest useful one.
 * hold: wait until the stars cover every missing sticker. All but `never` spend what is left on the last day.
 */
export type Spend = 'never' | 'early' | 'top' | 'hold';

interface Plan {
  spend: Spend;
  /** Raffle the first duplicate of the day that can be raffled. */
  start: boolean;
  /** Enter the raffles of others for missing stickers. */
  enter: boolean;
}

export interface SimInput {
  position: Position;
  players: number;
  seed: number;
}

export interface PlanResult {
  /** Share of players whose album is complete by the end of day 0, 1, 2, ... */
  finishedBy: number[];
  finish: number;
  /** Average stickers missing at the reset. */
  missing: number;
  /** Nine in ten players miss at most this many. */
  missingHigh: number;
  /** Average stars from starting raffles, beyond the normal ones. */
  bonus: number;
  /** Average stickers won in raffles. */
  won: number;
}

export interface SimResult {
  players: number;
  spend: Record<Spend, PlanResult>;
  /** All of these hold the stars; they differ in the raffles used. */
  raffles: Record<'none' | 'start' | 'enter' | 'both', PlanResult>;
  /** Without vaults and without starting raffles: what exact.ts calculates. */
  check: {
    missingMean: number;
    missingSd: number;
    starsMean: number;
    starsSd: number;
    /** Share of players who found every sticker of a level. */
    complete: number[];
  };
}

interface Outcome {
  finishedOn: number | null;
  missing: number[];
  /** Stars held at the start plus the normal stars of every duplicate. */
  normalStars: number;
  bonus: number;
  won: number;
}


function play(p: Position, plan: Plan, packLuck: Random, raffleLuck: Random, vaultLuck: Random): Outcome {
  const owned = p.size.map((size, l) => Array.from({ length: size }, (_, i) => i >= p.missing[l]!));
  const missing = [...p.missing];
  const canRaffle: [number, number][] = [];
  p.size.forEach((size, l) => {
    if (l >= p.from) for (let i = 0; i < size; i++) canRaffle.push([l, i]);
  });
  let left = sum(missing);
  let normalStars = p.stars;
  let bonus = 0;
  let spent = 0;
  let won = 0;
  let raffled = false;

  const take = (level: number, i: number) => {
    owned[level]![i] = true;
    missing[level]!--;
    left--;
  };
  const receive = (level: number) => {
    const i = pick(packLuck, p.size[level]!);
    if (!owned[level]![i]) return take(level, i);
    normalStars += p.dupe[level]!;
    if (plan.start && !raffled && level >= p.from) {
      raffled = true;
      bonus += (p.boost - 1) * p.dupe[level]!;
    }
  };
  const stars = () => normalStars + bonus - spent;
  /** Opens a vault of this level if there is something to win and enough stars. */
  const open = (level: number): boolean => {
    if (missing[level] === 0 || stars() < p.price[level]!) return false;
    spent += p.price[level]!;
    let nth = pick(vaultLuck, missing[level]!);
    const i = owned[level]!.findIndex((has) => !has && nth-- === 0);
    take(level, i);
    return true;
  };
  const byPrice = [0, 1, 2, 3, 4].sort((a, b) => p.price[a]! - p.price[b]!);
  const openCheapest = () => {
    while (byPrice.some(open));
  };
  const visitVaults = (day: number) => {
    if (plan.spend === 'never' || left === 0) return;
    const bill = missing.reduce((total, n, l) => total + n * p.price[l]!, 0);
    if (plan.spend === 'early' || day === p.days || (plan.spend === 'hold' && stars() >= bill)) return openCheapest();
    if (plan.spend === 'top') while (left > 0 && open(missing.findLastIndex((n) => n > 0)));
  };

  visitVaults(0);
  let finishedOn = left === 0 ? 0 : null;
  for (let day = 1; day <= p.days; day++) {
    // A complete album only matters where its duplicates are still counted.
    if (finishedOn !== null && plan.spend !== 'never') break;
    raffled = false;
    p.packs.forEach((perWeek, level) => {
      for (let n = packsOnDay(perWeek, day); n > 0; n--) {
        receive(level);
        for (let other = 1; other < p.cards[level]!; other++) receive(pickWeighted(packLuck, p.odds));
      }
    });
    for (let n = 0; n < p.enter; n++) {
      const [level, i] = canRaffle[pick(raffleLuck, canRaffle.length)]!;
      const wins = pick(raffleLuck, p.entrants) === 0;
      if (plan.enter && wins && !owned[level]![i]) {
        take(level, i);
        won++;
      }
    }
    visitVaults(day);
    if (left === 0) finishedOn ??= day;
  }
  return { finishedOn, missing, normalStars, bonus, won };
}

function playAll({ position, players, seed }: SimInput, plan: Plan): { result: PlanResult; outcomes: Outcome[] } {
  const outcomes = Array.from({ length: players }, (_, i) =>
    play(position, plan, playerRandom(seed, 3 * i + 1), playerRandom(seed, 3 * i + 2), playerRandom(seed, 3 * i + 3)),
  );
  const average = (value: (o: Outcome) => number) => sum(outcomes.map(value)) / players;
  const finishedBy = Array.from({ length: position.days + 1 }, () => 0);
  for (const o of outcomes) if (o.finishedOn !== null) finishedBy[o.finishedOn]! += 1 / players;
  for (let day = 1; day < finishedBy.length; day++) finishedBy[day]! += finishedBy[day - 1]!;
  const leftOver = outcomes.map((o) => sum(o.missing)).sort((a, b) => a - b);
  return {
    result: {
      finishedBy: finishedBy.map((share) => Math.min(1, share)),
      finish: average((o) => (o.finishedOn === null ? 0 : 1)),
      missing: sum(leftOver) / players,
      missingHigh: leftOver[Math.ceil(players * 0.9) - 1]!,
      bonus: average((o) => o.bonus),
      won: average((o) => o.won),
    },
    outcomes,
  };
}

export function simulate(input: SimInput): SimResult {
  const { position: p, players } = input;
  const own = { start: p.raffle, enter: true };
  const raffles = (start: boolean, enter: boolean) => playAll(input, { spend: 'hold', start, enter }).result;
  const none = raffles(false, false);
  const start = raffles(true, false);
  const enter = p.enter > 0 ? raffles(false, true) : none;
  const both = p.enter > 0 ? raffles(true, true) : start;
  const never = playAll(input, { spend: 'never', ...own });

  const stats = (value: (o: Outcome) => number) => {
    const values = never.outcomes.map(value);
    const mean = sum(values) / players;
    return { mean, sd: Math.sqrt(sum(values.map((v) => (v - mean) ** 2)) / players) };
  };
  const missing = stats((o) => sum(o.missing));
  const stars = stats((o) => o.normalStars);
  return {
    players,
    spend: {
      never: never.result,
      early: playAll(input, { spend: 'early', ...own }).result,
      top: playAll(input, { spend: 'top', ...own }).result,
      hold: p.raffle ? both : enter,
    },
    raffles: { none, start, enter, both },
    check: {
      missingMean: missing.mean,
      missingSd: missing.sd,
      starsMean: stars.mean,
      starsSd: stars.sd,
      complete: p.size.map((_, l) => sum(never.outcomes.map((o) => (o.missing[l] === 0 ? 1 : 0))) / players),
    },
  };
}
