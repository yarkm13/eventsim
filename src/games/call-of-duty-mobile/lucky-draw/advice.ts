import { finePct, pct, plural } from '../../../lib/format.ts';
import type { Analysis, Outlook } from './exact.ts';
import type { ShowCp } from './show.ts';

export interface Advice {
  headline: string;
  details: string[];
}

export const the = (name: string) => `the ${name.toLowerCase()}`;

const NOT_DRAWING = 'Not drawing costs nothing and is always an option.';

/** The answer in plain words. Every number comes from the analysis. */
export function advise(a: Analysis, cp: ShowCp): Advice {
  if (a.left === 0) {
    return {
      headline: 'You have all ten prizes. There is nothing left to draw.',
      details: [`The whole draw cost ${cp(a.total)} at these prices.`],
    };
  }
  const name = the(a.wantedName);
  if (!a.wanted) {
    return {
      headline: `Stop here: you already have ${name}.`,
      details: [
        `Further draws only give the other ${plural(a.left, 'prize')}. Taking all of them costs ${cp(a.rest)}.`,
        'If you want one of those, choose it in the settings.',
      ],
    };
  }
  if (a.left === 1) {
    return {
      headline: `The next draw is certain to give ${name}, for ${cp(a.rest)}.`,
      details: [
        `It is the only prize left. ${a.budget < a.rest ? `That is more than your budget of ${cp(a.budget)}. ` : ''}What you paid so far does not matter for this choice, only whether the prize is worth ${cp(a.rest)} to you.`,
        NOT_DRAWING,
      ],
    };
  }
  return a.budget >= a.rest ? covered(a, a.wanted, name, cp) : short(a, a.wanted, name, cp);
}

/** The budget pays for every remaining draw. */
function covered(a: Analysis, w: Outlook, name: string, cp: ShowCp): Advice {
  const usuallyFull = w.medianCost === a.rest;
  return {
    headline: usuallyFull
      ? `Expect to pay the full ${cp(a.rest)} for ${name}.`
      : `Expect to pay about ${cp(w.medianCost)} for ${name}, and up to ${cp(a.rest)} with bad luck.`,
    details: [
      lastDraw(a, w, name),
      `Your budget covers this, but that is no reason to spend it. Draw only if ${usuallyFull ? `${name} is worth ${cp(a.rest)} to you` : `you accept that it can cost ${cp(a.rest)}`}: if you stop before it comes, everything you paid went to other prizes.`,
      NOT_DRAWING,
    ],
  };
}

/** The budget runs out before the prize is certain. */
function short(a: Analysis, w: Outlook, name: string, cp: ShowCp): Advice {
  const certain = `Being certain costs ${cp(a.rest)}.`;
  if (a.affordable === 0) {
    return {
      headline: `${a.made > 0 ? 'Stop here' : 'Do not start'}: your budget does not cover the next draw.`,
      details: [`The next draw costs ${cp(a.costs[1]!)} and gives ${name} with a chance of ${finePct(w.nextOdds)}. ${certain}`, NOT_DRAWING],
    };
  }
  const { chance, maxCost } = w.budget;
  const likely = chance >= 0.5;
  return {
    headline: likely
      ? `Your budget gets ${name} ${pct(chance)} of the time. ${certain}`
      : `${a.made > 0 ? 'Stop here' : 'Do not start'} for ${name}. Your budget gives a chance of ${pct(chance)}, and being certain costs ${cp(a.rest)}.`,
    details: [
      `Your budget pays for ${plural(a.affordable, 'more draw')}, ${cp(maxCost)} in total. None of them gives ${name} ${pct(1 - chance)} of the time.`,
      lastDraw(a, w, name),
      NOT_DRAWING,
    ],
  };
}

function lastDraw(a: Analysis, w: Outlook, name: string): string {
  const last = `only on draw ${a.made + a.left}, the last and usually the most expensive one`;
  return w.lastChance >= 0.5
    ? `Paying for every draw is the normal case, not bad luck: ${pct(w.lastChance)} of players get ${name} ${last}.`
    : `The chance that ${name} comes ${last}, is ${pct(w.lastChance)}.`;
}
