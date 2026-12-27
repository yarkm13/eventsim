import type { GameEvent } from '../../types.ts';

const event: GameEvent = {
  slug: 'sticker-album',
  title: 'Sticker album and raffles',
  summary:
    'Fill the 108-sticker album before it resets. See your chance to finish, when to open Star Vaults and what raffles add.',
  // The Reddit version resets on its own schedule, and no source gives its dates.
  startsOn: null,
  endsOn: null,
  seoTitle: 'Farm Merge Valley album and vault calculator',
  pitch: {
    heading: 'Can you finish the album before it resets?',
    text: [
      'This Farm Merge Valley calculator brings packs, Star Vaults and raffles together for your own album. It covers the version on Reddit and draws every sticker for thousands of simulated players.',
    ],
    answers: [
      'What is your chance to fill all 108 stickers in time?',
      'Which Star Vault should you save for, and when should you open it?',
      'Should you raffle a duplicate or keep its stars?',
      'How many stickers will still be missing at the reset?',
    ],
  },
};

export default event;
