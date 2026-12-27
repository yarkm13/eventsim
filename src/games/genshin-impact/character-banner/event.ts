import type { GameEvent } from '../../types.ts';

const event: GameEvent = {
  slug: 'character-banner',
  title: 'Character banner',
  summary: 'See whether your saved wishes get you the featured 5-star character, and how many make it certain.',
  startsOn: null,
  endsOn: null,
  permanent: true,
  seoTitle: 'Genshin Impact wish and pity calculator',
  pitch: {
    heading: 'Will you get the featured character?',
    text: [
      'This Genshin Impact calculator for character banners starts from your own wish counter and savings. It gives the chance exactly, not a rule of thumb, and checks it against thousands of simulated players.',
    ],
    answers: [
      'What is your chance with the wishes you have now?',
      'How many wishes make the featured 5-star character certain?',
      'How many do half of players, and 9 in 10, need from your position?',
      'How much do you still have to save before the banner ends?',
    ],
  },
};

export default event;
