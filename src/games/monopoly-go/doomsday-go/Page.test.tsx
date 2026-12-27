import { expect, it } from 'vitest';
import { renderPage } from '../../renderPage.tsx';
import Page from './Page.tsx';
import { albumParams, albumParamsOn } from './params.ts';
import { ALBUM_DAYS } from './rules.ts';

const EMPTY = 'm1=0&m2=0&m3=0&m4=0&g4=0&m5=0&g5=0&m6=0';
const NO_PACKS = 'green=0&orange=0&pink=0&blue=0&purple=0&red=0';

// The simulation needs a worker, so these show the page as it is before the first result.
it.each([
  ['?days=31', 'Packs alone would leave about 88 stickers missing'],
  [`?${EMPTY}`, 'Your album is complete'],
  [`?${EMPTY.replace('m6=0', 'm6=2')}&wilds=2`, 'Your Wild Stickers are enough'],
  [`?${NO_PACKS}&days=0`, 'You entered no packs'],
  ['?album=1&m1=999&days=63', '207 stickers'],
  ['?days=20&stars=700', 'Now'],
])('doomsday-go %s', (search, text) => {
  const html = renderPage('monopoly-go/doomsday-go', Page, search);
  expect(html).toContain(text);
  expect(html).not.toMatch(/NaN|Infinity|undefined/);
});

it('counts the days left from today, and shows the whole album while the date is unknown', () => {
  expect(albumParams.defaults.days).toBe(ALBUM_DAYS);
  expect(albumParamsOn('2026-12-27').defaults.days).toBe(31);
  expect(albumParamsOn('2027-02-01').defaults.days).toBe(0);
});
