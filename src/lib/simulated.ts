// Wording for figures that are only simulated. For simulated against calculated values, see compare.ts.

import { dec, pct } from './format.ts';

/** A simulated chance. That nobody or everybody made it does not mean impossible or certain: 95% limit of 3 players. */
export function simulatedPct(share: number, players: number): string {
  const limit = Math.max(0.001, 3 / players);
  if (share <= 0) return `under ${pct(limit)}`;
  if (share >= 1) return `over ${pct(1 - limit)}`;
  return pct(share);
}

/** Half the width of the 95% range of a simulated chance, in percentage points. */
export function marginPoints(share: number, players: number): string {
  const error = 1.96 * Math.sqrt((share * (1 - share)) / players);
  return dec(Math.max(0.1, 100 * Math.max(error, 3 / players)));
}
