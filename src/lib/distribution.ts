// Distributions of a whole number 0, 1, 2, ... such as a day or a number of packs.
// pmf[n] is the chance of exactly n, cdf[n] the chance of at most n.

export const sum = (values: readonly number[]): number => values.reduce((total, x) => total + x, 0);

/** The smallest n reached with at least `chance`: 0.5 gives the median. The last n if the CDF never gets there. */
export function quantile(cdf: ArrayLike<number>, chance: number): number {
  for (let n = 0; n < cdf.length; n++) if (cdf[n]! >= chance - 1e-12) return n;
  return cdf.length - 1;
}

/** Like `quantile` for a chance that is a formula instead of a list. It must rise with n and get to `goal`. */
export function firstReaching(chanceAt: (n: number) => number, goal: number): number {
  let high = 1;
  while (chanceAt(high) < goal && high < 1e15) high *= 2;
  let low = 0;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (chanceAt(middle) >= goal) high = middle;
    else low = middle + 1;
  }
  return low;
}

export function toCdf(pmf: readonly number[]): number[] {
  let total = 0;
  return pmf.map((p) => Math.min(1, (total += p)));
}

export function toPmf(cdf: readonly number[]): number[] {
  return cdf.map((c, n) => c - (cdf[n - 1] ?? 0));
}

export function mean(pmf: readonly number[]): number {
  let total = 0;
  pmf.forEach((p, n) => (total += n * p));
  return total;
}

/** Standard deviation. */
export function sd(pmf: readonly number[]): number {
  let squares = 0;
  pmf.forEach((p, n) => (squares += n * n * p));
  return Math.sqrt(Math.max(0, squares - mean(pmf) ** 2));
}

/** Mean and standard deviation of a value that depends on the number, such as the price of n draws: `value[n]`. */
export function valueStats(pmf: readonly number[], value: readonly number[]): { mean: number; sd: number } {
  let average = 0;
  let squares = 0;
  pmf.forEach((p, n) => {
    average += p * value[n]!;
    squares += p * value[n]! ** 2;
  });
  return { mean: average, sd: Math.sqrt(Math.max(0, squares - average ** 2)) };
}

/** PMF of the sum of two independent numbers. */
export function convolve(a: readonly number[], b: readonly number[]): number[] {
  if (a.length === 0 || b.length === 0) return [];
  const out = new Array<number>(a.length + b.length - 1).fill(0);
  a.forEach((p, i) => {
    if (p !== 0) b.forEach((q, j) => (out[i + j]! += p * q));
  });
  return out;
}

/** PMF of the number of hits in n independent tries with chance p each. */
export function binomial(n: number, p: number): number[] {
  const out = new Array<number>(n + 1).fill(0);
  if (p <= 0 || p >= 1) {
    out[p <= 0 ? 0 : n] = 1;
    return out;
  }
  // Start from the most likely count and scale at the end, so nothing underflows for large n.
  const top = Math.min(n, Math.floor((n + 1) * p));
  const odds = p / (1 - p);
  out[top] = 1;
  for (let k = top; k < n; k++) out[k + 1] = (out[k]! * (n - k) * odds) / (k + 1);
  for (let k = top; k > 0; k--) out[k - 1] = (out[k]! * k) / ((n - k + 1) * odds);
  const total = sum(out);
  return out.map((x) => x / total);
}

/** Chance of at least one hit in n independent tries with chance p each. */
export const atLeastOne = (n: number, p: number): number => (n <= 0 ? 0 : p >= 1 ? 1 : -Math.expm1(n * Math.log1p(-p)));
