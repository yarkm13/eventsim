import { expect, it } from 'vitest';
import { renderPage } from '../../renderPage.tsx';
import Page from './Page.tsx';

it.each([
  ['', 'More likely than not, but not safe: your 90 wishes give you a'],
  ['?primogems=0', 'You have no wishes for this banner yet. 180 wishes make'],
  ['?primogems=0&guaranteed=1&since=89', '1 wish makes the featured character certain'],
  ['?guaranteed=1', 'Yes. Your 90 wishes are enough for the featured character, even with the worst luck.'],
  ['?primogems=1600', 'Probably not'],
  ['?primogems=27200', 'Very likely'],
  ['?income=60', 'Wait for the last day'],
  ['?price=2.5', '225 at your price'],
  ['?copies=7&primogems=1000000&income=5000&days=365', 'enough for 7 copies'],
  ['?copies=7&hard=200&softFrom=200&softStep=0&rate=0.1&share=0&shareTwo=0&primogems=0&cost=10000&price=100000', 'no wishes'],
  ['?hard=10&rate=100&share=100&shareTwo=100&cost=1&days=0&copies=1', 'Yes.'],
])('character banner %s', (search, text) => {
  const html = renderPage('genshin-impact/character-banner', Page, search);
  expect(html).toContain(text);
  expect(html).not.toMatch(/NaN|Infinity|undefined|[—!](?!-)/);
});
