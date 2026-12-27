import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Choice } from './Choice.tsx';
import { ComparisonTable } from './ComparisonTable.tsx';
import { LineChart } from './LineChart.tsx';
import { Sources } from './Sources.tsx';

it('Sources shows how far to trust each number', () => {
  const html = renderToString(
    <Sources
      items={[
        { what: 'Card chance', value: '2%', title: 'Odds page', url: 'https://example.test/', kind: 'official', checked: '2026-01-05' },
        { what: 'Event length', title: 'Past events took about this long', kind: 'assumed' },
      ]}
    />,
  ).replaceAll('<!-- -->', '');
  expect(html).toContain('rel="nofollow noopener"');
  expect(html).toContain('checked on 5 Jan 2026');
  expect(html).toContain('Official: published by the game. Assumed: ');
  expect(html).not.toContain('Reported');
});

it('ComparisonTable names what differs', () => {
  const row = { label: 'Average spend', exact: '5', simulated: '9', agrees: false };
  expect(renderToString(<ComparisonTable running={false} rows={[row]} />)).toContain('explains: average spend.');
  expect(renderToString(<ComparisonTable running={false} rows={null} />)).toContain('could not run');
});

it('LineChart counts in its own unit', () => {
  const html = renderToString(
    <LineChart
      label="Chance"
      unit="pack"
      xLabel="Packs opened"
      values={[0, 1]}
      yMax={1}
      formatY={String}
      describe={() => [{ value: '100%', label: 'done' }]}
    />,
  );
  expect(html).toContain('read each pack.');
  expect(html).toContain('Pack 1: done 100%');
  expect(html).toContain('Packs opened');
});

it('Choice marks the current option, by position or by value', () => {
  const checked = (html: string) => html.match(/checked=""[^>]*>\s*<span>([^<]*)/)?.[1];
  const none = () => {};
  expect(checked(renderToString(<Choice legend="Pack" options={['Small', 'Big']} value={1} onChange={none} />))).toBe('Big');
  const options = [
    { value: 1, label: 'Yes' },
    { value: 0, label: 'No' },
  ];
  expect(checked(renderToString(<Choice legend="Raffle" options={options} value={0} onChange={none} />))).toBe('No');
});
