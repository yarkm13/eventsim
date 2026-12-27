import type { Game } from '../types.ts';
import snapPacks from './snap-packs/event.ts';

const game: Game = {
  slug: 'marvel-snap',
  title: 'Marvel Snap',
  genre: 'Card game',
  summary: 'Card packs for tokens: when a pack is cheaper than buying the card you want.',
  about:
    'Marvel Snap is a free card battler with Marvel characters. You build a deck of 12 cards and play matches of a few minutes over three locations.',
  links: {
    website: 'https://marvelsnap.com/',
    ios: 'https://apps.apple.com/us/app/marvel-snap/id1592081003',
    android: 'https://play.google.com/store/apps/details?id=com.nvsgames.snap',
  },
  comingSoon: false,
  events: [snapPacks],
};

export default game;
