import { useMemo } from 'react';
import { Banner } from '../../../components/Banner.tsx';
import { ComparisonTable } from '../../../components/ComparisonTable.tsx';
import { Sources } from '../../../components/Sources.tsx';
import { eventDates } from '../../../lib/catalog.ts';
import { int, pct } from '../../../lib/format.ts';
import { useUrlParams } from '../../../lib/useUrlParams.ts';
import game from '../game.ts';
import event from './event.ts';
import { advise, oneIn, onDay } from './advice.ts';
import { CollectionGoal } from './CollectionGoal.tsx';
import { OptionsTable } from './OptionsTable.tsx';
import { goldBill, usd } from './options.ts';
import { packParams } from './params.ts';
import { ParamsPanel } from './ParamsPanel.tsx';
import { analyseRace, type Race } from './race.ts';
import { RaceChart } from './RaceChart.tsx';
import { RARITIES, SET_NAME, URLS } from './rules.ts';
import { SOURCES } from './sources.ts';
import { useCheck } from './useCheck.ts';
import './booster-packs.css';

export default function BoosterPacksPage() {
  const { params, set, reset } = useUrlParams(packParams);
  const race = useMemo(() => analyseRace(params), [params]);
  const { finished, running } = useCheck(params);
  const { adj } = RARITIES[params.want]!;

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
          A pack holds five random cards, sometimes six. Every pack also earns pack points, and enough points buy any
          card of the same expansion.
        </p>
        <p>{eventDates(event)}.</p>
        <dl className="odds">
          <div>
            <dt>One specific {adj} card, per pack</dt>
            <dd>{oneIn(race.perPack)}</dd>
          </div>
          <div>
            <dt>Points per pack</dt>
            <dd>{int(params.points)}</dd>
          </div>
          <div>
            <dt>Price of a {adj} card</dt>
            <dd>{int(race.price)} points</dd>
          </div>
          <div>
            <dt>Packs that earn that price</dt>
            <dd>{int(Math.ceil(race.price / params.points))}</dd>
          </div>
        </dl>
      </Banner>
      <div className="wrap section layout">
        <ParamsPanel params={params} onChange={set} onReset={reset} />
        <div className="results">
          <Answer race={race} />
          {race.guarantee > 0 && (
            <>
              <RaceChart race={race} />
              <OptionsTable race={race} />
            </>
          )}
          <CollectionGoal
            params={params}
            result={finished?.result ? { params: finished.job.input, collection: finished.result.collection } : null}
            running={running}
            onGoal={(goal) => set('goal', goal)}
          />
          <section className="block">
            <h2>Checked by random play</h2>
            <p>
              The answers above are calculated exactly from the odds. As a check, {int(params.players)} simulated players
              open packs card by card, and up to 2,000 of them try to complete the group.
            </p>
            <ComparisonTable running={running} rows={finished?.result?.comparison ?? null} />
          </section>
          <Assumptions />
          <Sources items={SOURCES} />
        </div>
      </div>
    </>
  );
}

function Answer({ race: r }: { race: Race }) {
  const { headline, details } = advise(r);
  const p = r.params;
  const bill = goldBill(r);
  return (
    <section aria-label="Answer">
      <div className="answer">
        <h2>{headline}</h2>
        {details.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </div>
      {r.guarantee > 0 && (
        <dl className="figures">
          <div>
            <dt>Chance by day {int(p.days)}</dt>
            <dd>{pct(r.byEnd)}</dd>
            <dd className="hint">After {int(r.packs)} packs.</dd>
          </div>
          <div>
            <dt>Half of players have it</dt>
            <dd>Pack {int(r.median)}</dd>
            <dd className="hint">That is {onDay(p, r.median)}.</dd>
          </div>
          <div>
            <dt>At the latest</dt>
            <dd>Pack {int(r.guarantee)}</dd>
            <dd className="hint">That is {onDay(p, r.guarantee)}, with points.</dd>
          </div>
          <div>
            <dt>Not waiting, worst luck</dt>
            <dd>{usd(bill.worstUsd)}</dd>
            <dd className="hint">
              {int(bill.worst)} Poké Gold to open all packs early. {usd(bill.averageUsd)} on average. Waiting costs nothing.
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
}

function Assumptions() {
  return (
    <section className="block">
      <h2>What we assume</h2>
      <ul>
        <li>
          All your packs come from one expansion and can hold the card you want. Points of other expansions do not count.
        </li>
        <li>Cards of the same rarity in a pack are equally likely.</li>
        <li>
          The card counts are those of {SET_NAME}, the newest expansion in December 2026. Other packs hold other numbers
          of cards, so change them for your pack.
        </li>
        <li>
          Since July 2026, a run of unlucky packs ends in a guaranteed card of 4 diamonds or better. The game does not
          say how long the run must be, so we leave it out. One{' '}
          <a href={URLS.pityCount} target="_blank" rel="nofollow noopener">
            player study
          </a>{' '}
          suggests 12 packs. By our estimate that would raise the odds of a card of 4 diamonds, a star or a crown by about
          3% of their value, so your real chance is slightly better than shown.
        </li>
        <li>
          A rare pack holds shiny cards only if cards 4 and 5 can be shiny too. This fits the published lists we found.
        </li>
        <li>Wonder picks, promo packs and packs from events or missions are not counted.</li>
        <li>For the goal of a whole group, no more than 2,500 points are counted at a time.</li>
      </ul>
    </section>
  );
}
