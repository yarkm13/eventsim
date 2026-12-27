import { int, pct, plural } from '../../../lib/format.ts';
import { money } from './advice.ts';
import type { Analysis } from './exact.ts';

export interface Choice {
  name: string;
  wishes: number;
  /** Chance to get the wanted copies on this banner. */
  chance: string;
  note: string;
}

/** What the player can do with this banner. Not wishing and not buying are always there. */
export function choices(a: Analysis): Choice[] {
  const { params: p, certain } = a;
  const list: Choice[] = [
    { name: 'Wish today', wishes: a.wishesNow, chance: pct(a.chanceNow), note: 'With what you have, and without buying anything.' },
  ];
  if (a.wishes > a.wishesNow) {
    list.push({
      name: 'Wait for the last day',
      wishes: a.wishes,
      chance: pct(a.chance),
      note: `Adds ${plural(a.wishes - a.wishesNow, 'wish', 'wishes')} from your daily income. The odds of each wish stay the same.`,
    });
  }
  if (certain.missing > 0) {
    const inTime = certain.days !== null && certain.days <= p.days;
    list.push({
      name: 'Save until it is certain',
      wishes: certain.wishes,
      chance: inTime ? '100%' : '0%, 100% on a later one',
      note:
        certain.days === null
          ? `${int(certain.missing)} Primogems to go. Enter a daily income to see how long that takes.`
          : inTime
            ? `Takes ${plural(certain.days, 'day')}, so it fits into this banner.`
            : `Takes ${plural(certain.days, 'day')}, so it only works for a later banner.`,
    });
    const bought = certain.wishes - a.wishes;
    if (bought > 0) {
      list.push({
        name: 'Buy up to certainty',
        wishes: certain.wishes,
        chance: '100%',
        note: `Up to ${plural(bought, 'bought wish', 'bought wishes')} with the worst luck${p.price > 0 ? `, ${money(bought * p.price)} at your price` : ''}.`,
      });
    }
  }
  list.push({
    name: 'Skip this banner',
    wishes: 0,
    chance: '0%',
    note: `Keeps your savings, your counter of ${p.since}${p.guaranteed ? ' and your guarantee' : ''} for the next character banner.`,
  });
  return list;
}
