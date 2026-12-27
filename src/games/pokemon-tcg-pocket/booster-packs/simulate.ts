// Opens packs card by card, with real cards and none of the maths in race.ts, pack.ts and collect.ts.

import { pick, pickWeighted, playerRandom, type Random } from '../../../lib/random.ts';
import { packsByEnd, UPPER, type Params } from './params.ts';
import { DIAMONDS, FIRST_SECRET, POINTS_CAP, RARITIES } from './rules.ts';

export interface SimResult {
  players: number;
  /** Has the wanted card by the end of the planned days. */
  byEnd: number;
  meanPacks: number;
  luckyFirst: number;
  /** Collection complete after `checkAt` packs, with and without points. */
  collectors: number;
  checkAt: number;
  withPoints: number;
  luckOnly: number;
}

/** Calls `got(rarity, card)` for every card of a pack. */
type OpenPack = (random: Random, got: (rarity: number, card: number) => void) => void;

function packOpener(p: Params): OpenPack {
  const cards = RARITIES.map((r) => p[`n_${r.id}`]);
  const table = (slot: 'c4' | 'c5') => {
    const weights = [0, 100, ...UPPER.map((id) => p[`${slot}_${id}`])];
    for (const id of UPPER) weights[1]! -= p[`${slot}_${id}`];
    weights[1] = Math.max(0, weights[1]!);
    return weights;
  };
  const fourth = table('c4');
  const fifth = table('c5');
  const pool: [number, number][] = [];
  cards.forEach((n, rarity) => {
    if (rarity < FIRST_SECRET || (fourth[rarity] === 0 && fifth[rarity] === 0)) return;
    for (let card = 0; card < n; card++) pool.push([rarity, card]);
  });
  const oneShiny = RARITIES.findIndex((r) => r.id === 'w1');
  return (random, got) => {
    if (random() * 100 < p.rare) {
      if (pool.length > 0) for (let i = 0; i < 5; i++) got(...pool[pick(random, pool.length)]!);
      return;
    }
    const give = (rarity: number) => got(rarity, pick(random, cards[rarity]!));
    give(0);
    give(0);
    give(0);
    give(pickWeighted(random, fourth));
    give(pickWeighted(random, fifth));
    if (random() * 100 < p.bonus) give(random() * 100 < p.bonus2 ? oneShiny + 1 : oneShiny);
  };
}

export function simulate(p: Params, checkAt: number): SimResult {
  const open = packOpener(p);
  const collectors = Math.min(p.players, 2000);
  return { players: p.players, ...race(p, open), collectors, checkAt, ...collect(p, open, collectors, checkAt) };
}

function race(p: Params, open: OpenPack) {
  const price = p[`pts_${RARITIES[p.want]!.id}`];
  const deadline = packsByEnd(p);
  let byEnd = 0;
  let sum = 0;
  let lucky = 0;
  for (let player = 1; player <= p.players; player++) {
    const random = playerRandom(p.seed, player);
    let points = p.held;
    let needed = p.copies;
    let packs = 0;
    while (needed * price > points) {
      const before = needed;
      open(random, (rarity, card) => {
        if (rarity === p.want && card === 0) needed--;
      });
      packs++;
      points += p.points;
      if (needed <= 0) {
        // The pack that brings the last copy may also be the one whose points would have paid for it.
        if (before * price > points) lucky++;
        break;
      }
    }
    sum += packs;
    if (packs <= deadline) byEnd++;
  }
  return { byEnd: byEnd / p.players, meanPacks: sum / p.players, luckyFirst: lucky / p.players };
}

function collect(p: Params, open: OpenPack, players: number, checkAt: number) {
  const tiers: readonly number[] = p.goal === 1 ? [p.want] : DIAMONDS;
  const prices = RARITIES.map((r) => p[`pts_${r.id}`]);
  let complete = 0;
  let completeByLuck = 0;
  for (let player = 1; player <= players; player++) {
    const random = playerRandom(p.seed + 1, player);
    const missing = RARITIES.map((r, i) => {
      const set = new Set<number>();
      if (tiers.includes(i)) for (let card = p[`own_${r.id}`]; card < p[`n_${r.id}`]; card++) set.add(card);
      return set;
    });
    // The player who spends points misses at most the same cards.
    const plan = missing.map((set) => new Set(set));
    let points = p.held;
    let done = false;
    const spend = () => {
      const bill = tiers.reduce((total, t) => total + plan[t]!.size * prices[t]!, 0);
      if (bill <= points) done = true;
      while (!done && tiers.length === 1 && points >= POINTS_CAP) {
        const set = plan[tiers[0]!]!;
        const [first] = set;
        set.delete(first!);
        points -= prices[tiers[0]!]!;
        if (set.size === 0) done = true;
      }
    };
    spend();
    for (let n = 0; n < checkAt; n++) {
      open(random, (rarity, card) => {
        missing[rarity]!.delete(card);
        plan[rarity]!.delete(card);
      });
      points = Math.min(POINTS_CAP, points + p.points);
      if (!done) spend();
    }
    if (done) complete++;
    if (tiers.every((t) => missing[t]!.size === 0)) completeByLuck++;
  }
  return { withPoints: complete / players, luckOnly: completeByLuck / players };
}
