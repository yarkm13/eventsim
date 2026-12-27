import { compareChance, compareMean, type Comparison } from '../../../lib/compare.ts';
import { int, num } from '../../../lib/format.ts';
import type { Analysis, Outlook } from './exact.ts';
import type { SimInput, SimResult } from './simulate.ts';

export const simInput = (a: Analysis, wanted: Outlook, players: number, seed: number): SimInput => ({
  odds: a.outlooks.map((o) => a.odds[o.prize]!),
  wanted: a.outlooks.indexOf(wanted),
  prices: a.prices.slice(a.made),
  budget: a.budget,
  players,
  seed,
});

export function compare(a: Analysis, w: Outlook, s: SimResult): Comparison[] {
  const { players } = s;
  return [
    compareChance('Has it within the budget', w.budget.chance, s.withinBudget, players),
    compareChance('Gets it only on the last draw', w.lastChance, s.last, players),
    compareMean('Average number of further draws', w.meanDraws, s.meanDraws, {
      sd: w.sdDraws,
      extreme: a.left,
      players,
      format: (n) => num(n, 2),
    }),
    compareMean('Average cost until it is won, CP', w.meanCost, s.meanCost, {
      sd: w.sdCost,
      extreme: a.rest,
      players,
      format: int,
    }),
    compareMean('Average cost when stopping at the budget, CP', w.budget.meanCost, s.meanBudgetCost, {
      sd: w.budget.sdCost,
      extreme: w.budget.maxCost,
      players,
      format: int,
    }),
  ];
}
