import type { Game } from '../types.ts';
import luckyDraw from './lucky-draw/event.ts';

const game: Game = {
  slug: 'call-of-duty-mobile',
  title: 'Call of Duty: Mobile',
  genre: 'Shooter',
  summary: 'A mobile shooter with themed prize draws that get more expensive with every draw.',
  about:
    'Call of Duty: Mobile is a free online shooter for phones and tablets, with short team matches and a large battle royale mode.',
  links: {
    ios: 'https://apps.apple.com/us/app/call-of-duty-mobile/id1287282214',
    android: 'https://play.google.com/store/apps/details?id=com.activision.callofduty.shooter',
  },
  comingSoon: false,
  events: [luckyDraw],
  seoTitle: 'CoD Mobile draw odds and CP cost calculator',
  pitch: {
    heading: 'See the true price of a CoD Mobile draw',
    text: [
      'The first draw looks cheap. This is where you learn what the whole draw costs before you spend any CP: the odds of the legendary weapon, the price of each step and the total you should be ready for.',
      'It is free, needs no account and works on your phone. Enter the prices and odds your own game shows, set your budget and decide with open eyes whether to start at all.',
    ],
  },
};

export default game;
