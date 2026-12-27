import { int, plural } from '../../../lib/format.ts';
import { periodsToSave } from '../../../lib/saving.ts';
import type { Analysis, Plan } from './exact.ts';

interface Props {
  analysis: Analysis;
  held: number;
  income: number;
}

/** The player's real choices next to each other, including buying nothing. */
export function Options({ analysis: a, held, income }: Props) {
  const mixed = !a.buyNow && a.switchChance > 1e-9;
  const week = (tokens: number) => {
    const weeks = periodsToSave(tokens, held, income);
    return weeks === null ? 'Never' : weeks === 0 ? 'Now' : int(weeks);
  };
  const row = (name: string, plan: Plan) => (
    <tr key={name}>
      <th scope="row">{name}</th>
      <td>{int(plan.cost)}</td>
      <td>{int(plan.unlucky)}</td>
      <td>{plan.others < 0.05 ? '0' : plan.others.toFixed(1)}</td>
      <td>{week(plan.median)}</td>
      <td>{week(plan.unlucky)}</td>
    </tr>
  );
  return (
    <section className="block">
      <h2>Your options</h2>
      <p>
        What it takes to get {a.want === 1 ? 'the card' : `all ${int(a.want)} cards`} you want. Unlucky means that 1 player
        in 10 pays this much or more. With the worst luck, packs cost {int(a.packs.worst)} tokens, because each pack is
        certain to remove one card from the {plural(a.missing, 'card')} you miss.
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Your options compared">
        <table className="snap-packs-options">
          <thead>
            <tr>
              <th scope="col">Option</th>
              <th scope="col">Average cost</th>
              <th scope="col">Unlucky cost</th>
              <th scope="col">Other cards you get</th>
              <th scope="col">Weeks, half of players</th>
              <th scope="col">Weeks, unlucky</th>
            </tr>
          </thead>
          <tbody>
            {row('Buy directly', a.direct)}
            {row('Only packs', a.packs)}
            {mixed && row('Packs, then directly', a.best)}
            <tr>
              <th scope="row">Buy nothing</th>
              <td>0</td>
              <td>0</td>
              <td>0</td>
              <td>-</td>
              <td>-</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="hint">
        Costs in tokens. The average is after bonus tokens; the unlucky cost and the weeks leave them out.
      </p>
      {a.evenValue !== null && a.evenValue > 0 && (
        <p>
          <strong>Do the other cards count?</strong> Opening only packs costs the same as buying directly if each card you
          did not ask for is worth about {int(a.evenValue)} tokens to you. You can set their worth under Rules
          {a.rules.value > 0 ? `; it is ${int(a.rules.value)} now` : ''}.
        </p>
      )}
    </section>
  );
}
