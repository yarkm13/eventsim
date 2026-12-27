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
};

export default game;
