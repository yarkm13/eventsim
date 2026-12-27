import type { GameEvent } from '../../types.ts';

const event: GameEvent = {
  slug: 'card-sets',
  title: 'Card sets',
  summary: 'Find the cheapest chest for the cards you still miss, and how many you will need.',
  startsOn: null,
  endsOn: null,
  permanent: true,
  seoTitle: 'Coin Master card chest odds calculator',
  pitch: {
    heading: 'Find the best chest for your missing cards',
    text: [
      'This Coin Master card calculator compares wooden, golden and magical chests at the prices your village shows. The odds come from player guides, and you can change them to match your game.',
    ],
    answers: [
      'Which chest is the cheapest way to the cards you miss?',
      'How many chests and coins does the next card take?',
      'What is your chance to finish with the coins you have?',
      'How much do trades and Card Boom save you?',
    ],
  },
};

export default event;
