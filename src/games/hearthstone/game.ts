import type { Game } from '../types.ts';
import cardPacks from './card-packs/event.ts';

const game: Game = {
  slug: 'hearthstone',
  title: 'Hearthstone',
  genre: 'Card game',
  summary: 'Card packs with a guaranteed Legendary, no repeats until a rarity is complete, and dust to craft the rest.',
  about:
    'Hearthstone is a free digital card game by Blizzard Entertainment, set in the Warcraft universe. Two players take turns with decks they built themselves.',
  links: {
    website: 'https://hearthstone.blizzard.com/en-us',
    ios: 'https://apps.apple.com/us/app/hearthstone/id625257520',
    android: 'https://play.google.com/store/apps/details?id=com.blizzard.wtcg.hearthstone',
  },
  comingSoon: false,
  events: [cardPacks],
};

export default game;
