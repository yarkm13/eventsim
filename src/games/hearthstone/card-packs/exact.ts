// The part that can be calculated exactly: when the Legendaries and the next Epic come, without crafting.

import { attemptsToGoal, rateForAverage } from '../../../lib/pity.ts';
import { GOAL_CARDS, GOAL_LEGENDARIES, GOAL_NEXT, GOAL_SET, type Params } from './params.ts';
import { COPIES, GOLDEN_DISENCHANT, LEGENDARY, PACK_CARDS } from './rules.ts';

export interface Timer {
  /** Chance per pack before the guarantee. */
  rate: number;
  cap: number;
  /** Packs already opened since the last one. */
  since: number;
  /** Guarantee for the very next one, when it differs. */
  nextCap: number;
}

/** Everything the calculation and the simulation need. Lists are by rarity. */
export interface Position {
  legendary: Timer;
  epic: Timer;
  /** Chance that a card without a promised rarity is a Rare. */
  rareRate: number;
  /** Chance per pack of each kind of golden or signature card, and its dust (0 if kept). */
  golden: number[];
  goldenDust: number[];
  /** Copies not owned yet, and how many of those belong to the goal. */
  missing: number[];
  wanted: number[];
  craft: number[];
  disenchant: number[];
  /** Whether cards outside the goal become dust too. Extra copies always do. */
  melt: boolean;
  dust: number;
}

export function position(p: Params): Position {
  const legendaryRate = rateForAverage(p.avgleg / 100, p.capleg);
  const epicRate = rateForAverage(p.avgepic / 100, p.capepic);
  const golden = [p.goldc, p.goldr, p.golde, p.goldl, p.signature].map((x) => x / 100);
  const owned = [p.owncommon, p.ownrare, p.ownepic, p.ownleg];
  const missing = [p.commons, p.rares, p.epics, p.legendaries].map((n, r) => n * COPIES[r]! - owned[r]!);
  const wanted = {
    [GOAL_NEXT]: [0, 0, 0, 0],
    [GOAL_CARDS]: [p.wantcommon, p.wantrare, p.wantepic, p.wantleg],
    [GOAL_LEGENDARIES]: [0, 0, 0, missing[LEGENDARY]!],
    [GOAL_SET]: missing,
  }[p.goal]!;
  return {
    legendary: { rate: legendaryRate, cap: p.capleg, since: p.sinceleg, nextCap: p.found ? p.capleg : p.capfirst },
    epic: { rate: epicRate, cap: p.capepic, since: p.sinceepic, nextCap: p.capepic },
    rareRate: rareRate(p, golden),
    golden,
    goldenDust: GOLDEN_DISENCHANT.map((d) => (p.meltgold ? d : 0)),
    missing,
    wanted: [...wanted],
    craft: [p.craftc, p.craftr, p.crafte, p.craftl],
    disenchant: [p.dustc, p.dustr, p.duste, p.dustl],
    melt: p.melt === 1,
    dust: p.dust,
  };
}

/**
 * A pack without Legendary and Epic holds one promised Rare. The other cards are Rare with the chance that
 * leaves the known average of Commons.
 */
function rareRate(p: Params, golden: number[]): number {
  const legendary = Math.max(p.avgleg / 100, 1 / p.capleg);
  const epic = Math.max(p.avgepic / 100, 1 / p.capepic);
  const special = legendary + epic + golden.reduce((sum, g) => sum + g, 0);
  const open = PACK_CARDS - special - (1 - legendary) * (1 - epic);
  return Math.min(1, Math.max(0, 1 - p.perpack / open));
}

export const dustNeeded = ({ wanted, craft }: Pick<Position, 'wanted' | 'craft'>): number =>
  wanted.reduce((sum, n, r) => sum + n * craft[r]!, 0);

/** Chance that the next Legendary (or Epic) comes on pack n exactly. */
export function nextHit({ rate, nextCap, since }: Timer): number[] {
  return attemptsToGoal({ rate, hard: nextCap }, { since });
}

const NEGLIGIBLE = 1e-12;

/**
 * Chance that the last wanted Legendary drops on pack n exactly, without crafting. Legendaries come in random
 * order without repeats, so among the first k of `missing` all `wanted` are present with chance C(k, w) / C(m, w).
 */
export function wantedLegendaries({ legendary: t, missing, wanted }: Position): number[] {
  const m = missing[LEGENDARY]!;
  const w = wanted[LEGENDARY]!;
  if (w === 0) return [1];
  const allWithin = (k: number) => {
    let chance = 1;
    for (let i = 0; i < w; i++) chance *= Math.max(0, k - i) / (m - i);
    return chance;
  };
  // last[k]: chance that Legendary number k + 1 completes the goal, given that the ones before did not.
  const last = Array.from({ length: m }, (_, k) => (allWithin(k + 1) - allWithin(k)) / (1 - allWithin(k)));

  let at = new Float64Array(m * t.cap);
  let next = new Float64Array(m * t.cap);
  at[t.since] = 1;
  const pmf = [0];
  for (let left = 1; left > NEGLIGIBLE; ) {
    next.fill(0);
    let reached = 0;
    left = 0;
    for (let k = 0; k < m; k++) {
      const cap = k === 0 ? t.nextCap : t.cap;
      let hit = 0;
      for (let s = 0; s < cap; s++) {
        const chance = at[k * t.cap + s]!;
        if (chance === 0) continue;
        left += chance;
        const now = s + 1 >= cap ? chance : chance * t.rate;
        hit += now;
        if (s + 1 < cap) next[k * t.cap + s + 1]! += chance - now;
      }
      reached += hit * last[k]!;
      if (k + 1 < m) next[(k + 1) * t.cap]! += hit * (1 - last[k]!);
    }
    left -= reached;
    pmf.push(reached);
    [at, next] = [next, at];
  }
  return pmf;
}

export interface Analysis {
  position: Position;
  goal: number;
  /** Dust to craft everything in the goal that is missing. */
  needed: number;
  nextLegendary: number[];
  nextEpic: number[];
  /** Without crafting. */
  legendaries: number[];
}

export function analyse(p: Params): Analysis {
  const at = position(p);
  return {
    position: at,
    goal: p.goal,
    needed: dustNeeded(at),
    nextLegendary: nextHit(at.legendary),
    nextEpic: nextHit(at.epic),
    legendaries: wantedLegendaries(at),
  };
}

