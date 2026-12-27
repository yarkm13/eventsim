import { expect, it } from 'vitest';
import { renderPage } from '../../renderPage.tsx';
import Page from './Page.tsx';

const none = 'need3=0&need4=0&need5=0';

it.each([
  ['', 'At our example prices, magical chests are the cheapest way to your 4 missing cards.'],
  ['', 'With the higher one, golden chests would be the best buy'],
  ['?wooden=5&golden=12&magical=30', 'chests are the cheapest way to your 4 missing cards'],
  [`?${none}`, 'You miss no cards'],
  [`?${none}&needGold=1`, 'Do not buy these chests just for gold cards.'],
  [`?${none}&needGold=1&mg=5`, 'For gold cards, wait for a trading event'],
  ['?trades=12', 'Your trades cover the whole list'],
  [`?${none}&need1=1&w1=0&g1=0&m1=0`, 'No chest contains the cards you miss.'],
  ['?coins=0.01', 'do not buy a magical chest yet'],
  ['?need5=9&all5=200&w5=0.01&g5=0.01&m5=0.01', 'a simulation would run too long'],
  ['?w3=0&g3=0&m5=0&w5=0', 'missing cards'],
  ['?w1=0&w2=0&w3=0&w4=0&w5=0&g1=0&g2=0&g3=0&g4=0&g5=0&m1=0&m2=0&m3=0&m4=0&m5=0', 'No chest contains the cards you miss.'],
])('card sets %s', (search, text) => {
  const html = renderPage('coin-master/card-sets', Page, search);
  expect(html).toContain(text);
  expect(html).not.toMatch(/NaN|Infinity|undefined|∞/);
});
