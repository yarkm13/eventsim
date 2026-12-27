import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { num, pct } from '../../../lib/format.ts';
import { hitChance } from '../../../lib/pity.ts';
import type { Analysis } from './exact.ts';
import { CERTAIN_AFTER, PUBLISHED } from './rules.ts';

const percent = (n: number) => `${num(n, 3)}%`;

/** What HoYoverse publishes, what players measured, and whether the two fit together. */
export function Rates({ analysis: a }: { analysis: Analysis }) {
  const { params: p, averages } = a;
  // values[n]: chance of the next wish after n wishes without a 5-star.
  const values = Array.from({ length: p.hard }, (_, n) => hitChance(a.pity, n + 1));
  const checks: [string, number, number][] = [
    ['5-stars per wish', PUBLISHED.averageRate, averages.rate * 100],
    ['An open 5-star is the featured one', PUBLISHED.averageShare, averages.share * 100],
    ['Featured 5-stars per wish', PUBLISHED.averageFeatured, averages.featured * 100],
  ];
  const describe = (n: number) => [{ value: pct(values[n]!), label: 'on the next wish' }];
  return (
    <section className="block">
      <h2>What is published and what players measured</h2>
      <p>
        <strong>Published by HoYoverse:</strong> a base chance of {percent(PUBLISHED.rate)} per wish, a certain 5-star
        within {PUBLISHED.hard} wishes, and the averages in the table below. An open 5-star, one that is not guaranteed,
        is the featured character {PUBLISHED.averageShare}% of the time on average. After {CERTAIN_AFTER} lost rounds in
        a row it always is.
      </p>
      <p>
        <strong>Measured by players:</strong> the chance does not stay flat until the guarantee. It rises on every wish
        from about wish 74. HoYoverse does not publish this rise.
      </p>
      <LineChart
        label="Chance of a 5-star on the next wish"
        unit="wish"
        xLabel="Wishes since the last 5-star"
        values={values}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={describe}
        refX={{ at: p.since, label: `You: ${p.since}` }}
      />
      <DataTable
        summary="Show as a table"
        caption="Chance of a 5-star on the next wish"
        head={['Wishes since the last 5-star', 'Chance on the next wish']}
        rows={() => values.map((v, n) => [String(n), pct(v)])}
      />
      <h3>Do they fit together?</h3>
      <p>The averages that follow from the settings on this page should be close to the published ones.</p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Published averages and the averages of this page">
        <table>
          <thead>
            <tr>
              <th scope="col">Long-run average</th>
              <th scope="col">Published</th>
              <th scope="col">This page</th>
            </tr>
          </thead>
          <tbody>
            {checks.map(([name, published, ours]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{percent(published)}</td>
                <td>{percent(ours)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
