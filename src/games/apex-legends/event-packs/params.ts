import { defineParams, type Values } from '../../../lib/params.ts';
import { APEX_PACK_PRICE, CHEAP_PACK_PRICE, EVENT_PACK_PRICE, GODZILLA, RARITIES, SHARD_LIMIT, SHARD_RATE } from './rules.ts';

/** Keeps the exact calculation instant on a phone. */
export const MAX_ITEMS = 60;

const [epic, legendary, iconic, mythic] = GODZILLA;
const items = (label: string, min: number, fallback: number) => ({ label, min, max: MAX_ITEMS, fallback });
const owned = (label: string) => ({ label, min: 0, max: MAX_ITEMS, fallback: 0 });
const rate = (label: string, fallback: number) => ({ label, min: 0.01, max: 100, fallback, decimals: 3 });
const coins = (label: string, fallback: number, max = 1_000_000) => ({ label, min: 0, max, fallback });

export const packParams = defineParams(
  {
    /** Index in RARITIES. */
    want: { label: 'Item you want', min: 0, max: 3, fallback: 3 },
    epics: items('Epic items', 1, epic.items),
    legendaries: items('Legendary items', 0, legendary.items),
    iconics: items('Iconic items', 0, iconic.items),
    mythics: items('Mythic items', 0, mythic.items),
    epicRate: rate('Epic chance, %', epic.rate),
    legendaryRate: rate('Legendary chance, %', legendary.rate),
    iconicRate: rate('Iconic chance, %', iconic.rate),
    mythicRate: rate('Mythic chance, %', mythic.rate),
    epicOwned: owned('Epic items owned'),
    legendaryOwned: owned('Legendary items owned'),
    iconicOwned: owned('Iconic items owned'),
    mythicOwned: owned('Mythic items owned'),
    free: { label: 'Unopened event packs', min: 0, max: MAX_ITEMS, fallback: 0 },
    budget: coins('Budget, Apex Coins', 7000),
    price: coins('Price of an event pack', EVENT_PACK_PRICE, 100_000),
    cheapPacks: { label: 'Cheaper until you own', min: 0, max: MAX_ITEMS, fallback: 0 },
    cheapPrice: coins('Cheaper price', CHEAP_PACK_PRICE, 100_000),
    direct: coins('Store price of the item', 0),
    shardPacks: { label: 'Standard packs since your last shards', min: 0, max: 999, fallback: 0 },
    shardRate: { label: 'Shard chance per pack, %', min: 0, max: 100, fallback: SHARD_RATE, decimals: 3 },
    shardLimit: { label: 'Shards guaranteed by pack', min: 1, max: 1000, fallback: SHARD_LIMIT },
    apexPrice: coins('Price of a standard pack', APEX_PACK_PRICE, 100_000),
    players: { label: 'Simulated players', min: 1000, max: 50_000, fallback: 20_000 },
    seed: { label: 'Seed', min: 1, max: 999_999, fallback: 1 },
  },
  {
    limits: {
      legendaries: (p) => MAX_ITEMS - p.epics,
      iconics: (p) => MAX_ITEMS - p.epics - p.legendaries,
      mythics: (p) => MAX_ITEMS - p.epics - p.legendaries - p.iconics,
      epicOwned: (p) => p.epics,
      legendaryOwned: (p) => p.legendaries,
      iconicOwned: (p) => p.iconics,
      mythicOwned: (p) => p.mythics,
    },
    // The guarantee can be set below the count, so the count follows it.
    resolve: (p) => ({ ...p, shardPacks: Math.min(p.shardPacks, p.shardLimit - 1) }),
  },
);

export type ParamKey = (typeof packParams.keys)[number];
export type Params = Values<ParamKey>;

export interface Rarity {
  name: string;
  items: number;
  owned: number;
  /** Published chance, in percent. */
  rate: number;
}

export const raritiesOf = (p: Params): Rarity[] => [
  { name: RARITIES[0], items: p.epics, owned: p.epicOwned, rate: p.epicRate },
  { name: RARITIES[1], items: p.legendaries, owned: p.legendaryOwned, rate: p.legendaryRate },
  { name: RARITIES[2], items: p.iconics, owned: p.iconicOwned, rate: p.iconicRate },
  { name: RARITIES[3], items: p.mythics, owned: p.mythicOwned, rate: p.mythicRate },
];
