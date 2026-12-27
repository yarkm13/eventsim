import { dec, finePct, int, pct, plural } from '../../../lib/format.ts';
import { the } from './advice.ts';
import type { Analysis, Outlook } from './exact.ts';
import type { ShowCp } from './show.ts';
import { TOTALS } from './rules.ts';

/** Stop, draw up to the budget, or go on until the prize is there. */
export function Options({ analysis: a, wanted: w, cp }: { analysis: Analysis; wanted: Outlook; cp: ShowCp }) {
  const rows = [
    { name: a.made > 0 ? 'Stop now' : 'Do not draw', chance: 0, mean: 0, most: 0, others: 0 },
    ...(a.affordable > 0 && a.affordable < a.left
      ? [
          {
            name: `Up to your budget (${plural(a.affordable, 'draw')})`,
            chance: w.budget.chance,
            mean: w.budget.meanCost,
            most: w.budget.maxCost,
            others: w.budget.meanDraws - w.budget.chance,
          },
        ]
      : []),
    { name: 'Until you have it', chance: 1, mean: w.meanCost, most: a.rest, others: w.meanDraws - 1 },
  ];
  return (
    <section className="block">
      <h2>Your options</h2>
      <div className="scroll" tabIndex={0} role="region" aria-label="Your options compared">
        <table>
          <thead>
            <tr>
              <th scope="col">From now on</th>
              <th scope="col">Chance of {the(w.name)}</th>
              <th scope="col">Average cost, CP</th>
              <th scope="col">Most it can cost, CP</th>
              <th scope="col">Other prizes, average</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <th scope="row">{r.name}</th>
                <td>{pct(r.chance)}</td>
                <td>{int(r.mean)}</td>
                <td>{int(r.most)}</td>
                <td>{dec(r.others)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {a.left > 1 &&
          (w.budget.chance < 0.5 && a.affordable > 0
            ? `Stopping at your budget mostly buys the other prizes. If they are not worth ${cp(w.budget.maxCost)} to you, the better place to stop is before the next draw. `
            : 'The best place to stop is before the next draw, unless you accept the most it can cost. ')}
        CP you have already spent are gone either way and are no reason to continue.
      </p>
    </section>
  );
}

/** Every prize still in the pool, so the cheap ones can be told from the expensive ones. */
export function PrizeTable({ analysis: a }: { analysis: Analysis }) {
  return (
    <section className="block">
      <h2>What each prize costs</h2>
      <p>If you draw until you have that prize and then stop. The chance is for your next draw.</p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Chance and cost of each prize">
        <table>
          <thead>
            <tr>
              <th scope="col">Prize</th>
              <th scope="col">Next draw</th>
              <th scope="col">Average cost, CP</th>
              <th scope="col">9 in 10 pay at most, CP</th>
              <th scope="col">Within your budget</th>
            </tr>
          </thead>
          <tbody>
            {a.outlooks.map((o) => (
              <tr key={o.name} className={o === a.wanted ? 'lucky-draw-wanted' : undefined}>
                <th scope="row">{o.name}</th>
                <td>{finePct(o.nextOdds)}</td>
                <td>{int(o.meanCost)}</td>
                <td>{int(o.unluckyCost)}</td>
                <td>{pct(o.budget.chance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">With the worst luck, every one of them costs {int(a.rest)} CP from here.</p>
    </section>
  );
}

/** Reported totals, because the same draw is far more expensive for some players. */
export function PriceLevels() {
  return (
    <section className="block">
      <h2>Your first price tells the total</h2>
      <p>
        Not everyone pays the same. Look at the price of the first draw in your game before you start: these totals for all
        ten draws were reported in May 2025.
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Total price by the price of the first draw">
        <table>
          <thead>
            <tr>
              <th scope="col">First draw</th>
              <th scope="col">Legendary draw, CP</th>
              <th scope="col">Mythic draw, CP</th>
            </tr>
          </thead>
          <tbody>
            {TOTALS.map((t) => (
              <tr key={t.first}>
                <th scope="row">{t.first} CP</th>
                <td>{int(t.legendary)}</td>
                <td>{int(t.mythic)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        Other totals exist: some draws with simpler weapons are cheaper, and some mythic operators start at 35 or 50 CP and
        cost more. Upgrades of a mythic prize are not included.
      </p>
    </section>
  );
}
