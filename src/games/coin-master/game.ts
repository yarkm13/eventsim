import type { Game } from '../types.ts';
import cardSets from './card-sets/event.ts';

const game: Game = {
  slug: 'coin-master',
  title: 'Coin Master',
  genre: 'Casual',
  summary: 'A slot and village-building game with card sets.',
  about:
    'Coin Master is a free mobile game by Moon Active. You spin a slot machine for coins, build villages with them, and raid the villages of other players.',
  links: {
    website: 'https://www.moonactive.com/',
    ios: 'https://apps.apple.com/us/app/coin-master/id406889139',
    android: 'https://play.google.com/store/apps/details?id=com.moonactive.coinmaster',
  },
  comingSoon: false,
  events: [cardSets],
};

export default game;
