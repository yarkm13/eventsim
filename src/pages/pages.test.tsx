import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { App } from '../App.tsx';
import { contactForms, contactPath } from '../contact/forms.ts';
import { games, publicRoutes } from '../data/catalog.ts';
import CostumesPage from '../events/costumes/CostumesPage.tsx';

const render = (url: string, page: ReactNode) =>
  renderToString(<MemoryRouter initialEntries={[url]}>{page}</MemoryRouter>).replaceAll('<!-- -->', '');

beforeAll(() => {
  vi.stubGlobal('window', { location: { origin: 'https://example.test', pathname: '/duolingo/costumes' } });
});
afterAll(() => {
  vi.unstubAllGlobals();
});

describe('pages render', () => {
  it.each([
    ['/', 'Know the odds'],
    ['/duolingo', 'Dates not confirmed'],
    ['/duolingo/', 'Dates not confirmed'],
    ['/duolingo/costumes/', 'Loading the simulator'],
    ['/duolingo', 'https://apps.apple.com/'],
    ['/', 'href="/contact/suggest"'],
    ['/', 'href="/contact"'],
    ['/contact/', 'What is it about?'],
    ['/contact/nope', 'Page not found'],
    ['/more-games', 'Page not found'],
    ['/duolingo/nope', 'Page not found'],
    ['/a/b/c', 'Page not found'],
  ])('%s', (url, text) => {
    expect(render(url, <App />)).toContain(text);
  });

  it.each(contactForms)('contact form $slug has a card, a page and a route', (form) => {
    expect(render('/contact', <App />)).toContain(`href="${contactPath(form)}"`);
    expect(render(`${contactPath(form)}/`, <App />)).toContain(`${form.formUrl}?hl=en&amp;embedded=true`);
    expect(publicRoutes().map((r) => r.path)).toContain(contactPath(form));
  });

  it('keeps the contact addresses free of games', () => {
    expect(games.map((g) => g.slug)).not.toContain('contact');
    expect(games.map((g) => g.slug)).not.toContain('suggest');
  });

  it.each([
    ['', 'miss 3 pieces or fewer'],
    ['?owned=54', 'collection is complete'],
    ['?days=0&owned=52', 'You are here'],
    ['?days=0', 'Stop here'],
    ['?days=365', 'far to the right of this chart'],
    ['?costumes=1&pieces=1&exchange=1&prize=0&price=0&bundlePrice=0&days=1', 'Do not buy anything'],
    ['?costumes=20&pieces=7&exchange=10&bundle=20&prize=10000000', 'then buy whatever is still missing'],
    ['?days=abc&owned=-1', 'miss 3 pieces or fewer'],
  ])('costumes %s', (search, text) => {
    const [game] = games;
    const html = render(`/duolingo/costumes${search}`, <CostumesPage game={game!} event={game!.events[0]!} />);
    expect(html).toContain(text);
    expect(html).not.toMatch(/NaN|Infinity|undefined/);
  });
});
