// Single source of truth for games and events.
// Also imported by scripts/prerender.ts under plain Node, so keep this file free of
// imports and of syntax that Node's type stripping cannot erase (enums, JSX...).

export interface GameEvent {
  slug: string;
  title: string;
  /** One sentence for cards and <meta description>. */
  summary: string;
  /** Inclusive ISO dates (YYYY-MM-DD) in the player's local time; null = not confirmed. */
  startsOn: string | null;
  endsOn: string | null;
}

export interface Game {
  slug: string;
  title: string;
  summary: string;
  /** What the game itself is, for the banner of its page. Nothing about events. */
  about: string;
  links: { website?: string; ios?: string; android?: string };
  comingSoon: boolean;
  events: GameEvent[];
}

export type EventStatus = 'active' | 'upcoming' | 'past';

export const games: Game[] = [
  {
    slug: 'duolingo',
    title: 'Duolingo',
    summary: 'Limited-time collection events: daily random pieces, duplicate exchanges and gem prizes.',
    about:
      'Duolingo is a free app for learning languages through short, game-like lessons. It also has courses in math, music and chess.',
    links: {
      website: 'https://www.duolingo.com/',
      ios: 'https://apps.apple.com/us/app/duolingo-language-lessons/id570060128',
      android: 'https://play.google.com/store/apps/details?id=com.duolingo',
    },
    comingSoon: false,
    events: [
      {
        slug: 'costumes',
        title: 'Costumes',
        summary: 'Collect 54 costume pieces from random daily drops. See how long it takes and when buying pays off.',
        startsOn: null,
        endsOn: null,
      },
    ],
  },
  {
    slug: 'more-games',
    title: 'More games',
    summary: 'More games are on the way. Tell us which one to add next.',
    about: '',
    links: {},
    comingSoon: true,
    events: [],
  },
];

/** `today` is a local ISO date. Missing dates never exclude an event, so an undated event is active. */
export function eventStatus(event: GameEvent, today: string): EventStatus {
  if (event.endsOn !== null && event.endsOn < today) return 'past';
  if (event.startsOn !== null && event.startsOn > today) return 'upcoming';
  return 'active';
}

/** Public app routes without the base path, so no game may use the slug "suggest". Coming-soon games have no page. */
export function publicRoutes(): { path: string; title: string; description: string }[] {
  const live = games.filter((g) => !g.comingSoon);
  return [
    { path: '/', title: 'Event Simulator', description: 'Work out the real odds behind limited-time game events.' },
    {
      path: '/suggest',
      title: 'Suggest your game | Event Simulator',
      description: 'Suggest a game event for Event Simulator to cover next.',
    },
    ...live.flatMap((g) => [
      { path: `/${g.slug}`, title: `${g.title} events | Event Simulator`, description: g.summary },
      ...g.events.map((e) => ({
        path: `/${g.slug}/${e.slug}`,
        title: `${e.title}: ${g.title} | Event Simulator`,
        description: e.summary,
      })),
    ]),
  ];
}
