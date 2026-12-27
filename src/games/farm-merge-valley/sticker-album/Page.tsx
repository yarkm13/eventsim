import { useMemo } from 'react';
import { Banner } from '../../../components/Banner.tsx';
import { ComparisonTable } from '../../../components/ComparisonTable.tsx';
import { Sources } from '../../../components/Sources.tsx';
import { eventDates } from '../../../lib/catalog.ts';
import { int, pct } from '../../../lib/format.ts';
import { useUrlParams } from '../../../lib/useUrlParams.ts';
import game from '../game.ts';
import event from './event.ts';
import { Answer } from './Answer.tsx';
import { FinishByDay, MissingByDay } from './Charts.tsx';
import { compare } from './compare.ts';
import { analyse } from './exact.ts';
import { albumParams, toPosition } from './params.ts';
import { ParamsPanel } from './ParamsPanel.tsx';
import { Raffles } from './Raffles.tsx';
import { SOURCES } from './sources.ts';
import { useSimulation, type Simulation } from './useSimulation.ts';
import { Vaults } from './Vaults.tsx';

export default function StickerAlbumPage() {
  const { params, set, reset } = useUrlParams(albumParams);
  const analysis = useMemo(() => analyse(toPosition(params)), [params]);
  const simulation = useSimulation(analysis, params.players, params.seed);
  const open = analysis.missingNow > 0;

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
          Packs fill an album of {int(analysis.total)} stickers, and duplicates become stars that buy new stickers in the
          Star Vault. Once a day you can raffle a duplicate to other players for {params.boost} times its stars, and you can
          enter their raffles too.
        </p>
        <p>
          {eventDates(event)}. The album resets about every 50 days, together with your stars. This page covers the version
          on Reddit. Pogo and other sites run their albums on other dates.
        </p>
        <dl className="odds">
          <div>
            <dt>A vault sticker is new</dt>
            <dd>100%</dd>
          </div>
          <div>
            <dt>Legendary pack: a 5-star sticker</dt>
            <dd>At least 1</dd>
          </div>
          <div>
            <dt>Stars for starting a raffle</dt>
            <dd>{params.boost} times</dd>
          </div>
          <div>
            <dt>Winning a raffle of {int(params.entrants)}</dt>
            <dd>{pct(1 / params.entrants)}</dd>
          </div>
        </dl>
      </Banner>
      <div className="wrap section layout">
        <ParamsPanel params={params} onChange={set} onReset={reset} />
        <div className="results">
          <Answer analysis={analysis} simulation={simulation} />
          {open && (
            <>
              <Vaults analysis={analysis} simulation={simulation} />
              <Raffles analysis={analysis} simulation={simulation} />
              {params.days > 0 && <MissingByDay analysis={analysis} />}
              <FinishByDay simulation={simulation} />
              <RandomCheck simulation={simulation} />
            </>
          )}
          <Assumptions />
          <Sources items={SOURCES} />
        </div>
      </div>
    </>
  );
}

function RandomCheck({ simulation: { finished, running } }: { simulation: Simulation }) {
  return (
    <section className="block">
      <h2>Checked by random play</h2>
      <p>
        What packs and raffles bring without vaults is calculated exactly and checked here. The chance to finish with vaults
        has no exact formula: it comes only from {finished ? int(finished.job.input.players) : 'the'} simulated players, who
        draw every sticker one by one. More players make it more precise.
      </p>
      <ComparisonTable running={running} rows={finished?.result ? compare(finished.job.analysis, finished.result) : null} />
    </section>
  );
}

function Assumptions() {
  return (
    <section className="block">
      <h2>What we assume</h2>
      <ul>
        <li>Stickers of the same level are equally likely.</li>
        <li>
          A vault gives one new sticker of its own level. Any other stickers in it are not counted, so your real result may be
          a little better.
        </li>
        <li>Your packs are spread evenly over the week.</li>
        <li>
          Other players raffle every sticker the game offers for raffles equally often, and every entry has the same chance.
          Entering costs nothing: the patch notes mention no price.
        </li>
        <li>
          A raffle is lost if its post is deleted before it ends. A player reported this in February 2026, and we do not count
          it.
        </li>
        <li>Set and album rewards are not counted.</li>
      </ul>
    </section>
  );
}
