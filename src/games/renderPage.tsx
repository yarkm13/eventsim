import type { ComponentType } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { games } from './index.ts';
import type { EventPageProps } from './types.ts';

/** For tests: the HTML of an event page, for example renderPage('duolingo/costumes', Page, '?owned=54'). */
export function renderPage(path: string, Page: ComponentType<EventPageProps>, search = ''): string {
  const [gameSlug, eventSlug] = path.split('/');
  const game = games.find((g) => g.slug === gameSlug);
  const event = game?.events.find((e) => e.slug === eventSlug);
  if (!game || !event) throw new Error(`${path} is not in the catalog`);
  return renderToString(
    <MemoryRouter initialEntries={[`/${path}${search}`]}>
      <Page game={game} event={event} />
    </MemoryRouter>,
  ).replaceAll('<!-- -->', '');
}
