import type { GameEvent } from '../../types.ts';

const event: GameEvent = {
  slug: 'booster-packs',
  title: 'Booster packs',
  summary: 'Want one specific card? See how many packs it takes, and when pack points get it for you anyway.',
  startsOn: null,
  endsOn: null,
  permanent: true,
  seoTitle: 'Pokémon TCG Pocket card pull rate calculator',
  pitch: {
    heading: 'How many packs until your card? Find out here',
    text: [
      'This Pokémon TCG Pocket calculator answers the question every collector asks. It works from the pull rates of the game and from your own pack points, so you know when luck can still help you and when points will get the card anyway.',
    ],
    answers: [
      'How many packs does one specific card take?',
      'What is your chance to pull it within the days you keep opening?',
      'When do pack points buy it for you, even with the worst luck?',
      'What does it take to complete a whole group of cards?',
    ],
  },
};

export default event;
