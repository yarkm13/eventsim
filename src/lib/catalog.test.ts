import { describe, expect, it } from 'vitest';
import { games, publicRoutes, type GameEvent } from '../data/catalog.ts';
import { eventPages } from '../events/registry.ts';
import { eventDates, filterByTitle, localToday, pageTitle, sortEvents } from './catalog.ts';

const event = (slug: string, startsOn: string | null, endsOn: string | null): GameEvent => ({
  slug,
  title: slug,
  summary: '',
  startsOn,
  endsOn,
});

describe('catalog', () => {
  it('filters by title, ignoring case and outer spaces', () => {
    expect(filterByTitle(games, ' DUO ').map((g) => g.slug)).toEqual(['duolingo']);
    expect(filterByTitle(games, '')).toHaveLength(games.length);
    expect(filterByTitle(games, 'zzz')).toEqual([]);
  });

  it('sorts active, upcoming, past and keeps catalog order inside a group', () => {
    const events = [
      event('past', '2026-01-01', '2026-01-31'),
      event('upcoming', '2026-07-01', null),
      event('undated', null, null),
      event('last-day', '2026-05-01', '2026-06-15'),
    ];
    expect(sortEvents(events, '2026-06-15').map((e) => `${e.event.slug}:${e.status}`)).toEqual([
      'undated:active',
      'last-day:active',
      'upcoming:upcoming',
      'past:past',
    ]);
  });

  it('never invents dates', () => {
    expect(eventDates(event('a', null, null))).toBe('Dates not confirmed');
    expect(eventDates(event('a', '2026-06-01', null))).toContain('end not confirmed');
  });

  it('uses the local calendar date', () => {
    expect(localToday(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('has a simulator page and a title for every public event', () => {
    for (const g of games.filter((game) => !game.comingSoon)) {
      for (const e of g.events) expect(eventPages[`${g.slug}/${e.slug}`]).toBeDefined();
    }
    for (const r of publicRoutes()) expect(pageTitle(r.path)).toBe(r.title);
    expect(pageTitle('/nope')).toMatch(/not found/i);
  });
});
