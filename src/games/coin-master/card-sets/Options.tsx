import type { Analysis } from './analysis.ts';
import { coins, tierName } from './format.ts';
import { GOLD } from './rules.ts';

/** Buying now against waiting, trading and stopping. */
export function Options({ analysis: a }: { analysis: Analysis }) {
  const now = a.planCoins;
  const [withBoom, without] = a.boom ? [now, a.otherBoomCoins] : [a.otherBoomCoins, now];
  const rows: { label: string; cost: number }[] = [
    { label: 'Buy during Card Boom', cost: withBoom },
    { label: 'Buy without Card Boom', cost: without },
  ];
  if (a.afterTrade) rows.push({ label: `Get one ${tierName(a.afterTrade.tier)} card by trade, then buy`, cost: a.afterTrade.coins });
  // The same card as by trade would only repeat the row above.
  if (a.afterJoker?.tier === GOLD) rows.push({ label: 'Use a Joker for one gold card, then buy', cost: a.afterJoker.coins });
  rows.push({ label: 'Do not buy', cost: 0 });
  return (
    <section className="block">
      <h2>Buy now, wait or trade</h2>
      <p>
        Average coins for the whole list, always taking the cheapest chest.{' '}
        {a.afterTrade &&
          `The most useful trade is a ${tierName(a.afterTrade.tier)} card: it saves about ${coins(now - a.afterTrade.coins)} coins. `}
        Without buying, you still get chests from raids and events, only more slowly.
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Average coins by option">
        <table>
          <thead>
            <tr>
              <th scope="col">Option</th>
              <th scope="col">Coins on average</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                <td>{coins(r.cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
