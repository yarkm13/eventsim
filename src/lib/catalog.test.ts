import { describe, expect, it } from 'vitest';
import { eventStatus, publicRoutes } from '../games/index.ts';
import type { GameEvent } from '../games/types.ts';
import { daysBetween, eventDates, filterGames, genresOf, localToday, pageTitle, sortEvents } from './catalog.ts';

const event = (slug: string, startsOn: string | null, endsOn: string | null): GameEvent => ({
  slug,
  title: slug,
  summary: '',
  seoTitle: '',
  pitch: { heading: '', text: [] },
  startsOn,
  endsOn,
});
const pack: GameEvent = { ...event('pack', null, null), permanent: true };

describe('catalog', () => {
  const games = [
    { title: 'Duolingo', genre: 'Learning' as const },
    { title: 'Merge Duo', genre: 'Casual' as const },
    { title: 'Coins', genre: 'Casual' as const },
  ];

  it('filters by title, ignoring case and outer spaces, and by genre', () => {
    const titles = (query: string, genre: Parameters<typeof filterGames>[2]) =>
      filterGames(games, query, genre).map((g) => g.title);
    expect(titles(' DUO ', null)).toEqual(['Duolingo', 'Merge Duo']);
    expect(titles(' ', null)).toHaveLength(3);
    expect(titles('', 'Casual')).toEqual(['Merge Duo', 'Coins']);
    expect(titles('duo', 'Casual')).toEqual(['Merge Duo']);
    expect(titles('coins', 'Learning')).toEqual([]);
  });

  it('lists each genre once, in alphabetical order', () => {
    expect(genresOf(games)).toEqual(['Casual', 'Learning']);
  });

  it('sorts active, upcoming, past and keeps catalog order inside a group', () => {
    const events = [
      event('past', '2026-01-01', '2026-01-31'),
      event('upcoming', '2026-07-01', null),
      event('undated', null, null),
      event('last-day', '2026-05-01', '2026-06-15'),
      pack,
    ];
    expect(sortEvents(events, '2026-06-15').map((e) => `${e.event.slug}:${e.status}`)).toEqual([
      'undated:active',
      'last-day:active',
      'pack:active',
      'upcoming:upcoming',
      'past:past',
    ]);
  });

  it('never invents dates', () => {
    expect(eventDates(event('a', null, null))).toBe('Dates not confirmed');
    expect(eventDates(event('a', '2026-06-01', null))).toContain('end not confirmed');
  });

  it('shows a permanent event as active and always available', () => {
    expect(eventStatus(pack, '2026-06-15')).toBe('active');
    expect(eventDates(pack)).toBe('Always available');
  });

  it('uses the local calendar date', () => {
    expect(localToday(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('has a title for every public route', () => {
    for (const r of publicRoutes()) expect(pageTitle(r.path)).toBe(r.title);
    expect(pageTitle('/nope')).toMatch(/not found/i);
  });
});

it('counts days between dates, over a change of the clocks too', () => {
  expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
  expect(daysBetween('2027-01-01', '2026-12-31')).toBe(-1);
});

it('sortEvents gives no status to a dated event while the date is unknown', () => {
  const blank = event('', null, null);
  const events = [
    { ...blank, slug: 'dated', endsOn: '2026-01-01' },
    { ...blank, slug: 'open' },
    { ...blank, slug: 'always', permanent: true as const },
  ];
  expect(sortEvents(events, null).map((e) => [e.event.slug, e.status])).toEqual([
    ['dated', null],
    ['open', 'active'],
    ['always', 'active'],
  ]);
});
