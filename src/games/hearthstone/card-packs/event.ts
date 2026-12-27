import type { GameEvent } from '../../types.ts';

const event: GameEvent = {
  slug: 'card-packs',
  title: 'Card packs',
  summary: 'See how far the next guaranteed Legendary is, and when to stop opening packs and craft the rest with dust.',
  startsOn: null,
  endsOn: null,
  permanent: true,
  seoTitle: 'Hearthstone Legendary pack odds calculator',
  pitch: {
    heading: 'When is your next Hearthstone Legendary?',
    text: [
      'This Hearthstone pack calculator counts your guarantees, owned cards, dust and gold together. It shows how far your goal is and when to stop opening packs and craft the rest.',
    ],
    answers: [
      'How many packs until the next guaranteed Legendary?',
      'What is the chance of a Legendary in your next pack?',
      'How many packs and how much gold does your collection goal take?',
      'When should you stop opening and craft with dust?',
    ],
  },
};

export default event;
