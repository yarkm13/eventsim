import { int, pct, plural } from '../../../lib/format.ts';
import { chanceByPeriod, periodsToSave } from '../../../lib/saving.ts';
import { fewestWanted, netCost, type Analysis, type Plan } from './exact.ts';

export interface Advice {
  headline: string;
  details: string[];
}

/** Differences below this share of the direct price are called small. */
const CLOSE = 0.03;

/** The answer in plain words. Every number comes from the analysis. */
export function advise(a: Analysis, held: number, income: number): Advice {
  return a.buyNow ? adviseDirect(a, held, income) : advisePacks(a);
}

const cards = (n: number) => (n === 1 ? 'the card' : `the ${int(n)} cards`);
const them = (n: number) => (n === 1 ? 'it' : 'them');
/** The unlucky case in words; when it is also the worst case, that says more. */
const risk = ({ unlucky, worst }: Plan) =>
  unlucky >= worst ? `never more than ${int(worst)}` : `1 player in 10 pays ${int(unlucky)} or more`;

function adviseDirect(a: Analysis, held: number, income: number): Advice {
  const { want, direct, packs } = a;
  return {
    headline: `If you want ${cards(want)}, buy ${them(want)} directly instead of opening packs.`,
    details: [
      `Directly costs ${int(direct.cost)} tokens. Opening packs until you have ${them(want)} costs ${int(packs.cost)} on average, and ${risk(packs)}.`,
      breakEven(a),
      ...byThen(a, held, income),
    ],
  };
}

function advisePacks(a: Analysis): Advice {
  const { want, missing, rules, direct, best } = a;
  const saved = netCost(rules, direct) - netCost(rules, best);
  const after = rules.value > 0 ? ' after counting the worth of the other cards' : '';
  const compared = `Directly costs ${int(direct.cost)} tokens. This plan costs ${int(best.cost)} on average, and ${risk(best)}.`;
  const small =
    saved < CLOSE * direct.cost
      ? [`The two are nearly equal: packs save only ${int(saved)} tokens on average${after}. Buying directly avoids the risk.`]
      : [];
  if (want === missing) {
    return {
      headline: want === 1 ? 'Open a pack. It is certain to hold the card you want.' : 'Open packs. Every card you can get is one you want.',
      details: [compared, ...small],
    };
  }
  return a.switchChance > 1e-9
    ? {
        headline: `Open one pack at a time, and buy the rest directly once packs stop being worth it.`,
        details: [
          compared,
          `Enter your new position after every pack: ${pct(a.switchChance)} of players who follow this end by buying directly.`,
          ...small,
        ],
      }
    : {
        headline: `Open packs until you have ${want === 1 ? 'the card' : `all ${int(want)} cards`}.`,
        details: [compared, ...small],
      };
}

function breakEven(a: Analysis): string {
  const { want, mostMissing, missing } = a;
  if (mostMissing === 0) return `At these prices a pack is never the better step for ${plural(want, 'wanted card')}.`;
  const fewest = fewestWanted(a, missing);
  const unless =
    fewest === null ? '' : `, or if you want ${fewest === missing ? 'all' : `at least ${int(fewest)}`} of the ${int(missing)} cards you miss`;
  const when =
    mostMissing > want
      ? `with ${int(mostMissing)} missing cards or fewer in this pack`
      : want === 1
        ? 'when it is the last card you miss in this pack'
        : `when the ${int(want)} cards you want are the only ones you miss in this pack`;
  return `Packs only become the better step ${when}${unless}.`;
}

/** What packs would have done by the week the direct purchase is affordable. */
function byThen(a: Analysis, held: number, income: number): string[] {
  const week = periodsToSave(a.direct.cost, held, income);
  if (week === null) return [];
  const chance = chanceByPeriod(a.packsCdf, { price: a.rules.price, held, income }, week)[week]!;
  const when = week === 0 ? 'You can afford that now.' : `You can afford that in ${plural(week, 'week')}.`;
  return [`${when} Spending the same tokens on packs instead gives you ${cards(a.want)} with a chance of ${pct(chance)}.`];
}
