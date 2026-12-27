import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { renderPage } from '../../renderPage.tsx';
import { analyseCollection } from './collect.ts';
import { CollectionGoal } from './CollectionGoal.tsx';
import Page from './Page.tsx';
import { packParams } from './params.ts';

it.each([
  ['', 'before luck does'],
  ['', '250 packs (day 125)'],
  ['?want=3', 'Luck will probably bring the card first'],
  ['?want=6&copies=2', 'both copies'],
  ['?want=9&held=2500', 'already pay for the card'],
  ['?want=0&glasses=12000', 'your hourglasses are enough'],
  ['?want=9&c4_cr=0&c5_cr=0', 'Only points can get you this card'],
  ['?days=0', 'You entered no packs to open'],
  ['?want=9&copies=2&points=2&days=1000&perday=20', 'goes beyond the end of this chart'],
  ['?want=abc&held=-1', 'before luck does'],
])('booster packs %s', (search, text) => {
  const html = renderPage('pokemon-tcg-pocket/booster-packs', Page, search);
  expect(html).toContain(text);
  expect(html).not.toMatch(/NaN|Infinity|undefined/);
});

it.each([
  ['', 'half of players are done after 118 packs (day 59)'],
  ['goal=1&own_s2=15', 'You have all of these cards'],
  ['goal=1&own_s2=14&held=2000', 'Your points already pay'],
  ['goal=1&want=5', 'By luck alone'],
])('collection goal %s', (search, text) => {
  const params = packParams.parse(search);
  const html = renderToString(
    <CollectionGoal params={params} result={{ params, collection: analyseCollection(params) }} running={false} onGoal={() => {}} />,
  ).replaceAll('<!-- -->', '');
  expect(html).toContain(text);
  expect(html).not.toMatch(/NaN|Infinity|undefined/);
});
