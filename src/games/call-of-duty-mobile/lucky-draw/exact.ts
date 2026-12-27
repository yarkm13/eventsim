// Exact odds and costs of one Lucky Draw. No UI, no randomness.
// A won prize leaves the pool and the chances of the rest grow in proportion (lib/pool.ts).

import { mean, quantile, sd, sum, toCdf, valueStats } from '../../../lib/distribution.ts';
import { drawsToItem } from '../../../lib/pool.ts';
import { ODDS_KEYS, PRICE_KEYS, WON_KEYS, type Params } from './params.ts';
import { PRIZES } from './rules.ts';

/** From the player's position until one given prize is won. */
export interface Outlook {
  /** Place in PRIZES. */
  prize: number;
  name: string;
  /** Chance on the very first draw of the full pool. */
  startOdds: number;
  /** Chance on the player's next draw. */
  nextOdds: number;
  /** By number of further draws. */
  pmf: number[];
  cdf: number[];
  meanDraws: number;
  sdDraws: number;
  meanCost: number;
  sdCost: number;
  /** What half of players pay at most. */
  medianCost: number;
  /** What 9 in 10 players pay at most. */
  unluckyCost: number;
  /** Chance that it is the very last prize left in the pool. */
  lastChance: number;
  budget: BudgetPlan;
}

/** Drawing until the prize is won or the next draw no longer fits the budget. */
export interface BudgetPlan {
  chance: number;
  meanCost: number;
  sdCost: number;
  /** Spent when the prize does not come. */
  maxCost: number;
  meanDraws: number;
}

export interface Analysis {
  prices: number[];
  odds: number[];
  /** Sum of the odds as entered, in percent. */
  oddsTotal: number;
  /** Prizes won, which is also the number of draws made. */
  made: number;
  left: number;
  spent: number;
  total: number;
  /** Price of taking every remaining prize. This is the most any plan can cost. */
  rest: number;
  /** costs[n]: price of the next n draws. */
  costs: number[];
  budget: number;
  /** Further draws the budget pays for. */
  affordable: number;
  outlooks: Outlook[];
  wantedName: string;
  /** null when the player already has it. */
  wanted: Outlook | null;
}

export function analyse(p: Params): Analysis {
  const prices = PRICE_KEYS.map((k) => p[k]);
  const entered = ODDS_KEYS.map((k) => p[k]);
  const oddsTotal = sum(entered);
  const odds = entered.map((o) => o / oddsTotal);
  const pool = odds.map((_, i) => i).filter((i) => p[WON_KEYS[i]!] === 0);
  const made = odds.length - pool.length;
  const left = pool.length;
  const costs = [0];
  for (const price of prices.slice(made)) costs.push(costs.at(-1)! + price);
  const affordable = costs.filter((c) => c <= p.budget).length - 1;
  const poolOdds = sum(pool.map((i) => odds[i]!));
  const groups = pool.map((i) => ({ items: 1, weight: odds[i]! }));
  const capped = costs.map((c, n) => costs[Math.min(n, affordable)] ?? c);

  const outlooks = pool.map((prize, place): Outlook => {
    const pmf = drawsToItem(groups, place);
    const cdf = toCdf(pmf);
    const full = valueStats(pmf, costs);
    const plan = valueStats(pmf, capped);
    return {
      prize,
      name: PRIZES[prize]!.name,
      startOdds: odds[prize]!,
      nextOdds: odds[prize]! / poolOdds,
      pmf,
      cdf,
      meanDraws: mean(pmf),
      sdDraws: sd(pmf),
      meanCost: full.mean,
      sdCost: full.sd,
      medianCost: costs[quantile(cdf, 0.5)]!,
      unluckyCost: costs[quantile(cdf, 0.9)]!,
      lastChance: pmf[left]!,
      budget: {
        chance: cdf[affordable]!,
        meanCost: plan.mean,
        sdCost: plan.sd,
        maxCost: costs[affordable]!,
        meanDraws: pmf.reduce((total, chance, n) => total + chance * Math.min(n, affordable), 0),
      },
    };
  });

  const total = sum(prices);
  return {
    prices,
    odds,
    oddsTotal,
    made,
    left,
    spent: total - costs[left]!,
    total,
    rest: costs[left]!,
    costs,
    budget: p.budget,
    affordable,
    outlooks,
    wantedName: PRIZES[p.want - 1]!.name,
    wanted: outlooks.find((o) => o.prize === p.want - 1) ?? null,
  };
}
