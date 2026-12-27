// Plays the album sticker by sticker, with real sticker identities and none of the maths in exact.ts.
// Vaults, trades, swaps and Wild Stickers depend on what a player holds that day, so they are only answered here.

import { pick, pickWeighted, playerRandom, type Random } from '../../../lib/random.ts';
import { byDay, packContents, SWAP_DRAWS, swapOdds, vaultHauls, type Haul, type PackContents } from './packs.ts';
import { missingOf, type Params } from './params.ts';
import { albumTiers, dupeStars, G4, G5, PACKS, SWAPS, T1, T2, T3, T4, T5, T6, TIERS } from './rules.ts';

/** `packs`: only the player's own packs, to compare with the exact results. The others also use trades and Wild Stickers. */
export type PlanName = 'packs' | 'none' | 'middle' | 'top';
export const PLANS: readonly PlanName[] = ['packs', 'none', 'middle', 'top'];

export interface PlanResult {
  finish: number;
  /** Still missing on the last day, after using Wild Stickers. */
  meanMissing: number;
  sdMissing: number;
  /** 9 in 10 players miss at most this many. */
  p90Missing: number;
  missingByTier: number[];
  missingByDay: number[];
  finishedByDay: number[];
  /** Stars left on the last day. */
  meanStars: number;
  sdStars: number;
  /** Vaults opened per player: small, middle, top. */
  vaults: number[];
  /** Share of players who open at least one vault. */
  anyVault: number;
  rolls: number;
}

export interface SimResult {
  players: number;
  plans: Record<PlanName, PlanResult>;
  /** Middle minus top, player by player with the same luck to start from. */
  difference: { missing: number; missingError: number; finish: number; finishError: number };
}

const RAREST_REGULAR = [T6, T5, T4, T3, T2, T1];
/** Gold first, because it cannot be traded normally. */
const WILD_ORDER = [G5, G4, T6, T5, T4, T3, T2, T1];

interface Setup {
  p: Params;
  tiers: readonly number[];
  missing: number[];
  total: number;
  contents: PackContents[];
  swap: number[];
  canSwap: boolean;
  vaults: ReturnType<typeof vaultHauls>;
}

class Album {
  readonly missing: number[];
  left: number;
  stars: number;
  readonly opened = [0, 0, 0];
  private readonly has: Uint8Array[];
  private readonly setup: Setup;
  private readonly random: Random;

  constructor(setup: Setup, random: Random) {
    this.setup = setup;
    this.random = random;
    this.missing = [...setup.missing];
    this.left = setup.total;
    this.stars = setup.p.stars;
    // All stickers of a tier are equally likely, so it does not matter which ones are missing.
    this.has = setup.tiers.map((n, t) => new Uint8Array(n).fill(1, setup.missing[t]!));
  }

  /** Returns whether a random sticker of this tier was new. */
  private tryTier(tier: number): boolean {
    const owned = this.has[tier]!;
    const sticker = pick(this.random, owned.length);
    if (owned[sticker] === 1) return false;
    owned[sticker] = 1;
    this.missing[tier]!--;
    this.left--;
    return true;
  }

  private draw(odds: readonly number[]): void {
    const tier = pickWeighted(this.random, odds);
    if (!this.tryTier(tier)) this.stars += dupeStars(tier);
  }

  open(haul: Haul): void {
    haul.packs.forEach((count, i) => {
      const { free, odds, sure, sureOdds } = this.setup.contents[i]!;
      for (let n = 0; n < count; n++) {
        for (let k = 0; k < free; k++) this.draw(odds);
        for (let k = 0; k < sure; k++) this.draw(sureOdds);
      }
    });
    if (this.setup.canSwap) for (let n = 0; n < haul.swaps; n++) this.openSwapPack();
  }

  /** Swaps duplicates, highest level first, as long as a sticker of that level is missing. */
  private openSwapPack(): void {
    const { swap } = this.setup;
    const dupes: number[] = [];
    for (let k = 0; k < SWAP_DRAWS; k++) {
      const tier = pickWeighted(this.random, swap);
      if (!this.tryTier(tier)) dupes.push(tier);
    }
    for (let used = 0; used < SWAPS; used++) {
      let best = -1;
      dupes.forEach((tier, i) => {
        const level = TIERS[tier]!.stars;
        const useful = TIERS.some((t, k) => t.stars === level && this.missing[k]! > 0);
        if (useful && (best === -1 || level > TIERS[dupes[best]!]!.stars)) best = i;
      });
      if (best === -1) break;
      const level = TIERS[dupes[best]!]!.stars;
      const tier = pickWeighted(this.random, swap.map((x, t) => (TIERS[t]!.stars === level ? x : 0)));
      if (this.tryTier(tier)) dupes.splice(best, 1);
      else dupes[best] = tier;
    }
    for (const tier of dupes) this.stars += dupeStars(tier);
  }

  trade(): void {
    const tier = RAREST_REGULAR.find((t) => this.missing[t]! > 0);
    if (tier === undefined) return;
    this.has[tier]![this.has[tier]!.indexOf(0)] = 1;
    this.missing[tier]!--;
    this.left--;
  }

  /** At most one vault a day. On the last day saving has no point, so any vault with packs is taken. */
  visitVaults(plan: 'middle' | 'top', lastDay: boolean): void {
    const wanted = plan === 'middle' ? [1] : lastDay ? [2, 1] : [2];
    const choice = wanted.find((v) => this.stars >= this.setup.vaults[v]!.cost);
    if (choice === undefined) return;
    const { cost, haul } = this.setup.vaults[choice]!;
    this.stars -= cost;
    this.opened[choice]!++;
    this.open(haul);
  }
}

class Tally {
  finished = 0;
  missing = 0;
  missingSquares = 0;
  stars = 0;
  starSquares = 0;
  anyVault = 0;
  readonly vaults = [0, 0, 0];
  readonly histogram: number[];
  readonly byTier = TIERS.map(() => 0);
  readonly byDay: number[];
  readonly doneByDay: number[];

  constructor(total: number, days: number) {
    this.histogram = new Array<number>(total + 1).fill(0);
    this.byDay = new Array<number>(days + 1).fill(0);
    this.doneByDay = new Array<number>(days + 1).fill(0);
  }
}

/** Returns the number still missing at the end. */
function play(setup: Setup, plan: PlanName, random: Random, tally: Tally): number {
  const { p } = setup;
  const album = new Album(setup, random);
  const wilds = plan === 'packs' ? 0 : p.wilds;
  for (let day = 0; day <= p.days; day++) {
    // Without vaults and trades the run goes on after the last sticker, so that all stars are counted.
    if (plan === 'packs' || album.left > wilds) {
      if (day > 0) album.open({ packs: PACKS.map(({ key }) => byDay(p[key], day) - byDay(p[key], day - 1)), swaps: 0 });
      if (plan !== 'packs') for (let n = byDay(p.trades, day) - byDay(p.trades, Math.max(0, day - 1)); n > 0; n--) album.trade();
      if ((plan === 'middle' || plan === 'top') && album.left > wilds) album.visitVaults(plan, day === p.days);
    }
    const left = Math.max(0, album.left - wilds);
    tally.byDay[day]! += left;
    if (left === 0) tally.doneByDay[day]!++;
  }

  let unused = wilds;
  for (const tier of WILD_ORDER) {
    const used = Math.min(unused, album.missing[tier]!);
    unused -= used;
    tally.byTier[tier]! += album.missing[tier]! - used;
  }
  const left = Math.max(0, album.left - wilds);
  if (left === 0) tally.finished++;
  tally.missing += left;
  tally.missingSquares += left * left;
  tally.histogram[left]!++;
  tally.stars += album.stars;
  tally.starSquares += album.stars * album.stars;
  album.opened.forEach((n, v) => (tally.vaults[v]! += n));
  if (album.opened.some((n) => n > 0)) tally.anyVault++;
  return left;
}

const spread = (total: number, squares: number, n: number) => Math.sqrt(Math.max(0, squares / n - (total / n) ** 2));

function summarise(tally: Tally, players: number, setup: Setup): PlanResult {
  let seen = 0;
  const p90Missing = tally.histogram.findIndex((count) => (seen += count) >= players * 0.9);
  const vaults = tally.vaults.map((n) => n / players);
  return {
    finish: tally.finished / players,
    meanMissing: tally.missing / players,
    sdMissing: spread(tally.missing, tally.missingSquares, players),
    p90Missing,
    missingByTier: tally.byTier.map((n) => n / players),
    missingByDay: tally.byDay.map((n) => n / players),
    finishedByDay: tally.doneByDay.map((n) => n / players),
    meanStars: tally.stars / players,
    sdStars: spread(tally.stars, tally.starSquares, players),
    vaults,
    anyVault: tally.anyVault / players,
    rolls: vaults.reduce((sum, n, v) => sum + n * setup.vaults[v]!.rolls, 0),
  };
}

export function simulate(p: Params): SimResult {
  const missing = missingOf(p);
  const swap = swapOdds(p);
  const setup: Setup = {
    p,
    tiers: albumTiers(p.album),
    missing,
    total: missing.reduce((sum, n) => sum + n, 0),
    contents: packContents(p),
    swap,
    canSwap: swap.some((x) => x > 0),
    vaults: vaultHauls(p),
  };
  const { players, seed } = p;
  const tallies = Object.fromEntries(PLANS.map((plan) => [plan, new Tally(setup.total, p.days)])) as Record<PlanName, Tally>;
  let missingSum = 0;
  let missingSquares = 0;
  let finishSum = 0;
  let finishSquares = 0;
  for (let player = 1; player <= players; player++) {
    const left = PLANS.map((plan) => play(setup, plan, playerRandom(seed, player), tallies[plan]));
    const [, , middle, top] = left as [number, number, number, number];
    missingSum += middle - top;
    missingSquares += (middle - top) ** 2;
    const finish = Number(middle === 0) - Number(top === 0);
    finishSum += finish;
    finishSquares += finish * finish;
  }
  return {
    players,
    plans: Object.fromEntries(PLANS.map((plan) => [plan, summarise(tallies[plan], players, setup)])) as Record<PlanName, PlanResult>,
    difference: {
      missing: missingSum / players,
      missingError: spread(missingSum, missingSquares, players) / Math.sqrt(players),
      finish: finishSum / players,
      finishError: spread(finishSum, finishSquares, players) / Math.sqrt(players),
    },
  };
}
