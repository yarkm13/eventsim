import type { Comparison } from '../lib/compare.ts';

interface Props {
  /** A new simulation is on its way; `rows` are then the previous ones. */
  running: boolean;
  /** null when there is no simulated result. */
  rows: Comparison[] | null;
}

/** Calculated next to simulated results, with a line that says whether they agree. */
export function ComparisonTable({ running, rows }: Props) {
  const off = rows?.filter((r) => !r.agrees) ?? [];
  return (
    <>
      <p role="status">
        {running
          ? 'Simulating...'
          : !rows
            ? 'The simulation could not run in this browser. The calculated answers are not affected.'
            : off.length === 0
              ? 'Both agree. The small differences are normal luck.'
              : `Differs more than luck explains: ${off.map((r) => r.label.toLowerCase()).join(', ')}. Try another seed or more players. If it stays, treat the answers with care.`}
      </p>
      {rows && (
        <div className={running ? 'scroll stale' : 'scroll'} tabIndex={0} role="region" aria-label="Calculated and simulated results">
          <table>
            <thead>
              <tr>
                <th scope="col">Result</th>
                <th scope="col">Calculated</th>
                <th scope="col">Simulated</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td>{r.exact}</td>
                  <td>{r.simulated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
