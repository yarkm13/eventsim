import { int, pct, plural } from '../../../lib/format.ts';
import { dayOfPack, type Params } from './params.ts';
import type { Race } from './race.ts';
import { RARITIES } from './rules.ts';

export interface Advice {
  headline: string;
  details: string[];
}

/** "day 125", or "today" for packs that saved hourglasses open at once. */
export const onDay = (p: Params, pack: number): string => {
  const day = dayOfPack(p, pack);
  return day === 0 ? 'today' : `day ${int(day)}`;
};

export const oneIn = (chance: number): string => (chance > 0 ? `1 in ${int(1 / chance)}` : 'none');

export function advise(r: Race): Advice {
  const p = r.params;
  const both = p.copies === 2;
  const it = both ? 'both copies' : 'the card';
  const total = r.price * p.copies;
  if (r.guarantee === 0) {
    return {
      headline: `Your points already pay for ${it}. You can stop opening packs for it.`,
      details: [
        `${both ? 'Two copies cost' : 'The card costs'} ${int(total)} points and you have ${int(p.held)}. ${int(p.held - total)} would be left.`,
        r.perPack > 0
          ? `If you would rather keep the points, this card is in ${oneIn(r.perPack)} packs on average.`
          : 'Packs cannot give you this card with the odds you entered.',
      ],
    };
  }

  const limit = `Your points pay for ${both ? 'whatever luck has not brought' : 'it'} after ${plural(r.guarantee, 'pack')} (${onDay(p, r.guarantee)}). That is the longest it can take.`;
  if (r.perPack === 0) {
    return {
      headline: 'Only points can get you this card. Save them.',
      details: [`With the odds you entered, no pack holds it. ${limit}`],
    };
  }

  const adj = RARITIES[p.want]!.adj;
  const luck = `One specific ${adj} card is in ${oneIn(r.perPack)} packs on average. ${pct(r.luckyFirst)} of players pull ${it} before points are needed.`;
  const soon =
    r.packs === 0
      ? 'You entered no packs to open, so nothing will change until you do.'
      : `With the ${plural(r.packs, 'pack')} you plan to open, the chance to have ${it} is ${pct(r.byEnd)}.`;
  return { headline: headline(r, it), details: [limit, luck, soon] };
}

function headline(r: Race, it: string): string {
  if (r.luckyFirst >= 0.6) return `Save your points and keep opening. Luck will probably bring ${it} first.`;
  if (r.luckyFirst <= 0.4) return `Save your points for this. They will probably get you ${it} before luck does.`;
  return `Save your points and keep opening. Luck and points are about equally likely to bring ${it} first.`;
}
