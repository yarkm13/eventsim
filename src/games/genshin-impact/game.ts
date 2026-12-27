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
  seoTitle: 'Genshin Impact wish odds calculator',
  pitch: {
    heading: 'Wish with confidence in Genshin Impact',
    text: [
      'Know where you stand before you touch the wish button. See the odds of a 5-star character, how the guarantee protects you and how many wishes make your character certain.',
      'It is free, needs no account and works on your phone. Enter your Primogems, Fates and wish counter, and plan your savings around the characters you really want.',
    ],
  },
};

export default game;
