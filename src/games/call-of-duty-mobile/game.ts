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
};

export default game;
