// Calculated against simulated results.

import { pct } from './format.ts';

export interface Comparison {
  label: string;
  exact: string;
  simulated: string;
  agrees: boolean;
}

/**
 * Four standard errors, plus the effect of one single player for very rare outcomes:
 * wide enough that honest runs practically never fail, narrow enough to expose a wrong formula.
 */
function agrees(exact: number, simulated: number, sd: number, onePlayer: number, players: number): boolean {
  return Math.abs(exact - simulated) <= (4 * sd) / Math.sqrt(players) + onePlayer / players + 1e-6;
}

export function compareChance(label: string, exact: number, simulated: number, players: number): Comparison {
  return {
    label,
    exact: pct(exact),
    simulated: pct(simulated),
    agrees: agrees(exact, simulated, Math.sqrt(Math.max(0, exact * (1 - exact))), 1, players),
  };
}

/** For an average per player. `sd` is the exact standard deviation of one player, `extreme` the most one player can add. */
export function compareMean(
  label: string,
  exact: number,
  simulated: number,
  { sd, extreme, players, format }: { sd: number; extreme: number; players: number; format: (n: number) => string },
): Comparison {
  return {
    label,
    exact: format(exact),
    simulated: format(simulated),
    agrees: agrees(exact, simulated, sd, extreme, players),
  };
}
