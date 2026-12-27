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
  seoTitle: 'Marvel Snap pack odds and token calculator',
  pitch: {
    heading: 'Spend your Marvel Snap tokens wisely',
    text: [
      'Tokens are hard to earn, so make each one count. Here you learn the odds of getting the card you want from a pack, how that compares with buying it and how long saving up takes.',
      'It is free, needs no account and works on your phone. Enter the cards you miss and your tokens, and get a clear answer before you tap the button.',
    ],
  },
};

export default game;
