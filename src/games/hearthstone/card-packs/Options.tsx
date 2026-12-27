import { int, num } from '../../../lib/format.ts';
import { goalName, needsPacks, packs, type Packs } from './advice.ts';
import type { Analysis } from './exact.ts';
import { GOAL_NEXT, type Params } from './params.ts';

interface Props {
  params: Params;
  analysis: Analysis;
  craft: Packs | null;
  open: Packs | null;
}

/** The player's real options next to each other. */
export function Options({ params: p, analysis: a, craft, open }: Props) {
  if (a.goal !== GOAL_NEXT && a.position.wanted.every((n) => n === 0)) return null;
  const cost = a.goal === GOAL_NEXT ? p.craftl : a.needed;
  const lacking = cost - p.dust;
  const crafting =
    lacking <= 0
      ? `Costs ${int(cost)} of your ${int(p.dust)} dust`
      : `Costs ${int(cost)} dust, you lack ${int(lacking)}`;
  const row = (name: string, note: string, result: Packs | null, impossible = false) => (
    <tr key={name}>
      <th scope="row">
        {name}
        <br />
        <span className="hint">{note}</span>
      </th>
      {impossible ? (
        <td colSpan={4}>Not possible yet</td>
      ) : (
        <>
          <td>{result ? int(result.mean) : '...'}</td>
          <td>{result ? int(result.unlucky) : '...'}</td>
          <td>{result ? int(result.unlucky * p.price) : '...'}</td>
          <td>{result ? `$${num(result.unlucky * p.dollars, 0)}` : '...'}</td>
        </>
      )}
    </tr>
  );
  const nothing = packs([1]);
  return (
    <section className="block">
      <h2>Your options</h2>
      <p>
        {a.goal === GOAL_NEXT
          ? 'A pack gives a random Legendary. Dust gives the one you choose.'
          : `Ways to get ${goalName(p, a)}, and the choice to stop.`}{' '}
        In the unlucky case, 1 player in 10 needs even more packs.
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Your options">
        <table>
          <thead>
            <tr>
              <th scope="col">Option</th>
              <th scope="col">Packs, average</th>
              <th scope="col">Packs, unlucky</th>
              <th scope="col">Unlucky, gold</th>
              <th scope="col">Unlucky, dollars</th>
            </tr>
          </thead>
          <tbody>
            {row(a.goal === GOAL_NEXT ? 'Craft a Legendary now' : 'Craft everything now', crafting, nothing, lacking > 0)}
            {a.goal === GOAL_NEXT
              ? row('Open until it comes', 'No choice of card', packs(a.nextLegendary))
              : [
                  needsPacks(a) && row('Open, then craft the rest', 'Stop when your dust covers it', craft),
                  row('Open until it all drops', 'No crafting at all', open),
                ]}
            {row('Stop here', 'Keep your cards, dust and gold', nothing)}
          </tbody>
        </table>
      </div>
    </section>
  );
}
