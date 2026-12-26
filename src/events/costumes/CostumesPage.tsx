import { useMemo } from 'react';
import { Banner } from '../../components/Banner.tsx';
import { DataTable } from '../../components/DataTable.tsx';
import { LineChart } from '../../components/LineChart.tsx';
import { eventDates } from '../../lib/catalog.ts';
import { dec, int, pct, plural, signed } from '../../lib/format.ts';
import type { EventPageProps } from '../registry.ts';
import { advise } from './advice.ts';
import { compare } from './compare.ts';
import { analyse, firstDay, type Analysis } from './exact.ts';
import { LastDayTable } from './LastDayTable.tsx';
import { serializeParams, totalPieces, type Params } from './params.ts';
import { ParamsPanel } from './ParamsPanel.tsx';
import { Replay } from './Replay.tsx';
import { useSimulation } from './useSimulation.ts';
import { useUrlParams } from './useUrlParams.ts';

export default function CostumesPage({ game, event }: EventPageProps) {
  const { params, set, reset } = useUrlParams();
  const analysis = useMemo(() => analyse(params), [params]);
  const total = totalPieces(params);
  const missing = total - params.owned;

  return (
    <>
      <Banner
        title={event.title}
        crumbs={[
          { to: '/', label: 'All games' },
          { to: `/${game.slug}`, label: game.title },
        ]}
      >
        <p className="lead">
          Collect {plural(params.costumes, 'costume')} of {plural(params.pieces, 'piece')} each. You get{' '}
          {plural(params.daily, 'random piece')} a day, and {plural(params.exchange, 'duplicate')} are exchanged for one
          piece you are missing. A full collection wins {int(params.prize)} gems.
        </p>
        <p>{eventDates(event)}.</p>
        <dl className="odds">
          <div>
            <dt>Any given piece, per draw</dt>
            <dd>1 in {total}</dd>
          </div>
          <div>
            <dt>Your next piece is new</dt>
            <dd>{pct(missing / total)}</dd>
          </div>
          <div>
            <dt>Your next piece is a duplicate</dt>
            <dd>{pct(params.owned / total)}</dd>
          </div>
          <div>
            <dt>An exchange gives a missing piece</dt>
            <dd>100%</dd>
          </div>
        </dl>
      </Banner>
      <div className="wrap section layout">
        <ParamsPanel params={params} onChange={set} onReset={reset} />
        <div className="results">
          <Answer analysis={analysis} />
          {!analysis.complete && (
            <>
              {analysis.days > 0 && <FinishChance analysis={analysis} />}
              <CostByDay analysis={analysis} />
            </>
          )}
          <section className="block">
            <h2>What to do on the last day</h2>
            <LastDayTable analysis={analysis} />
          </section>
          <RandomCheck analysis={analysis} params={params} />
          <Assumptions />
        </div>
      </div>
    </>
  );
}

function Answer({ analysis: a }: { analysis: Analysis }) {
  const { headline, details } = advise(a);
  const neverBuying = a.rules.prize * a.freeChance;
  return (
    <section aria-label="Answer">
      <div className="answer">
        <h2>{headline}</h2>
        {details.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </div>
      {!a.complete && (
        <dl className="figures">
          {a.days === 0 ? (
            <div>
              <dt>Chance to finish</dt>
              <dd>{pct(a.plan.finish)}</dd>
              <dd className="hint">When buying as advised. No free pieces are left.</dd>
            </div>
          ) : (
            <>
              <div>
                <dt>Typical free finish</dt>
                <dd>Day {a.medianDay}</dd>
                <dd className="hint">
                  {a.p10Day === a.p90Day
                    ? `Most finish on day ${a.p10Day}`
                    : `Most finish between day ${a.p10Day} and ${a.p90Day}`}
                  . Worst luck: day {a.worstDay}.
                </dd>
              </div>
              <div>
                <dt>Finished free by day {a.days}</dt>
                <dd>{pct(a.freeChance)}</dd>
                <dd className="hint">{pct(a.plan.finish)} if you also buy as advised.</dd>
              </div>
            </>
          )}
          <div>
            <dt>Expected spend</dt>
            <dd>{int(a.plan.spend)}</dd>
            <dd className="hint">Gems, averaged over everyone, also those who never buy.</dd>
          </div>
          <div>
            <dt>Expected net result</dt>
            <dd>{signed(a.plan.net)}</dd>
            <dd className="hint">Gems, prize minus spend. Never buying: {signed(neverBuying)}.</dd>
          </div>
        </dl>
      )}
    </section>
  );
}

function FinishChance({ analysis: a }: { analysis: Analysis }) {
  const nearlyDone = Math.max(2, firstDay(a.cdf, 0.999) + 1);
  // A deadline far beyond the curve would squeeze it flat, so it is named in the text instead.
  const lastX = a.days > nearlyDone * 2 ? nearlyDone : Math.max(nearlyDone, a.days);
  const values = Array.from({ length: lastX + 1 }, (_, day) => a.cdf[day] ?? 1);
  return (
    <section className="block">
      <h2>Chance to have finished with free pieces</h2>
      <p>
        Half of players finish by day {a.medianDay}, 9 in 10 by day {a.p90Day}.
        {lastX < a.days && ` Your last day, ${a.days}, is far to the right of this chart.`}
      </p>
      <LineChart
        label="Chance to have finished with free pieces, by day"
        values={values}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={(day) => [{ value: pct(values[day]!), label: 'finished free' }]}
        refX={{ at: a.days, label: `Last day: ${a.days}` }}
      />
      <DataTable
        summary="Show as a table"
        caption="Chance to have finished with free pieces, by day"
        head={['Day', 'Finished by then', 'Finished on that day']}
        rows={() => values.map((v, day) => [String(day), pct(v), pct(v - (values[day - 1] ?? 0))])}
      />
    </section>
  );
}

function CostByDay({ analysis: a }: { analysis: Analysis }) {
  const { byDay, rules } = a;
  const free = byDay.findIndex((d) => d.gems < 0.5);
  const rows = free === -1 ? byDay : byDay.slice(0, Math.max(2, free + 1));
  const first = byDay[0]!;
  const last = rows.at(-1)!;
  const saved = (first.gems - last.gems) / Math.max(1, last.day);
  const prizeFits = rules.prize <= first.gems * 1.5;
  const compact = Math.max(first.gems, prizeFits ? rules.prize : 0) >= 10_000;
  return (
    <section className="block">
      <h2>What it costs to finish on a given day</h2>
      <p>
        {rows.length > 1
          ? `Finishing today would take about ${int(first.extraPieces)} extra pieces for ${int(first.gems)} gems. Waiting until day ${last.day} brings that down to ${last.gems < 0.5 ? 'practically nothing' : `${dec(last.extraPieces)} pieces and ${int(last.gems)} gems`}: each day you wait saves about ${int(saved)}.`
          : `You have no free pieces left. Finishing now takes about ${dec(first.extraPieces)} extra pieces and ${int(first.gems)} gems, a net result of ${signed(first.net)} with the prize.`}
      </p>
      {rows.length > 1 && (
        <LineChart
          label="Average cost to finish, by day"
          values={rows.map((d) => d.gems)}
          yMax={Math.max(first.gems, prizeFits ? rules.prize : 0, 1)}
          formatY={(v) => (compact && v > 0 ? `${v / 1000}K` : int(v))}
          describe={(day) => [
            { value: int(rows[day]!.gems), label: 'gems on average' },
            { value: dec(rows[day]!.extraPieces), label: 'extra pieces' },
            { value: signed(rows[day]!.net), label: 'net with the prize' },
            { value: int(rules.prize), label: 'prize' },
          ]}
          refY={{ at: rules.prize, label: `Prize: ${int(rules.prize)}` }}
        />
      )}
      {rows.length > 1 && !prizeFits && (
        <p className="hint">The prize, {int(rules.prize)} gems, is above the top of this chart.</p>
      )}
      <p>
        <strong>Why wait?</strong> Pieces cost the same every day and are just as random. Free pieces may still make a
        purchase unnecessary, so buying before the last one never saves gems. Buying early only gets you an earlier finish.
        Gems you already spent do not change the advice: only your current position does.
      </p>
      <DataTable
        summary="Show as a table"
        caption="Average extra pieces and gems needed to finish, by day"
        head={['Day', 'Already finished free', 'Extra pieces', 'Gems', 'Net with the prize']}
        rows={() =>
          rows.map((d) => [String(d.day), pct(d.freeChance), dec(d.extraPieces), int(d.gems), signed(d.net)])
        }
      />
    </section>
  );
}

function RandomCheck({ analysis, params }: { analysis: Analysis; params: Params }) {
  const { input, finished, running } = useSimulation(analysis, params.players, params.seed);
  const rows = finished?.result ? compare(finished.analysis, finished.result) : [];
  const off = rows.filter((r) => !r.agrees);
  return (
    <section className="block">
      <h2>Checked by random play</h2>
      <p>
        The answers above are calculated exactly. As a check, {int(params.players)} simulated players draw real pieces
        and follow the advice.
      </p>
      <p role="status">
        {running
          ? 'Simulating...'
          : !finished?.result
            ? 'The simulation could not run in this browser. The calculated answers are not affected.'
            : off.length === 0
              ? 'Both agree. The small differences are normal luck.'
              : `Differs more than luck explains: ${off.map((r) => r.label.toLowerCase()).join(', ')}. Try another seed or more players. If it stays, treat the answers with care.`}
      </p>
      {rows.length > 0 && (
        <div className={running ? 'scroll stale' : 'scroll'} tabIndex={0} role="region" aria-label="Calculated and simulated results">
          <table>
            <thead>
              <tr>
                <th scope="col">Result</th>
                <th scope="col">Calculated</th>
                <th scope="col">Simulated</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td>{r.exact}</td>
                  <td>{r.simulated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <h3>Follow one player</h3>
      <Replay key={serializeParams(params, true)} input={input} costumes={params.costumes} pieces={params.pieces} />
    </section>
  );
}

function Assumptions() {
  return (
    <section className="block">
      <h2>What we assume</h2>
      <ul>
        <li>The game does not publish its odds. We assume every piece is equally likely in every draw.</li>
        <li>Bought pieces are as random as the free ones, and their duplicates also count towards an exchange.</li>
        <li>The end date is not confirmed, so set the days left yourself.</li>
      </ul>
    </section>
  );
}
