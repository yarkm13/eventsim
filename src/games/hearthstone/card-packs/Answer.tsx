import { dec, int, num, pct, plural } from '../../../lib/format.ts';
import { advise, needsPacks, packs, type Packs } from './advice.ts';
import type { Analysis } from './exact.ts';
import type { Params } from './params.ts';
import { LEGENDARY } from './rules.ts';

interface Props {
  params: Params;
  analysis: Analysis;
  /** Simulated packs until the dust covers the rest; null while unknown. */
  craft: Packs | null;
  /** Average Legendaries crafted at the end. */
  crafted: number | null;
  running: boolean;
}

export function Answer({ params, analysis: a, craft, crafted, running }: Props) {
  const waiting = needsPacks(a) && !craft;
  const { headline, details } = advise(params, a, craft);
  const next = packs(a.nextLegendary);
  const left = a.nextLegendary.length - 1;
  return (
    <section aria-label="Answer">
      <div className={running && needsPacks(a) && craft ? 'answer stale' : 'answer'}>
        <h2>{headline}</h2>
        {details.map((d) => (
          <p key={d}>{d}</p>
        ))}
        {waiting && <p>{running ? 'Counting the packs...' : 'The number of packs could not be simulated in this browser.'}</p>}
      </div>
      <dl className="figures">
        <div>
          <dt>Guaranteed Legendary</dt>
          <dd>{left === 1 ? 'Next pack' : `Within ${int(left)}`}</dd>
          <dd className="hint">
            {left === 1 ? 'You are at the guarantee.' : `${dec(next.mean)} packs on average, from now.`}
          </dd>
        </div>
        <div>
          <dt>Legendary in your next pack</dt>
          <dd>{pct(a.nextLegendary[1] ?? 0)}</dd>
          <dd className="hint">Our flat chance before the guarantee.</dd>
        </div>
        {craft && needsPacks(a) && (
          <>
            <div>
              <dt>Packs before you craft</dt>
              <dd>{int(craft.mean)}</dd>
              <dd className="hint">
                On average, simulated, give or take {num(Math.max(0.1, craft.margin), 1)}. Unlucky: {int(craft.unlucky)}.
              </dd>
            </div>
            <div>
              <dt>Gold for that</dt>
              <dd>{int(craft.mean * params.price)}</dd>
              <dd className="hint">
                Unlucky: {int(craft.unlucky * params.price)}, or ${num(craft.unlucky * params.dollars, 0)} if bought with money.
              </dd>
            </div>
            {crafted !== null && a.position.wanted[LEGENDARY]! > 0 && (
              <div>
                <dt>Legendaries left to craft</dt>
                <dd>{dec(crafted)}</dd>
                <dd className="hint">On average, of the {plural(a.position.wanted[LEGENDARY]!, 'Legendary', 'Legendaries')} missing now.</dd>
              </div>
            )}
          </>
        )}
      </dl>
    </section>
  );
}
