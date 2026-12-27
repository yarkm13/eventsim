import { Sources, type Source } from '../../../components/Sources.tsx';

const checked = '2026-12-27';
const HELP = 'https://support.monopolygo.com/article/';
const HELP_NOTE = 'Monopoly GO! Help Center, which we could only read as search excerpts';
const IGGM_ODDS = 'https://sportiveme.com/how-to-get-various-sticker-packs-in-monopoly-go-guide-by-iggm-com/';

const SOURCES: Source[] = [
  {
    kind: 'reported',
    what: 'Dates of the album',
    value: '25 Nov 2026 to 27 Jan 2027',
    title: 'theclick.gg. The hour, 4 pm Eastern, is not confirmed: trust the countdown in the game',
    url: 'https://www.theclick.gg/monopoly-go-doomsday-go-end-date/',
    checked,
  },
  {
    kind: 'reported',
    what: 'Sets in the first album and in Prestige',
    value: '22 and 23',
    title: `${HELP_NOTE}. Guides count 23 sets for both`,
    url: `${HELP}1365da91-c6f6-4c39-a571-67448a32ed27`,
    checked,
  },
  {
    kind: 'reported',
    what: 'Stickers of each level, all 23 sets',
    value: '27, 44, 47, 31, 19 and 6 regular from 1 to 6 stars, 17 and 16 gold with 4 and 5 stars',
    title: 'Checklist on ggwtb.com from before the start, read as search excerpts. One sticker without a level there is counted as 5 stars. The sum matches the star totals of the sets on monopolygo.wiki',
    url: 'https://ggwtb.com/blog/monopoly-go-doomsday-go-album-sets-list-rewards--vaults-and-events',
    checked,
  },
  {
    kind: 'reported',
    what: 'Stickers in a pack and the guaranteed one',
    value: 'green 1, orange 2, pink 2, blue 4, purple 6, red 6',
    title: HELP_NOTE,
    url: `${HELP}453a0017-3160-490e-8412-76c7c984126b`,
    checked,
  },
  {
    kind: 'reported',
    what: 'Odds of the stickers that are not guaranteed',
    title: 'IGGM guide of 31 July 2025, an earlier album. The current odds are in the game, under the i of each pack',
    url: IGGM_ODDS,
    checked,
  },
  {
    kind: 'reported',
    what: 'Stars for a duplicate',
    value: 'its level, twice that for gold',
    title: HELP_NOTE,
    url: `${HELP}453a0017-3160-490e-8412-76c7c984126b`,
    checked,
  },
  {
    kind: 'reported',
    what: 'Vault prices and rolls',
    value: '250, 450 and 700 stars for 250, 350 and 500 rolls',
    title: 'iggm.com, 24 November 2026',
    url: 'https://www.iggm.com/news/monopoly-go-doomsday-go-album-release-date-23-sticker-sets-rewards',
    checked,
  },
  {
    kind: 'reported',
    what: 'Packs in the vaults',
    value: 'one pink and one blue; one blue, one purple and one Swap Pack',
    title: 'vhpg.com, updated 6 December 2026. iggm.com lists three to six packs of each kind, which looks like the number of stickers in a pack',
    url: 'https://www.vhpg.com/monopoly-go-duplicate-sticker-stars/',
    checked,
  },
  {
    kind: 'reported',
    what: 'One vault a day',
    title: 'gamerant.com, June 2025, an earlier album',
    url: 'https://gamerant.com/monopoly-go-complete-vault-guide-all-rewards-stars/',
    checked,
  },
  {
    kind: 'reported',
    what: 'Unused stars at the end',
    value: 'up to 750 rolls for 700 stars or more',
    title: HELP_NOTE,
    url: `${HELP}1365da91-c6f6-4c39-a571-67448a32ed27`,
    checked,
  },
  {
    kind: 'reported',
    what: 'Reward for the full album, first and Prestige',
    value: '15,000 rolls each',
    title: HELP_NOTE,
    url: `${HELP}1365da91-c6f6-4c39-a571-67448a32ed27`,
    checked,
  },
  {
    kind: 'assumed',
    what: 'Packs per week',
    value: '10 green, 7 orange, 5 pink, 3 blue, 1 purple, no red',
    title: 'We found no count of what a typical player opens. This is a placeholder',
  },
  {
    kind: 'assumed',
    what: 'Gold among guaranteed 4 and 5 star stickers',
    value: '40%',
    title: 'Close to the share of gold in the odds of the other stickers',
  },
  {
    kind: 'assumed',
    what: 'Red and Swap Packs',
    title: 'No odds are known. The other five stickers of a red pack and the 3 stars and up of a Swap Pack follow the purple pack',
  },
];

export const SourceList = () => <Sources items={SOURCES} />;
