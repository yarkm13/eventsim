import { useMemo } from 'react';
import { useWorkerResult } from '../../../lib/useWorkerResult.ts';
import type { Analysis } from './exact.ts';
import type { Params } from './params.ts';
import type { SimInput, SimResult } from './simulate.ts';

export interface Job {
  input: SimInput;
  /** Settings and exact results of the same run, so that everything shown together belongs together. */
  params: Params;
  analysis: Analysis;
}

const createWorker = () => new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });

export function useSimulation(params: Params, analysis: Analysis) {
  const job = useMemo<Job>(
    () => ({ params, analysis, input: { position: analysis.position, players: params.players, seed: params.seed } }),
    [params, analysis],
  );
  return useWorkerResult<Job, SimResult>(job, createWorker);
}
