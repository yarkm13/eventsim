import { useMemo } from 'react';
import { Banner } from '../../../components/Banner.tsx';
import { ComparisonTable } from '../../../components/ComparisonTable.tsx';
import { Sources } from '../../../components/Sources.tsx';
import { eventDates } from '../../../lib/catalog.ts';
import { finePct, int } from '../../../lib/format.ts';
import { useUrlParams } from '../../../lib/useUrlParams.ts';
import game from '../game.ts';
import event from './event.ts';
import { the } from './advice.ts';
import { Answer } from './Answer.tsx';
import { ChanceByDraw, CostByDraw } from './Charts.tsx';
import { compare } from './compare.ts';
import { analyse, type Analysis, type Outlook } from './exact.ts';
import { showCp } from './show.ts';
import { luckyDrawParams, type Params } from './params.ts';
import { ParamsPanel } from './ParamsPanel.tsx';
import { SOURCES } from './sources.ts';
import { Options, PriceLevels, PrizeTable } from './Tables.tsx';
import { useSimulation } from './useSimulation.ts';
import './lucky-draw.css';

export default function LuckyDrawPage() {
  const { params, set, reset } = useUrlParams(luckyDrawParams);
  const analysis = useMemo(() => analyse(params), [params]);
  const cp = useMemo(() => showCp(params.rate), [params.rate]);
  const { wanted } = analysis;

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
          A draw holds ten prizes, and each one you win leaves the pool. Every draw costs more than the one before, and the
          tenth gives whatever is left.
        </p>
        <p>{eventDates(event)}. Single draws come and go, but they work the same way.</p>
        <dl className="odds">
          <div>
            <dt>{analysis.wantedName}, first draw</dt>
            <dd>{finePct(analysis.odds[params.want - 1]!)}</dd>
          </div>
          <div>
            <dt>{analysis.wantedName}, tenth draw if still missing</dt>
            <dd>100%</dd>
          </div>
          <div>
            <dt>Price of the first draw</dt>
            <dd>{int(analysis.prices[0]!)} CP</dd>
          </div>
          <div>
            <dt>Price of all ten draws</dt>
            <dd>{int(analysis.total)} CP</dd>
          </div>
        </dl>
      </Banner>
      <div className="wrap section layout">
        <ParamsPanel params={params} analysis={analysis} onChange={set} onReset={reset} />
        <div className="results">
          <Answer analysis={analysis} cp={cp} />
          {wanted && (
            <>
              <Options analysis={analysis} wanted={wanted} cp={cp} />
              <ChanceByDraw analysis={analysis} wanted={wanted} />
            </>
          )}
          <CostByDraw analysis={analysis} cp={cp} />
          <PriceLevels />
          {analysis.left > 0 && <PrizeTable analysis={analysis} />}
          {wanted && <RandomCheck analysis={analysis} wanted={wanted} params={params} />}
          <Assumptions />
          <Sources items={SOURCES} />
        </div>
      </div>
    </>
  );
}

function RandomCheck({ analysis, wanted, params }: { analysis: Analysis; wanted: Outlook; params: Params }) {
  const { finished, running } = useSimulation(analysis, wanted, params.players, params.seed);
  const rows = finished?.result ? compare(finished.job.analysis, finished.job.wanted, finished.result) : null;
  return (
    <section className="block">
      <h2>Checked by random play</h2>
      <p>
        The answers above are calculated exactly. As a check, {int(params.players)} simulated players draw one prize at a time
        from your position until they have {the(wanted.name)}.
      </p>
      <ComparisonTable running={running} rows={rows} />
    </section>
  );
}

function Assumptions() {
  return (
    <section className="block">
      <h2>What we assume</h2>
      <ul>
        <li>
          When a prize leaves the pool, the chances of the others grow in proportion to their starting odds. For
          example, if only two prizes with 1% and 3% are left, they come up 1 and 3 times in 4.
        </li>
        <li>You have made one draw for each prize you ticked, at the listed price. Coupons and sales are not included.</li>
        <li>The default prices and the default odds come from different draws, so together they are an example, not one real draw.</li>
        <li>All results are in CP. Money appears only if you enter what 100 CP cost you.</li>
      </ul>
    </section>
  );
}
