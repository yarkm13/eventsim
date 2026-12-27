// Filling a collection from packs, with replacement: a draw first picks a tier, then one of
// its items, all equally likely. Every draw is independent, so two equal items in one pack are possible.

/** Draws of a pack that share the same chances. A guaranteed card is a slot of its own with other chances. */
export interface PackSlot {
  draws: number;
  /** Chance of each tier per draw. May add up to less than 1: the rest is something outside the collection. */
  chances: readonly number[];
}

export interface CollectionRules {
  /** Number of different items in each tier. */
  tiers: readonly number[];
  pack: readonly PackSlot[];
  /** Items of each tier not owned yet. Default: all of them. */
  missing?: readonly number[];
}

/** Average number of items of each tier still missing after `packs` packs. Exact. */
export function expectedMissing({ tiers, pack, missing = tiers }: CollectionRules, packs: number): number[] {
  return tiers.map((items, t) =>
    pack.reduce((left, s) => left * (1 - (s.chances[t] ?? 0) / Math.max(1, items)) ** (s.draws * packs), missing[t]!),
  );
}

/**
 * Standard deviation of the total number of items still missing after `packs` packs. Exact, from the chance
 * that two given items are both still missing, for each pair of tiers.
 */
export function sdMissing({ tiers, pack, missing = tiers }: CollectionRules, packs: number): number {
  const perItem = pack.map((s) => ({ draws: s.draws * packs, chances: tiers.map((n, t) => (s.chances[t] ?? 0) / Math.max(1, n)) }));
  const absent = (a: number, b: number | null) =>
    perItem.reduce((left, s) => left * Math.max(0, 1 - s.chances[a]! - (b === null ? 0 : s.chances[b]!)) ** s.draws, 1);
  const single = tiers.map((_, t) => absent(t, null));
  let variance = 0;
  tiers.forEach((_, a) => {
    variance += missing[a]! * single[a]! * (1 - single[a]!);
    tiers.forEach((_, b) => {
      const pairs = missing[a]! * (missing[b]! - (a === b ? 1 : 0));
      if (pairs > 0) variance += pairs * (absent(a, b) - single[a]! * single[b]!);
    });
  });
  return Math.sqrt(Math.max(0, variance));
}

/** Average number of new items of each tier in the next `packs` packs. Exact. */
export function expectedNew(rules: CollectionRules, packs: number): number[] {
  return expectedMissing(rules, packs).map((left, t) => (rules.missing ?? rules.tiers)[t]! - left);
}

/** Chance that tier `tier` is complete after k packs, for k = 0 to `maxPacks`. Exact. */
export function tierCompletion(rules: CollectionRules, tier: number, maxPacks: number): number[] {
  return jointCompletion(rules, [tier], maxPacks);
}

/** Largest number of steps for an exact joint calculation: well under a second on a phone. */
const MAX_WORK = 30_000_000;

/**
 * Chance that every tier is complete after k packs, for k = 0 to `maxPacks`.
 *
 * Exact while the product of (missing + 1) over the tiers, times draws, stays moderate (`exact: true`): for example
 * four tiers with 8 missing items each and 500 draws. Beyond that the tiers are treated as independent.
 * They are not quite: a draw spent on one tier is lost for the others, so the approximation is slightly too high.
 */
export function setCompletion(rules: CollectionRules, maxPacks: number): { cdf: number[]; exact: boolean } {
  const { tiers, pack, missing = tiers } = rules;
  const open = tiers.map((_, t) => t).filter((t) => missing[t]! > 0);
  const states = open.reduce((product, t) => product * (missing[t]! + 1), 1);
  const draws = pack.reduce((sum, s) => sum + s.draws, 0) * maxPacks;
  // Nothing drawn means nothing changes. It also means no work at all, which would let any number of
  // states through the limit below, and with it an array too large to allocate.
  if (draws === 0) return { cdf: new Array<number>(maxPacks + 1).fill(open.length === 0 ? 1 : 0), exact: true };
  if (states * draws * open.length <= MAX_WORK) return { cdf: jointCompletion(rules, open, maxPacks), exact: true };
  const each = open.map((t) => tierCompletion(rules, t, maxPacks));
  return {
    cdf: Array.from({ length: maxPacks + 1 }, (_, k) => each.reduce((product, cdf) => product * cdf[k]!, 1)),
    exact: false,
  };
}

/** Markov chain over the missing items of the given tiers. */
function jointCompletion(rules: CollectionRules, chosen: readonly number[], maxPacks: number): number[] {
  const { tiers, pack, missing = tiers } = rules;
  const start = chosen.map((t) => missing[t]!);
  const strides: number[] = [];
  let states = 1;
  for (const m of start) {
    strides.push(states);
    states *= m + 1;
  }
  const at = new Float64Array(states);
  at[states - 1] = 1;

  const drawOnce = (perItem: readonly number[]) => {
    const left = start.map(() => 0);
    // Upwards and in place: a state only receives from states with more missing items, which come later.
    for (let state = 0; state < states; state++) {
      let stay = 1;
      let arriving = 0;
      for (let i = 0; i < left.length; i++) {
        stay -= left[i]! * perItem[i]!;
        if (left[i]! < start[i]!) arriving += at[state + strides[i]!]! * (left[i]! + 1) * perItem[i]!;
      }
      at[state] = at[state]! * Math.max(0, stay) + arriving;
      for (let i = 0; i < left.length && ++left[i]! > start[i]!; i++) left[i] = 0;
    }
  };

  const slots = pack.map((s) => ({
    draws: s.draws,
    perItem: chosen.map((t) => (s.chances[t] ?? 0) / Math.max(1, tiers[t]!)),
  }));
  const cdf = [at[0]!];
  for (let k = 1; k <= maxPacks; k++) {
    for (const s of slots) for (let n = 0; n < s.draws; n++) drawOnce(s.perItem);
    cdf.push(Math.min(1, at[0]!));
  }
  return cdf;
}
