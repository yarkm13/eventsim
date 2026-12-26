// Plays the event piece by piece, with real piece identities and none of the maths in exact.ts.
// Only the buying advice is taken from there, because it is the thing being checked.

import { BUNDLE, STOP, type Rules } from './exact.ts';

export interface SimInput {
  rules: Rules;
  owned: number;
  dupes: number;
  days: number;
  /** Advice by owned * exchange + dupes. */
  action: Uint8Array;
  players: number;
  seed: number;
}

export interface SimResult {
  players: number;
  freeChance: number;
  medianDay: number;
  meanDay: number;
  finish: number;
  spend: number;
  net: number;
  buyChance: number;
}

export interface Received {
  piece: number;
  isNew: boolean;
  /** Missing piece handed over because this duplicate filled the counter. */
  exchangedFor: number | null;
}

export interface Step {
  kind: 'day' | 'purchase';
  /** Day number, or purchase number. */
  number: number;
  cost: number;
  received: Received[];
  dupesAfter: number;
}

export interface Replay {
  start: number[];
  steps: Step[];
  finished: boolean;
  spend: number;
}

type Random = () => number;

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

const pick = (random: Random, n: number) => Math.floor(random() * n);

class Collection {
  private readonly rules: Rules;
  private readonly random: Random;
  private readonly has: Uint8Array;
  private readonly missing: number[];
  dupes: number;

  constructor(rules: Rules, random: Random, missing: number[], dupes: number) {
    this.rules = rules;
    this.random = random;
    this.missing = missing;
    this.dupes = dupes;
    this.has = new Uint8Array(rules.total).fill(1);
    for (const piece of missing) this.has[piece] = 0;
  }

  get full(): boolean {
    return this.missing.length === 0;
  }

  get position(): number {
    return (this.rules.total - this.missing.length) * this.rules.exchange + this.dupes;
  }

  copy(): Collection {
    return new Collection(this.rules, this.random, [...this.missing], this.dupes);
  }

  receive(log?: Received[]): void {
    const piece = pick(this.random, this.rules.total);
    const isNew = this.has[piece] === 0;
    let exchangedFor: number | null = null;
    if (isNew) {
      this.take(this.missing.indexOf(piece));
    } else if (++this.dupes === this.rules.exchange) {
      this.dupes = 0;
      exchangedFor = this.take(pick(this.random, this.missing.length));
    }
    log?.push({ piece, isNew, exchangedFor });
  }

  private take(slot: number): number {
    const piece = this.missing[slot]!;
    this.missing[slot] = this.missing.at(-1)!;
    this.missing.pop();
    this.has[piece] = 1;
    return piece;
  }
}

function newPlayer(input: SimInput, player: number): { collection: Collection; missing: number[] } {
  const random = playerRandom(input.seed, player);
  const missing = Array.from({ length: input.rules.total }, (_, i) => i);
  for (let i = 0; i < input.owned; i++) missing.splice(pick(random, missing.length), 1);
  return { collection: new Collection(input.rules, random, [...missing], input.dupes), missing };
}

function playDay(c: Collection, daily: number, log?: Received[]): void {
  for (let n = 0; n < daily && !c.full; n++) c.receive(log);
}

/** Buys as advised until the collection is full or the advice is to stop. */
function buy(c: Collection, input: SimInput, steps?: Step[]): { spend: number; purchases: number } {
  const { rules, action } = input;
  let spend = 0;
  let purchases = 0;
  while (!c.full && action[c.position] !== STOP) {
    const isBundle = action[c.position] === BUNDLE;
    const cost = isBundle ? rules.bundlePrice : rules.price;
    const received: Received[] = [];
    for (let n = isBundle ? rules.bundle : 1; n > 0 && !c.full; n--) c.receive(received);
    spend += cost;
    purchases++;
    steps?.push({ kind: 'purchase', number: purchases, cost, received, dupesAfter: c.dupes });
  }
  return { spend, purchases };
}

export function simulate(input: SimInput): SimResult {
  const { rules, days, players } = input;
  const finishedOn: number[] = [];
  let free = 0;
  let finished = 0;
  let spend = 0;
  let buyers = 0;
  for (let player = 1; player <= players; player++) {
    const { collection } = newPlayer(input, player);
    let day = 0;
    while (day < days && !collection.full) {
      day++;
      playDay(collection, rules.daily);
    }
    if (collection.full) {
      free++;
      finished++;
    } else {
      const shopper = collection.copy();
      const bill = buy(shopper, input);
      spend += bill.spend;
      if (bill.purchases > 0) buyers++;
      if (shopper.full) finished++;
      // The same player without the shop, for the free finish day.
      while (!collection.full) {
        day++;
        playDay(collection, rules.daily);
      }
    }
    finishedOn[day] = (finishedOn[day] ?? 0) + 1;
  }

  let meanDay = 0;
  let medianDay = -1;
  let seen = 0;
  finishedOn.forEach((count, day) => {
    meanDay += (day * count) / players;
    seen += count;
    if (medianDay === -1 && seen >= players / 2) medianDay = day;
  });
  return {
    players,
    freeChance: free / players,
    medianDay,
    meanDay,
    finish: finished / players,
    spend: spend / players,
    net: (finished * rules.prize - spend) / players,
    buyChance: buyers / players,
  };
}

/** The same player as number `player` in `simulate`, written down step by step. */
export function replay(input: SimInput, player: number): Replay {
  const { collection, missing } = newPlayer(input, player);
  const absent = new Set(missing);
  const start = Array.from({ length: input.rules.total }, (_, i) => i).filter((i) => !absent.has(i));
  const steps: Step[] = [];
  for (let day = 1; day <= input.days && !collection.full; day++) {
    const received: Received[] = [];
    playDay(collection, input.rules.daily, received);
    steps.push({ kind: 'day', number: day, cost: 0, received, dupesAfter: collection.dupes });
  }
  const { spend } = buy(collection, input, steps);
  return { start, steps, finished: collection.full, spend };
}
