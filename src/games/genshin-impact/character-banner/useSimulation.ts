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

export function useSimulation(analysis: Analysis) {
  const job = useMemo<Job>(() => ({ analysis, input: simInput(analysis) }), [analysis]);
  return useWorkerResult<Job, SimResult>(job, createWorker);
}

export function simInput(a: Analysis): SimInput {
  return { params: a.params, wishes: a.wishes, half: a.half.wishes, nine: a.nine.wishes };
}
