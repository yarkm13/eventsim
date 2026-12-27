import { dec, int } from '../../../lib/format.ts';
import { marginPoints, simulatedPct } from '../../../lib/simulated.ts';
import { advise } from './advice.ts';
import type { Analysis } from './exact.ts';
import type { Simulation } from './useSimulation.ts';

export function Answer({ analysis: a, simulation }: { analysis: Analysis; simulation: Simulation }) {
  const { headline, details } = advise(a);
  const { finished, running } = simulation;
  const result = finished?.result;
  const plan = a.waitingIsBest ? result?.spend.hold : result?.spend.early;
  const waiting = finished && !result ? 'Not available' : '...';
  return (
    <section aria-label="Answer">
      <div className="answer">
        <h2>{headline}</h2>
        {details.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </div>
      {a.missingNow > 0 && (
        <dl className={running && plan ? 'figures stale' : 'figures'}>
          <div>
            <dt>Chance to finish the album</dt>
            <dd>{plan && result ? simulatedPct(plan.finish, result.players) : waiting}</dd>
            <dd className="hint">
              {plan && result
                ? `Simulated, following this advice. Margin of error: ${marginPoints(plan.finish, result.players)} percentage points.`
                : 'Simulated, following this advice.'}
            </dd>
          </div>
          <div>
            <dt>Still missing at the reset</dt>
            <dd>{plan ? dec(plan.missing) : waiting}</dd>
            <dd className="hint">
              {plan ? `Simulated average, vaults included. 9 in 10 players miss ${plan.missingHigh} or fewer.` : 'Simulated average.'}
            </dd>
          </div>
          <div>
            <dt>Missing without any vault</dt>
            <dd>{dec(a.missingEnd)}</dd>
            <dd className="hint">Average at the reset, calculated exactly.</dd>
          </div>
          <div>
            <dt>Stars by the reset</dt>
            <dd>{int(a.starsEnd)}</dd>
            <dd className="hint">
              {plan && a.position.raffle
                ? `Average, calculated exactly. Starting raffles adds about ${int(plan.bonus)}.`
                : 'Average, calculated exactly, without raffle stars.'}
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
}
