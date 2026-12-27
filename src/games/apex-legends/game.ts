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
  seoTitle: 'Apex Legends pack odds and event cost calculator',
  pitch: {
    heading: 'Apex Legends event costs, without surprises',
    text: [
      'Before you buy a single event pack, see what you are really signing up for. Find the odds of the rare items, the Apex Coins a Mythic takes and the price of the full set, all in one clear place.',
      'It is free, needs no account and works on your phone. Enter what you own and what you want to spend, and you know in a moment how far your budget will take you.',
    ],
  },
};

export default game;
