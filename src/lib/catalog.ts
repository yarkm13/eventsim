import { eventStatus, publicRoutes, type EventStatus, type GameEvent } from '../data/catalog.ts';

export function filterByTitle<T extends { title: string }>(items: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  return q === '' ? items : items.filter((item) => item.title.toLowerCase().includes(q));
}

const ORDER: Record<EventStatus, number> = { active: 0, upcoming: 1, past: 2 };

/** Active first, then upcoming, then past; catalog order is kept inside each group. */
export function sortEvents(events: GameEvent[], today: string): { event: GameEvent; status: EventStatus }[] {
  return events
    .map((event) => ({ event, status: eventStatus(event, today) }))
    .sort((a, b) => ORDER[a.status] - ORDER[b.status]);
}

/** The player's local calendar date as YYYY-MM-DD. */
export function localToday(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function eventDates(event: GameEvent): string {
  const { startsOn, endsOn } = event;
  if (startsOn === null && endsOn === null) return 'Dates not confirmed';
  if (startsOn === null) return `Until ${showDate(endsOn!)}`;
  if (endsOn === null) return `From ${showDate(startsOn)}, end not confirmed`;
  return `${showDate(startsOn)} to ${showDate(endsOn)}`;
}

function showDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y!, m! - 1, d!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function pageTitle(path: string): string {
  return publicRoutes().find((r) => r.path === path)?.title ?? 'Page not found | Event Simulator';
}
