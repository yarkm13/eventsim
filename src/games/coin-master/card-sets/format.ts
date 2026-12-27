import { joinList } from '../../../lib/format.ts';
import { GOLD } from './rules.ts';

const UNITS: [number, string][] = [
  [1e9, 'quadrillion'],
  [1e6, 'trillion'],
  [1e3, 'billion'],
  [1, 'million'],
];

/** Million coins as "14.3 million", with three significant digits. */
export function coins(millions: number): string {
  if (millions <= 0) return '0';
  const [size, unit] = UNITS.find(([u]) => millions >= u * 0.9995) ?? [1e-3, 'thousand'];
  return `${(millions / size).toLocaleString('en-US', { maximumSignificantDigits: 3 })} ${unit}`;
}

/** An average number of chests: one decimal while it matters. */
export const chestCount = (n: number): string =>
  n.toLocaleString('en-US', { maximumFractionDigits: n < 100 ? 1 : 0 });

export const tierName = (tier: number): string => (tier === GOLD ? 'gold' : `${tier + 1}-star`);

/** The cards of a list by tier, such as "one 3-star and two 4-star cards". */
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export function cardList(tiers: readonly number[]): string {
  const total = tiers.reduce((a, b) => a + b, 0);
  const parts = tiers.flatMap((n, t) => (n > 0 ? [`${WORDS[n] ?? n} ${tierName(t)}`] : []));
  return `${joinList(parts)} ${total === 1 ? 'card' : 'cards'}`;
}
