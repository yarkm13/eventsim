import { useEffect, useMemo, useState } from 'react';
import type { Analysis } from './exact.ts';
import type { SimInput, SimResult } from './simulate.ts';

interface Finished {
  input: SimInput;
  /** Exact results for the same input, so the two columns always belong together. */
  analysis: Analysis;
  result: SimResult | null;
}

/** Runs the simulation in a worker. A change of input stops the running one. */
export function useSimulation(analysis: Analysis, players: number, seed: number) {
  const input = useMemo<SimInput>(
    () => ({
      rules: analysis.rules,
      owned: analysis.owned,
      dupes: analysis.dupes,
      days: analysis.days,
      action: analysis.shop.action,
      players,
      seed,
    }),
    [analysis, players, seed],
  );
  const [finished, setFinished] = useState<Finished | null>(null);

  useEffect(() => {
    let worker: Worker | undefined;
    const timer = setTimeout(() => {
      const finish = (result: SimResult | null) => {
        worker?.terminate();
        setFinished({ input, analysis, result });
      };
      try {
        worker = new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });
      } catch {
        return finish(null);
      }
      worker.onmessage = (e: MessageEvent<SimResult>) => finish(e.data);
      worker.onerror = () => finish(null);
      worker.postMessage(input);
    }, 250);
    return () => {
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [input, analysis]);

  return { input, finished, running: finished?.input !== input };
}
