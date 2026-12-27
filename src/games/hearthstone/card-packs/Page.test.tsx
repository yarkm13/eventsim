import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { renderPage } from '../../renderPage.tsx';
import { simulatedPacks } from './advice.ts';
import { Answer } from './Answer.tsx';
import { DustShort } from './Charts.tsx';
import { analyse } from './exact.ts';
import { Options } from './Options.tsx';
import Page from './Page.tsx';
import { packParams } from './params.ts';
import { LEGENDARY } from './rules.ts';
import { simulate } from './simulate.ts';

const BROKEN = /NaN|Infinity|undefined|\[object/;

it.each([
  ['', 'Counting the packs'],
  ['?goal=0', 'within 10 packs at the latest'],
  ['?goal=0&found=1&sinceleg=39', 'guaranteed Legendary.'],
  ['?goal=0&ownleg=25&dust=1600', 'it will be a repeat'],
  ['?dust=1000000', 'You can craft the rest now'],
  ['?ownleg=25&ownepic=54&ownrare=76&owncommon=86', 'already own everything'],
  ['?goal=1&wantleg=0', 'Enter the cards you want'],
])('page %s', (search, text) => {
  const html = renderPage('hearthstone/card-packs', Page, search);
  expect(html).toContain(text);
  expect(html).not.toMatch(BROKEN);
});

it('shows the simulated answer', () => {
  const params = packParams.parse('gold=5000');
  const analysis = analyse(params);
  const result = simulate({ position: analysis.position, players: 500, seed: 1 });
  const craft = simulatedPacks(result.craft, 500);
  const html = renderToString(
    <>
      <Answer params={params} analysis={analysis} craft={craft} crafted={result.crafted[LEGENDARY]!} running={false} />
      <DustShort short={result.short} craft={craft} players={500} fullSet />
      <Options params={params} analysis={analysis} craft={craft} open={simulatedPacks(result.open, 500)} />
    </>,
  ).replaceAll('<!-- -->', '');
  expect(html).toContain('Your gold buys 50 packs');
  expect(html).toContain('Average stop');
  expect(html).not.toMatch(BROKEN);
});
