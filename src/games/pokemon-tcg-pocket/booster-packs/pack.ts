// What one booster pack holds, as chances. Shared by the exact calculations; the simulation does not use it.

import { binomial, convolve } from '../../../lib/distribution.ts';
import { UPPER, type Params } from './params.ts';
import { FIRST_SECRET, RARITIES } from './rules.ts';

export interface PackModel {
  /** Chance of a rare pack. */
  rare: number;
  /** For each card of a regular pack, the chance of one specific card, by rarity. */
  regular: number[][];
  /** Chance of one specific card for each of the 5 cards of a rare pack, by rarity. */
  secret: number[];
}

export const RARE_PACK_CARDS = 5;

export function packModel(p: Params): PackModel {
  const upper = (slot: 'c4' | 'c5') => {
    const rest = 100 - UPPER.reduce((sum, id) => sum + p[`${slot}_${id}`], 0);
    return [0, Math.max(0, rest), ...UPPER.map((id) => p[`${slot}_${id}`])];
  };
  const common = RARITIES.map((_, i) => (i === 0 ? 100 : 0));
  const sixth = RARITIES.map((r) =>
    r.id === 'w1' ? (p.bonus * (100 - p.bonus2)) / 100 : r.id === 'w2' ? (p.bonus * p.bonus2) / 100 : 0,
  );
  const perCard = (chances: number[]) => chances.map((c, i) => c / 100 / p[`n_${RARITIES[i]!.id}`]);
  // Shiny cards are in a rare pack only where cards 4 and 5 can be shiny too: that is how the published lists read.
  const inRare = RARITIES.map((_, i) => i >= FIRST_SECRET && upper('c4')[i]! + upper('c5')[i]! > 0);
  const pool = RARITIES.reduce((sum, r, i) => sum + (inRare[i] ? p[`n_${r.id}`] : 0), 0);
  return {
    rare: p.rare / 100,
    regular: [common, common, common, upper('c4'), upper('c5'), sixth].map(perCard),
    secret: inRare.map((yes) => (yes ? 1 / pool : 0)),
  };
}

/** Chance of 0, 1, 2, ... copies of one specific card in a pack. */
export function copiesPerPack(model: PackModel, rarity: number): number[] {
  const regular = model.regular.reduce((pmf, card) => convolve(pmf, [1 - card[rarity]!, card[rarity]!]), [1]);
  const secret = binomial(RARE_PACK_CARDS, model.secret[rarity]!);
  return regular.map((chance, n) => (1 - model.rare) * chance + model.rare * (secret[n] ?? 0));
}
