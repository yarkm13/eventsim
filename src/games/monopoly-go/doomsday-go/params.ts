import { daysBetween } from '../../../lib/catalog.ts';
import { defineParams, type Field, type Values } from '../../../lib/params.ts';
import event from './event.ts';
import { ALBUM_DAYS, albumTiers, FIRST_ALBUM, ODDS, PACKS, TIERS } from './rules.ts';

type OddsPack = keyof typeof ODDS;
/** 1 star is not a field: it takes what the others leave. */
type OddsTier = '2' | '3' | '4' | '4g' | '5' | '5g' | '6';
export type OddsKey = `${OddsPack}${OddsTier}`;

export const ODDS_PACKS = Object.keys(ODDS) as OddsPack[];
export const ODDS_TIERS: readonly OddsTier[] = ['2', '3', '4', '4g', '5', '5g', '6'];
export const oddsKeys = (pack: OddsPack): OddsKey[] => ODDS_TIERS.map((t) => `${pack}${t}` as const);

const oddsFields = Object.fromEntries(
  ODDS_PACKS.flatMap((pack) =>
    oddsKeys(pack).map((key, i): [OddsKey, Field] => [
      key,
      { label: `${TIERS[i + 1]!.name}, %`, min: 0, max: 100, fallback: ODDS[pack][i]!, decimals: 3 },
    ]),
  ),
) as Record<OddsKey, Field>;

/** The levels of one pack cannot add up to more than 100%. */
const oddsLimits = Object.fromEntries(
  ODDS_PACKS.flatMap((pack) =>
    oddsKeys(pack).map((key, i, keys) => [
      key,
      (p: Record<OddsKey, number>) => Math.round((100 - keys.slice(0, i).reduce((sum, k) => sum + p[k], 0)) * 1000) / 1000,
    ]),
  ),
) as Record<OddsKey, (p: Record<OddsKey, number>) => number>;

const missing = (tier: number): Field => ({
  label: TIERS[tier]!.name,
  min: 0,
  max: albumTiers(1)[tier]!,
  fallback: FIRST_ALBUM[tier]!,
});
const perWeek = (label: string, fallback: number): Field => ({ label, min: 0, max: 50, fallback });

/** Stickers a simulation may draw in total, so that it stays within seconds on a phone. */
const MAX_DRAWS = 25_000_000;

const ownFields = {
  album: { label: 'Album', min: 0, max: 1, fallback: 0 },
  days: {
    label: 'Days left',
    min: 0,
    max: ALBUM_DAYS,
    // The whole album: what the built HTML shows. albumParamsOn() has the days that remain.
    fallback: ALBUM_DAYS,
  },
  stars: { label: 'Stars saved', min: 0, max: 5000, fallback: 0 },
  m1: missing(0),
  m2: missing(1),
  m3: missing(2),
  m4: missing(3),
  g4: missing(4),
  m5: missing(5),
  g5: missing(6),
  m6: missing(7),
  green: perWeek('Green', 10),
  orange: perWeek('Orange', 7),
  pink: perWeek('Pink', 5),
  blue: perWeek('Blue', 3),
  purple: perWeek('Purple', 1),
  red: perWeek('Red', 0),
  trades: { label: 'Trades per week', min: 0, max: 35, fallback: 0 },
  wilds: { label: 'Wild Stickers', min: 0, max: 50, fallback: 0 },
  v1: { label: 'Small vault, stars', min: 50, max: 5000, fallback: 250 },
  v1rolls: { label: 'Small vault, rolls', min: 0, max: 100_000, fallback: 250 },
  v2: { label: 'Middle vault, stars', min: 50, max: 5000, fallback: 450 },
  v2rolls: { label: 'Middle vault, rolls', min: 0, max: 100_000, fallback: 350 },
  v2pink: { label: 'Middle vault, pink packs', min: 0, max: 10, fallback: 1 },
  v2blue: { label: 'Middle vault, blue packs', min: 0, max: 10, fallback: 1 },
  v3: { label: 'Top vault, stars', min: 50, max: 5000, fallback: 700 },
  v3rolls: { label: 'Top vault, rolls', min: 0, max: 100_000, fallback: 500 },
  v3blue: { label: 'Top vault, blue packs', min: 0, max: 10, fallback: 1 },
  v3purple: { label: 'Top vault, purple packs', min: 0, max: 10, fallback: 1 },
  v3swap: { label: 'Top vault, Swap Packs', min: 0, max: 10, fallback: 1 },
  goldshare: { label: 'Gold share of guaranteed 4 and 5 stars, %', min: 0, max: 100, fallback: 40 },
} satisfies Record<string, Field>;

const checkFields = {
  players: { label: 'Simulated players', min: 200, max: 20_000, fallback: 4000 },
  seed: { label: 'Seed', min: 0, max: 999_999_999, fallback: 1 },
} satisfies Record<string, Field>;

const tierLimits = Object.fromEntries(
  TIERS.map((t, i) => [t.key, (p: { album: number }) => albumTiers(p.album)[i]!]),
) as Record<(typeof TIERS)[number]['key'], (p: { album: number }) => number>;

type Key = keyof typeof ownFields | OddsKey | keyof typeof checkFields;

const defineAlbum = (days: number) =>
  defineParams<Key>(
    { ...ownFields, days: { ...ownFields.days, fallback: days }, ...oddsFields, ...checkFields },
    {
    limits: {
      ...tierLimits,
      ...oddsLimits,
      // Four runs per player, plus the packs from at most one vault a day.
      players: (p) => {
        const weekly = PACKS.reduce((sum, pack) => sum + p[pack.key] * pack.stickers, 0);
        const vault = Math.max((p.v2pink + 2 * p.v2blue) * 2, 4 * p.v3blue + 6 * p.v3purple + 7 * p.v3swap);
        return Math.floor(MAX_DRAWS / (4 * (p.days / 7) * weekly + 2 * (p.days + 1) * vault + 1));
      },
    },
  },
  );

export const albumParams = defineAlbum(ALBUM_DAYS);

/** The parameters with the days left counted from `today` as their default. */
export const albumParamsOn = (today: string) =>
  defineAlbum(Math.min(ALBUM_DAYS, Math.max(0, daysBetween(today, event.endsOn!))));

export type ParamKey = (typeof albumParams.keys)[number];
export type Params = Values<ParamKey>;

export const missingOf = (p: Params): number[] => TIERS.map((t) => p[t.key]);
