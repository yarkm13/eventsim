import { quantile } from '../../../lib/distribution.ts';
import type { Analysis } from './exact.ts';
import type { Params } from './params.ts';
import { averageBonus, PACKS } from './rules.ts';
import type { SimInput } from './simulate.ts';

/** The published token prizes, scaled when the player changed the average. */
export function tokenPrizes(p: Params): SimInput['tokenPrizes'] {
  const odds = PACKS[p.pack]!.bonus[p.done]!;
  const scale = p.bonus / averageBonus(odds);
  return odds.tokens.map(([amount, percent]) => ({ amount: amount * scale, chance: percent / 100 }));
}

export function simInput(a: Analysis, p: Params): SimInput {
  const stop = new Uint8Array((a.missing + 1) * (a.want + 1));
  for (let k = 1; k <= a.missing; k++) {
    for (let w = 1; w <= Math.min(k, a.want); w++) stop[k * (a.want + 1) + w] = a.cheapest.stop(k, w) ? 1 : 0;
  }
  return {
    missing: a.missing,
    want: a.want,
    price: a.rules.price,
    direct: a.rules.direct,
    cardChance: a.rules.cardChance,
    tokenPrizes: tokenPrizes(p),
    stop,
    within: quantile(a.packsCdf, 0.5),
    players: p.players,
    seed: p.seed,
  };
}
