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
  seoTitle: 'Duolingo event odds calculator',
  pitch: {
    heading: 'Know your Duolingo event before you spend a gem',
    text: [
      'Everything you need to judge a Duolingo collection event is here: the real odds behind the random drops, how many days a collection takes and what finishing it is likely to cost in gems. No guesswork and no spreadsheets, just clear numbers you can act on.',
      'It is free, needs no account and works on your phone. Enter the progress you already have and you get advice for your own collection, not for an average player: keep playing, wait, or buy.',
    ],
  },
};

export default game;
