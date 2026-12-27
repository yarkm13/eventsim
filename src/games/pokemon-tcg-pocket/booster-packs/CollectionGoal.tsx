import { Choice } from '../../../components/Choice.tsx';
import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { dec, int, pct, plural } from '../../../lib/format.ts';
import { onDay } from './advice.ts';
import { expectedNewCards, goalTiers, missingOf, type Collection } from './collect.ts';
import { packsByEnd, type Params } from './params.ts';
import { POINTS_CAP, RARITIES } from './rules.ts';

interface Props {
  params: Params;
  /** From the worker: null while it has never finished, or when workers are not available. */
  result: { params: Params; collection: Collection } | null;
  running: boolean;
  onGoal: (goal: number) => void;
}

export function CollectionGoal({ params: p, result, running, onGoal }: Props) {
  const packs = packsByEnd(p);
  return (
    <section className="block">
      <h2>Completing a whole group of cards</h2>
      <p>
        Here luck helps early and points help late: most cards come by themselves, and points pay for the last few. So
        save them until they cover everything that is missing, or until you hold the most you can.
      </p>
      <Choice
        legend="Goal"
        options={['All diamond cards', `All ${RARITIES[p.want]!.adj} cards`]}
        value={p.goal}
        onChange={onGoal}
      />
      <div className="scroll" tabIndex={0} role="region" aria-label="New cards on average">
        <table>
          <thead>
            <tr>
              <th scope="col">Rarity</th>
              <th scope="col">Missing now</th>
              <th scope="col">New in {plural(packs, 'pack')} on average, without points</th>
            </tr>
          </thead>
          <tbody>
            {goalTiers(p).map((t) => (
              <tr key={t}>
                <th scope="row">{RARITIES[t]!.name}</th>
                <td>{int(missingOf(p, t))}</td>
                <td>{dec(expectedNewCards(p, t, packs))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">Enter the cards you own in the settings, under "Cards you already own".</p>
      {result ? (
        <div className={running ? 'booster-packs-result stale' : 'booster-packs-result'}>
          <Result p={result.params} c={result.collection} />
        </div>
      ) : (
        <p>{running ? 'Calculating...' : 'The time to complete the group could not be calculated in this browser.'}</p>
      )}
    </section>
  );
}

function Result({ p, c }: { p: Params; c: Collection }) {
  if (c.missing === 0) return <p>You have all of these cards.</p>;
  if (c.withPoints[0] === 1) return <p>Your points already pay for everything that is missing.</p>;
  const last = c.withPoints.length - 1;
  const at = (packs: number | null) =>
    packs === null ? `later than pack ${int(last)}` : packs === 0 ? 'now' : `after ${plural(packs, 'pack')} (${onDay(p, packs)})`;
  const end = c.withPoints.findIndex((chance) => chance >= 0.995);
  const values = end === -1 ? c.withPoints : c.withPoints.slice(0, Math.max(2, end + 1));
  const label = 'Chance to have completed the group, by packs opened';
  const every = Math.max(1, Math.ceil(values.length / 100));
  const packs = packsByEnd(p);
  return (
    <>
      <p>
        With points for the last cards, half of players are done {at(c.median)} and 9 in 10 {at(c.p90)}. By luck alone,
        half are done {at(c.luckMedian)}.
      </p>
      <LineChart
        label={label}
        unit="pack"
        xLabel="Packs from now"
        values={values}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={(n) => [
          { value: pct(values[n]!), label: 'done with points' },
          { value: pct(c.luckOnly[n]!), label: 'done by luck alone' },
        ]}
        refX={{ at: packs, label: `Your plan: ${plural(packs, 'pack')}` }}
      />
      {p.goal === 1 && (
        <p className="hint">
          At {int(POINTS_CAP)} points we assume you buy one missing card, because you could not open more packs.
        </p>
      )}
      <DataTable
        summary="Show as a table"
        caption={label}
        head={['Packs', 'Done with points', 'Done by luck alone']}
        rows={() =>
          values.map((v, n) => [int(n), pct(v), pct(c.luckOnly[n]!)]).filter((_, n) => n % every === 0 || n === values.length - 1)
        }
      />
    </>
  );
}
