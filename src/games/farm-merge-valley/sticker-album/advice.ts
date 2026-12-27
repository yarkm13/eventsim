import { sum } from '../../../lib/distribution.ts';
import { dec, int, joinList, plural } from '../../../lib/format.ts';
import { cheapestFirst, type Analysis } from './exact.ts';
import { LEVELS } from './rules.ts';

export interface Advice {
  headline: string;
  details: string[];
}

/** 3 four-star and 1 five-star: `counts` by level, without the empty ones. */
export function listLevels(counts: readonly number[]): string {
  const parts = LEVELS.filter((l) => counts[l]! > 0).map((l) => `${int(counts[l]!)} with ${plural(l + 1, 'star')}`);
  return joinList(parts) || 'none';
}

/** The answer in plain words, from the exact results only. */
export function advise(a: Analysis): Advice {
  const { position: p } = a;
  if (a.missingNow === 0) {
    return {
      headline: 'Your album is complete. Vaults have nothing left for you.',
      details: ['Stars are lost at the reset, so raffling duplicates only helps other players now. It costs you nothing.'],
    };
  }
  const missing = plural(a.missingNow, 'sticker');
  if (a.billNow <= p.stars) {
    return {
      headline: `You can finish now: open vaults for the ${missing} you miss.`,
      details: [
        `At the prices set here that takes ${int(a.billNow)} of your ${int(p.stars)} stars: ${listLevels(p.missing)}.`,
        'Stars are lost at the reset, so there is nothing to save them for.',
      ],
    };
  }
  if (p.days === 0) {
    const bought = cheapestFirst(p.missing, p.price, p.stars);
    const short = `You miss ${missing}. Buying all of them takes ${int(a.billNow)} stars at the prices set here, and you have ${int(p.stars)}.`;
    return sum(bought) === 0
      ? { headline: 'Your stars do not cover a useful vault, and no days are left.', details: [short] }
      : {
          headline: `Spend your stars now. They buy ${plural(sum(bought), 'new sticker')}, but not the whole album.`,
          details: [
            short,
            `The most stickers come from the cheapest vaults: ${listLevels(bought)}. If a set needs one certain level to be complete, open that vault first instead.`,
          ],
        };
  }
  const raffle = p.raffle ? ' Raffle a duplicate every day you can.' : '';
  return {
    headline: a.waitingIsBest
      ? `Hold your stars until they cover every missing sticker, or until the last day.${raffle}`
      : `Open vaults as soon as you can: here one costs less than a duplicate pays.${raffle}`,
    details: [
      `In ${plural(p.days, 'day')}, packs and raffles alone leave ${dec(a.missingEnd)} of your ${int(a.missingNow)} missing stickers on average.`,
      `Buying those would take ${int(a.billEnd)} stars on average, at the prices set here. Your duplicates bring you to about ${int(a.starsEnd)}, before any raffle stars.`,
      'Vault prices, stars per duplicate and pack odds are not published. Ours are placeholders, so enter what your game shows before you trust the numbers.',
    ],
  };
}
