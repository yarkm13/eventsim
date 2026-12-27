import { useMemo } from 'react';
import { Banner } from '../../../components/Banner.tsx';
import { ComparisonTable } from '../../../components/ComparisonTable.tsx';
import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { eventDates } from '../../../lib/catalog.ts';
import { dec, int, pct, plural } from '../../../lib/format.ts';
import { useToday } from '../../../lib/useHydrated.ts';
import { useUrlParams } from '../../../lib/useUrlParams.ts';
import game from '../game.ts';
import event from './event.ts';
import { marginPoints, simulatedPct } from '../../../lib/simulated.ts';
import { advise, bestPlan } from './advice.ts';
import { compare } from './compare.ts';
import { analyse, type Analysis } from './exact.ts';
import { packContents } from './packs.ts';
import { albumParams, albumParamsOn, type Params } from './params.ts';
import { ParamsPanel } from './ParamsPanel.tsx';
import { ALBUM_ROLLS, albumTiers, G4, G5, T5, T6 } from './rules.ts';
import type { SimResult } from './simulate.ts';
import { SourceList } from './SourceList.tsx';
import { PackTable, TierTable, VaultSection } from './Tables.tsx';
import { useSimulation } from './useSimulation.ts';

export default function DoomsdayGoPage() {
  const today = useToday();
  const spec = useMemo(() => (today ? albumParamsOn(today) : albumParams), [today]);
  const { params, set, reset } = useUrlParams(spec);
  const current = useMemo(() => analyse(params), [params]);
  const { finished, running } = useSimulation(current);
  // Until the new simulation is done, everything shown belongs to the previous settings.
  const sim = finished?.result ?? null;
  const analysis = sim ? finished!.job.analysis : current;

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
          Fill an album of {plural(albumTiers(params.album).reduce((sum, n) => sum + n, 0), 'sticker')} from random packs
          before the season ends. Duplicates give stars for vaults, and a full album is reported to pay {int(ALBUM_ROLLS)}{' '}
          dice rolls.
        </p>
        <p>{eventDates(event)}, as reported.</p>
        <KeyOdds params={params} />
      </Banner>
      <div className="wrap section layout">
        <ParamsPanel spec={spec} params={params} onChange={set} onReset={reset} />
        <div className="results">
          <div className={sim && running ? 'results stale' : 'results'}>
            <Answer analysis={analysis} sim={sim} />
            {analysis.missing > 0 && (
              <>
                {analysis.days > 0 && <MissingByDay analysis={analysis} sim={sim} />}
                <TierTable analysis={analysis} />
              </>
            )}
            <VaultSection analysis={analysis} sim={sim} />
            {analysis.missing > 0 && <PackTable analysis={analysis} />}
          </div>
          <section className="block">
            <h2>Checked by random play</h2>
            <p>
              The results of your packs alone are calculated exactly. As a check, {plural(params.players, 'simulated player')}{' '}
              open the same packs sticker by sticker. Everything with vaults, trades or Wild Stickers is only simulated.
            </p>
            <ComparisonTable running={running} rows={sim ? compare(analysis, sim) : null} />
          </section>
          <Assumptions />
          <SourceList />
        </div>
      </div>
    </>
  );
}

function KeyOdds({ params }: { params: Params }) {
  const tiers = albumTiers(params.album);
  const [, , , blue, purple, red] = packContents(params);
  /** Chance that a pack holds at least one sticker for which `share` gives the chance per tier. */
  const inPack = ({ free, odds, sure, sureOdds }: NonNullable<typeof blue>, share: (tier: number) => number) => {
    const hit = (chances: readonly number[]) => chances.reduce((sum, x, t) => sum + x * share(t), 0);
    return 1 - (1 - hit(odds)) ** free * (1 - hit(sureOdds)) ** sure;
  };
  const oneOf = (tier: number) => (t: number) => (t === tier ? 1 / tiers[tier]! : 0);
  return (
    <dl className="odds">
      <div>
        <dt>A 5-star sticker in a blue pack</dt>
        <dd>{pct(inPack(blue!, (t) => (t === T5 || t === G5 ? 1 : 0)))}</dd>
      </div>
      <div>
        <dt>A gold sticker in a purple pack</dt>
        <dd>{pct(inPack(purple!, (t) => (t === G4 || t === G5 ? 1 : 0)))}</dd>
      </div>
      <div>
        <dt>One given gold 5-star in a purple pack</dt>
        <dd>{pct(inPack(purple!, oneOf(G5)))}</dd>
      </div>
      <div>
        <dt>One given 6-star in a red pack</dt>
        <dd>{pct(inPack(red!, oneOf(T6)))}</dd>
      </div>
    </dl>
  );
}

function Answer({ analysis: a, sim }: { analysis: Analysis; sim: SimResult | null }) {
  const { headline, details } = advise(a, sim);
  const plan = sim?.plans[bestPlan(sim)];
  const unsure = plan && plan.finish > 0 && plan.finish < 1;
  const lastStars = a.starsByDay.at(-1)!;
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
          {plan && (
            <div>
              <dt>Chance to finish in time</dt>
              <dd>{simulatedPct(plan.finish, sim!.players)}</dd>
              <dd className="hint">Simulated{unsure && `, give or take ${marginPoints(plan.finish, sim!.players)} points`}. With the better vault plan.</dd>
            </div>
          )}
          <div>
            <dt>Missing on the last day</dt>
            <dd>{dec(plan ? plan.meanMissing : a.missingByDay.at(-1)!)}</dd>
            <dd className="hint">
              On average, of {int(a.missing)} now.{plan && ` Unlucky: ${int(plan.p90Missing)}, and 9 in 10 do at least as well.`}
            </dd>
          </div>
          <div>
            <dt>Stars for the {int(a.params.v3)}-star vault</dt>
            <dd>{a.topVaultDay === null ? 'Not in time' : a.topVaultDay === 0 ? 'Now' : `Day ${a.topVaultDay}`}</dd>
            <dd className="hint">
              {a.topVaultDay === null
                ? `You hold about ${int(lastStars)} on the last day.`
                : a.topVaultDay === 0
                  ? 'You already have enough.'
                  : 'On average, counted from now, if you open no vault before.'}
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
}

function MissingByDay({ analysis: a, sim }: { analysis: Analysis; sim: SimResult | null }) {
  const plan = sim?.plans[bestPlan(sim)];
  const values = plan?.missingByDay ?? a.missingByDay;
  // Not values[0]: a vault may already have been opened today.
  const first = a.missing;
  const last = values.at(-1)!;
  const early = first - values[Math.min(7, a.days)]!;
  const late = values[Math.max(0, a.days - 7)]! - last;
  return (
    <section className="block">
      <h2>How your album fills up</h2>
      <p>
        {a.days >= 14 && late < early * 0.9
          ? `The next 7 days bring ${dec(early)} new stickers on average, the last 7 only ${dec(late)}. The fuller the album, the more duplicates.`
          : `From ${int(first)} missing now to ${dec(last)} on the last day, on average.`}{' '}
        {plan && 'Includes your trades, Wild Stickers and the better vault plan.'}
      </p>
      <LineChart
        label="Average number of missing stickers, by day"
        unit="day"
        xLabel="Days from now"
        values={values}
        yMax={Math.max(1, first)}
        formatY={(v) => (Number.isInteger(v) ? int(v) : dec(v))}
        describe={(day) => [
          { value: dec(values[day]!), label: 'missing on average' },
          { value: dec(a.missingByDay[day]!), label: 'missing with packs alone' },
        ]}
      />
      <DataTable
        summary="Show as a table"
        caption="Average number of missing stickers, by day"
        head={['Day', 'Missing', 'With packs alone', 'Album finished', 'Stars, no vault opened']}
        rows={() =>
          values.map((v, day) => [
            String(day),
            dec(v),
            dec(a.missingByDay[day]!),
            a.missing === 0 ? '100%' : plan ? simulatedPct(plan.finishedByDay[day]!, sim!.players) : '-',
            int(a.starsByDay[day]!),
          ])
        }
      />
    </section>
  );
}

function Assumptions() {
  return (
    <section className="block">
      <h2>What we assume</h2>
      <ul>
        <li>All stickers of the same level are equally likely. The game shows odds per level, not per sticker.</li>
        <li>Your packs are spread evenly over the week. Extra stickers from a Sticker Boom are not included.</li>
        <li>
          A trade brings the rarest regular sticker you miss and costs no stars. Real trades depend on what your friends own.
        </li>
        <li>Wild Stickers are used last. They fill any gap, gold ones first.</li>
        <li>
          At most one vault a day. Players who save for the top vault take the middle one on the last day if they are short.
        </li>
        <li>In a Swap Pack, duplicates of the highest level still missing are swapped for another sticker of that level.</li>
        <li>Super Stickers count as the normal sticker they show and have no odds of their own here.</li>
      </ul>
    </section>
  );
}
