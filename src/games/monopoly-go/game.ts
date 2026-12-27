import type { Game } from '../types.ts';
import doomsdayGo from './doomsday-go/event.ts';

const game: Game = {
  slug: 'monopoly-go',
  title: 'Monopoly GO!',
  genre: 'Casual',
  summary: 'Seasonal sticker albums: random packs, gold stickers and vaults paid with duplicates.',
  about:
    'Monopoly GO! is a free mobile game by Scopely based on the board game. Players roll dice to move around boards, collect money and build landmarks. Some items can be bought with real money.',
  links: {
    website: 'https://www.monopolygo.com/',
    ios: 'https://apps.apple.com/us/app/monopoly-go/id1621328561',
    android: 'https://play.google.com/store/apps/details?id=com.scopely.monopolygo',
  },
  comingSoon: false,
  events: [doomsdayGo],
  seoTitle: 'Monopoly GO! album odds calculator',
  pitch: {
    heading: 'Your complete guide to Monopoly GO! album odds',
    text: [
      'Will you really finish the album? This is the place to find out. You see the odds of the sticker packs, how long the season lasts and what stands between you and the grand prize, all in clear numbers instead of hopes.',
      'It is free, needs no account and works on your phone. Tell it which stickers you miss and how many packs you usually open, and it shows where your album is heading while there is still time to change it.',
    ],
  },
};

export default game;
