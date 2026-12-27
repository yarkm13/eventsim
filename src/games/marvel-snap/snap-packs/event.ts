import type { GameEvent } from '../../types.ts';

const event: GameEvent = {
  slug: 'snap-packs',
  title: 'Snap Packs',
  summary: 'Open packs or buy the card directly? Compare the token cost for the cards you miss and the ones you want.',
  startsOn: null,
  endsOn: null,
  permanent: true,
  seoTitle: 'Marvel Snap Packs: open or buy? Odds calculator',
  pitch: {
    heading: 'Open the pack or buy the card? Know for sure',
    text: [
      'This Marvel Snap calculator compares both ways for your own missing cards, in every pack series. You get the average cost, the unlucky cost and the point where packs become the better deal.',
    ],
    answers: [
      'Is it cheaper to open Snap Packs or to buy the card directly?',
      'How many tokens do packs take on average, and with bad luck?',
      'How many of the missing cards must you want for packs to pay off?',
      'How many weeks do you need to save the tokens?',
    ],
  },
};

export default event;
