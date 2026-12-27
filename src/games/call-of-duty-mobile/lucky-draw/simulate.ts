// Plays the draw prize by prize, with none of the maths in exact.ts.

import { pickWeighted, playerRandom } from '../../../lib/random.ts';

export interface SimInput {
  /** Odds of the prizes still in the pool. */
  odds: number[];
  /** Place of the wanted prize in `odds`. */
  wanted: number;
  /** Prices of the draws still to come, in order. */
  prices: number[];
  budget: number;
  players: number;
  seed: number;
}

export interface SimResult {
  players: number;
  meanDraws: number;
  meanCost: number;
  /** Got it on the very last draw. */
  last: number;
  /** Got it before the budget ran out, and what was spent on average until then. */
  withinBudget: number;
  meanBudgetCost: number;
}

export function simulate({ odds, wanted, prices, budget, players, seed }: SimInput): SimResult {
  const sum = { draws: 0, cost: 0, last: 0, within: 0, budgetCost: 0 };
  for (let player = 1; player <= players; player++) {
    const random = playerRandom(seed, player);
    const pool = [...odds];
    let cost = 0;
    let budgetCost = 0;
    let stopped = false;
    for (const [draw, price] of prices.entries()) {
      cost += price;
      if (cost > budget) stopped = true;
      if (!stopped) budgetCost = cost;
      const won = pickWeighted(random, pool);
      pool[won] = 0;
      if (won !== wanted) continue;
      sum.draws += draw + 1;
      if (draw === prices.length - 1) sum.last++;
      if (!stopped) sum.within++;
      break;
    }
    sum.cost += cost;
    sum.budgetCost += budgetCost;
  }
  return {
    players,
    meanDraws: sum.draws / players,
    meanCost: sum.cost / players,
    last: sum.last / players,
    withinBudget: sum.within / players,
    meanBudgetCost: sum.budgetCost / players,
  };
}
