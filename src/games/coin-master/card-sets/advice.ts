import { joinList, pct, plural } from '../../../lib/format.ts';
import type { Analysis } from './analysis.ts';
import { cardList, chestCount, coins } from './format.ts';
import { GOLD } from './rules.ts';

export interface Advice {
  headline: string;
  details: string[];
}

export const GOLD_ALTERNATIVE =
  'Gold cards can be traded only during a Gold Card Trade event, and a Joker can stand in for one.';

/** The answer in plain words. `disputed` is the best chest under the other reported golden chest odds, if it differs. */
export function advise(a: Analysis, disputed: string | null): Advice {
  const lost = a.unobtainable;
  const normalLost = lost.map((n, t) => (t === GOLD ? 0 : n));
  const notes: string[] = [];
  if (lost[GOLD]! > 0) {
    notes.push(
      `We know no odds for gold cards, so ${plural(lost[GOLD]!, 'missing gold card')} ${lost[GOLD] === 1 ? 'is' : 'are'} not part of the figures here. ${GOLD_ALTERNATIVE}`,
    );
  }
  if (normalLost.some((n) => n > 0)) {
    notes.push(`With the odds you entered, no chest contains your ${cardList(normalLost)}.`);
  }

  const { best, single } = a;
  if (!best?.next) {
    if (lost[GOLD]! > 0 && !normalLost.some((n) => n > 0)) {
      return { headline: 'Do not buy these chests just for gold cards.', details: notes };
    }
    if (notes.length > 0) return { headline: 'No chest contains the cards you miss.', details: notes };
    const byTrade = a.traded.some((n) => n > 0);
    return {
      headline: byTrade ? 'Your trades cover the whole list. You need no chest.' : 'You miss no cards. There is no chest to buy.',
      details: [byTrade ? 'If a trade falls through, lower the expected trades.' : 'Enter the cards you still miss to compare the chests.'],
    };
  }

  const name = best.name.toLowerCase();
  const cards = a.total === 1 ? 'missing card' : `${a.total} missing cards`;
  const goldOnly = a.wanted.every((n, t) => t === GOLD || n === 0);
  const headline = goldOnly
    ? 'For gold cards, wait for a trading event or use a Joker before you buy chests.'
    : a.examplePrices
      ? `At our example prices, ${name} chests are the cheapest way to your ${cards}.`
      : `${best.name} chests are the cheapest way to your ${cards}.`;

  const details: string[] = [];
  if (a.examplePrices) details.push('Chest prices depend on your village, so enter yours first. The answer can change with them.');
  if (goldOnly) details.push(`${GOLD_ALTERNATIVE} If you buy anyway, ${name} chests are the cheapest.`);
  const { next } = best;
  details.push(
    a.total === 1
      ? `It takes ${chests(next.meanChests, name)} on average, or ${coins(next.meanCoins)} coins. 9 in 10 players need at most ${chests(next.most, name)} (${coins(next.mostCoins)}).`
      : `The next card you miss takes ${chests(next.meanChests, name)} on average, or ${coins(next.meanCoins)} coins. 9 in 10 players need at most ${chests(next.most, name)} (${coins(next.mostCoins)}).`,
  );
  if (a.total > 1) {
    details.push(
      single?.all
        ? `All ${a.total} cost about ${coins(single.all.meanCoins)} coins on average with ${single.name.toLowerCase()} chests alone. 9 in 10 players finish within ${coins(single.all.mostCoins)}.`
        : `All ${a.total} cost about ${coins(a.planCoins)} coins on average, but no single kind of chest has every card you miss.`,
    );
  }
  if (switches(a)) {
    details.push(
      `Changing chests as the list shrinks brings the average for all ${a.total} down to ${coins(a.planCoins)}. Enter your new list after each find.`,
    );
  }
  if (disputed) {
    details.push(
      `Guides disagree on 5-star cards in golden chests: 5.95% or 35.87%. We use the lower figure. With the higher one, ${disputed.toLowerCase()} chests would be the best buy, so check it in the game first.`,
    );
  }
  if (a.coins > 0) {
    details.push(
      best.affordable === 0
        ? `Your ${coins(a.coins)} coins do not buy a ${name} chest yet.`
        : `Your ${coins(a.coins)} coins buy ${chests(best.affordable, name)}. ${
            a.total === 1
              ? `Chance of the card: ${pct(best.affordableNext)}.`
              : `Chance of at least one card you miss: ${pct(best.affordableNext)}. Chance of all ${a.total}: ${pct(best.affordableAll)}.`
          }`,
    );
  }
  return { headline, details: [...details, ...notes] };
}

const chests = (n: number, name: string) => `${chestCount(n)} ${name} ${n === 1 ? 'chest' : 'chests'}`;

/** Changing chests on the way saves at least half a percent, or is the only way. */
export const switches = (a: Analysis): boolean =>
  a.total > 1 && a.single?.all != null && a.planCoins < a.single.all.meanCoins * 0.995;

/** "One magical chest does the work of 4.3 golden or 14.1 wooden chests." True at any price. */
export function worth(a: Analysis): string | null {
  const { single } = a;
  if (!single?.all) return null;
  const others = a.chests
    .filter((c) => c !== single && c.all)
    .map((c) => `${chestCount(c.all!.meanChests / single.all!.meanChests)} ${c.name.toLowerCase()}`);
  if (others.length === 0) return `Only the ${single.name.toLowerCase()} chest has every card you miss.`;
  return `For this list, one ${single.name.toLowerCase()} chest does the work of ${joinList(others, 'or')} chests. This does not depend on prices: compare it with the prices in your village.`;
}
