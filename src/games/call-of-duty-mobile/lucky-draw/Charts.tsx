import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { finePct, int, num, pct } from '../../../lib/format.ts';
import { the } from './advice.ts';
import type { Analysis, Outlook } from './exact.ts';
import type { ShowCp } from './show.ts';

const position = (a: Analysis) => (a.made > 0 ? { at: a.made, label: 'You are here' } : undefined);

export function ChanceByDraw({ analysis: a, wanted: w }: { analysis: Analysis; wanted: Outlook }) {
  const name = the(w.name);
  const values = [...new Array<number>(a.made).fill(0), ...w.cdf];
  const last = values.length - 1;
  /** Chance on this draw for someone who does not have the prize yet. */
  const onDraw = (draw: number) => {
    // Summed from the end: 1 minus the chance so far would round to 0 for a nearly certain prize.
    const from = draw - a.made;
    return w.pmf[from]! / w.pmf.slice(from).reduce((sum, p) => sum + p, 0);
  };
  return (
    <section className="block">
      <h2>When {name} comes</h2>
      <p>
        {a.left === 1
          ? `Only ${name} is left, so draw ${last} is certain.`
          : `By draw ${last - 1}, one before the last, ${pct(values[last - 1]!)} of players have it. Draw ${last} always gives it to the rest, because nothing else is left.`}
      </p>
      <LineChart
        label={`Chance to have ${name}, by draw`}
        unit="draw"
        xLabel="Draws made"
        values={values}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={(draw) => [
          { value: pct(values[draw]!), label: 'have it' },
          { value: int(costAt(a, draw)), label: 'CP paid in total' },
        ]}
        refX={position(a)}
      />
      <DataTable
        summary="Show as a table"
        caption={`Chance of ${name}, by draw`}
        head={['Draw', 'Price, CP', 'Chance on this draw', 'Have it by then']}
        rows={() =>
          a.prices.slice(a.made).map((price, i) => {
            const draw = a.made + i + 1;
            return [String(draw), int(price), finePct(onDraw(draw)), pct(values[draw]!)];
          })
        }
      />
      <p className="hint">The chance on a draw is for players who still do not have the prize at that point.</p>
    </section>
  );
}

export function CostByDraw({ analysis: a, cp }: { analysis: Analysis; cp: ShowCp }) {
  const values = Array.from({ length: a.prices.length + 1 }, (_, draw) => costAt(a, draw));
  const half = values.findIndex((v) => v * 2 >= a.total);
  const lastPrice = a.prices.at(-1)!;
  if (a.total === 0) return null;
  return (
    <section className="block">
      <h2>What the draws cost together</h2>
      <p>
        The first five draws cost {cp(values[5]!)}, all ten {cp(a.total)}. The last draw alone is {cp(lastPrice)},{' '}
        {pct(lastPrice / a.total)} of the whole price. A cheap start says little about what the end costs.
      </p>
      <LineChart
        label="Total price in CP, by draw"
        unit="draw"
        xLabel="Draws made"
        values={values}
        yMax={a.total}
        formatY={(v) => (a.total >= 10_000 && v > 0 ? `${num(v / 1000, 1)}K` : num(v, 1))}
        describe={(draw) => [
          { value: int(values[draw]!), label: 'CP in total' },
          { value: draw === 0 ? '0' : int(a.prices[draw - 1]!), label: 'CP for this draw' },
        ]}
        refX={position(a) ?? { at: half, label: `Half the price: draw ${half}` }}
      />
      <DataTable
        summary="Show as a table"
        caption="Price of each draw and the total so far"
        head={['Draw', 'Price, CP', 'Total, CP', 'Share of the full price']}
        rows={() => a.prices.map((price, i) => [String(i + 1), int(price), int(values[i + 1]!), pct(values[i + 1]! / a.total)])}
      />
    </section>
  );
}

function costAt(a: Analysis, draw: number): number {
  return a.prices.slice(0, draw).reduce((sum, price) => sum + price, 0);
}
