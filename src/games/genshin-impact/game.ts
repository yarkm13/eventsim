import type { Game } from '../types.ts';
import characterBanner from './character-banner/event.ts';

const game: Game = {
  slug: 'genshin-impact',
  title: 'Genshin Impact',
  genre: 'Role-playing',
  summary: 'Wishes on character banners: the counter, the guarantee and the chance of the featured character.',
  about:
    'Genshin Impact is a free open-world role-playing game. You explore the world of Teyvat, solve puzzles and fight with a team of up to four characters, alone or with others.',
  links: {
    website: 'https://genshin.hoyoverse.com/',
    ios: 'https://apps.apple.com/us/app/genshin-impact/id1517783697',
    android: 'https://play.google.com/store/apps/details?id=com.miHoYo.GenshinImpact',
  },
  comingSoon: false,
  events: [characterBanner],
};

export default game;
