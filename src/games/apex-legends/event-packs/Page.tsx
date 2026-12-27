import { useMemo } from 'react';
import { Banner } from '../../../components/Banner.tsx';
import { ComparisonTable } from '../../../components/ComparisonTable.tsx';
import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { Sources } from '../../../components/Sources.tsx';
import { eventDates } from '../../../lib/catalog.ts';
import { dec, finePct, int, pct, plural } from '../../../lib/format.ts';
import { useUrlParams } from '../../../lib/useUrlParams.ts';
import game from '../game.ts';
import event from './event.ts';
import { advise } from './advice.ts';
import { compare } from './compare.ts';
import { analyse, type Analysis, type Chase } from './exact.ts';
import { Options } from './Options.tsx';
import { packParams } from './params.ts';
import { ParamsPanel } from './ParamsPanel.tsx';
import { RarityTable } from './RarityTable.tsx';
import { SOURCES } from './rules.ts';
import { ShardsSection } from './ShardsSection.tsx';
import { useSimulation } from './useSimulation.ts';
import { itemName } from './words.ts';

export default function EventPacksPage() {
  const { params, set, reset } = useUrlParams(packParams);
  const analysis = useMemo(() => analyse(params), [params]);
  const { chase } = analysis.wanted;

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
          Every event pack holds one item of the event, never one you own, and two standard items. The rarity is drawn first,
          so the rarest items tend to come last.
        </p>
        <p>{eventDates(event)}. The items on offer change with each event.</p>
        <dl className="odds">
          {analysis.rarities.map((r) => (
            <div key={r.name}>
              <dt>Next pack: {r.name}</dt>
              <dd>{finePct(r.next * r.missing)}</dd>
            </div>
          ))}
        </dl>
      </Banner>
      <div className="wrap section layout">
        <ParamsPanel params={params} onChange={set} onReset={reset} />
        <div className="results">
          <Answer analysis={analysis} />
          {chase && (
            <>
              <ChanceByPack analysis={analysis} chase={chase} />
              <Options analysis={analysis} chase={chase} />
            </>
          )}
          {analysis.missing > 0 && <RarityTable analysis={analysis} />}
          <ShardsSection analysis={analysis} />
          <RandomCheck analysis={analysis} />
          <Assumptions analysis={analysis} />
          <Sources items={SOURCES} />
        </div>
      </div>
    </>
  );
}

function Answer({ analysis: a }: { analysis: Analysis }) {
  const { headline, details } = advise(a);
  const { chase } = a.wanted;
  return (
    <section aria-label="Answer">
      <div className="answer">
        <h2>{headline}</h2>
        {details.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </div>
      {a.missing > 0 && (
        <dl className="figures">
          {chase && (
            <>
              <div>
                <dt>Average packs</dt>
                <dd>{dec(chase.average)}</dd>
                <dd className="hint">
                  Half of players have it by pack {chase.median}, 9 in 10 by pack {chase.p90}.
                </dd>
              </div>
              <div>
                <dt>Average cost</dt>
                <dd>{int(chase.averageCost)}</dd>
                <dd className="hint">Apex Coins. 9 in 10 players pay {int(a.costs[chase.p90]!)} or less.</dd>
              </div>
              <div>
                <dt>Within your budget</dt>
                <dd>{pct(a.budgetChance)}</dd>
                <dd className="hint">Chance to have it after {plural(a.affordable, 'pack')}.</dd>
              </div>
            </>
          )}
          <div>
            <dt>Rest of the set</dt>
            <dd>{int(a.costs.at(-1)!)}</dd>
            <dd className="hint">Apex Coins for exactly {plural(a.missing, 'pack')}. Luck plays no part.</dd>
          </div>
        </dl>
      )}
    </section>
  );
}

function ChanceByPack({ analysis: a, chase }: { analysis: Analysis; chase: Chase }) {
  const { cdf } = chase;
  return (
    <section className="block">
      <h2>Chance to have {itemName(a.wanted)}</h2>
      <p>
        The set has {plural(a.missing, 'item')} left for you, so pack {a.missing} is the last you could need. Before it, the
        chance is {pct(cdf[a.missing - 1]!)}.
      </p>
      <LineChart
        label={`Chance to have ${itemName(a.wanted)}, by packs opened`}
        unit="pack"
        xLabel="Packs opened from now"
        values={cdf}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={(n) => [
          { value: pct(cdf[n]!), label: 'have the item' },
          { value: int(a.costs[n]!), label: 'Apex Coins' },
        ]}
        refX={{ at: a.affordable, label: `Your budget: ${a.affordable}` }}
      />
      <DataTable
        summary="Show as a table"
        caption="Chance to have the item and total cost, by packs opened"
        head={['Packs', 'Have the item', 'Event items owned', 'Apex Coins']}
        rows={() => cdf.map((p, n) => [String(n), pct(p), int(a.owned + n), int(a.costs[n]!)])}
      />
      <p className="hint">
        Some events give extra rewards for a number of collected items. Every pack adds exactly one, so the table also shows
        what such a step costs. Only packs opened during the event count.
      </p>
    </section>
  );
}

function RandomCheck({ analysis }: { analysis: Analysis }) {
  const { finished, running } = useSimulation(analysis);
  const rows = finished?.result ? compare(finished.job.analysis, finished.result) : null;
  return (
    <section className="block">
      <h2>Checked by random play</h2>
      <p>
        The answers above are calculated exactly. As a check, {int(analysis.params.players)} simulated players open packs one
        by one until they have what they want.
      </p>
      <ComparisonTable running={running} rows={rows} />
    </section>
  );
}

function Assumptions({ analysis: { otherReading, wanted } }: { analysis: Analysis }) {
  return (
    <section className="block">
      <h2>What we assume</h2>
      <ul>
        <li>
          The chance of a rarity stays the same until you own all of it, and its missing items share it equally. EA defines
          the chance of an event item as that of its rarity divided by the items in that pool, and its FAQ describes standard
          packs the same way.
          {otherReading !== null &&
            wanted.chase &&
            ` If every single item kept its own weight instead, ${itemName(wanted)} would take ${dec(otherReading)} packs on average. We show ${dec(wanted.chase.average)}.`}
        </li>
        <li>
          Once a rarity is complete, the others share its chance in proportion. EA does not say this. It matters most for the
          rarest items, but not for the cost of the whole set.
        </li>
        <li>The two standard items in a pack are ignored. They are not part of the event set.</li>
        <li>The preset is an event that has ended. Items, chances and prices differ from event to event.</li>
      </ul>
    </section>
  );
}
