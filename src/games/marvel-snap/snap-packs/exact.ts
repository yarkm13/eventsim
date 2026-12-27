// The maths, exact under the assumptions on the page. A pack gives one missing card, every missing card
// equally likely, and then ROLLS bonus rolls that each give one more missing card with a small chance.
// Before every pack the player may stop and buy the wanted cards that are still missing directly.

import { quantile, toCdf } from '../../../lib/distribution.ts';
import type { Params } from './params.ts';
import { ROLLS } from './rules.ts';

export interface Rules {
  price: number;
  direct: number;
  /** Chance of one more card of the pool, per bonus roll, 0 to 1. */
  cardChance: number;
  /** Average tokens a pack gives back. */
  bonusTokens: number;
  /** Worth in tokens of a card the player did not want. */
  value: number;
}

/** Averages from a position until all wanted cards are owned. */
export interface Averages {
  packs: number;
  /** Cards received that the player did not want. */
  others: number;
  /** Cards bought directly. */
  bought: number;
}

const QUANTITIES = ['packs', 'others', 'bought'] as const;
type Table = Record<keyof Averages, Float64Array>;

/** Averages for every position up to `size` missing cards. */
export interface Solution {
  at: (missing: number, want: number) => Averages;
  /** True where buying the rest directly is at least as good as another pack. */
  stop: (missing: number, want: number) => boolean;
}

/** Tokens paid after bonus tokens, minus the worth of the other cards. */
export const netCost = (r: Rules, a: Averages): number =>
  a.packs * (r.price - r.bonusTokens) + a.bought * r.direct - a.others * r.value;

/** With `mayStop` the player follows the cheapest plan, otherwise only packs are opened. */
export function solve(rules: Rules, size: number, mayStop: boolean): Solution {
  const width = size + 1;
  const table = (): Table => ({
    packs: new Float64Array(width * width),
    others: new Float64Array(width * width),
    bought: new Float64Array(width * width),
  });
  // stages[0] is before a pack; stages[r] has r bonus rolls still to come.
  const stages = Array.from({ length: ROLLS + 1 }, table);
  const settled = stages[0]!;
  const stops = new Uint8Array(width * width);
  const q = rules.cardChance;

  for (let k = 1; k <= size; k++) {
    for (let w = 0; w <= k; w++) {
      const here = k * width + w;
      const wanted = here - width - 1;
      const other = here - width;
      const hit = w / k;
      /** Average of one quantity after receiving one card. */
      const card = (t: Table, key: keyof Averages) =>
        (w > 0 ? hit * t[key][wanted]! : 0) + (w < k ? (1 - hit) * (t[key][other]! + (key === 'others' ? 1 : 0)) : 0);

      if (w > 0) {
        const first = stages[ROLLS]!;
        const open: Averages = { packs: 1 + card(first, 'packs'), others: card(first, 'others'), bought: card(first, 'bought') };
        const stop = netCost(rules, open) >= w * rules.direct - 1e-9;
        stops[here] = stop ? 1 : 0;
        const next = mayStop && stop ? { packs: 0, others: 0, bought: w } : open;
        for (const key of QUANTITIES) settled[key][here] = next[key];
      }
      for (let r = 1; r <= ROLLS; r++) {
        const after = stages[r - 1]!;
        for (const key of QUANTITIES) stages[r]![key][here] = (1 - q) * after[key][here]! + q * card(after, key);
      }
    }
  }
  return {
    at: (k, w) => ({
      packs: settled.packs[k * width + w]!,
      others: settled.others[k * width + w]!,
      bought: settled.bought[k * width + w]!,
    }),
    stop: (k, w) => stops[k * width + w] === 1,
  };
}

/** One way it can end. */
export interface Ending {
  packs: number;
  bought: number;
  chance: number;
}

/** Every possible ending with its chance. `stop` tells where the player buys the rest directly. */
export function endings(cardChance: number, missing: number, want: number, stop: (missing: number, want: number) => boolean): Ending[] {
  const width = want + 1;
  const others = missing - want;
  // Chance of each position, by unwanted and wanted cards still missing.
  const at = new Float64Array((others + 1) * width);
  at[at.length - 1] = 1;
  // Only positions with this many cards missing are possible, which saves most of the work.
  let fewest = missing;
  let most = missing;
  const receive = (chance: number) => {
    fewest = Math.max(0, fewest - 1);
    // Cards only move the position to a lower index, so one pass in rising order is safe.
    for (let o = 0; o <= others; o++) {
      for (let w = Math.max(0, fewest - o); w <= Math.min(want, most - o); w++) {
        const here = o * width + w;
        const moving = at[here]! * chance;
        if (moving === 0 || o + w === 0) continue;
        at[here]! -= moving;
        if (w > 0) at[here - 1]! += (moving * w) / (o + w);
        if (o > 0) at[here - width]! += (moving * o) / (o + w);
      }
    }
  };
  const out: Ending[] = [];
  for (let packs = 0; packs <= missing; packs++) {
    for (let w = 0; w <= want; w++) {
      let chance = 0;
      for (let o = 0; o <= others; o++) {
        const here = o * width + w;
        if (at[here]! > 0 && (w === 0 || stop(o + w, w))) {
          chance += at[here]!;
          at[here] = 0;
        }
      }
      if (chance > 0) out.push({ packs, bought: w, chance });
    }
    receive(1);
    most = Math.max(0, most - 1);
    for (let r = 0; r < ROLLS; r++) receive(cardChance);
  }
  return out;
}

export interface Plan extends Averages {
  /** Average tokens paid, after bonus tokens. */
  cost: number;
  /** Tokens paid without counting bonus tokens: average, spread, half of players at most, 9 in 10 at most, worst luck. */
  gross: number;
  sdGross: number;
  median: number;
  unlucky: number;
  worst: number;
}

function plan(rules: Rules, averages: Averages, ends: Ending[]): Plan {
  const spend = ends
    .map((e) => ({ tokens: e.packs * rules.price + e.bought * rules.direct, chance: e.chance }))
    .sort((a, b) => a.tokens - b.tokens);
  const cdf = toCdf(spend.map((s) => s.chance));
  const gross = averages.packs * rules.price + averages.bought * rules.direct;
  return {
    ...averages,
    cost: gross - averages.packs * rules.bonusTokens,
    gross,
    sdGross: Math.sqrt(spend.reduce((sum, s) => sum + s.chance * (s.tokens - gross) ** 2, 0)),
    median: spend[quantile(cdf, 0.5)]!.tokens,
    unlucky: spend[quantile(cdf, 0.9)]!.tokens,
    worst: spend.at(-1)!.tokens,
  };
}

export interface Analysis {
  rules: Rules;
  missing: number;
  want: number;
  /** Largest pool covered by the two solutions. */
  size: number;
  onlyPacks: Solution;
  cheapest: Solution;
  direct: Plan;
  packs: Plan;
  best: Plan;
  /** The cheapest plan is to buy everything directly at once. */
  buyNow: boolean;
  /** Chance that the cheapest plan ends with buying a card directly. */
  switchChance: number;
  /** packsCdf[n]: chance to own all wanted cards after n packs. */
  packsCdf: number[];
  /** Most missing cards with which a pack is the better next step for this many wanted cards; 0 if never. */
  mostMissing: number;
  /** What each unwanted card must be worth for packs to cost the same as buying directly; null without unwanted cards. */
  evenValue: number | null;
}

/** Unwanted cards shown in the chart: always enough to see the break-even, and the player's own if they fit. */
export const chartOthers = (missing: number, want: number): number => Math.max(10, Math.min(60, missing - want));

export function analyse(p: Params): Analysis {
  const rules: Rules = {
    price: p.price,
    direct: p.direct,
    cardChance: p.chance / 100,
    bonusTokens: p.bonus,
    value: p.value,
  };
  const { missing, want } = p;
  const size = Math.max(missing, want + chartOthers(missing, want));
  const onlyPacks = solve(rules, size, false);
  const cheapest = solve(rules, size, true);

  const packEnds = endings(rules.cardChance, missing, want, () => false);
  const packsPmf = new Array<number>(missing + 1).fill(0);
  for (const e of packEnds) packsPmf[e.packs]! += e.chance;
  const bestEnds = endings(rules.cardChance, missing, want, cheapest.stop);

  const packs = plan(rules, onlyPacks.at(missing, want), packEnds);
  const direct = plan(rules, { packs: 0, others: 0, bought: want }, [{ packs: 0, bought: want, chance: 1 }]);
  let mostMissing = size;
  while (mostMissing >= want && cheapest.stop(mostMissing, want)) mostMissing--;

  return {
    rules,
    missing,
    want,
    size,
    onlyPacks,
    cheapest,
    direct,
    packs,
    best: plan(rules, cheapest.at(missing, want), bestEnds),
    buyNow: cheapest.stop(missing, want),
    switchChance: bestEnds.reduce((sum, e) => sum + (e.bought > 0 ? e.chance : 0), 0),
    packsCdf: toCdf(packsPmf),
    mostMissing: mostMissing < want ? 0 : mostMissing,
    evenValue: packs.others > 0 ? (packs.cost - direct.cost) / packs.others : null,
  };
}

/** Fewest wanted cards among `missing` with which a pack is the better next step; null if there is no such number. */
export function fewestWanted(a: Analysis, missing: number): number | null {
  for (let w = 1; w <= missing; w++) if (!a.cheapest.stop(missing, w)) return w;
  return null;
}
