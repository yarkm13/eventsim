import { dec } from '../../../lib/format.ts';
import { simulatedPct } from '../../../lib/simulated.ts';
import type { PlanResult, SimResult } from './simulate.ts';
import type { Simulation } from './useSimulation.ts';

interface Props {
  label: string;
  simulation: Simulation;
  /** The plans to compare, one row each. */
  rows: (result: SimResult) => { name: string; plan: PlanResult }[];
  /** More columns after the shared ones. */
  extra?: { head: string; cell: (plan: PlanResult) => string }[];
}

/** Simulated plans side by side. Every plan was played with the same packs. */
export function PlanTable({ label, simulation: { finished, running }, rows, extra = [] }: Props) {
  if (!finished) return <p role="status">Simulating...</p>;
  const { result } = finished;
  if (!result) return <p role="status">The simulation could not run in this browser, so this table is missing.</p>;
  return (
    <div className={running ? 'scroll stale' : 'scroll'} tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead>
          <tr>
            <th scope="col">Plan</th>
            <th scope="col">Album finished</th>
            <th scope="col">Missing on average</th>
            <th scope="col">Missing with bad luck</th>
            {extra.map((c) => (
              <th key={c.head} scope="col">
                {c.head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows(result).map(({ name, plan }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{simulatedPct(plan.finish, result.players)}</td>
              <td>{dec(plan.missing)}</td>
              <td>{plan.missingHigh}</td>
              {extra.map((c) => (
                <td key={c.head}>{c.cell(plan)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
