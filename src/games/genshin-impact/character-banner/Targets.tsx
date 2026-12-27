import { int, plural } from '../../../lib/format.ts';
import { money } from './advice.ts';
import type { Analysis, Target } from './exact.ts';

/** Wishes for even odds, 9 in 10 and certainty, and what is still missing for each. */
export function Targets({ analysis: a }: { analysis: Analysis }) {
  const { price, days } = a.params;
  const rows: [string, Target][] = [
    ['50% chance', a.half],
    ['90% chance', a.nine],
    ['Certain', a.certain],
  ];
  const when = (t: Target) =>
    t.missing === 0
      ? 'Now'
      : t.days === null
        ? 'No daily income set'
        : `In ${plural(t.days, 'day')}, ${t.days <= days ? 'in time' : 'after this banner'}`;
  return (
    <section className="block">
      <h2>How much you still have to save</h2>
      <p>
        Counted from today, with {int(a.params.primogems)} Primogems and {plural(a.params.fates, 'Fate')} already saved.
        {price === 0 && ' To see the cost in money, enter the price of one wish under Rules.'}
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Wishes and Primogems needed">
        <table className="character-banner-table">
          <thead>
            <tr>
              <th scope="col">Goal</th>
              <th scope="col">Wishes</th>
              <th scope="col">Primogems missing</th>
              {price > 0 && <th scope="col">Price of the missing wishes</th>}
              <th scope="col">Saved up</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, t]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{int(t.wishes)}</td>
                <td>{int(t.missing)}</td>
                {price > 0 && <td>{money(Math.max(0, t.wishes - a.wishesNow) * price)}</td>}
                <td>{when(t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
