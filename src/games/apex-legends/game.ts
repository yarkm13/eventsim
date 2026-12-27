import type { Game } from '../types.ts';
import eventPacks from './event-packs/event.ts';

const game: Game = {
  slug: 'apex-legends',
  title: 'Apex Legends',
  genre: 'Shooter',
  summary: 'Event packs without duplicates: the odds of a Mythic and the price of a full set.',
  about:
    'Apex Legends is a free battle royale shooter by Respawn and EA. Squads of characters with different abilities fight to be the last one standing.',
  links: { website: 'https://www.ea.com/games/apex-legends/apex-legends' },
  comingSoon: false,
  events: [eventPacks],
};

export default game;
