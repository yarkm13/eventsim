import { useMemo } from 'react';
import { ComparisonTable } from '../../../components/ComparisonTable.tsx';
import { int } from '../../../lib/format.ts';
import { useWorkerResult } from '../../../lib/useWorkerResult.ts';
import type { Analysis } from './analysis.ts';
import { compare } from './compare.ts';
import { coins } from './format.ts';
import { MIN_PLAYERS, simInput } from './simInput.ts';
import type { SimInput, SimResult } from './simulate.ts';

interface Job {
  input: SimInput;
  /** Exact results for the same input, so the two columns always belong together. */
  analysis: Analysis;
}

const createWorker = () => new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });

interface Props {
  analysis: Analysis;
  players: number;
  seed: number;
}

export function RandomCheck({ analysis, players, seed }: Props) {
  const job = useMemo(() => {
    const input = simInput(analysis, players, seed);
    return input && { input, analysis };
  }, [analysis, players, seed]);
  if (!job) return null;
  return (
    <section className="block">
      <h2>Checked by random play</h2>
      {job.input.players < MIN_PLAYERS ? (
        <p>These cards take so many chests that a simulation would run too long. The calculated answers are not affected.</p>
      ) : (
        <Check job={job} players={players} />
      )}
    </section>
  );
}

function Check({ job, players }: { job: Job; players: number }) {
  const { finished, running } = useWorkerResult<Job, SimResult>(job, createWorker);
  const result = finished?.result;
  const used = job.input.players;
  return (
    <>
      <p>
        The answers above are calculated exactly from the odds. As a check, {int(used)} simulated players open real chests
        until they have every card, always buying the cheapest chest for what they still miss.
        {used < players && ' That is fewer than you asked for, because this list takes many chests.'}
      </p>
      <ComparisonTable running={running} rows={finished?.result ? compare(finished.job.analysis, finished.result) : null} />
      {result && finished.job.analysis.total > 1 && (
        <p className="hint">
          Simulated only: 9 in 10 of these players spent at most {coins(result.mostCoins)} coins.
        </p>
      )}
    </>
  );
}
