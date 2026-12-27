import { dec, finePct, int } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';

/** What one particular item of each rarity takes from the player's position. */
export function RarityTable({ analysis: a }: { analysis: Analysis }) {
  return (
    <section className="block">
      <h2>One particular item, by rarity</h2>
      <p>
        Rarer items stay in the pool while the common ones run out. That is why their chance rises late, and why a rare item
        often costs nearly as much as everything.
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="One particular item, by rarity">
        <table>
          <thead>
            <tr>
              <th scope="col">Rarity</th>
              <th scope="col">Missing</th>
              <th scope="col">In the next pack</th>
              <th scope="col">Average packs</th>
              <th scope="col">9 in 10 have it by</th>
              <th scope="col">Average cost</th>
            </tr>
          </thead>
          <tbody>
            {a.rarities.map(({ name, missing, items, next, chase }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>
                  {missing} of {items}
                </td>
                <td>{chase ? finePct(next) : '-'}</td>
                <td>{chase ? dec(chase.average) : '-'}</td>
                <td>{chase ? `Pack ${chase.p90}` : '-'}</td>
                <td>{chase ? int(chase.averageCost) : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
