import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { dec, int, pct } from '../../../lib/format.ts';
import { sum } from '../../../lib/distribution.ts';
import type { Analysis } from './exact.ts';
import { LEVELS } from './rules.ts';
import type { Simulation } from './useSimulation.ts';

export function MissingByDay({ analysis: a }: { analysis: Analysis }) {
  const totals = a.byDay.map((d) => sum(d.missing));
  const half = totals.findIndex((n) => n <= a.missingNow / 2);
  return (
    <section className="block">
      <h2>What packs and raffles find for you</h2>
      <p>
        {half === -1
          ? 'By the reset, packs and raffles find less than half of what you miss on average. '
          : `Half of what you miss is found by day ${half} on average. `}
        The last stickers are the slowest, because more and more of what you draw is a duplicate.
      </p>
      <LineChart
        label="Average stickers still missing without vaults, by day"
        unit="day"
        xLabel="Days from now"
        values={totals}
        yMax={Math.max(1, a.missingNow)}
        formatY={int}
        describe={(day) => [
          { value: dec(totals[day]!), label: 'missing' },
          { value: dec(a.byDay[day]!.missing[4]!), label: 'of them with 5 stars' },
          { value: int(a.byDay[day]!.stars), label: 'stars held' },
        ]}
      />
      <DataTable
        summary="Show as a table"
        caption="Average stickers still missing without vaults, by day"
        head={['Day', 'Missing', ...LEVELS.map((l) => `${l + 1}-star`), 'Stars held']}
        rows={() => a.byDay.map((d) => [String(d.day), dec(sum(d.missing)), ...d.missing.map(dec), int(d.stars)])}
      />
    </section>
  );
}

export function FinishByDay({ simulation: { finished } }: { simulation: Simulation }) {
  if (!finished?.result) return null;
  const { analysis } = finished.job;
  const { waitingIsBest, position, missingNow } = analysis;
  const { hold, early } = finished.result.spend;
  const plan = waitingIsBest ? hold : early;
  if (position.days === 0 || missingNow === 0 || plan.finish === 0) return null;
  const { finishedBy } = plan;
  const half = finishedBy.findIndex((share) => share >= 0.5);
  return (
    <section className="block">
      <h2>When the album is finished</h2>
      <p>
        {half === -1
          ? 'Fewer than half of the simulated players finish before the reset.'
          : `Half of the simulated players are done by day ${half}.`}{' '}
        They follow the advice above
        {waitingIsBest ? ': no vault is opened before the stars cover everything still missing, or before the last day.' : '.'}
      </p>
      <LineChart
        label="Share of simulated players with a full album, by day"
        unit="day"
        xLabel="Days from now"
        values={finishedBy}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={(day) => [{ value: pct(finishedBy[day]!), label: 'finished' }]}
      />
      <DataTable
        summary="Show as a table"
        caption="Share of simulated players with a full album, by day"
        head={['Day', 'Finished by then']}
        rows={() => finishedBy.map((share, day) => [String(day), pct(share)])}
      />
    </section>
  );
}
