import { useMemo } from 'react';
import { useWorkerResult } from '../../../lib/useWorkerResult.ts';
import { simInput } from './compare.ts';
import type { Analysis, Outlook } from './exact.ts';
import type { SimInput, SimResult } from './simulate.ts';

interface Job {
  input: SimInput;
  /** Exact results for the same input, so the two columns always belong together. */
  analysis: Analysis;
  wanted: Outlook;
}

const createWorker = () => new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });

export function useSimulation(analysis: Analysis, wanted: Outlook, players: number, seed: number) {
  const job = useMemo<Job>(
    () => ({ analysis, wanted, input: simInput(analysis, wanted, players, seed) }),
    [analysis, wanted, players, seed],
  );
  return useWorkerResult<Job, SimResult>(job, createWorker);
}
