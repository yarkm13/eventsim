import { chestCount, coins, tierName } from './format.ts';
import { pct } from '../../../lib/format.ts';
import type { Analysis, ChestResult, Goal } from './analysis.ts';
import { worth } from './advice.ts';
import { GOLD } from './rules.ts';

/** The three chests side by side, for the player's list. */
export function ChestTable({ analysis: a }: { analysis: Analysis }) {
  const goal = (g: Goal | null, show: (g: Goal) => string) => (g ? show(g) : 'never');
  const rows: [string, (c: ChestResult) => string][] = [
    ['Price', (c) => coins(c.price)],
    ['Cards in a chest', (c) => String(c.cards)],
    ['Chance of a card you miss', (c) => pct(c.hit)],
    ['Coins per card you miss', (c) => (c.coinsPerCard === null ? 'never' : coins(c.coinsPerCard))],
    ['Chests until the next one, 5 in 10 players', (c) => goal(c.next, (g) => chestCount(g.half))],
    ['Chests until the next one, 9 in 10 players', (c) => goal(c.next, (g) => chestCount(g.most))],
    ...(a.total > 1
      ? ([
          ['Whole list, coins on average', (c) => goal(c.all, (g) => coins(g.meanCoins))],
          ['Whole list, chests for 5 in 10 players', (c) => goal(c.all, (g) => chestCount(g.half))],
          ['Whole list, chests for 9 in 10 players', (c) => goal(c.all, (g) => chestCount(g.most))],
          ['Whole list, coins for 9 in 10 players', (c) => goal(c.all, (g) => coins(g.mostCoins))],
        ] satisfies [string, (c: ChestResult) => string][])
      : []),
  ];
  const ratio = worth(a);
  return (
    <section className="block">
      <h2>The three chests for your list</h2>
      {ratio && <p>{ratio}</p>}
      <div className="scroll" tabIndex={0} role="region" aria-label="The three chests for your list">
        <table className="card-sets-table">
          <thead>
            <tr>
              <th scope="col">Buying only this chest</th>
              {a.chests.map((c) => (
                <th key={c.id} scope="col">
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, show]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {a.chests.map((c) => (
                  <td key={c.id}>{show(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        Coins per card you miss is for the next chest: its price divided by the missing cards it has on average. It rises as
        your list gets shorter.
      </p>
    </section>
  );
}

/** Which chest for which kind of card, whatever is on the player's list. */
export function StarTable({ analysis: a }: { analysis: Analysis }) {
  const tiers = a.byTier.flatMap((costs, tier) => (costs.some((c) => c !== null) ? [{ tier, costs }] : []));
  return (
    <section className="block">
      <h2>One missing card, by star level</h2>
      <p>
        Average coins until one particular card turns up. The cheapest chest is marked. If you know which card completes
        your next set, buy for that one.
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Average coins for one missing card, by star level">
        <table className="card-sets-table">
          <thead>
            <tr>
              <th scope="col">Card</th>
              {a.chests.map((c) => (
                <th key={c.id} scope="col">
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tiers.map(({ tier, costs }) => {
              const lowest = Math.min(...costs.map((c) => c ?? Infinity));
              return (
                <tr key={tier}>
                  <th scope="row">{tier === GOLD ? 'Gold' : tierName(tier)}</th>
                  {costs.map((cost, c) => {
                    const cheapest = cost !== null && cost <= lowest * (1 + 1e-9);
                    return (
                      <td key={c} className={cheapest ? 'card-sets-best' : undefined}>
                        {cost === null ? 'never' : coins(cost)}
                        {cheapest && <span>cheapest</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!tiers.some((t) => t.tier === GOLD) && (
        <p className="hint">Gold cards are left out: their odds are not known to us. You can enter them under Rules.</p>
      )}
    </section>
  );
}
