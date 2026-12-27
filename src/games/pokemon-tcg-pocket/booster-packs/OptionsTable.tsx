import { int } from '../../../lib/format.ts';
import { options, tradeNote } from './options.ts';
import type { Race } from './race.ts';

export function OptionsTable({ race }: { race: Race }) {
  const { days } = race.params;
  return (
    <section className="block">
      <h2>Your options</h2>
      <div className="scroll" tabIndex={0} role="region" aria-label="Your options compared">
        <table className="booster-packs-options">
          <thead>
            <tr>
              <th scope="col">Option</th>
              <th scope="col">Chance by day {int(days)}</th>
              <th scope="col">Half have it by</th>
              <th scope="col">At the latest</th>
              <th scope="col">Extra cost</th>
            </tr>
          </thead>
          <tbody>
            {options(race).map((o) => (
              <tr key={o.name}>
                <th scope="row">{o.name}</th>
                <td>{o.byEnd}</td>
                <td>{o.half}</td>
                <td>{o.latest}</td>
                <td>{o.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        Players report a limit of 720 Poké Gold a day, which we could not confirm. With it, a long run takes several days.
      </p>
      <p>
        Spending points on another card does not change your luck. It only moves the day on which points can pay for
        this one.
      </p>
      <p>{tradeNote(race.params)}</p>
    </section>
  );
}
