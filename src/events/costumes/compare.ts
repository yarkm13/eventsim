import { dec, int, pct, signed } from '../../lib/format.ts';
import type { Analysis } from './exact.ts';
import type { SimResult } from './simulate.ts';

export interface Comparison {
  label: string;
  exact: string;
  simulated: string;
  agrees: boolean;
}

/**
 * Four standard errors, plus the effect of one single player for very rare outcomes:
 * wide enough that honest runs practically never fail, narrow enough to expose a wrong formula.
 */
function agrees(exact: number, simulated: number, sd: number, onePlayer: number, players: number): boolean {
  return Math.abs(exact - simulated) <= (4 * sd) / Math.sqrt(players) + onePlayer / players + 1e-6;
}

export function compare(a: Analysis, s: SimResult): Comparison[] {
  const chance = (label: string, exact: number, simulated: number): Comparison => ({
    label,
    exact: pct(exact),
    simulated: pct(simulated),
    agrees: agrees(exact, simulated, Math.sqrt(Math.max(0, exact * (1 - exact))), 1, s.players),
  });
  const { plan, rules, risk } = a;
  const bill = Math.max(risk.spendHigh, rules.price, rules.bundlePrice);
  return [
    chance('Finished free by the last day', a.freeChance, s.freeChance),
    {
      label: 'Average day of a free finish',
      exact: dec(a.meanDay),
      simulated: dec(s.meanDay),
      agrees: agrees(a.meanDay, s.meanDay, a.sdDay, a.worstDay, s.players),
    },
    chance('Finished when buying as advised', plan.finish, s.finish),
    {
      label: 'Average spend, gems',
      exact: int(plan.spend),
      simulated: int(s.spend),
      agrees: agrees(plan.spend, s.spend, plan.sdSpend, bill, s.players),
    },
    {
      label: 'Average net result, gems',
      exact: signed(plan.net),
      simulated: signed(s.net),
      agrees: agrees(plan.net, s.net, plan.sdNet, rules.prize + bill, s.players),
    },
  ];
}
