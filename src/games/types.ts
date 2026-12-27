// Shapes of the catalog. Together with index.ts, every game.ts and every event.ts this is also loaded
// by scripts/prerender.ts under plain Node, so these files may only import each other and
// ../contact/forms.ts (same rules), with ".ts" extensions and `import type` for types, and may not use
// JSX, enums, CSS or import.meta.

export type Genre = 'Card game' | 'Casual' | 'Learning' | 'Role-playing' | 'Shooter';

export interface GameEvent {
  /** Same as the folder name; part of the URL. */
  slug: string;
  title: string;
  /** One sentence for cards and <meta description>. */
  summary: string;
  /** Inclusive ISO dates (YYYY-MM-DD) in the player's local time; null = not confirmed. */
  startsOn: string | null;
  endsOn: string | null;
  /** For mechanics that are always in the game, such as card packs. The dates stay null. */
  permanent?: true;
}

export interface Game {
  /** Same as the folder name; part of the URL. */
  slug: string;
  title: string;
  genre: Genre;
  summary: string;
  /** What the game itself is, for the banner of its page. Nothing about events. */
  about: string;
  links: { website?: string; ios?: string; android?: string };
  /** Shown as a card without a page. */
  comingSoon: boolean;
  events: GameEvent[];
}

export type EventStatus = 'active' | 'upcoming' | 'past';

/** What every event's Page.tsx receives. */
export interface EventPageProps {
  game: Game;
  event: GameEvent;
}
