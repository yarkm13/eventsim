import { ComparisonTable } from '../../../components/ComparisonTable.tsx';
import { int } from '../../../lib/format.ts';
import { compare } from './compare.ts';
import type { Analysis } from './exact.ts';
import { useSimulation } from './useSimulation.ts';

export function RandomCheck({ analysis }: { analysis: Analysis }) {
  const { finished, running } = useSimulation(analysis);
  return (
    <section className="block">
      <h2>Checked by random play</h2>
      <p>
        The answers above are calculated exactly from the rules. As a check, {int(analysis.params.players)} simulated
        players wish one at a time from your position. This tests the calculation, not the rules themselves.
      </p>
      <ComparisonTable running={running} rows={finished?.result ? compare(finished.job.analysis, finished.result) : null} />
    </section>
  );
}
