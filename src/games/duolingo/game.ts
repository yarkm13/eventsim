import type { Game } from '../types.ts';
import costumes from './costumes/event.ts';

const game: Game = {
  slug: 'duolingo',
  title: 'Duolingo',
  genre: 'Learning',
  summary: 'Limited-time collection events: daily random pieces, duplicate exchanges and gem prizes.',
  about:
    'Duolingo is a free app for learning languages through short, game-like lessons. It also has courses in math, music and chess.',
  links: {
    website: 'https://www.duolingo.com/',
    ios: 'https://apps.apple.com/us/app/duolingo-language-lessons/id570060128',
    android: 'https://play.google.com/store/apps/details?id=com.duolingo',
  },
  comingSoon: false,
  events: [costumes],
};

export default game;
