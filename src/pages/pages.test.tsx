import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from '../App.tsx';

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
    ['/', 'href="/suggest"'],
    ['/duolingo', 'Dates not confirmed'],
    ['/duolingo/', 'Dates not confirmed'],
    ['/duolingo/costumes/', 'Loading the simulator'],
    ['/duolingo', 'https://apps.apple.com/'],
    ['/suggest', 'embedded=true'],
    ['/suggest/', 'embedded=true'],
    ['/more-games', 'Page not found'],
    ['/duolingo/nope', 'Page not found'],
    ['/a/b/c', 'Page not found'],
  ])('%s', (url, text) => {
    expect(render(url)).toContain(text);
  });
});
