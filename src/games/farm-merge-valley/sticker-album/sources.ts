import type { Source } from '../../../components/Sources.tsx';
import * as R from './rules.ts';

const patch = (release: number) => `https://app.betahub.io/projects/pr-5287410136/releases/${release}`;
const WIKI = 'https://farm-merge-valley.fandom.com/wiki';
const checked = '2026-12-27';
const list = (values: readonly number[]) => values.join(', ');

export const SOURCES: Source[] = [
  {
    kind: 'official',
    what: 'Stars for starting a raffle, once a day',
    value: `${R.RAFFLE_BOOST} times the sticker's stars, at once`,
    title: 'Patch notes 1.70.9, Reddit, October 2025. We read it as the total, not as an extra on top',
    url: patch(1821),
    checked,
  },
  {
    kind: 'official',
    what: 'Duplicates the game offers to raffle',
    value: '4 and 5 stars',
    title: 'Patch notes 1.75.0-1, Reddit, March 2026: no longer offered for 1 to 3 stars',
    url: patch(2985),
    checked,
  },
  {
    kind: 'official',
    what: 'Entering a raffle',
    value: 'a button in the post',
    title: 'Patch notes 1.71.0-6, Reddit, November 2025',
    url: patch(1942),
    checked,
  },
  {
    kind: 'official',
    what: 'Stickers in the album',
    value: String(R.ALBUM),
    title: 'Patch notes 1.71.0-6, Reddit. The same notes say that a vault without a new sticker for you cannot be opened',
    url: patch(1942),
    checked,
  },
  {
    kind: 'reported',
    what: 'Stickers in a pack, Common to Legendary',
    value: `${list(R.CARDS)}, at least one of the level of the pack`,
    title: 'Game wiki, update 1.63.6 of June 2025, which is old. We could only read excerpts of the wiki',
    url: `${WIKI}/Update_Logs`,
    checked,
  },
  {
    kind: 'reported',
    what: 'Album and Star Vault reset',
    value: `every ${R.ALBUM_DAYS} days`,
    title: 'Game wiki, update 1.63.6 of June 2025, excerpt',
    url: `${WIKI}/Update_Logs`,
    checked,
  },
  {
    kind: 'reported',
    what: 'A vault pack holds at least one sticker you do not own',
    title: 'Game wiki, page on the sticker album, excerpt',
    url: `${WIKI}/Sticker_Album`,
    checked,
  },
  {
    kind: 'assumed',
    what: 'What a vault gives',
    value: 'one new sticker of its own level',
    title: 'Only the new sticker is reported, not its level. Check what each vault in your game promises.',
  },
  {
    kind: 'assumed',
    what: 'Price of the vaults, 1 to 5 stars',
    value: `${list(R.VAULT_PRICE)} stars`,
    title: 'Not published. The Star Vault in your game shows the real prices.',
  },
  {
    kind: 'assumed',
    what: 'Stars for a duplicate, 1 to 5 stars',
    value: list(R.DUPE_STARS),
    title: 'Not published. The wiki only says that rarer stickers give a different number.',
  },
  {
    kind: 'assumed',
    what: 'Stickers of each level, 1 to 5 stars',
    value: list(R.SIZE),
    title: `Only the total of ${R.ALBUM} is known. Count the levels in your album.`,
  },
  {
    kind: 'assumed',
    what: 'Level of the other stickers in a pack, 1 to 5 stars',
    value: `${R.ODDS.map((o) => `${o}%`).join(', ')}`,
    title: 'Not published. Only the guaranteed sticker is known.',
  },
  {
    kind: 'assumed',
    what: 'Packs per week, Common to Legendary',
    value: list(R.PACKS_PER_WEEK),
    title: 'Depends on how much you play. The wiki mentions up to 10 daily challenges that give packs.',
  },
  {
    kind: 'assumed',
    what: 'Raffles you check per day, and players in each',
    value: `5 and ${R.ENTRANTS}`,
    title: 'No source gives a typical number. Look at a few raffle posts.',
  },
];
