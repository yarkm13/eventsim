// How many packs until every wanted item has turned up. Draws with replacement, independent of each other.
// Exact for any number of packs at the same cost, by inclusion and exclusion, where collection.ts walks pack by pack.

import type { CollectionRules } from './collection.ts';

export interface Coverage {
  /** Chance that every wanted item has turned up after n packs. */
  chanceAll: (packs: number) => number;
  /** Chance that at least one wanted item has turned up after n packs. */
  chanceAny: (packs: number) => number;
  /** Average number of packs until all are there; null if that can never happen. */
  meanAll: number | null;
  /** Average number of packs until the first one; null if that can never happen. */
  meanAny: number | null;
}

/**
 * The number of terms is the product of (missing + 1) over the tiers. Terms of opposite sign cancel, so keep the
 * total number of missing items below about 20.
 */
export function coverage({ tiers, pack, missing = tiers }: CollectionRules): Coverage {
  // Each term: a group of wanted items, j[t] from tier t. A pack avoids all of them with chance exp(-rate).
  const terms: { weight: number; rate: number }[] = [];
  const j = missing.map(() => 0);
  const visit = (tier: number, weight: number): void => {
    if (tier < missing.length) {
      let ways = weight;
      for (let n = 0; n <= missing[tier]!; n++) {
        j[tier] = n;
        visit(tier + 1, ways);
        ways = (-ways * (missing[tier]! - n)) / (n + 1);
      }
      j[tier] = 0;
      return;
    }
    let rate = 0;
    for (const s of pack) {
      const hit = j.reduce((sum, n, t) => sum + (n * (s.chances[t] ?? 0)) / Math.max(1, tiers[t]!), 0);
      if (s.draws > 0) rate -= s.draws * Math.log1p(-Math.min(1, hit));
    }
    terms.push({ weight, rate });
  };
  visit(0, 1);

  // The first term is the empty group, the last one holds every wanted item.
  const groups = terms.slice(1);
  const any = groups.at(-1)?.rate ?? Infinity;
  const inOnePack = (rate: number) => -Math.expm1(-rate);
  const clamp = (p: number) => Math.min(1, Math.max(0, p));
  return {
    chanceAll: (packs) =>
      packs <= 0
        ? groups.length === 0 ? 1 : 0
        : clamp(groups.reduce((sum, g) => sum + g.weight * Math.exp(-g.rate * packs), 1)),
    chanceAny: (packs) => (groups.length === 0 ? 1 : packs <= 0 ? 0 : inOnePack(any * packs)),
    meanAll: groups.some((g) => g.rate === 0) ? null : groups.reduce((sum, g) => sum - g.weight / inOnePack(g.rate), 0),
    meanAny: groups.length === 0 ? 0 : any === 0 ? null : 1 / inOnePack(any),
  };
}
