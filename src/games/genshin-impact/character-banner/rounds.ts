// How many 5-stars it takes to get the wanted copies of the featured character. Exact.
//
// A round is the way to one copy: an open 5-star that is the featured character (won), or another character
// first and then the guaranteed one (lost, two 5-stars). The chance to win depends on the rounds lost in a row.

import { UNKNOWN, type Params } from './params.ts';
import { CERTAIN_AFTER } from './rules.ts';

type RoundParams = Pick<Params, 'share' | 'shareTwo'>;

/** Chance to win an open round, 0 to 1, by rounds lost in a row before it. */
export function winChances({ share, shareTwo }: RoundParams): number[] {
  return [share / 100, share / 100, shareTwo / 100, 1];
}

/** Long-run shares of rounds that start after 0, 1, 2 and 3 lost rounds in a row. */
export function usualStreaks(p: RoundParams): number[] {
  const reached = [1];
  winChances(p).slice(0, CERTAIN_AFTER).forEach((win, s) => reached.push(reached[s]! * (1 - win)));
  return normalise(reached);
}

/** Average chance that an open 5-star is the featured character. */
export function averageShare(p: RoundParams): number {
  const win = winChances(p);
  return usualStreaks(p).reduce((sum, chance, s) => sum + chance * win[s]!, 0);
}

/** Chance that the next 5-star is the featured character, for the position in `p`. */
export function nextShare(p: Params): number {
  if (p.guaranteed) return 1;
  return p.streak === UNKNOWN ? averageShare(p) : winChances(p)[p.streak]!;
}

/** PMF of the 5-stars needed for `copies` copies: result[k] is the chance to need exactly k. */
export function fiveStarsNeeded(p: Params): number[] {
  const win = winChances(p);
  const most = 2 * p.copies;
  // at[s][k]: chance to stand after s lost rounds in a row with k 5-stars used.
  const empty = () => Array.from({ length: CERTAIN_AFTER + 1 }, () => new Array<number>(most + 1).fill(0));
  const lostTo = (s: number) => Math.min(s + 1, CERTAIN_AFTER);

  let at = empty();
  const start = startingStreaks(p);
  let left = p.copies;
  if (p.guaranteed) {
    // The current round is already lost: one more 5-star ends it.
    start.forEach((chance, s) => (at[lostTo(s)]![1]! += chance));
    left--;
  } else start.forEach((chance, s) => (at[s]![0] = chance));

  for (; left > 0; left--) {
    const next = empty();
    at.forEach((row, s) =>
      row.forEach((chance, k) => {
        if (chance === 0) return;
        next[0]![k + 1]! += chance * win[s]!;
        if (win[s]! < 1) next[lostTo(s)]![k + 2]! += chance * (1 - win[s]!);
      }),
    );
    at = next;
  }
  return Array.from({ length: most + 1 }, (_, k) => at.reduce((sum, row) => sum + row[k]!, 0));
}

/** Chances of the rounds lost in a row before the current one. An unknown streak is spread as it usually is. */
function startingStreaks(p: Params): number[] {
  if (p.streak !== UNKNOWN) return winChances(p).map((_, s) => (s === p.streak ? 1 : 0));
  const usual = usualStreaks(p);
  if (!p.guaranteed) return usual;
  // Holding a guarantee means that the current round was lost.
  const win = winChances(p);
  const lost = usual.map((chance, s) => chance * (1 - win[s]!));
  return lost.some((x) => x > 0) ? normalise(lost) : [1, 0, 0, 0];
}

function normalise(weights: number[]): number[] {
  const total = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => w / total);
}
