// Turns the results into the headline and a few sentences. Every number comes from the results.

import { mean, quantile, sd, toCdf } from '../../../lib/distribution.ts';
import { dec, int, pct, plural } from '../../../lib/format.ts';
import { simulatedPct } from '../../../lib/simulated.ts';
import type { Analysis } from './exact.ts';
import { GOAL_CARDS, GOAL_LEGENDARIES, GOAL_NEXT, type Params } from './params.ts';
import { LEGENDARY } from './rules.ts';

export interface Advice {
  headline: string;
  details: string[];
}

export interface Packs {
  mean: number;
  /** 9 in 10 players need at most this many. */
  unlucky: number;
  cdf: number[];
  /** 95% margin of error of the mean, for simulated packs. */
  margin: number;
}

export function packs(pmf: number[], players?: number): Packs {
  const cdf = toCdf(pmf);
  return { mean: mean(pmf), unlucky: quantile(cdf, 0.9), cdf, margin: players ? (1.96 * sd(pmf)) / Math.sqrt(players) : 0 };
}

export const simulatedPacks = (counts: number[], players: number): Packs => packs(counts.map((n) => n / players), players);

export const affordable = (p: Params): number => Math.floor(p.gold / p.price);

/** Position known to be finished, or finishable with dust alone, without any simulation. */
export const needsPacks = (a: Analysis): boolean => a.goal !== GOAL_NEXT && a.needed > a.position.dust;

export const goalName = (p: Params, a: Analysis): string =>
  a.goal === GOAL_CARDS
    ? plural(a.position.wanted.reduce((sum, n) => sum + n, 0), 'chosen card')
    : a.goal === GOAL_LEGENDARIES
      ? `all ${int(p.legendaries)} Legendaries`
      : 'the full set';

export function advise(p: Params, a: Analysis, craft: Packs | null): Advice {
  if (a.goal === GOAL_NEXT) return adviseNext(p, a);
  if (a.position.wanted.every((n) => n === 0)) {
    return a.goal === GOAL_CARDS
      ? { headline: 'Enter the cards you want, and we work out the packs.', details: ['Everything you want is set to 0.'] }
      : { headline: 'You already own everything in this goal. Do not open more packs for it.', details: ['New packs would only add dust.'] };
  }
  if (!needsPacks(a)) {
    return {
      headline: 'Stop opening packs. You can craft the rest now.',
      details: [
        `Everything missing costs ${int(a.needed)} dust and you have ${int(a.position.dust)}, so ${int(a.position.dust - a.needed)} would be left.`,
        'Another pack would not bring you closer to this goal.',
      ],
    };
  }
  if (!craft) {
    return {
      headline: 'Open packs until your dust covers the rest, then craft it.',
      details: [`Crafting everything that is missing now takes ${int(a.needed)} dust and you have ${int(a.position.dust)}.`],
    };
  }
  const details = [
    `Stop as soon as your dust covers what is still missing. Today that is ${int(a.needed)} dust and you have ${int(a.position.dust)}. Each card you still need lowers the first number, and each card you disenchant raises the second.`,
    `With bad luck it takes ${plural(craft.unlucky, 'pack')}: 1 player in 10 needs more.`,
    'Craft last. A card crafted early could still have come from a pack.',
  ];
  const now = affordable(p);
  if (now > 0) {
    details.push(`Your gold buys ${plural(now, 'pack')}. The chance that this is enough is ${simulatedPct(craft.cdf[now] ?? 1, p.players)}.`);
  }
  const later = Math.max(0, craft.mean - now);
  if (p.week > 0 && later > 0) {
    details.push(
      `At ${plural(p.week, 'pack')} a week, ${now > 0 ? 'the remaining packs' : 'that'} would take about ${plural(Math.ceil(later / p.week), 'week')} on average.`,
    );
  }
  const n = Math.max(1, Math.round(craft.mean));
  return { headline: `Open about ${plural(n, 'pack')}, then stop and craft the rest.`, details };
}

function adviseNext(p: Params, a: Analysis): Advice {
  const next = packs(a.nextLegendary);
  const left = a.nextLegendary.length - 1;
  const duplicate = a.position.missing[LEGENDARY] === 0;
  const now = affordable(p);
  const headline =
    left === 1
      ? 'Your next pack holds a guaranteed Legendary.'
      : `Your next Legendary comes within ${int(left)} packs at the latest.`;
  const details = left === 1 ? [] : [`On average it takes ${dec(next.mean)} packs. 9 in 10 players have it within ${int(next.unlucky)}.`];
  details.push(
    duplicate
      ? `You own every Legendary of this set, so it will be a repeat worth ${int(p.dustl)} dust.`
      : 'It will be one you have not had yet, but you cannot choose which.',
  );
  if (now > 0) details.push(`Your gold buys ${plural(now, 'pack')}. The chance of a Legendary in them is ${pct(next.cdf[now] ?? 1)}.`);
  else if (p.week > 0 && left > 1) details.push(`At ${plural(p.week, 'pack')} a week, the guarantee is at most ${plural(Math.ceil(left / p.week), 'week')} away.`);
  return { headline, details };
}
