import { useMemo } from 'react';
import { useWorkerResult } from '../../../lib/useWorkerResult.ts';
import type { Analysis } from './exact.ts';
import type { Params } from './params.ts';
import { simInput } from './simInput.ts';
import type { SimInput, SimResult } from './simulate.ts';

interface Job {
  input: SimInput;
  /** Exact results for the same input, so the two columns always belong together. */
  analysis: Analysis;
}

const createWorker = () => new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });

export function useSimulation(analysis: Analysis, params: Params) {
  const job = useMemo<Job>(() => ({ analysis, input: simInput(analysis, params) }), [analysis, params]);
  return useWorkerResult<Job, SimResult>(job, createWorker);
}
