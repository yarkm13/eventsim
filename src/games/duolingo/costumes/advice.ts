import { int, pct, plural, signed } from '../../../lib/format.ts';
import { BUNDLE, STOP, type Analysis } from './exact.ts';

export interface Advice {
  headline: string;
  details: string[];
}

const PRACTICALLY_CERTAIN = 0.9995;

/** The answer in plain words. Every number comes from the analysis. */
export function advise(a: Analysis): Advice {
  if (a.complete) {
    return {
      headline: 'Your collection is complete. There is nothing left to buy.',
      details: ['More pieces would only be duplicates.'],
    };
  }
  return a.days === 0 ? adviseNow(a) : adviseAhead(a);
}

function adviseNow(a: Analysis): Advice {
  const { rules, shop } = a;
  const i = a.owned * rules.exchange + a.dupes;
  const missing = plural(rules.total - a.owned, 'piece');
  const cost = `Finishing costs about ${int(shop.mustSpend[i]!)} gems on average and ${int(shop.mustWorst[i]!)} with the worst luck.`;
  if (shop.action[i] === STOP) {
    return {
      headline: 'Stop here. Buying is not worth it for the prize.',
      details: [`You miss ${missing} and have no free pieces left. ${cost} The prize is ${int(rules.prize)}.`],
    };
  }
  const what = shop.action[i] === BUNDLE ? `a bundle of ${rules.bundle}` : '1 piece';
  return {
    headline: `Buy ${what} now.`,
    details: [
      `You miss ${missing} and have no free pieces left. Buying as advised is worth ${signed(shop.value[i]!)} gems on average, prize included. ${cost}`,
      'Enter your new position after each purchase: the advice can change.',
      ...riskLine(a),
    ],
  };
}

function adviseAhead(a: Analysis): Advice {
  const { rules, shop, days } = a;
  const day = plural(days, 'more day');
  if (a.freeChance >= PRACTICALLY_CERTAIN) {
    return {
      headline: 'Do not buy anything. Free pieces will finish your collection in time.',
      details: [
        `The chance to finish free within ${day} is ${pct(a.freeChance)}. Half of players in your position are done by day ${a.medianDay}.`,
      ],
    };
  }

  const low = Math.min(...shop.thresholds);
  const high = Math.max(...shop.thresholds);
  const missingNow = rules.total - a.owned;
  const free = `The chance to finish with free pieces alone is ${pct(a.freeChance)}.`;
  if (high === 0) {
    return {
      headline: 'Play free and do not buy. The prize never covers the cost of a missing piece.',
      details: [free],
    };
  }

  const helpful = shop.thresholds.indexOf(high);
  if (low >= missingNow) {
    return {
      headline: `Play free until the last day (day ${days}), then buy whatever is still missing.`,
      details: [`The prize is worth more than the cost of finishing from any position you can reach. ${free}`, ...riskLine(a)],
    };
  }
  if (low === 0) {
    return {
      headline: `Play free until the last day (day ${days}), then buy only if you miss ${upTo(high)} and hold at least ${plural(helpful, 'duplicate')}.`,
      details: [free, ...riskLine(a)],
    };
  }
  return {
    headline: `Play free until the last day (day ${days}), then buy only if you miss ${upTo(low)}.`,
    details: [
      ...(high > low
        ? [`Duplicates help: if you hold ${helpful} or more by then, buying pays with up to ${plural(high, 'missing piece')}.`]
        : []),
      free,
      ...riskLine(a),
    ],
  };
}

const upTo = (n: number) => (n === 1 ? 'only 1 piece' : `${int(n)} pieces or fewer`);

function riskLine({ risk, days }: Analysis): string[] {
  if (risk.buyChance < 0.0005) return [];
  const range =
    risk.spendLow === risk.spendHigh
      ? `usually spend ${int(risk.spendLow)} gems`
      : `usually spend ${int(risk.spendLow)} to ${int(risk.spendHigh)} gems`;
  const loss =
    risk.lossChance < 1e-9 ? 'practically never end with a loss' : `end with a loss ${pct(risk.lossChance)} of the time`;
  return days === 0
    ? [`From here, players who follow this ${range} and ${loss}.`]
    : [`Following this, ${pct(risk.buyChance)} of players end up buying. Those who buy ${range} and ${loss}.`];
}
