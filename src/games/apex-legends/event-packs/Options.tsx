import { int, pct, plural } from '../../../lib/format.ts';
import type { Analysis, Chase } from './exact.ts';

interface Option {
  name: string;
  cost: string;
  worst: string;
  chance: string;
}

/** The player's real choices next to each other. */
export function Options({ analysis: a, chase: c }: { analysis: Analysis; chase: Chase }) {
  const { params, costs, missing } = a;
  const full = int(costs.at(-1)!);
  const options: Option[] = [
    { name: 'Buy nothing', cost: '0', worst: '0', chance: pct(a.freeChance) },
    ...(a.affordable < missing
      ? [
          {
            name: 'Open until the item comes or the budget is used up',
            cost: int(stopAt(c.cdf, costs, a.affordable)),
            worst: int(costs[a.affordable]!),
            chance: pct(a.budgetChance),
          },
        ]
      : []),
    { name: 'Open until the item comes', cost: int(c.averageCost), worst: full, chance: '100%' },
    ...(params.direct > 0
      ? [{ name: 'Buy the item in the store', cost: int(params.direct), worst: int(params.direct), chance: '100%' }]
      : []),
    { name: `Open the whole set, ${plural(missing, 'pack')}`, cost: full, worst: full, chance: '100%' },
  ];
  return (
    <section className="block">
      <h2>Your options</h2>
      <div className="scroll" tabIndex={0} role="region" aria-label="Your options">
        <table>
          <thead>
            <tr>
              <th scope="col">Option</th>
              <th scope="col">Average cost</th>
              <th scope="col">Unluckiest cost</th>
              <th scope="col">You get the item</th>
            </tr>
          </thead>
          <tbody>
            {options.map((o) => (
              <tr key={o.name}>
                <th scope="row">{o.name}</th>
                <td>{o.cost}</td>
                <td>{o.worst}</td>
                <td>{o.chance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        In Apex Coins. {params.free > 0 && 'Your unopened packs are used first and cost nothing. '}
        {params.direct === 0 &&
          'If the store sells the item on its own, enter that price under Other prices to compare. EA lists 1,800 for ordinary Legendary items and 1,000 for Epic ones; event items can differ.'}
      </p>
    </section>
  );
}

/** Average cost when stopping at the item or after `most` packs. Pack n + 1 is opened only without the item so far. */
export function stopAt(cdf: number[], costs: number[], most: number): number {
  let sum = 0;
  for (let n = 0; n < most; n++) sum += (1 - cdf[n]!) * (costs[n + 1]! - costs[n]!);
  return sum;
}
