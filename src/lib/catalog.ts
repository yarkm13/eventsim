import { eventStatus, publicRoutes } from '../games/index.ts';
import type { EventStatus, Game, GameEvent, Genre } from '../games/types.ts';
import { showDate } from './format.ts';

/** Games whose title contains `query`, in the given genre; null means any genre. */
export function filterGames<T extends Pick<Game, 'title' | 'genre'>>(games: T[], query: string, genre: Genre | null): T[] {
  const q = query.trim().toLowerCase();
  return games.filter((g) => g.title.toLowerCase().includes(q) && (genre === null || g.genre === genre));
}

/** The genres that occur, in alphabetical order. */
export function genresOf(games: Pick<Game, 'genre'>[]): Genre[] {
  return [...new Set(games.map((g) => g.genre))].sort();
}

const ORDER: Record<EventStatus, number> = { active: 0, upcoming: 1, past: 2 };

/** Without `today`, only what holds on every date: null for an event whose dates decide. */
function knownStatus(event: GameEvent, today: string | null): EventStatus | null {
  if (today !== null) return eventStatus(event, today);
  return event.permanent || (event.startsOn === null && event.endsOn === null) ? 'active' : null;
}

/** Active first, then upcoming, then past; catalog order is kept inside each group. */
export function sortEvents(events: GameEvent[], today: string): { event: GameEvent; status: EventStatus }[];
export function sortEvents(events: GameEvent[], today: string | null): { event: GameEvent; status: EventStatus | null }[];
export function sortEvents(events: GameEvent[], today: string | null) {
  return events
    .map((event) => ({ event, status: knownStatus(event, today) }))
    .sort((a, b) => ORDER[a.status ?? 'active'] - ORDER[b.status ?? 'active']);
}

/** The player's local calendar date as YYYY-MM-DD. */
export function localToday(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Whole days from one ISO date to another; negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function eventDates(event: GameEvent): string {
  const { startsOn, endsOn } = event;
  if (event.permanent) return 'Always available';
  if (startsOn === null && endsOn === null) return 'Dates not confirmed';
  if (startsOn === null) return `Until ${showDate(endsOn!)}`;
  if (endsOn === null) return `From ${showDate(startsOn)}, end not confirmed`;
  return `${showDate(startsOn)} to ${showDate(endsOn)}`;
}

export function pageTitle(path: string): string {
  return publicRoutes().find((r) => r.path === path)?.title ?? 'Page not found | Event Simulator';
}
