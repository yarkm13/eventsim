import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { int, pct } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';

/** Chance to have the wanted copies, by wishes made. */
export function WishChart({ analysis: a }: { analysis: Analysis }) {
  let nearly = 1;
  while (nearly < a.certain.wishes && a.chanceWithin(nearly) < 0.999) nearly++;
  // Savings far beyond the curve would squeeze it flat, so they are named in the text instead.
  const lastX = Math.max(2, a.wishes > nearly * 1.5 ? nearly : Math.max(nearly, a.wishes));
  const values = Array.from({ length: lastX + 1 }, (_, n) => a.chanceWithin(n));
  const step = Math.ceil(lastX / 100);
  const rows = values.map((_, n) => n).filter((n) => n % step === 0 || n === a.wishes || n === lastX);
  return (
    <section className="block">
      <h2>How your chance grows with each wish</h2>
      <p>
        The curve is steep where a 5-star is due and flat in between.
        {a.wishes > lastX && ` Your ${int(a.wishes)} wishes are to the right of this chart.`}
      </p>
      <LineChart
        label={`Chance to have ${a.params.copies === 1 ? 'the featured character' : `${a.params.copies} copies`}, by wishes made`}
        unit="wish"
        xLabel="Wishes from now"
        values={values}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={(n) => [{ value: pct(values[n]!), label: 'done by then' }]}
        refX={{ at: a.wishes, label: `Yours: ${int(a.wishes)}` }}
      />
      <DataTable
        summary="Show as a table"
        caption="Chance to be done, by wishes made"
        head={['Wishes', 'Done by then', 'Primogems']}
        rows={() => rows.map((n) => [int(n), pct(values[n]!), int(n * a.params.cost)])}
      />
    </section>
  );
}
