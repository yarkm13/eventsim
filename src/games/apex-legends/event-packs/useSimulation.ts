import { useMemo } from 'react';
import { useWorkerResult } from '../../../lib/useWorkerResult.ts';
import type { Analysis } from './exact.ts';
import type { Params } from './params.ts';
import type { SimResult } from './simulate.ts';

interface Job {
  input: Params;
  /** Exact results for the same input, so the two columns always belong together. */
  analysis: Analysis;
}

const createWorker = () => new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });

export function useSimulation(analysis: Analysis) {
  const job = useMemo<Job>(() => ({ input: analysis.params, analysis }), [analysis]);
  return useWorkerResult<Job, SimResult>(job, createWorker);
}
