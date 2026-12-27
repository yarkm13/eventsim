// Everything the page shows, for one position of the player. Coins in millions.

import { expectedNew, type PackSlot } from '../../../lib/collection.ts';
import { coverage } from '../../../lib/coverage.ts';
import { firstReaching, sum } from '../../../lib/distribution.ts';
import { chestSlots } from './chest.ts';
import { availableOf, missingOf, oddsOf, pricesOf, type Params } from './params.ts';
import { cheapestPlan, type Plan } from './plan.ts';
import { BOOM, CHESTS, EXAMPLE_PRICES, GOLD } from './rules.ts';

export interface Goal {
  meanChests: number;
  meanCoins: number;
  /** Chests that are enough for 5 and for 9 in 10 players. */
  half: number;
  most: number;
  mostCoins: number;
}

export interface ChestResult {
  id: number;
  name: string;
  cards: number;
  price: number;
  pack: PackSlot[];
  /** Chance that one chest holds at least one wanted card. */
  hit: number;
  /** Price divided by the average number of new wanted cards in the next chest; null when there can be none. */
  coinsPerCard: number | null;
  /** The next wanted card, and all of them, buying only this chest; null when that can never happen. */
  next: Goal | null;
  all: Goal | null;
  /** Bought with the player's coins. */
  affordable: number;
  affordableNext: number;
  affordableAll: number;
  chanceAll: (chests: number) => number;
  chanceNext: (chests: number) => number;
}

export interface Analysis {
  /** Cards still missing after the trades, without those that no chest contains. By tier. */
  wanted: number[];
  total: number;
  /** What the expected trades are used for, by tier. */
  traded: number[];
  /** Missing cards that no chest contains under the current odds. By tier. */
  unobtainable: number[];
  available: number[];
  coins: number;
  boom: boolean;
  examplePrices: boolean;
  chests: ChestResult[];
  plan: Plan;
  start: number;
  /** Best chest to buy now. Null when nothing is wanted. */
  best: ChestResult | null;
  /** Cheapest chest for all wanted cards without ever switching. Null when no single chest has them all. */
  single: ChestResult | null;
  /** Average cost of all wanted cards, switching chests whenever that is cheaper. */
  planCoins: number;
  /** The same with Card Boom the other way round, and with one card less to find. */
  otherBoomCoins: number;
  /** Null when only gold cards are left, which cannot be traded on a normal day. */
  afterTrade: { tier: number; coins: number } | null;
  afterJoker: { tier: number; coins: number } | null;
  /** Average coins for one missing card of each tier, by chest; null when the chest cannot have it. */
  byTier: (number | null)[][];
}


export function packsOf(p: Params, boom: boolean): PackSlot[][] {
  return oddsOf(p).map((odds, c) => {
    const { cards } = CHESTS[c]!;
    return chestSlots(odds, cards, boom ? cards * BOOM - cards : 0);
  });
}

export function analyse(p: Params): Analysis {
  const available = availableOf(p);
  const prices = pricesOf(p);
  const missing = missingOf(p);
  const boom = p.boom === 1;
  const packs = packsOf(p, boom);
  const obtainable = available.map((_, t) => packs.some((pack) => pack.some((s) => s.draws > 0 && s.chances[t]! > 0)));

  // Trades go first to cards that no chest contains, then to the ones that save the most coins.
  let trades = p.trades;
  const unobtainable = missing.map((m, t) => {
    if (obtainable[t]) return 0;
    const used = t === GOLD ? 0 : Math.min(trades, m);
    trades -= used;
    return m - used;
  });
  const listed = missing.map((m, t) => (obtainable[t] ? m : 0));
  const offers = prices.map((price, c) => ({ price, pack: packs[c]! }));
  const plan = cheapestPlan(available, listed, offers);
  const wanted = bestAfter(plan, listed, trades, GOLD);
  const traded = missing.map((m, t) => m - unobtainable[t]! - wanted[t]!);
  const total = sum(wanted);
  const start = plan.indexOf(wanted);

  const chests = packs.map((pack, c): ChestResult => {
    const price = prices[c]!;
    const rules = { tiers: available, pack, missing: wanted };
    const cover = coverage(rules);
    const fresh = sum(expectedNew(rules, 1));
    const affordable = Math.floor(p.coins / price + 1e-9);
    const goal = (mean: number | null, chanceAt: (n: number) => number): Goal | null => {
      if (mean === null || total === 0) return null;
      const most = firstReaching(chanceAt, 0.9);
      return {
        meanChests: mean,
        meanCoins: mean * price,
        half: firstReaching(chanceAt, 0.5),
        most,
        mostCoins: most * price,
      };
    };
    return {
      id: c,
      name: CHESTS[c]!.name,
      cards: sum(pack.map((s) => s.draws)),
      price,
      pack,
      hit: cover.chanceAny(1),
      coinsPerCard: fresh > 0 ? price / fresh : null,
      next: goal(cover.meanAny, cover.chanceAny),
      all: goal(cover.meanAll, cover.chanceAll),
      affordable,
      affordableNext: cover.chanceAny(affordable),
      affordableAll: cover.chanceAll(affordable),
      chanceAll: cover.chanceAll,
      chanceNext: cover.chanceAny,
    };
  });

  const otherPlan = cheapestPlan(available, wanted, packsOf(p, !boom).map((pack, c) => ({ price: prices[c]!, pack })));
  const oneLess = (tiers: number) => {
    const after = bestAfter(plan, wanted, 1, tiers);
    const tier = after.findIndex((n, t) => n < wanted[t]!);
    return tier === -1 ? null : { tier, coins: plan.cost[plan.indexOf(after)]! };
  };
  return {
    wanted,
    total,
    traded,
    unobtainable,
    available,
    coins: p.coins,
    boom,
    examplePrices: prices.every((price, c) => price === EXAMPLE_PRICES[c]),
    chests,
    plan,
    start,
    best: total === 0 ? null : chests[plan.offer[start]!]!,
    single: chests.reduce<ChestResult | null>(
      (a, b) => (b.all && (!a?.all || b.all.meanCoins < a.all.meanCoins) ? b : a),
      null,
    ),
    planCoins: plan.cost[start]!,
    otherBoomCoins: otherPlan.cost[otherPlan.indexOf(wanted)]!,
    afterTrade: oneLess(GOLD),
    afterJoker: oneLess(GOLD + 1),
    byTier: available.map((n, t) =>
      packs.map((pack, c) => {
        const mean = coverage({ tiers: available, pack, missing: available.map((_, i) => (i === t ? 1 : 0)) }).meanAll;
        return n > 0 && mean !== null ? mean * prices[c]! : null;
      }),
    ),
  };
}

/** What is left after removing up to `count` cards from the first `tiers` tiers, in the way that saves the most coins. */
function bestAfter(plan: Plan, missing: readonly number[], count: number, tiers: number): number[] {
  let best: number[] = [];
  let bestCost = Infinity;
  const remove = Math.min(count, sum(missing.slice(0, tiers)));
  const visit = (tier: number, toRemove: number, left: number[]) => {
    if (tier === tiers) {
      const after = [...left, ...missing.slice(tiers)];
      const cost = plan.cost[plan.indexOf(after)]!;
      if (toRemove === 0 && cost < bestCost) [best, bestCost] = [after, cost];
      return;
    }
    for (let n = 0; n <= Math.min(toRemove, missing[tier]!); n++) visit(tier + 1, toRemove - n, [...left, missing[tier]! - n]);
  };
  visit(0, remove, []);
  return best;
}
