import { dec, finePct, int, pct, plural } from '../../../lib/format.ts';
import type { Analysis, Chase } from './exact.ts';
import { anItem, itemName } from './words.ts';

export interface Advice {
  headline: string;
  details: string[];
}

/** From this share of the remaining packs on, a typical player opens nearly everything. */
const NEARLY_ALL = 0.9;

/** The answer in plain words. Every number comes from the analysis. */
export function advise(a: Analysis): Advice {
  const { wanted, missing, costs } = a;
  const full = costs.at(-1)!;
  if (missing === 0) {
    return { headline: 'You own every event item. More event packs add nothing to this set.', details: [] };
  }
  if (!wanted.chase) {
    return {
      headline:
        wanted.items === 0 ? `This event has no ${wanted.name} item.` : `You already own every ${wanted.name} item of this event.`,
      details: [`The rest of the set takes ${plural(missing, 'more pack')} and ${int(full)} Apex Coins. Choose another rarity to see its odds.`],
    };
  }
  return { headline: headline(a, wanted.chase), details: [luck(a, wanted.chase), budget(a), rest(a)] };
}

function headline(a: Analysis, c: Chase): string {
  const { params, missing, costs, wanted } = a;
  const full = costs.at(-1)!;
  const item = itemName(wanted);
  if (full === 0) return `You can get ${item} without spending: it takes at most ${plural(missing, 'pack')}.`;
  if (missing === 1) return `Your next event pack holds ${item}, for ${int(full)} Apex Coins.`;
  if (params.direct > 0 && params.direct <= c.averageCost) {
    return `The store price of ${int(params.direct)} is below the ${int(c.averageCost)} Apex Coins that packs cost on average.`;
  }
  if (c.median >= NEARLY_ALL * missing) {
    return `Getting ${item} usually takes nearly the whole set: up to ${plural(missing, 'pack')} and ${int(full)} Apex Coins.`;
  }
  return `Getting ${item} takes about ${plural(Math.round(c.average), 'pack')} and ${int(c.averageCost)} Apex Coins on average.`;
}

function luck({ wanted, missing, costs }: Analysis, c: Chase): string {
  const last = `Pack ${missing} is the last one it can be in, at ${int(costs.at(-1)!)} Apex Coins.`;
  const next = `Your next pack holds it with a chance of ${finePct(wanted.next)}.`;
  if (missing === 1) return 'It is the only event item you miss, and event packs do not repeat items.';
  return `${next} The average is ${dec(c.average)} packs, and 9 in 10 players have it by pack ${c.p90}. ${last}`;
}

function budget({ params, affordable, missing, budgetChance, freeChance }: Analysis): string {
  const coins = `${int(params.budget)} Apex Coins`;
  const free = Math.min(params.free, missing);
  const own = free > 0 ? `Your ${plural(free, 'unopened pack')} alone: ${pct(freeChance)}. ` : '';
  if (affordable === 0) return `${own}Your budget of ${coins} does not pay for a pack.`;
  const packs = `${plural(affordable, 'pack')}${free > 0 ? ', unopened ones included' : ''}`;
  return affordable >= missing
    ? `${own}Your budget of ${coins} covers every pack you could need.`
    : `${own}Your budget of ${coins} gets you through ${packs}. The chance to have the item by then is ${pct(budgetChance)}.`;
}

function rest({ wanted }: Analysis): string {
  return `Not buying costs nothing. If you stop early, you keep the other event items you opened, but you may not have ${anItem(wanted.name)}.`;
}
