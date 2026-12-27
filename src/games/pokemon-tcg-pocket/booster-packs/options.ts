// The player's real choices for one card, side by side.

import { dec, int, pct } from '../../../lib/format.ts';
import { onDay } from './advice.ts';
import { priceOf } from './collect.ts';
import { packsNow, type Params } from './params.ts';
import { analyseRace, type Race } from './race.ts';
import { DIAMONDS, RARITIES } from './rules.ts';

export interface Option {
  name: string;
  byEnd: string;
  half: string;
  latest: string;
  cost: string;
}

const FREE = 'Nothing beyond your daily packs';

export function options(r: Race): Option[] {
  const p = r.params;
  const row = (name: string, x: Race): Option => ({
    name,
    byEnd: pct(x.byEnd),
    half: capital(onDay(p, x.median)),
    latest: capital(onDay(p, x.guarantee)),
    cost: FREE,
  });
  const list = [row('Keep opening, buy once the points are enough', r)];

  // The dearest diamond card that is still cheaper than the one wanted.
  const cheaper = DIAMONDS.filter((t) => priceOf(p, t) < r.price).sort((a, b) => priceOf(p, b) - priceOf(p, a))[0];
  if (cheaper !== undefined) {
    const cost = priceOf(p, cheaper);
    list.push(row(`First spend ${int(cost)} points on a ${RARITIES[cheaper]!.adj} card`, analyseRace(p, p.held - cost)));
  }

  list.push(
    {
      name: 'Keep opening, never spend points on it',
      byEnd: pct(r.luckByEnd),
      half: r.luckMedian === null ? 'Never' : capital(onDay(p, r.luckMedian)),
      latest: 'No limit',
      cost: FREE,
    },
    {
      name: 'Open packs with Poké Gold until you have it',
      byEnd: '100%',
      half: 'At once',
      latest: 'At once',
      cost: goldCost(r),
    },
    { name: 'Stop opening', byEnd: '0%', half: 'Never', latest: 'Never', cost: 'Nothing. The points you have stay' },
  );
  return list;
}

/** Average and unlucky bill for finishing today. */
export function goldBill(r: Race) {
  const p = r.params;
  const worst = Math.max(0, r.guarantee - packsNow(p)) * p.goldpack;
  const average = r.meanExtra * p.goldpack;
  return { worst, average, worstUsd: (worst * p.goldusd) / 100, averageUsd: (average * p.goldusd) / 100 };
}

function goldCost(r: Race): string {
  const { worst, average, worstUsd, averageUsd } = goldBill(r);
  if (worst === 0) return 'Nothing: your hourglasses are enough';
  return `${int(average)} gold on average (${usd(averageUsd)}), ${int(worst)} with the worst luck (${usd(worstUsd)})`;
}

export const usd = (n: number): string => `$${n < 10 ? dec(n) : int(n)}`;
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** What a friend's copy costs, in a sentence. */
export function tradeNote(p: Params): string {
  const { adj, shinedust } = RARITIES[p.want]!;
  if (shinedust === null) return `Trading does not help here: ${adj} cards cannot be traded.`;
  const price = shinedust === 0 ? 'no shinedust' : `${int(shinedust)} shinedust`;
  return `Trading can be quicker than both. If a friend has a spare copy, it reportedly costs ${price} and a card of the same rarity from you. We could not confirm whether cards of the newest expansion can be traded right away.`;
}
