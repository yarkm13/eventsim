const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const oneDigit = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const twoDigits = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 });

export const int = (n: number): string => whole.format(Math.round(n) || 0).replace('-', '\u2212');
/** At most `decimals` digits after the point, without trailing zeros. */
export const num = (n: number, decimals: number): string =>
  n.toLocaleString('en-US', { maximumFractionDigits: decimals }).replace('-', '\u2212');
export const dec = (n: number): string => oneDigit.format(n).replace('-', '\u2212');

export function signed(n: number): string {
  const r = Math.round(n) || 0;
  return r > 0 ? `+${int(r)}` : int(r);
}

/** Never rounds a possible outcome to 0% or an uncertain one to 100%. */
export function pct(p: number): string {
  if (p <= 1e-12) return '0%';
  if (p >= 1 - 1e-12) return '100%';
  if (p < 0.001) return 'under 0.1%';
  if (p > 0.999) return 'over 99.9%';
  return `${oneDigit.format(p * 100)}%`;
}

/** Like `pct`, with a second digit below 10%: keeps a chance of 0.06% readable. */
export function finePct(p: number): string {
  if (p > 1e-12 && p < 0.0001) return 'under 0.01%';
  return p >= 0.0001 && p < 0.1 ? `${twoDigits.format(p * 100)}%` : pct(p);
}

/** ['a', 'b', 'c'] as "a, b and c". */
export const joinList = (parts: readonly string[], word = 'and'): string =>
  parts.length < 2 ? (parts[0] ?? '') : `${parts.slice(0, -1).join(', ')} ${word} ${parts.at(-1)}`;

export const plural = (n: number, one: string, many = `${one}s`): string => `${int(n)} ${n === 1 ? one : many}`;

/** 2026-01-05 as "5 Jan 2026". */
export function showDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y!, m! - 1, d!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
