import { useMemo } from 'react';
import { Banner } from '../../../components/Banner.tsx';
import { eventDates } from '../../../lib/catalog.ts';
import { num, pct } from '../../../lib/format.ts';
import { useUrlParams } from '../../../lib/useUrlParams.ts';
import game from '../game.ts';
import event from './event.ts';
import { advise, switches } from './advice.ts';
import { analyse, type Analysis } from './analysis.ts';
import { ChanceChart } from './ChanceChart.tsx';
import { ChestTable, StarTable } from './ChestTable.tsx';
import { chestCount, coins } from './format.ts';
import { Assumptions, NumberSources } from './Notes.tsx';
import { Options } from './Options.tsx';
import { cardSetsParams, type Params } from './params.ts';
import { ParamsPanel } from './ParamsPanel.tsx';
import { RandomCheck } from './RandomCheck.tsx';
import { CHESTS } from './rules.ts';
import './card-sets.css';

/** The other reported chance of a 5-star card in a golden chest: see rules.ts. */
const OTHER_G5 = 35.87;

/** Best chest under the other reported odds, if that changes the advice. */
function disputedBest(p: Params, a: Analysis): string | null {
  if (p.g5 !== CHESTS[1].odds[4] || a.wanted[4] === 0) return null;
  const other = analyse({ ...p, g5: OTHER_G5 }).best;
  return other && other.id !== a.best?.id ? other.name : null;
}

export default function CardSetsPage() {
  const { params, set, reset } = useUrlParams(cardSetsParams);
  const analysis = useMemo(() => analyse(params), [params]);
  const disputed = useMemo(() => disputedBest(params, analysis), [params, analysis]);

  return (
    <>
      <Banner
        title={event.title}
        pitch={event.pitch}
        crumbs={[
          { to: '/', label: 'All games' },
          { to: `/${game.slug}`, label: game.title },
        ]}
      >
        <p className="lead">
          Chests hold random cards of 1 to 5 stars, and nine different cards complete a set. Wooden, golden and magical
          chests differ in price, in the number of cards and in the chance of rare ones.
        </p>
        <p>{eventDates(event)}.</p>
        <dl className="odds">
          {([[0, params.w5], [1, params.g5], [2, params.m5]] as const).map(([c, odds]) => (
            <div key={c}>
              <dt>5-star card in a {CHESTS[c].name.toLowerCase()} chest</dt>
              <dd>{num(odds, 2)}%</dd>
            </div>
          ))}
          <div>
            <dt>A card you miss in a magical chest</dt>
            <dd>{pct(analysis.chests[2]!.hit)}</dd>
          </div>
        </dl>
        <p>Odds as reported by guides of 2022 and 2023, not confirmed by the publisher.</p>
      </Banner>
      <div className="wrap section layout">
        <ParamsPanel params={params} onChange={set} onReset={reset} />
        <div className="results">
          <Answer analysis={analysis} disputed={disputed} />
          {analysis.best && (
            <>
              <ChestTable analysis={analysis} />
              <Options analysis={analysis} />
              {analysis.single && <ChanceChart analysis={analysis} chest={analysis.single} />}
            </>
          )}
          <StarTable analysis={analysis} />
          <RandomCheck analysis={analysis} players={params.players} seed={params.seed} />
          <Assumptions analysis={analysis} />
          <NumberSources />
        </div>
      </div>
    </>
  );
}

function Answer({ analysis: a, disputed }: { analysis: Analysis; disputed: string | null }) {
  const { headline, details } = advise(a, disputed);
  const { best, single } = a;
  return (
    <section aria-label="Answer">
      <div className="answer">
        <h2>{headline}</h2>
        {details.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </div>
      {best?.next && (
        <dl className="figures">
          <div>
            <dt>{a.total === 1 ? 'Chests for the card' : 'Chests for the next card'}</dt>
            <dd>{chestCount(best.next.meanChests)}</dd>
            <dd className="hint">
              {best.name} chests, on average. 9 in 10 players: up to {chestCount(best.next.most)}.
            </dd>
          </div>
          <div>
            <dt>{a.total === 1 ? 'Coins for the card' : 'Coins for the next card'}</dt>
            <dd>{coins(best.next.meanCoins)}</dd>
            <dd className="hint">On average. 9 in 10 players: up to {coins(best.next.mostCoins)}.</dd>
          </div>
          {a.total > 1 && (
            <div>
              <dt>Coins for all {a.total} cards</dt>
              <dd>{coins(a.planCoins)}</dd>
              <dd className="hint">
                On average{switches(a) && ', changing chests on the way'}.
                {single?.all && ` 9 in 10 players: up to ${coins(single.all.mostCoins)} with ${single.name.toLowerCase()} chests alone.`}
              </dd>
            </div>
          )}
        </dl>
      )}
    </section>
  );
}
