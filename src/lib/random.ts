// Repeatable randomness for simulations.

/** Returns a number from 0 up to, but not including, 1. */
export type Random = () => number;

/** sfc32, seeded from the run seed and the player number so any player can be replayed alone. */
export function playerRandom(seed: number, player: number): Random {
  let a = seed | 0;
  let b = player | 0;
  let c = 0x9e3779b9 | 0;
  let counter = 1;
  const next = () => {
    const t = (((a + b) | 0) + counter) | 0;
    counter = (counter + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
  for (let i = 0; i < 15; i++) next();
  return next;
}

/** A whole number from 0 to n - 1, all equally likely. */
export const pick = (random: Random, n: number): number => Math.floor(random() * n);

/** An index of `weights`, with chances in proportion to them. The weights need not add up to 1, but one must be above 0. */
export function pickWeighted(random: Random, weights: ArrayLike<number>): number {
  let total = 0;
  for (let i = 0; i < weights.length; i++) total += weights[i]!;
  let left = random() * total;
  let last = 0;
  for (let i = 0; i < weights.length; i++) {
    if (weights[i]! <= 0) continue;
    last = i;
    left -= weights[i]!;
    if (left < 0) return i;
  }
  return last; // Only reached through rounding.
}
