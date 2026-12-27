import { useMemo } from 'react';
import { Banner } from '../../../components/Banner.tsx';
import { ComparisonTable } from '../../../components/ComparisonTable.tsx';
import { Sources } from '../../../components/Sources.tsx';
import { eventDates } from '../../../lib/catalog.ts';
import { int, num } from '../../../lib/format.ts';
import { useUrlParams } from '../../../lib/useUrlParams.ts';
import game from '../game.ts';
import event from './event.ts';
import { needsPacks, simulatedPacks } from './advice.ts';
import { Answer } from './Answer.tsx';
import { DustShort, NextLegendary } from './Charts.tsx';
import { compare } from './compare.ts';
import { analyse } from './exact.ts';
import { Options } from './Options.tsx';
import { GOAL_SET, packParams, type Params } from './params.ts';
import { ParamsPanel } from './ParamsPanel.tsx';
import { LEGENDARY, SOURCES } from './rules.ts';
import { useSimulation } from './useSimulation.ts';

export default function CardPacksPage() {
  const { params, set, reset } = useUrlParams(packParams);
  const analysis = useMemo(() => analyse(params), [params]);
  const { finished, running } = useSimulation(params, analysis);

  // Until a new simulation arrives, the previous answer stays, together with the settings it belongs to.
  const result = finished?.result ?? null;
  const simulated = result && needsPacks(analysis) && needsPacks(finished!.job.analysis) ? result : null;
  const shown = simulated ? finished!.job : { params, analysis };
  const craft = simulated && simulatedPacks(simulated.craft, simulated.players);
  const open = finished?.job.analysis === shown.analysis && result ? simulatedPacks(result.open, result.players) : null;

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
          A pack holds 5 cards of one set, at least one of them Rare or better. Cards you do not need become dust, and dust
          crafts the cards you choose.
        </p>
        <p>{eventDates(event)}.</p>
        <Odds params={params} />
      </Banner>
      <div className="wrap section layout">
        <ParamsPanel params={params} onChange={set} onReset={reset} />
        <div className="results">
          <Answer
            {...shown}
            craft={craft}
            crafted={simulated ? simulated.crafted[LEGENDARY]! : null}
            running={running}
          />
          {simulated && craft && (
            <DustShort
              short={simulated.short}
              craft={craft}
              players={shown.params.players}
              fullSet={shown.analysis.goal === GOAL_SET}
            />
          )}
          <NextLegendary params={params} analysis={analysis} />
          <Options {...shown} craft={craft} open={open} />
          <section className="block">
            <h2>Checked by random play</h2>
            <p>
              The packs to the next Legendary and to all wanted Legendaries are calculated exactly. As a check,{' '}
              {int(params.players)} simulated players open packs card by card. The answers that use dust come from the
              simulation alone.
            </p>
            <ComparisonTable running={running} rows={finished && result ? compare(finished.job.analysis, result) : null} />
          </section>
          <Assumptions params={params} />
          <Sources items={SOURCES} />
        </div>
      </div>
    </>
  );
}

function Odds({ params: p }: { params: Params }) {
  return (
    <dl className="odds">
      <div>
        <dt>Packs with a Legendary, average</dt>
        <dd>{num(p.avgleg, 1)}%</dd>
      </div>
      <div>
        <dt>Legendary guaranteed within</dt>
        <dd>{int(p.capleg)} packs</dd>
      </div>
      <div>
        <dt>First Legendary of a set within</dt>
        <dd>{int(p.capfirst)} packs</dd>
      </div>
      <div>
        <dt>Epic: average, guarantee</dt>
        <dd>
          {num(p.avgepic, 1)}%, {int(p.capepic)} packs
        </dd>
      </div>
    </dl>
  );
}

function Assumptions({ params: p }: { params: Params }) {
  return (
    <section className="block">
      <h2>What we assume</h2>
      <ul>
        <li>
          The published averages include the guarantees. The chance per pack is flat until the guarantee, set so that the
          average fits. In the game it rises over time, so soon after a Legendary your real chance is lower than shown, and
          close to the guarantee it is higher.
        </li>
        <li>A pack holds at most one normal Legendary and one normal Epic. Two are possible in the game, but rare.</li>
        <li>You get no repeats of a rarity until you own all of it: 2 copies of each Common, Rare and Epic, 1 of each Legendary.</li>
        <li>
          {p.meltgold
            ? 'Golden and signature cards are disenchanted and count only as dust. They come at their average rates, without their own guarantees.'
            : 'Golden and signature cards are kept and do not count towards your goal.'}
        </li>
        <li>Every missing copy of a rarity is equally likely to be the next one.</li>
        <li>Only packs of this set count. Free cards from the rewards track or events make it faster.</li>
      </ul>
    </section>
  );
}
