import type { GameEvent } from '../../types.ts';

const event: GameEvent = {
  slug: 'costumes',
  title: 'Costumes',
  summary: 'Collect 54 costume pieces from random daily drops. See how long it takes and when buying pays off.',
  startsOn: null,
  endsOn: null,
  seoTitle: 'Duolingo Costumes event odds calculator',
  pitch: {
    heading: 'The smartest way to finish your Duolingo costumes',
    text: [
      'This Duolingo Costumes calculator turns your pieces and duplicates into a clear plan. It works out the odds exactly, checks them against thousands of simulated players and tells you in plain words whether buying is worth it.',
    ],
    answers: [
      'What is your chance to finish with free pieces alone?',
      'On which day do players usually complete all the costumes?',
      'When should you buy, and how many missing pieces make it worth it?',
      'How many gems will you probably spend, and will the prize pay them back?',
    ],
  },
};

export default event;
