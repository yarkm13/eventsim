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
};

export default game;
