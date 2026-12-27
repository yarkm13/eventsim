import { DataTable } from '../../../components/DataTable.tsx';
import { LineChart } from '../../../components/LineChart.tsx';
import { firstReaching } from '../../../lib/distribution.ts';
import { int, pct } from '../../../lib/format.ts';
import type { Analysis, ChestResult } from './analysis.ts';
import { coins } from './format.ts';

const MAX_STEPS = 200;

/** Chance to have the whole list, by number of chests. */
export function ChanceChart({ analysis: a, chest }: { analysis: Analysis; chest: ChestResult }) {
  const name = chest.name.toLowerCase();
  const end = Math.max(2, firstReaching(chest.chanceAll, 0.98));
  // Long searches are drawn in steps of 10, 100, ... chests.
  const size = 10 ** Math.max(0, Math.ceil(Math.log10(end / MAX_STEPS)));
  const steps = Math.ceil(end / size);
  const values = Array.from({ length: steps + 1 }, (_, k) => chest.chanceAll(k * size));
  const budget = Math.floor(chest.affordable / size);
  const goal = a.total === 1 ? 'the card' : `all ${a.total} cards`;
  const opened = (k: number) => `${int(k * size)} ${name} ${k * size === 1 ? 'chest' : 'chests'}`;
  return (
    <section className="block">
      <h2>Chance to have {goal}</h2>
      <p>
        Buying only {name} chests, half of players have {goal} after {int(chest.all!.half)}, 9 in 10 after{' '}
        {int(chest.all!.most)}. There is no guarantee: the chance never quite reaches 100%.
        {budget > steps && ` Your coins buy ${int(chest.affordable)}, which is beyond the right end of this chart.`}
      </p>
      <LineChart
        label={`Chance to have ${goal}, by ${name} chests opened`}
        unit={size === 1 ? 'chest' : 'step'}
        xLabel={size === 1 ? `${chest.name} chests opened` : `${chest.name} chests opened, in steps of ${int(size)}`}
        values={values}
        yMax={1}
        formatY={(v) => `${Math.round(v * 100)}%`}
        describe={(k) => [
          { value: pct(values[k]!), label: `chance of ${goal}` },
          { value: opened(k), label: 'opened' },
          { value: coins(k * size * chest.price), label: 'coins' },
        ]}
        refX={chest.affordable > 0 ? { at: budget, label: 'Your coins' } : undefined}
      />
      <DataTable
        summary="Show as a table"
        caption={`Chance by ${name} chests opened`}
        head={['Chests', 'Coins', 'At least one card you miss', a.total === 1 ? 'The card' : `All ${a.total} cards`]}
        rows={() =>
          values.map((v, k) => [int(k * size), coins(k * size * chest.price), pct(chest.chanceNext(k * size)), pct(v)])
        }
      />
    </section>
  );
}
