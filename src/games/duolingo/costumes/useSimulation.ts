import { useMemo } from 'react';
import { useWorkerResult } from '../../../lib/useWorkerResult.ts';
import type { Analysis } from './exact.ts';
import type { SimInput, SimResult } from './simulate.ts';

interface Job {
  input: SimInput;
  /** Exact results for the same input, so the two columns always belong together. */
  analysis: Analysis;
}

const createWorker = () => new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });

export function useSimulation(analysis: Analysis, players: number, seed: number) {
  const job = useMemo<Job>(
    () => ({
      analysis,
      input: {
        rules: analysis.rules,
        owned: analysis.owned,
        dupes: analysis.dupes,
        days: analysis.days,
        action: analysis.shop.action,
        players,
        seed,
      },
    }),
    [analysis, players, seed],
  );
  return { input: job.input, ...useWorkerResult<Job, SimResult>(job, createWorker) };
}
