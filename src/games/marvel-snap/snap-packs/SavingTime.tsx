import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { int, pct, plural } from '../../../lib/format.ts';
import { chanceByPeriod, periodsToSave } from '../../../lib/saving.ts';
import type { Analysis } from './exact.ts';

interface Props {
  analysis: Analysis;
  held: number;
  income: number;
}

const MAX_WEEKS = 104;

/** Saving for the direct purchase against opening a pack whenever one is affordable. */
export function SavingTime({ analysis: a, held, income }: Props) {
  const goal = a.want === 1 ? 'the card' : `all ${int(a.want)} cards`;
  const directWeek = periodsToSave(a.direct.cost, held, income);
  const packsWeek = periodsToSave(a.packs.unlucky, held, income);
  const affordable = Math.floor(held / a.rules.price);
  if (income === 0 || packsWeek === 0) {
    return (
      <section className="block">
        <h2>How long you have to save</h2>
        <p>
          {directWeek === 0
            ? `You already have enough tokens to buy ${goal} directly.`
            : `Without weekly tokens, ${int(held)} tokens are not enough to buy ${goal} directly.`}{' '}
          Your tokens pay for {plural(affordable, 'pack')}, which give you {goal} with a chance of{' '}
          {pct(a.packsCdf[Math.min(affordable, a.packsCdf.length - 1)]!)}.
        </p>
      </section>
    );
  }
  const weeks = Math.min(MAX_WEEKS, Math.max(4, packsWeek!, directWeek! + 1));
  const chances = chanceByPeriod(a.packsCdf, { price: a.rules.price, held, income }, weeks);
  const label = `Chance to own ${goal} when every token goes into packs, by week`;
  return (
    <section className="block">
      <h2>How long you have to save</h2>
      <p>
        With {int(held)} tokens now and {int(income)} more each week, you can buy {goal} directly{' '}
        {directWeek === 0 ? 'now' : `in ${plural(directWeek!, 'week')}`}. The line shows the chance to own {goal} if you open
        a pack whenever you can afford one. For 9 in 10 players that takes up to {plural(packsWeek!, 'week')}.
      </p>
      <LineChart
        label={label}
        unit="week"
        xLabel="Weeks from now"
        values={chances}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={(week) => [
          { value: pct(chances[week]!), label: `have ${goal}` },
          { value: int(Math.floor((held + income * week) / a.rules.price)), label: 'packs affordable' },
        ]}
        refX={{ at: directWeek!, label: directWeek === 0 ? 'Directly: now' : `Directly: week ${int(directWeek!)}` }}
      />
      {packsWeek! > MAX_WEEKS && <p className="hint">The chart ends after {MAX_WEEKS} weeks.</p>}
      <DataTable
        summary="Show as a table"
        caption={label}
        head={['Week', 'Tokens earned in total', 'Packs affordable', `Chance to own ${goal}`]}
        rows={() =>
          chances.map((c, week) => {
            const tokens = held + income * week;
            return [int(week), int(tokens), int(Math.floor(tokens / a.rules.price)), pct(c)];
          })
        }
      />
    </section>
  );
}
