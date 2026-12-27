import { expect, it } from 'vitest';
import { renderPage } from '../../renderPage.tsx';
import Page from './Page.tsx';

it.each([
  ['', 'buy it directly instead of opening packs'],
  ['?missing=1', 'It is certain to hold the card you want'],
  ['?missing=12&want=12', 'Every card you can get is one you want'],
  ['?missing=12&want=11', 'Open one pack at a time'],
  ['?pack=4&price=650&direct=1000&chance=0.81&bonus=26.7&missing=20', 'We found no price for the card alone'],
  ['?missing=200&want=1&income=1', 'to the right of this chart'],
  ['?income=0', 'Without weekly tokens'],
  ['?held=1000000', 'already have enough tokens'],
  ['?price=100000&direct=1&missing=200&want=200', 'never the better step'],
  ['?price=1&direct=100000&bonus=1000&value=9999&chance=10&missing=200&want=100', 'Open packs until you have all 100 cards'],
  ['?price=1&direct=1&bonus=0&chance=0&income=100000&held=1', 'buy it directly'],
  ['?pack=9&done=-1&missing=abc&want=0', 'Snap Packs'],
])('snap-packs %s', (search, text) => {
  const html = renderPage('marvel-snap/snap-packs', Page, search);
  expect(html).toContain(text);
  expect(html).not.toMatch(/NaN|Infinity|undefined/);
});
