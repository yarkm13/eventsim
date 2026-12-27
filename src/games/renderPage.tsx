import type { ComponentType } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { AfterLoading } from '../lib/useHydrated.ts';

/**
 * For tests: the HTML of an event page as it looks after loading, with the settings of `search` applied,
 * for example renderPage('duolingo/costumes', Page, '?owned=54').
 */
export function renderPage(path: string, Page: ComponentType, search = ''): string {
  return renderToString(
    <AfterLoading value={true}>
      <MemoryRouter initialEntries={[`/${path}${search}`]}>
        <Page />
      </MemoryRouter>
    </AfterLoading>,
  ).replaceAll('<!-- -->', '');
}
