import { oddsKeys, type Params } from './params.ts';
import { G4, G5, PACKS, SWAP_STICKERS, T1, T2, T3, T4, T5, T6, TIERS } from './rules.ts';

/** Packs opened, in the order of PACKS, plus Swap Packs. */
export interface Haul {
  packs: readonly number[];
  swaps: number;
}

/** What one pack holds: `free` stickers drawn with `odds`, and `sure` stickers drawn with `sureOdds`. Chances per tier. */
export interface PackContents {
  free: number;
  odds: readonly number[];
  sure: number;
  sureOdds: readonly number[];
}

/** Chances per tier of a sticker that is not guaranteed. */
function freeOdds(p: Params, pack: 'green' | 'orange' | 'pink' | 'blue' | 'purple'): number[] {
  const rest = oddsKeys(pack).map((key) => p[key] / 100);
  return [Math.max(0, 1 - rest.reduce((sum, x) => sum + x, 0)), ...rest];
}

const only = (chances: Partial<Record<number, number>>): number[] => TIERS.map((_, t) => chances[t] ?? 0);

export function packContents(p: Params): PackContents[] {
  const gold = p.goldshare / 100;
  const sureOdds = {
    2: only({ [T2]: 1 }),
    3: only({ [T3]: 1 }),
    4: only({ [T4]: 1 - gold, [G4]: gold }),
    5: only({ [T5]: 1 - gold, [G5]: gold }),
    6: only({ [T6]: 1 }),
  };
  return PACKS.map(({ key, stickers, guaranteed }) => ({
    // No odds are known for the other stickers of a red pack, so they follow the purple pack.
    odds: freeOdds(p, key === 'red' ? 'purple' : key),
    free: guaranteed === null ? stickers : stickers - 1,
    sure: guaranteed === null ? 0 : 1,
    sureOdds: guaranteed === null ? only({ [T1]: 1 }) : sureOdds[guaranteed],
  }));
}

/** Chances per tier of a Swap Pack sticker: the purple pack's odds for 3 stars and up. All 0 if there are none. */
export function swapOdds(p: Params): number[] {
  const odds = freeOdds(p, 'purple').map((x, t) => (TIERS[t]!.stars >= 3 ? x : 0));
  const total = odds.reduce((sum, x) => sum + x, 0);
  return total <= 0 ? odds : odds.map((x) => x / total);
}

export const SWAP_DRAWS = SWAP_STICKERS;

/** Packs opened by the end of each day, if the week's packs are spread evenly. */
export const byDay = (perWeek: number, day: number): number => Math.floor((day * perWeek) / 7);

export const vaultHauls = (p: Params): { cost: number; rolls: number; haul: Haul }[] => [
  { cost: p.v1, rolls: p.v1rolls, haul: { packs: [0, 0, 0, 0, 0, 0], swaps: 0 } },
  { cost: p.v2, rolls: p.v2rolls, haul: { packs: [0, 0, p.v2pink, p.v2blue, 0, 0], swaps: 0 } },
  { cost: p.v3, rolls: p.v3rolls, haul: { packs: [0, 0, 0, p.v3blue, p.v3purple, 0], swaps: p.v3swap } },
];
