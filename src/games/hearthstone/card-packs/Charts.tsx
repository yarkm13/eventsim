import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { quantile } from '../../../lib/distribution.ts';
import { int, pct, plural } from '../../../lib/format.ts';
import { simulatedPct } from '../../../lib/simulated.ts';
import { affordable, packs, type Packs } from './advice.ts';
import type { Analysis } from './exact.ts';
import type { Params } from './params.ts';

/** Exact: when the next Legendary comes. */
export function NextLegendary({ params, analysis }: { params: Params; analysis: Analysis }) {
  const { cdf } = packs(analysis.nextLegendary);
  const last = cdf.length - 1;
  if (last <= 1) return null;
  const half = quantile(cdf, 0.5);
  const now = affordable(params);
  return (
    <section className="block">
      <h2>How far the next Legendary is</h2>
      <p>
        {half < last
          ? `Half of players in your position have it after ${plural(half, 'pack')}, everyone after ${int(last)}.`
          : `${pct(cdf[last - 1]!)} of players in your position have it before the guarantee, everyone after ${plural(last, 'pack')}.`}
        {!params.found &&
          ` That is the guarantee for the first Legendary of a set. Later ones come within ${plural(params.capleg, 'pack')}.`}
      </p>
      <LineChart
        label="Chance to have found the next Legendary, by packs opened"
        unit="pack"
        xLabel="Packs from now"
        values={cdf}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={(n) => [{ value: pct(cdf[n]!), label: 'have a Legendary' }]}
        refX={now > 0 ? { at: now, label: `Your gold: ${int(now)}` } : undefined}
      />
      <DataTable
        summary="Show as a table"
        caption="Chance to have found the next Legendary, by packs opened"
        head={['Pack', 'Found by then', 'Found in that pack']}
        rows={() => cdf.map((v, n) => [String(n), pct(v), pct(analysis.nextLegendary[n]!)])}
      />
    </section>
  );
}

/** Simulated: how the dust still missing shrinks to nothing. */
export function DustShort({ short, craft, players, fullSet }: { short: number[]; craft: Packs; players: number; fullSet: boolean }) {
  const canCraft = (n: number) => simulatedPct(craft.cdf[n] ?? 1, players);
  const last = Math.max(2, quantile(craft.cdf, 0.99));
  const values = Array.from({ length: last + 1 }, (_, n) => short[n] ?? 0);
  const top = values[0]!;
  const compact = top >= 10_000;
  const step = Math.max(1, Math.round(last / 40));
  const stop = Math.round(craft.mean);
  return (
    <section className="block">
      <h2>When to stop opening and craft</h2>
      <p>
        The line is the dust you still lack to craft everything missing from your goal, on average. When yours reaches zero,
        stop.
        {fullSet && ' The first packs help most. Later ones bring more repeats, which are worth far less than a new card.'}
      </p>
      <LineChart
        label="Dust still lacking, by packs opened"
        unit="pack"
        xLabel="Packs from now"
        values={values}
        yMax={top}
        formatY={(v) => (compact && v > 0 ? `${v / 1000}K` : int(v))}
        describe={(n) => [
          { value: int(values[n]!), label: 'dust lacking on average' },
          { value: canCraft(n), label: 'can craft the rest' },
        ]}
        refX={{ at: stop, label: `Average stop: ${int(stop)}` }}
      />
      <DataTable
        summary="Show as a table"
        caption="Dust still lacking, by packs opened"
        head={['Pack', 'Dust lacking', 'Can craft the rest']}
        rows={() =>
          values
            .map((v, n) => [String(n), int(v), canCraft(n)])
            .filter((_, n) => n % step === 0 || n === last)
        }
      />
    </section>
  );
}
