import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { int, pct, plural } from '../../../lib/format.ts';
import { dayOfPack } from './params.ts';
import type { Race } from './race.ts';

export function RaceChart({ race: r }: { race: Race }) {
  const { params: p, cdf, guarantee } = r;
  const label = 'Chance to have the card, by packs opened';
  const every = Math.max(1, Math.ceil(guarantee / 100));
  const rows = cdf.map((_, n) => n).filter((n) => n % every === 0 || n === guarantee);
  return (
    <section className="block">
      <h2>Luck against points</h2>
      <p>
        The curve is luck: it rises with every pack. The jump to 100% at pack {int(guarantee)} is where your points pay
        for {p.copies === 2 ? 'what is still missing' : 'the card'}.
        {p.copies === 2 && guarantee > 1 && ' A smaller jump before it is where they pay for the first copy.'}
      </p>
      <LineChart
        label={label}
        unit="pack"
        xLabel="Packs from now"
        values={cdf}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={(n) => [
          { value: pct(cdf[n]!), label: 'have it' },
          { value: int(dayOfPack(p, n)), label: 'days from now' },
          { value: int(p.held + n * p.points), label: 'points earned in total' },
        ]}
        refX={{ at: r.packs, label: `Your plan: ${plural(r.packs, 'pack')}` }}
      />
      {r.packs > guarantee && <p className="hint">Your plan of {int(r.packs)} packs goes beyond the end of this chart.</p>}
      <DataTable
        summary="Show as a table"
        caption={label}
        head={['Packs', 'Days from now', 'Have the card', 'Points earned in total']}
        rows={() => rows.map((n) => [int(n), int(dayOfPack(p, n)), pct(cdf[n]!), int(p.held + n * p.points)])}
      />
    </section>
  );
}
