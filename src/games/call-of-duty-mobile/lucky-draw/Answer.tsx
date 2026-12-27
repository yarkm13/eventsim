import { int, pct, plural } from '../../../lib/format.ts';
import { advise } from './advice.ts';
import type { Analysis } from './exact.ts';
import type { ShowCp } from './show.ts';
import { PRICES, TOTALS } from './rules.ts';

export function Answer({ analysis: a, cp }: { analysis: Analysis; cp: ShowCp }) {
  const { headline, details } = advise(a, cp);
  const w = a.wanted;
  const defaultPrices = a.prices.every((price, i) => price === PRICES[i]);
  return (
    <section aria-label="Answer">
      <div className="answer">
        <h2>{headline}</h2>
        {details.map((d) => (
          <p key={d}>{d}</p>
        ))}
        <p className="lucky-draw-full">
          Full price of all ten draws: <strong>{cp(a.total)}</strong>
          {a.made > 0 && a.left > 0 && `. You have paid ${cp(a.spent)} of it, and ${cp(a.rest)} is still to come`}.
          {defaultPrices &&
            ` This is for a first draw of 10 CP. If yours costs 20 or 30 CP, the whole draw costs about ${int(TOTALS[1].legendary)} or ${int(TOTALS[2].legendary)} CP: enter your prices under Rules.`}
        </p>
      </div>
      {w && (
        <dl className="figures">
          <div>
            <dt>Cost to be certain</dt>
            <dd>{int(a.rest)} CP</dd>
            <dd className="hint">{a.left === 1 ? 'The last draw.' : `All ${plural(a.left, 'remaining draw')}. This is the most it can cost.`}</dd>
          </div>
          <div>
            <dt>Average cost</dt>
            <dd>{int(w.meanCost)} CP</dd>
            <dd className="hint">
              Until it is won.{' '}
              {a.left === 1
                ? ''
                : w.medianCost === a.rest
                ? `More than half of players pay the full ${int(a.rest)}.`
                : `Half of players pay ${int(w.medianCost)} or less, but 1 in 10 pays ${int(w.unluckyCost)} or more.`}
            </dd>
          </div>
          <div>
            <dt>Chance within your budget</dt>
            <dd>{pct(w.budget.chance)}</dd>
            <dd className="hint">
              {a.affordable === 0
                ? 'The next draw costs more than your budget.'
                : `${plural(a.affordable, 'more draw')} for ${int(w.budget.maxCost)} CP.`}
            </dd>
          </div>
          <div>
            <dt>Comes only on the last draw</dt>
            <dd>{pct(w.lastChance)}</dd>
            <dd className="hint">Of players who keep drawing until they have it.</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
