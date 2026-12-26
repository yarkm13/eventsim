const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const oneDigit = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const int = (n: number): string => whole.format(Math.round(n) || 0).replace('-', '\u2212');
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

export const plural = (n: number, one: string, many = `${one}s`): string => `${int(n)} ${n === 1 ? one : many}`;
