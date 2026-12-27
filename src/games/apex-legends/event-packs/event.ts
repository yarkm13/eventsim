import type { GameEvent } from '../../types.ts';

const event: GameEvent = {
  slug: 'event-packs',
  title: 'Event packs',
  summary: 'One event item per pack and never a duplicate. See how many packs a Mythic or Legendary takes and what the whole set costs.',
  startsOn: null,
  endsOn: null,
  permanent: true,
  seoTitle: 'Apex Legends event pack odds and Mythic cost',
  pitch: {
    heading: 'What does the Mythic cost? Get a straight answer',
    text: [
      'This Apex Legends event pack calculator works it out for your own collection. Use the preset or enter the table of the current event, and see every option side by side before you spend.',
    ],
    answers: [
      'How many event packs does the Mythic or a Legendary item take?',
      'How many Apex Coins is that, on average and at the very most?',
      'What is your chance to get it within your budget?',
      'How likely are Heirloom Shards before the guaranteed pack?',
    ],
  },
};

export default event;
