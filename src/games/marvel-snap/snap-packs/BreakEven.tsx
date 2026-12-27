import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { dec, int, pct, plural } from '../../../lib/format.ts';
import { chartOthers, fewestWanted, netCost, type Analysis } from './exact.ts';

const POOLS = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 50, 100, 200];

/** Where packs and direct purchases cost the same. */
export function BreakEven({ analysis: a }: { analysis: Analysis }) {
  const { rules, want } = a;
  const mine = a.missing - want;
  const last = chartOthers(a.missing, want);
  const packs = Array.from({ length: last + 1 }, (_, others) => a.onlyPacks.at(want + others, want));
  const costs = packs.map((p) => Math.max(0, netCost(rules, p) / want));
  const cheaper = costs.filter((c) => c < rules.direct).length;
  const top = Math.max(...costs, rules.direct);
  const compact = top >= 10_000;
  const each = want === 1 ? 'the card' : 'each wanted card';
  const worth = rules.value > 0 ? ', after the worth of the other cards' : '';
  return (
    <section className="block">
      <h2>When packs become cheaper</h2>
      <p>
        Every card you do not want makes packs worse, because it can take the place of one you do.{' '}
        {cheaper === 0
          ? `At these prices, opening only packs costs more than ${int(rules.direct)} tokens for ${each} even without any unwanted card.`
          : cheaper > last
            ? `At these prices, opening only packs stays below the direct price for every case in this chart.`
            : `For ${plural(want, 'wanted card')}, opening only packs is cheaper with ${cheaper === 1 ? 'no unwanted card' : `at most ${plural(cheaper - 1, 'unwanted card')}`} left in the pool. You have ${int(mine)}.`}
      </p>
      <LineChart
        label={`Average cost of ${each} from packs, by unwanted cards in the pool`}
        unit="unwanted card"
        xLabel="Missing cards you do not want"
        values={costs}
        yMax={top * 1.08}
        formatY={(v) => (compact && v > 0 ? `${v / 1000}K` : int(v))}
        describe={(others) => [
          { value: int(costs[others]!), label: `tokens for ${each}${worth}` },
          { value: dec(packs[others]!.packs), label: 'packs on average' },
          { value: int(rules.direct), label: 'tokens directly' },
        ]}
        refX={{ at: mine, label: `You: ${int(mine)}` }}
        refY={{ at: rules.direct, label: `Directly: ${int(rules.direct)}` }}
      />
      {mine > last && <p className="hint">Your {int(mine)} unwanted cards are to the right of this chart.</p>}
      <DataTable
        summary="Show as a table"
        caption={`Average cost of ${each} from packs, by unwanted cards in the pool`}
        head={['Unwanted cards', 'Packs on average', `Tokens for ${each}${worth}`]}
        rows={() => costs.map((c, others) => [int(others), dec(packs[others]!.packs), int(c)])}
      />
      <h3>How many of the missing cards you have to want</h3>
      <p>
        A pack is the better next step if you want at least this many of the cards you miss. Below that, buy the wanted
        ones directly.
      </p>
      <Thresholds analysis={a} />
    </section>
  );
}

function Thresholds({ analysis: a }: { analysis: Analysis }) {
  const pools = [...new Set([...POOLS.filter((k) => k <= a.size), a.missing])].sort((x, y) => x - y);
  return (
    <div className="scroll" tabIndex={0} role="region" aria-label="Wanted cards needed for a pack to be the better step">
      <table>
        <thead>
          <tr>
            <th scope="col">Cards you miss</th>
            <th scope="col">Open a pack if you want</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {pools.map((k) => {
            const fewest = fewestWanted(a, k);
            return (
              <tr key={k} className={k === a.missing ? 'snap-packs-here' : undefined}>
                <th scope="row">
                  {int(k)}
                  {k === a.missing && ' (you)'}
                </th>
                <td>{fewest === null ? 'Never' : fewest === k ? (k === 1 ? 'that card' : `all ${int(k)}`) : `${int(fewest)} or more`}</td>
                <td>{fewest === null ? '-' : pct(fewest / k)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
