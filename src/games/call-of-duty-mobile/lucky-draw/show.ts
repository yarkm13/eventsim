import { int, num } from '../../../lib/format.ts';

/** Writes an amount of CP, with the player's own money behind it once they entered what 100 CP cost. */
export type ShowCp = (cp: number) => string;

export const showCp =
  (per100: number): ShowCp =>
  (cp) =>
    per100 > 0 ? `${int(cp)} CP (${num((cp * per100) / 100, 2)} in your money)` : `${int(cp)} CP`;
