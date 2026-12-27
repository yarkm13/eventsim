import type { GameEvent } from '../../types.ts';

const event: GameEvent = {
  slug: 'sticker-album',
  title: 'Sticker album and raffles',
  summary:
    'Fill the 108-sticker album before it resets. See your chance to finish, when to open Star Vaults and what raffles add.',
  // The Reddit version resets on its own schedule, and no source gives its dates.
  startsOn: null,
  endsOn: null,
};

export default event;
