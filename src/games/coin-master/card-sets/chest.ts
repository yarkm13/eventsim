// From the listed odds, "at least one such card in the chest", to the chance of each single card.

import type { PackSlot } from '../../../lib/collection.ts';
import { GOLD } from './rules.ts';

/** From here on a listed chance is read as "one card of this star level is guaranteed". */
export const GUARANTEED = 99;

/**
 * - A star level listed at 99% or more gets one card of its own.
 * - The other levels share the remaining n cards. If a level is in the chest with chance P, each of these cards has it
 *   with chance 1 - (1 - P)^(1/n).
 * - What is then left of a card is split evenly over the guaranteed levels. If nothing is left, because the listed odds
 *   add up to more cards than the chest has, all chances are scaled down to fit. The same scaling fills up a chest
 *   without guaranteed levels.
 * - `extra` cards, from Card Boom, have the chances of the cards that are not guaranteed.
 * - Any card can be a gold one, whatever its stars.
 * Every slot adds up to 1. The result is empty if no star level has a chance.
 */
export function chestSlots(percent: readonly number[], cards: number, extra: number): PackSlot[] {
  const listed = percent.slice(0, GOLD);
  const sure = listed.map((p) => p >= GUARANTEED);
  const fixed = sure.filter(Boolean).length;
  const evenly = sure.map((s) => (s ? 1 / fixed : 0));
  const free = cards - fixed;

  let random = evenly;
  if (free > 0) {
    const single = listed.map((p, t) => (sure[t] ? 0 : 1 - (1 - p / 100) ** (1 / free)));
    const total = single.reduce((sum, p) => sum + p, 0);
    if (total === 0 && fixed === 0) return [];
    random =
      total > 1 || fixed === 0 ? single.map((p) => p / total) : single.map((p, t) => p + (1 - total) * evenly[t]!);
  }

  const gold = 1 - (1 - percent[GOLD]! / 100) ** (1 / cards);
  const slot = (draws: number, stars: readonly number[]): PackSlot => ({
    draws,
    chances: [...stars.map((p) => p * (1 - gold)), gold],
  });
  const own = free >= 0 ? sure.flatMap((s, t) => (s ? [slot(1, listed.map((_, i) => (i === t ? 1 : 0)))] : [])) : [];
  const rest = (free >= 0 ? free : cards) + extra;
  return rest > 0 ? [...own, slot(rest, random)] : own;
}
