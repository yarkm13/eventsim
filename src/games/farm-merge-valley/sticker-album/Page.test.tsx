import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { renderPage } from '../../renderPage.tsx';
import { Answer } from './Answer.tsx';
import { FinishByDay } from './Charts.tsx';
import { analyse } from './exact.ts';
import Page from './Page.tsx';
import { albumParams, toPosition } from './params.ts';
import { Raffles } from './Raffles.tsx';
import { simulate } from './simulate.ts';
import type { Simulation } from './useSimulation.ts';
import { Vaults } from './Vaults.tsx';

const extremes = (side: 'min' | 'max') =>
  `?${albumParams.keys.map((k) => `${k}=${k === 'players' ? 100 : albumParams.fields[k][side]}`).join('&')}`;
const none = 'missing1=0&missing2=0&missing3=0&missing4=0&missing5=0';

const cases: [string, string][] = [
  ['', 'Hold your stars'],
  [`?${none}`, 'album is complete'],
  ['?days=0', 'no days are left'],
  ['?days=0&stars=99000', 'You can finish now'],
  ['?pack1=0&pack2=0&pack3=0&pack4=0&pack5=0&enter=0&dupe4=0&dupe5=0', 'Hold your stars'],
  ['?odds1=0&odds2=0&odds3=0&odds4=0&odds5=0&from=5&entrants=1', '5-star duplicates'],
  ['?raffle=0&boost=1', 'makes no difference'],
  [extremes('min'), 'album is complete'],
  [extremes('max'), 'Sticker album and raffles'],
];

it.each(cases)('sticker album %s', (search, text) => {
  const html = renderPage('farm-merge-valley/sticker-album', Page, search);
  expect(html).toContain(text);
  expect(html).not.toMatch(/NaN|Infinity|undefined/);

  // The server renders no worker results, so show the simulated parts on their own.
  const analysis = analyse(toPosition(albumParams.parse(search)));
  const input = { position: analysis.position, players: 100, seed: 1 };
  const simulation: Simulation = { finished: { job: { input, analysis }, result: simulate(input) }, running: false };
  const simulated = renderToString(
    <>
      <Answer analysis={analysis} simulation={simulation} />
      <Vaults analysis={analysis} simulation={simulation} />
      <Raffles analysis={analysis} simulation={simulation} />
      <FinishByDay simulation={simulation} />
    </>,
  );
  expect(simulated).toContain('Hold until everything is covered');
  expect(simulated).not.toMatch(/NaN|Infinity|undefined/);
});
