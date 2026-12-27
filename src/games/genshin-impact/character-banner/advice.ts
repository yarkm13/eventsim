import { int, num, pct, plural } from '../../../lib/format.ts';
import type { Analysis, Target } from './exact.ts';
import { CERTAIN_AFTER } from './rules.ts';

export interface Advice {
  headline: string;
  details: string[];
}

/** The answer in plain words. Every number comes from the analysis. */
export function advise(a: Analysis): Advice {
  const { params: p, wishes, half, nine, certain } = a;
  const goal = p.copies === 1 ? 'the featured character' : `${p.copies} copies`;
  const have = `${plural(wishes, 'wish', 'wishes')}`;
  const spread = `Half of players in your position need ${int(half.wishes)} wishes or fewer, and 9 in 10 need ${int(nine.wishes)} or fewer.`;

  if (wishes === 0) {
    return {
      headline: `You have no wishes for this banner yet. ${plural(certain.wishes, 'wish makes', 'wishes make')} ${goal} certain.`,
      details: [spread, carryOver(a)],
    };
  }
  if (wishes >= certain.wishes) {
    return {
      headline: `Yes. Your ${have} are enough for ${goal}, even with the worst luck.`,
      details: [
        `The guarantee needs ${int(certain.wishes)} at most. ${spread}`,
        `You stop once you have ${p.copies === 1 ? 'the character' : 'them'}, so on average you use ${int(a.used)}.`,
        ...whenReady(a),
      ],
    };
  }

  const chance = pct(a.chance);
  const verdict =
    a.chance >= 0.9
      ? `Very likely: your ${have} give you a ${chance} chance of ${goal}.`
      : a.chance >= 0.5
        ? `More likely than not, but not safe: your ${have} give you a ${chance} chance of ${goal}.`
        : `Probably not: your ${have} give you a ${chance} chance of ${goal}.`;
  return {
    headline: verdict,
    details: [
      spread,
      `With the worst luck it takes ${int(certain.wishes)}. That is ${int(certain.wishes - wishes)} more than you will have, or ${int(shortBy(a, certain))} Primogems.`,
      ...whenReady(a),
      carryOver(a),
    ],
  };
}

/** Primogems still missing for a target when the banner ends. */
export function shortBy({ params: p }: Analysis, target: Target): number {
  return Math.max(0, target.missing - p.income * p.days);
}

function whenReady({ params: p, wishes, wishesNow, chanceNow }: Analysis): string[] {
  if (wishes === wishesNow) return [];
  return [
    `This counts the ${int(p.income * p.days)} Primogems you earn in ${plural(p.days, 'day')}. Today you have ${plural(wishesNow, 'wish', 'wishes')} and a chance of ${pct(chanceNow)}.`,
  ];
}

const carryOver = ({ params: p }: Analysis) =>
  p.guaranteed
    ? 'If your wishes run out before the next 5-star, your counter and your guarantee stay for the next character banner.'
    : 'If your wishes run out, your counter stays for the next character banner, and so does a guarantee you have earned. The featured character does not.';

/** How the next 5-star turns out. */
export function nextFiveStar(a: Analysis): string {
  const { guaranteed, streak } = a.params;
  if (guaranteed) return 'Guaranteed, because your last 5-star was another character.';
  if (streak === CERTAIN_AFTER) return `Certain after ${CERTAIN_AFTER} lost rounds in a row.`;
  return streak < 0 ? 'The average over all players.' : `After ${plural(streak, 'lost round')} in a row.`;
}

export const money = (n: number): string => num(n, 2);
