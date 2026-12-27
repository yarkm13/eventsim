import { useMemo } from 'react';
import { useWorkerResult } from '../../../lib/useWorkerResult.ts';
import type { Analysis } from './exact.ts';
import type { SimInput, SimResult } from './simulate.ts';

export interface Job {
  input: SimInput;
  /** Exact results for the same input, so both always belong together. */
  analysis: Analysis;
}

export interface Simulation {
  finished: { job: Job; result: SimResult | null } | null;
  running: boolean;
}

const createWorker = () => new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });

export function useSimulation(analysis: Analysis, players: number, seed: number): Simulation {
  const job = useMemo<Job>(
    () => ({ analysis, input: { position: analysis.position, players, seed } }),
    [analysis, players, seed],
  );
  return useWorkerResult<Job, SimResult>(job, createWorker);
}
