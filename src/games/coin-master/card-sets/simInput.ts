import type { Analysis } from './analysis.ts';
import type { SimInput } from './simulate.ts';

/** About a second or two on a phone. */
const MAX_DRAWS = 30_000_000;
/** Fewer players than this say nothing. */
export const MIN_PLAYERS = 100;

/** Null when there is nothing to simulate. Long searches get fewer players, down to 0 for hopeless ones. */
export function simInput(a: Analysis, players: number, seed: number): SimInput | null {
  if (!a.best) return null;
  const only = a.single?.all ? { chest: a.single.id, count: a.single.all.most } : null;
  const draws = a.plan.draws[a.start]! + (only ? only.count * a.single!.cards : 0);
  return {
    packs: a.chests.map((c) => c.pack),
    prices: a.chests.map((c) => c.price),
    available: a.available,
    wanted: a.wanted,
    advice: a.plan.offer,
    strides: a.wanted.map((_, t) => a.plan.indexOf(a.wanted.map((_, i) => (i === t ? 1 : 0)))),
    only,
    players: Math.min(players, Math.floor(MAX_DRAWS / draws)),
    seed,
  };
}
