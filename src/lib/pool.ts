// Draws without replacement: every prize won leaves the pool. Exact.
// Games fill the gap in two ways: the chances of all remaining prizes grow in proportion (drawsToItem),
// or the tiers keep their chances and only the items inside a tier share more (drawsToTierItem).

/** Prizes with the same chance. */
export interface PoolGroup {
  items: number;
  /** Weight of each single item. If a game publishes a chance for the whole tier, divide it by the number of items. */
  weight: number;
}

/**
 * PMF of the draw on which one given item of `groups[target]` appears: pmf[n] is the chance of draw n exactly.
 * toCdf gives the chance to have it by draw n, mean the expected draws.
 *
 * Memory and time grow with the product of (items + 1) over all groups, so put equal items into one group:
 * 40 items in 4 groups are instant, 20 items in 20 groups (a million states) take a moment.
 */
export function drawsToItem(groups: readonly PoolGroup[], target: number): number[] {
  const wanted = groups[target]!.weight;
  const others = groups.map((g, i) => ({ ...g, items: i === target ? g.items - 1 : g.items }));
  const pmf = new Array<number>(others.reduce((sum, g) => sum + g.items, 0) + 2).fill(0);
  if (wanted <= 0) return pmf;

  const strides: number[] = [];
  let states = 1;
  for (const g of others) {
    strides.push(states);
    states *= g.items + 1;
  }
  // A state is how many of each group are gone while the wanted item is still there. Drawing raises the index.
  const at = new Float64Array(states);
  const gone = others.map(() => 0);
  at[0] = 1;
  for (let state = 0; state < states; state++) {
    let drawn = 0;
    let weight = wanted;
    others.forEach((g, i) => {
      drawn += gone[i]!;
      weight += (g.items - gone[i]!) * g.weight;
    });
    const chance = at[state]! / weight;
    pmf[drawn + 1]! += chance * wanted;
    others.forEach((g, i) => {
      if (gone[i]! < g.items) at[state + strides[i]!]! += chance * (g.items - gone[i]!) * g.weight;
    });
    for (let i = 0; i < gone.length && ++gone[i]! > others[i]!.items; i++) gone[i] = 0;
  }
  return pmf;
}

/** For pools where the tier is drawn first, by fixed chances, and then one of its remaining items, all equally likely. */
export interface PoolTier {
  /** Items still in the pool. */
  items: number;
  /** Chance of the tier, on any scale. Once a tier is empty, the others share its chance in proportion. */
  chance: number;
}

/**
 * For every tier, the PMF of the draw on which one given item of it appears: pmfs[tier][n] is the chance of
 * draw n exactly. All zeros for a tier without items. Every tier with items needs a chance above 0.
 *
 * Items of a tier are interchangeable, so one of them appears on draw n with the tier's chance to be drawn
 * then, divided by its items. Time grows with the product of (items + 1) over all tiers.
 */
export function drawsToTierItem(tiers: readonly PoolTier[]): number[][] {
  const total = tiers.reduce((sum, t) => sum + t.items, 0);
  const pmfs = tiers.map(() => new Array<number>(total + 1).fill(0));
  const strides: number[] = [];
  let states = 1;
  for (const t of tiers) {
    strides.push(states);
    states *= t.items + 1;
  }
  // A state is how many of each tier are drawn. Drawing raises the index, so one pass is enough.
  const at = new Float64Array(states);
  const drawn = tiers.map(() => 0);
  at[0] = 1;
  for (let state = 0; state < states; state++) {
    let n = 1;
    let open = 0;
    for (let i = 0; i < tiers.length; i++) {
      n += drawn[i]!;
      if (drawn[i]! < tiers[i]!.items) open += tiers[i]!.chance;
    }
    for (let i = 0; i < tiers.length; i++) {
      const { items, chance } = tiers[i]!;
      if (drawn[i]! >= items) continue;
      const p = (at[state]! * chance) / open;
      at[state + strides[i]!]! += p;
      pmfs[i]![n]! += p / items;
    }
    for (let i = 0; i < tiers.length && ++drawn[i]! > tiers[i]!.items; i++) drawn[i] = 0;
  }
  return pmfs;
}

/** Total price of the first `draws` draws. `prices[0]` is the first draw; later draws than listed cost the last price. */
export function costOfDraws(prices: readonly number[], draws: number): number {
  let sum = 0;
  for (let i = 0; i < draws; i++) sum += prices[Math.min(i, prices.length - 1)] ?? 0;
  return sum;
}

/** Average total price when drawing stops at the draw described by `pmf`, for example from drawsToItem. */
export function expectedCost(pmf: readonly number[], prices: readonly number[]): number {
  let cost = 0;
  let sum = 0;
  pmf.forEach((p, n) => {
    if (n > 0) cost += prices[Math.min(n, prices.length) - 1] ?? 0;
    sum += p * cost;
  });
  return sum;
}
