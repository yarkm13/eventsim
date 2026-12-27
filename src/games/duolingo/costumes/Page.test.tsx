import { expect, it } from 'vitest';
import { renderPage } from '../../renderPage.tsx';
import Page from './Page.tsx';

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
  const html = renderPage('duolingo/costumes', Page, search);
  expect(html).toContain(text);
  expect(html).not.toMatch(/NaN|Infinity|undefined/);
});
