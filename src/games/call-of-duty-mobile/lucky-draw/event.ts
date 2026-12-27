import type { GameEvent } from '../../types.ts';

const event: GameEvent = {
  slug: 'lucky-draw',
  title: 'Lucky Draw',
  summary: 'Ten prizes, and every draw costs more than the last. See what the top prize really costs before you start.',
  startsOn: null,
  endsOn: null,
  permanent: true,
  seoTitle: 'CoD Mobile Lucky Draw odds and cost calculator',
  pitch: {
    heading: 'Check the Lucky Draw before you draw',
    text: [
      'This Call of Duty: Mobile Lucky Draw calculator gives you the full picture in one place. It follows the prizes leaving the pool and the rising prices, from a fresh draw or from wherever you are now.',
    ],
    answers: [
      'What does the legendary weapon really cost on average?',
      'How much CP makes you certain to get it?',
      'What is your chance with the CP you are willing to spend?',
      'What is that in your own money?',
    ],
  },
};

export default event;
