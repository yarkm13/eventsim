import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from '../App.tsx';
import { contactForms, contactPath } from '../contact/forms.ts';
import { games, publicRoutes } from '../games/index.ts';

const render = (url: string) =>
  renderToString(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  ).replaceAll('<!-- -->', '');

describe('pages render', () => {
  it.each([
    ['/', 'Know the odds'],
    ['/', 'aria-pressed="true">All<'],
    ['/', 'aria-pressed="false">Learning<'],
    ['/', '<h3>More games</h3>'],
    ['/', 'href="/contact/suggest"'],
    ['/', 'href="/contact"'],
    ['/duolingo', 'Dates not confirmed'],
    ['/duolingo/', 'Dates not confirmed'],
    ['/duolingo/costumes/', 'Loading the simulator'],
    ['/duolingo', 'https://apps.apple.com/'],
    ['/contact/', 'What is it about?'],
    ['/contact/nope', 'Page not found'],
    ['/more-games', 'Page not found'],
    ['/duolingo/nope', 'Page not found'],
    ['/a/b/c', 'Page not found'],
  ])('%s', (url, text) => {
    expect(render(url)).toContain(text);
  });

  it.each(contactForms)('contact form $slug has a card, a page and a route', (form) => {
    expect(render('/contact')).toContain(`href="${contactPath(form)}"`);
    expect(render(`${contactPath(form)}/`)).toContain(`${form.formUrl}?hl=en&amp;embedded=true`);
    expect(publicRoutes().map((r) => r.path)).toContain(contactPath(form));
  });

  it('keeps the contact addresses free of games', () => {
    expect(games.map((g) => g.slug)).not.toContain('contact');
    expect(games.map((g) => g.slug)).not.toContain('suggest');
  });
});
