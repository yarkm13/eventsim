// Renders the pages through the real route table, the way the build draws them.

import { createElement, type ComponentType } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { contactForms, contactPath } from '../contact/forms.ts';
import { games, publicRoutes } from '../games/index.ts';
import { pageLink } from '../lib/links.ts';
import table from '../routes.ts';

const modules = import.meta.glob<{ default: ComponentType }>(['./*.tsx', '!./*.test.tsx', '../games/*/*/Page.tsx'], {
  eager: true,
});
// The keys of the glob are relative to this folder, the files in routes.ts to src/.
const component = (file: string) => modules[file.startsWith('routes/') ? file.replace('routes', '.') : `../${file}`]!.default;

const render = (url: string) =>
  renderToString(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        {table.map((r) => (
          <Route key={r.file} path={r.index ? '/' : r.path} element={createElement(component(r.file))} />
        ))}
      </Routes>
    </MemoryRouter>,
  ).replaceAll('<!-- -->', '');

describe('pages render', () => {
  it.each([
    ['/', 'Know the odds'],
    ['/', 'aria-pressed="true">All<'],
    ['/', 'aria-pressed="false">Learning<'],
    ['/', '<h3>More games</h3>'],
    ['/', 'href="/duolingo/"'],
    ['/', 'href="/contact/suggest/"'],
    ['/duolingo', 'Dates not confirmed'],
    ['/duolingo/', 'Dates not confirmed'],
    ['/duolingo', 'href="/duolingo/costumes/"'],
    ['/duolingo/costumes/', '<h1>Costumes</h1>'],
    ['/duolingo', 'https://apps.apple.com/'],
    ['/contact/', 'What is it about?'],
    ['/contact/nope', 'Page not found'],
    ['/more-games', 'Page not found'],
    ['/duolingo/nope', 'Page not found'],
    ['/a/b/c', 'Page not found'],
  ])('%s', (url, text) => {
    expect(render(url)).toContain(text);
  });

  it('leaves the status of a dated event to the browser, which knows the date', () => {
    const html = render('/monopoly-go/');
    expect(html).toContain('25 Nov 2026 to 27 Jan 2027');
    expect(html).not.toContain('class="tag ');
    expect(render('/duolingo/')).toContain('class="tag tag-active"');
  });

  it.each(contactForms)('contact form $slug has a card, a page and a route', (form) => {
    expect(render('/contact')).toContain(`href="${pageLink(contactPath(form))}"`);
    expect(render(`${contactPath(form)}/`)).toContain(`${form.formUrl}?hl=en&amp;embedded=true`);
    expect(publicRoutes().map((r) => r.path)).toContain(contactPath(form));
  });

  it('keeps the contact addresses free of games', () => {
    expect(games.map((g) => g.slug)).not.toContain('contact');
    expect(games.map((g) => g.slug)).not.toContain('suggest');
  });
});
