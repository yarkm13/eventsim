import { compareChance, compareMean, type Comparison } from '../../../lib/compare.ts';
import { dec, int, signed } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';
import type { SimResult } from './simulate.ts';

export function compare(a: Analysis, s: SimResult): Comparison[] {
  const { plan, rules, risk } = a;
  const { players } = s;
  const bill = Math.max(risk.spendHigh, rules.price, rules.bundlePrice);
  return [
    compareChance('Finished free by the last day', a.freeChance, s.freeChance, players),
    compareMean('Average day of a free finish', a.meanDay, s.meanDay, {
      sd: a.sdDay,
      extreme: a.worstDay,
      players,
      format: dec,
    }),
    compareChance('Finished when buying as advised', plan.finish, s.finish, players),
    compareMean('Average spend, gems', plan.spend, s.spend, { sd: plan.sdSpend, extreme: bill, players, format: int }),
    compareMean('Average net result, gems', plan.net, s.net, {
      sd: plan.sdNet,
      extreme: rules.prize + bill,
      players,
      format: signed,
    }),
  ];
}
