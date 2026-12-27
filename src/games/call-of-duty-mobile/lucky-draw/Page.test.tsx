import { expect, it } from 'vitest';
import { renderPage } from '../../renderPage.tsx';
import Page from './Page.tsx';
import { ODDS_KEYS, PRICE_KEYS, WON_KEYS } from './params.ts';

const all = (keys: string[], value: number) => keys.map((k) => `${k}=${value}`).join('&');

it.each([
  ['', 'Do not start for the legendary weapon'],
  ['?budget=5000', 'Expect to pay the full 4,950 CP'],
  ['?budget=5000&want=10', 'with bad luck'],
  ['?want=10', 'Being certain costs 4,950 CP'],
  ['?budget=0', 'your budget does not cover the next draw'],
  ['?won9=1&won10=1', 'Stop here for the legendary weapon'],
  ['?won1=1', 'you already have the legendary weapon'],
  [`?${all(WON_KEYS.slice(1), 1)}`, 'The next draw is certain'],
  [`?${all(WON_KEYS, 1)}`, 'You have all ten prizes'],
  ['?rate=1.25', '4,950 CP (61.88 in your money)'],
  [`?${all(PRICE_KEYS, 0)}`, 'Full price of all ten draws: <strong>0 CP'],
  [`?${all(PRICE_KEYS, 100000)}&budget=1000000&rate=1000000`, '1,000,000 CP'],
  [`?odds1=100&${all(ODDS_KEYS.slice(1), 0.001)}`, 'over 99.9%'],
  [`?odds1=0.001&${all(ODDS_KEYS.slice(1), 100)}`, 'so we scale them to 100%'],
])('lucky draw %s', (search, text) => {
  const html = renderPage('call-of-duty-mobile/lucky-draw', Page, search);
  expect(html).toContain(text);
  expect(html).not.toMatch(/NaN|Infinity|undefined/);
});
