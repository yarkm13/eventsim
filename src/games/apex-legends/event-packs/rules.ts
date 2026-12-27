// The numbers of the page, each with its source. The settings in params.ts start from these.

import type { Source } from '../../../components/Sources.tsx';

const CHECKED = '2026-12-27';
const DISCLOSURES = {
  title: 'EA, Additional Pack Disclosures',
  url: 'https://www.ea.com/games/apex-legends/additional-pack-disclosures',
} as const;
const FAQ = { title: 'EA, Apex Legends FAQ', url: 'https://www.ea.com/games/apex-legends/apex-legends/faq' } as const;

/** Rarest last. Counts and chances in percent of the Godzilla event packs, EA disclosures page. */
export const GODZILLA = [
  { items: 16, rate: 74.94 },
  { items: 10, rate: 20 },
  { items: 8, rate: 5 },
  { items: 1, rate: 0.06 },
] as const;

export const RARITIES = ['Epic', 'Legendary', 'Iconic', 'Mythic'] as const;

/** EA FAQ price list, "Collection Event Pack". */
export const EVENT_PACK_PRICE = 700;
/** EA FAQ price list, "Rare Apex Pack", the ordinary pack. */
export const APEX_PACK_PRICE = 100;
/** EA FAQ and the drop rate notice of October 2024: percent per standard pack, and the guarantee. */
export const SHARD_RATE = 0.045;
export const SHARD_LIMIT = 500;
/** Seen in the January 2024 event for the first packs. Only used once the player enters how many are cheaper. */
export const CHEAP_PACK_PRICE = 100;

export const SOURCES: Source[] = [
  {
    what: 'Items and chances by rarity, Godzilla event (10 Nov to 1 Dec 2026)',
    value: '16 Epic 74.94%, 10 Legendary 20%, 8 Iconic 5%, 1 Mythic 0.06%',
    ...DISCLOSURES,
    kind: 'official',
    checked: CHECKED,
  },
  {
    what: 'No duplicates, and an item’s chance is the chance of its rarity divided by the items in that rarity’s pool',
    ...DISCLOSURES,
    kind: 'official',
    checked: CHECKED,
  },
  {
    what: 'Rarity is drawn first, then every item you do not own in it is equally likely',
    value: 'stated for standard Apex Packs',
    ...FAQ,
    kind: 'official',
    checked: CHECKED,
  },
  {
    what: 'One event item and two standard items per pack',
    value: 'stated for the 7th Anniversary event, 2026',
    title: 'EA, 7th Anniversary event',
    url: 'https://www.ea.com/games/apex-legends/apex-legends/news/7-year-anniversary',
    kind: 'official',
    checked: CHECKED,
  },
  {
    what: 'Price of a Collection Event Pack',
    value: '700 Apex Coins',
    ...FAQ,
    kind: 'official',
    checked: CHECKED,
  },
  {
    what: 'The same price for other events, such as Godzilla',
    title: 'We found no published price for the Godzilla packs, so use the price in your store',
    kind: 'assumed',
  },
  {
    what: 'Cheaper first packs in one event of January 2024',
    value: '100 Apex Coins at first, then 500, later 1,000',
    title: 'Icon Era forum, one player’s purchases. Off by default here',
    url: 'https://icon-era.com/threads/new-apex-legends-and-final-fantasy-crossover-event-stuns-fans-with-290-microtransactions.8621/',
    kind: 'reported',
    checked: CHECKED,
  },
  {
    what: 'When you own a whole rarity, its chance is shared by the others in proportion',
    title: 'EA does not say what happens then. Every pack still has to hold an event item',
    kind: 'assumed',
  },
  {
    what: 'Heirloom Shards in standard Apex Packs',
    value: '0.045% per pack, at the latest in pack 500',
    ...FAQ,
    kind: 'official',
    checked: CHECKED,
  },
  {
    what: 'Extra rewards for collecting enough event items, only from packs opened during the event',
    value: 'in some events',
    ...FAQ,
    kind: 'official',
    checked: CHECKED,
  },
  {
    what: 'Price of a standard Apex Pack',
    value: '100 Apex Coins',
    ...FAQ,
    kind: 'official',
    checked: CHECKED,
  },
  {
    what: 'Your budget',
    value: '7,000 Apex Coins',
    title: 'A placeholder, equal to 10 packs. Enter your own',
    kind: 'assumed',
  },
];
