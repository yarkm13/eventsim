// Default numbers of the page and where each one comes from. All read on 2026-12-27.
// Lists by rarity are in the order of RARITIES.

import type { Source } from '../../../components/Sources.tsx';

export const RARITIES = ['Common', 'Rare', 'Epic', 'Legendary'] as const;
export const COMMON = 0;
export const RARE = 1;
export const EPIC = 2;
export const LEGENDARY = 3;

export const PACK_CARDS = 5;
/** Copies of a card that fit in a deck, and so the copies a full set needs. */
export const COPIES = [2, 2, 2, 1] as const;

const CHECKED = '2026-12-27';
const STATISTICS = 'https://hearthstone.wiki.gg/wiki/Card_pack_statistics';
const PACK = 'https://hearthstone.wiki.gg/wiki/Card_pack';
const DUST = 'https://hearthstone.wiki.gg/wiki/Arcane_Dust';
const PROTECTION = 'https://hearthstone.wiki.gg/wiki/Duplicate_protection';
const SET = 'https://hearthstone.wiki.gg/wiki/Reign_of_the_Black_Empire';

// STATISTICS, quoting Blizzard's support page of 14 March 2023.
export const LEGENDARY_AVERAGE = 5; // percent of packs, guarantee included
export const LEGENDARY_CAP = 40;
export const FIRST_LEGENDARY_CAP = 10;
export const EPIC_AVERAGE = 21;
export const EPIC_CAP = 10;
export const COMMONS_PER_PACK = 3.5;
/** Percent of packs with a golden Common, Rare, Epic, Legendary and a signature Legendary. */
export const GOLDEN_AVERAGE = [8.1, 7.1, 1.4, 0.6, 0.6] as const;

// DUST. Signature cards give the same as golden ones since patch 26.0.
export const CRAFT = [40, 100, 400, 1600] as const;
export const DISENCHANT = [5, 20, 100, 400] as const;
export const GOLDEN_DISENCHANT = [50, 100, 400, 1600, 1600] as const;

// SET: 43, 38, 27 and 27 cards. Two of the Legendaries (Archaedas and M.O.T.H.E.R.) never come from packs.
export const SET_CARDS = [43, 38, 27, 25] as const;

export const PACK_GOLD = 100; // PACK
export const PACK_DOLLARS = 1.25; // PACK: 40 packs for $49.99
export const PACKS_PER_WEEK = 5; // our placeholder

export const SOURCES: Source[] = [
  {
    kind: 'reported',
    what: 'Packs with a Legendary',
    value: '5.0% on average, one within 40 packs',
    title: 'Hearthstone Wiki, quoting Blizzard in March 2023. The Blizzard page itself needs a login, so we could not read it',
    url: STATISTICS,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'First Legendary of a set',
    value: 'within 10 packs',
    title: 'Hearthstone Wiki, card pack statistics',
    url: STATISTICS,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Packs with an Epic',
    value: '21.0% on average, one within 10 packs',
    title: 'Hearthstone Wiki, card pack statistics',
    url: STATISTICS,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Normal Commons in a pack',
    value: 'about 3.5 on average',
    title: 'Hearthstone Wiki, card pack statistics',
    url: STATISTICS,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Packs with a golden Common, Rare, Epic or Legendary, or a signature Legendary',
    value: '8.1%, 7.1%, 1.4%, 0.6% and 0.6%',
    title: 'Hearthstone Wiki, card pack statistics',
    url: STATISTICS,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'No repeats until you had every card of that rarity',
    title: 'Hearthstone Wiki, duplicate protection. Crafted and disenchanted cards count as owned',
    url: PROTECTION,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Dust to craft a Common, Rare, Epic, Legendary',
    value: '40, 100, 400, 1,600',
    title: 'Hearthstone Wiki, Arcane Dust',
    url: DUST,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Dust from a Common, Rare, Epic, Legendary',
    value: '5, 20, 100, 400 (golden 50, 100, 400, 1,600)',
    title: 'Hearthstone Wiki, Arcane Dust',
    url: DUST,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Cards in Reign of the Black Empire packs',
    value: '43 Commons, 38 Rares, 27 Epics, 25 Legendaries',
    title: 'Hearthstone Wiki, page last edited shortly before the release in October 2026. We left out 2 of the 27 Legendaries because they never come from packs',
    url: SET,
    checked: CHECKED,
  },
  {
    kind: 'official',
    what: 'Class sets add cards to the packs of their expansion',
    title: 'Blizzard, about the class sets of Escape from Violet Hold in August 2026. We found none for Reign of the Black Empire yet',
    url: 'https://hearthstone.blizzard.com/en-us/news/24293282/discover-the-untold-stories-of-azeroths-most-wanted-with-new-class-sets',
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Price of a pack',
    value: '100 gold, or $1.25 when buying 40 for $49.99',
    title: 'Hearthstone Wiki, which warns that some prices may be old. Check the shop',
    url: PACK,
    checked: CHECKED,
  },
  {
    kind: 'assumed',
    what: 'How the chance grows between two Legendaries or Epics',
    value: 'flat, then the guarantee',
    title: 'Blizzard says the chance rises but not by how much. Our flat chance is set so that the average with the guarantee matches theirs',
  },
  {
    kind: 'assumed',
    what: 'Packs you open per week',
    value: '5',
    title: 'A placeholder. Enter your own number',
  },
];
