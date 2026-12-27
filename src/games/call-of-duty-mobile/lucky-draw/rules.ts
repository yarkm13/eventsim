// The numbers of a Lucky Draw. Prizes are named by type, because every draw has its own items.
// How far each number can be trusted is told to the player by sources.ts.

/** Prizes in a draw, and therefore draws until it is empty. */
export const SLOTS = 10;

export interface Prize {
  name: string;
  /** Chance on the very first draw, in percent. */
  odds: number;
}

/**
 * Starting odds of The Order Draw, May 2021; they add up to 100%.
 * https://gurugamer.com/mobile-games/cod-mobile-the-order-draw-guide-17018
 * The Ignition Point Draw had the same ten percentages:
 * https://www.ginx.tv/en/cod-mobile-ignition-point-draw-get-helicopter-direct-fire-support-blackjack-and-more
 */
export const PRIZES: readonly Prize[] = [
  { name: 'Legendary weapon', odds: 0.08 },
  { name: 'Epic operator', odds: 1.25 },
  { name: 'Epic weapon', odds: 4 },
  { name: 'Epic sidearm', odds: 4.67 },
  { name: 'Emote', odds: 5.5 },
  { name: 'Calling card', odds: 6.5 },
  { name: 'Grenade camo', odds: 10 },
  { name: 'Charm', odds: 11 },
  { name: 'Wingsuit', odds: 28 },
  { name: 'Parachute', odds: 29 },
];

/**
 * CP for draws 1 to 10 of recent legendary draws that start at 10 CP; 4,950 in total. Published 13 November 2026.
 * https://alejandrawr.ph/blog/codm-draw-cost/
 */
export const PRICES: readonly number[] = [10, 30, 50, 120, 200, 320, 520, 800, 1100, 1800];

/**
 * CP for a whole draw by the price of its first draw. Published 7 May 2025.
 * https://www.gfinityesports.com/article/cod-mobile-season-4-best-lucky-draws
 */
export const TOTALS = [
  { first: 10, legendary: 4950, mythic: 5840 },
  { first: 20, legendary: 8675, mythic: 10_075 },
  { first: 30, legendary: 12_630, mythic: 14_730 },
] as const;
