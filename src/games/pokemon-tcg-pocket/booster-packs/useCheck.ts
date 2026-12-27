import { useMemo } from 'react';
import { useWorkerResult } from '../../../lib/useWorkerResult.ts';
import type { Checked } from './check.ts';
import type { Params } from './params.ts';

interface Job {
  input: Params;
}

const createWorker = () => new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });

export function useCheck(params: Params) {
  const job = useMemo<Job>(() => ({ input: params }), [params]);
  return useWorkerResult<Job, Checked>(job, createWorker);
}
