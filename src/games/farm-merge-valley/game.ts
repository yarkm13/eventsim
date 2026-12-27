import type { Game } from '../types.ts';
import stickerAlbum from './sticker-album/event.ts';

const game: Game = {
  slug: 'farm-merge-valley',
  title: 'Farm Merge Valley',
  genre: 'Casual',
  summary: 'A farm merging game on Reddit with a sticker album, Star Vaults and sticker raffles.',
  about:
    'Farm Merge Valley is a browser game about merging crops and animals to grow a farm and expand to new land. It is played on Reddit and on several other sites.',
  links: { website: 'https://www.keesing.com/brands/farm-merge-valley/' },
  comingSoon: false,
  events: [stickerAlbum],
  seoTitle: 'Farm Merge Valley sticker album calculator',
  pitch: {
    heading: 'Fill your Farm Merge Valley album with a plan',
    text: [
      'The album resets, so timing matters. See your odds of filling it, how long packs and vaults take to get you there and whether raffles are worth your duplicates.',
      'It is free, needs no account and works in your browser, phone included. Enter your missing stickers and stars, and know what to do today, not after the reset.',
    ],
  },
};

export default game;
