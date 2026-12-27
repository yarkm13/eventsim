import { useState } from 'react';
import { Choice } from '../../../components/Choice.tsx';
import { int, signed } from '../../../lib/format.ts';
import { BUNDLE, STOP, type Analysis } from './exact.ts';

const MAX_ROWS = 25;
const PRIZE = 0;
const FINISH = 1;

/** What to do when no free pieces are left, by missing pieces and duplicates held. */
export function LastDayTable({ analysis }: { analysis: Analysis }) {
  const [goal, setGoal] = useState(PRIZE);
  const { rules, shop, owned, dupes, days, complete } = analysis;
  const highest = Math.max(...shop.thresholds);
  const rows = Math.min(rules.total, MAX_ROWS, Math.max(highest + 2, goal === FINISH ? 10 : 5));
  const actionName = (action: number) => (action === STOP ? 'Stop' : `Buy ${action === BUNDLE ? rules.bundle : 1}`);

  return (
    <>
      <Choice
        legend="Goal"
        hideLegend
        options={['For the prize', 'Finish no matter what']}
        value={goal}
        onChange={setGoal}
      />
      <p>
        {goal === PRIZE
          ? 'Each cell shows the next purchase and what it is worth on average from there, in gems with the prize included. After buying, look up your new cell.'
          : 'For players who want the costumes whatever the prize. Each cell shows the cheapest next purchase, the average total cost and the cost with the worst luck, in gems.'}
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="What to do on the last day">
        <table className="costumes-advice">
          <thead>
            <tr>
              <th scope="col" rowSpan={2}>
                Missing
              </th>
              <th scope="colgroup" colSpan={rules.exchange}>
                Duplicates held
              </th>
            </tr>
            <tr>
              {Array.from({ length: rules.exchange }, (_, d) => (
                <th key={d} scope="col">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, row) => row + 1).map((missing) => (
              <tr key={missing}>
                <th scope="row">{missing}</th>
                {Array.from({ length: rules.exchange }, (_, d) => {
                  const i = (rules.total - missing) * rules.exchange + d;
                  const action = goal === PRIZE ? shop.action[i]! : shop.mustAction[i]!;
                  const here = !complete && days === 0 && missing === rules.total - owned && d === dupes;
                  return (
                    <td key={d} className={`${action === STOP ? '' : 'buy'}${here ? ' here' : ''}`}>
                      <strong>{actionName(action)}</strong>
                      {goal === FINISH ? (
                        <>
                          <span>{int(shop.mustSpend[i]!)}</span>
                          <span>max {int(shop.mustWorst[i]!)}</span>
                        </>
                      ) : (
                        action !== STOP && <span>{signed(shop.value[i]!)}</span>
                      )}
                      {here && <span>You are here</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {goal === PRIZE && highest <= rows - 1 && (
        <p className="hint">
          With more than {int(rows)} missing the answer stays the same: stop.
        </p>
      )}
      {rows < rules.total && highest >= rows && <p className="hint">Showing the first {rows} rows.</p>}
    </>
  );
}
