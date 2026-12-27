import { defineParams, type Field, type Values } from '../../../lib/params.ts';
import { PACK, POINTS_CAP, RARITIES, type Rarity } from './rules.ts';

/** Rarities with an own chance for cards 4 and 5. 1 diamond never appears there; 2 diamonds get the rest. */
export type Upper = Exclude<Rarity, 'd1' | 'd2'>;
export const UPPER = RARITIES.slice(2).map((r) => r.id as Upper);

type CardsKey = `n_${Rarity}`;
type OwnedKey = `own_${Rarity}`;
type PriceKey = `pts_${Rarity}`;
type FourthKey = `c4_${Upper}`;
type FifthKey = `c5_${Upper}`;
type OddsKey = FourthKey | FifthKey;

type PlainKey =
  | 'want' | 'copies' | 'held' | 'perday' | 'glasses' | 'days' | 'goal'
  | 'points' | 'rare' | 'bonus' | 'bonus2' | 'glasspack' | 'goldpack' | 'goldusd' | 'players' | 'seed';

export type ParamKey = PlainKey | CardsKey | OwnedKey | PriceKey | OddsKey;
export type Params = Values<ParamKey>;

/** Keeps the largest joint calculation of the diamond cards usable on a phone. */
const MAX_CARDS: Partial<Record<Rarity, number>> = { d1: 120, d2: 60, d3: 40, d4: 30 };

const perRarity = <K extends string>(key: (id: Rarity) => K, field: (r: (typeof RARITIES)[number]) => Field) =>
  Object.fromEntries(RARITIES.map((r) => [key(r.id), field(r)])) as Record<K, Field>;

const odds = (slot: 'c4' | 'c5', value: 'fourth' | 'fifth') =>
  Object.fromEntries(
    RARITIES.slice(2).map((r) => [
      `${slot}_${r.id}`,
      {
        label: `${slot === 'c4' ? '4th' : '5th'} card is ${r.adj}, %`,
        min: 0,
        max: 100,
        fallback: r[value],
        decimals: 3,
      },
    ]),
  ) as Record<OddsKey, Field>;

const fields: Record<ParamKey, Field> = {
  want: { label: 'Rarity of the card', min: 0, max: RARITIES.length - 1, fallback: 5 },
  copies: { label: 'Copies you still need', min: 1, max: 2, fallback: 1 },
  held: { label: 'Pack points you have', min: 0, max: POINTS_CAP, fallback: 0 },
  perday: { label: 'Packs per day', min: 1, max: 20, fallback: PACK.perDay },
  glasses: { label: 'Pack hourglasses saved', min: 0, max: 12_000, fallback: 0 },
  days: { label: 'Days you will keep opening', min: 0, max: 1000, fallback: 30 },
  goal: { label: 'Collection goal', min: 0, max: 1, fallback: 0 },
  ...perRarity((id): CardsKey => `n_${id}`, (r) => ({
    label: `Different ${r.adj} cards in the pack`, min: 1, max: MAX_CARDS[r.id] ?? 60, fallback: r.cards,
  })),
  ...perRarity((id): OwnedKey => `own_${id}`, (r) => ({
    label: `Different ${r.adj} cards owned`, min: 0, max: MAX_CARDS[r.id] ?? 60, fallback: 0,
  })),
  ...perRarity((id): PriceKey => `pts_${id}`, (r) => ({
    label: `Points for a ${r.adj} card`, min: 5, max: POINTS_CAP, fallback: r.price,
  })),
  ...odds('c4', 'fourth'),
  ...odds('c5', 'fifth'),
  points: { label: 'Points per pack', min: 2, max: 100, fallback: PACK.points },
  rare: { label: 'Rare pack, %', min: 0, max: 5, fallback: PACK.rare, decimals: 3 },
  bonus: { label: 'Sixth card, %', min: 0, max: 100, fallback: PACK.bonus, decimals: 3 },
  bonus2: { label: 'Sixth card has 2 shiny stars, %', min: 0, max: 100, fallback: PACK.bonusTwo, decimals: 3 },
  glasspack: { label: 'Hourglasses per pack', min: 1, max: 100, fallback: PACK.hourglasses },
  goldpack: { label: 'Poké Gold per pack', min: 1, max: 100, fallback: PACK.gold },
  goldusd: { label: 'Price of 100 Poké Gold, USD', min: 0, max: 1000, fallback: PACK.goldPrice, decimals: 2 },
  players: { label: 'Simulated players', min: 100, max: 20_000, fallback: 5000 },
  seed: { label: 'Seed', min: 0, max: 999_999_999, fallback: 1 },
};

/** The chances of one card cannot add up to more than 100%: each may use what the rarities before it leave. */
const oddsLimits = Object.fromEntries(
  (['c4', 'c5'] as const).flatMap((slot) =>
    UPPER.map((id, i) => [
      `${slot}_${id}`,
      (p: Params) => Math.round((100 - UPPER.slice(0, i).reduce((sum, u) => sum + p[`${slot}_${u}`], 0)) * 1000) / 1000,
    ]),
  ),
) as Record<OddsKey, (p: Params) => number>;

const ownedLimits = Object.fromEntries(
  RARITIES.map((r) => [`own_${r.id}`, (p: Params) => p[`n_${r.id}`]]),
) as Record<OwnedKey, (p: Params) => number>;

export const packParams = defineParams<ParamKey>(fields, { limits: { ...oddsLimits, ...ownedLimits } });

/** Packs you can open by the end of the days you plan for. */
export const packsByEnd = (p: Params): number => packsNow(p) + p.perday * p.days;
export const packsNow = (p: Params): number => Math.floor(p.glasses / p.glasspack);
/** The day on which pack number `pack` is opened; 0 = today, with hourglasses. */
export const dayOfPack = (p: Params, pack: number): number => Math.max(0, Math.ceil((pack - packsNow(p)) / p.perday));
