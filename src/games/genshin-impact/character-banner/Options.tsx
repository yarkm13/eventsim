import { int } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';
import { choices } from './choices.ts';

export function Options({ analysis }: { analysis: Analysis }) {
  return (
    <section className="block">
      <h2>Your options</h2>
      <div className="scroll" tabIndex={0} role="region" aria-label="Your options compared">
        <table className="character-banner-table">
          <thead>
            <tr>
              <th scope="col">Option</th>
              <th scope="col">Wishes</th>
              <th scope="col">Chance on this banner</th>
              <th scope="col">What it means</th>
            </tr>
          </thead>
          <tbody>
            {choices(analysis).map((o) => (
              <tr key={o.name}>
                <th scope="row">{o.name}</th>
                <td>{int(o.wishes)}</td>
                <td>{o.chance}</td>
                <td>{o.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
