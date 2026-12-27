import { useEffect, useState } from 'react';

/**
 * Runs `job.input` in a worker, shortly after the last change. A new job stops the running one.
 * The job is returned with its result, so anything else stored in it always belongs to that result;
 * `result` is null when workers are not available. While `running`, `finished` is the previous job, or null.
 *
 * Memoise the job. Define `createWorker` outside the component, in the event's own file, because Vite needs
 * to see the literal: () => new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' })
 */
export function useWorkerResult<Job extends { input: unknown }, Result>(job: Job, createWorker: () => Worker) {
  const [finished, setFinished] = useState<{ job: Job; result: Result | null } | null>(null);

  useEffect(() => {
    let worker: Worker | undefined;
    const timer = setTimeout(() => {
      const finish = (result: Result | null) => {
        worker?.terminate();
        setFinished({ job, result });
      };
      try {
        worker = createWorker();
      } catch {
        return finish(null);
      }
      worker.onmessage = (e: MessageEvent<Result>) => finish(e.data);
      worker.onerror = () => finish(null);
      worker.postMessage(job.input);
    }, 250);
    return () => {
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [job, createWorker]);

  return { finished, running: finished?.job !== job };
}
