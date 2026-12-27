import { useMemo } from 'react';
import { Banner } from '../../../components/Banner.tsx';
import { ComparisonTable } from '../../../components/ComparisonTable.tsx';
import { eventDates } from '../../../lib/catalog.ts';
import { dec, int, pct } from '../../../lib/format.ts';
import { useUrlParams } from '../../../lib/useUrlParams.ts';
import game from '../game.ts';
import event from './event.ts';
import { advise } from './advice.ts';
import { BreakEven } from './BreakEven.tsx';
import { compare } from './compare.ts';
import { analyse, type Analysis } from './exact.ts';
import { Assumptions, SnapSources } from './Notes.tsx';
import { Options } from './Options.tsx';
import { snapParams, type Params } from './params.ts';
import { ParamsPanel } from './ParamsPanel.tsx';
import { PACKS } from './rules.ts';
import { SavingTime } from './SavingTime.tsx';
import { useSimulation } from './useSimulation.ts';
import './snap-packs.css';

export default function SnapPacksPage() {
  const { params, set, reset } = useUrlParams(snapParams);
  const analysis = useMemo(() => analyse(params), [params]);
  const pack = PACKS[params.pack]!;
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
          A Snap Pack gives you one card you do not own yet, plus two small bonus prizes. It costs less than buying a card
          directly, but you do not choose which card you get.
        </p>
        <p>{eventDates(event)}.</p>
        <dl className="odds">
          <div>
            <dt>{pack.name} pack</dt>
            <dd>{int(params.price)} tokens</dd>
          </div>
          <div>
            <dt>One card, bought directly</dt>
            <dd>{int(params.direct)} tokens</dd>
          </div>
          <div>
            <dt>Guaranteed card is one you want</dt>
            <dd>{pct(params.want / params.missing)}</dd>
          </div>
          <div>
            <dt>Bonus tokens per pack, average</dt>
            <dd>{dec(params.bonus)}</dd>
          </div>
        </dl>
      </Banner>
      <div className="wrap section layout">
        <ParamsPanel params={params} onChange={set} onReset={reset} />
        <div className="results">
          <Answer analysis={analysis} params={params} />
          <Options analysis={analysis} held={params.held} income={params.income} />
          <BreakEven analysis={analysis} />
          <SavingTime analysis={analysis} held={params.held} income={params.income} />
          <RandomCheck analysis={analysis} params={params} />
          <Assumptions />
          <SnapSources params={params} />
        </div>
      </div>
    </>
  );
}

function Answer({ analysis: a, params }: { analysis: Analysis; params: Params }) {
  const { headline, details } = advise(a, params.held, params.income);
  return (
    <section aria-label="Answer">
      <div className="answer">
        <h2>{headline}</h2>
        {details.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </div>
      <dl className="figures">
        <div>
          <dt>Directly</dt>
          <dd>{int(a.direct.cost)}</dd>
          <dd className="hint">Tokens, always the same.</dd>
        </div>
        <div>
          <dt>Only packs, on average</dt>
          <dd>{int(a.packs.cost)}</dd>
          <dd className="hint">Tokens for {dec(a.packs.packs)} packs, after bonus tokens.</dd>
        </div>
        <div>
          <dt>Only packs, unlucky</dt>
          <dd>{int(a.packs.unlucky)}</dd>
          <dd className="hint">Tokens. 1 player in 10 pays this much or more. The most possible is {int(a.packs.worst)}.</dd>
        </div>
      </dl>
    </section>
  );
}

function RandomCheck({ analysis, params }: { analysis: Analysis; params: Params }) {
  const { finished, running } = useSimulation(analysis, params);
  const rows = finished?.result ? compare(finished.job.analysis, finished.job.input, finished.result) : null;
  return (
    <section className="block">
      <h2>Checked by random play</h2>
      <p>
        The answers above are calculated exactly from the settings. As a check, {int(params.players)} simulated players open
        packs card by card.
      </p>
      <ComparisonTable running={running} rows={rows} />
    </section>
  );
}
