import { simulate, type SimInput, type SimResult } from './simulate.ts';

const scope = self as unknown as {
  onmessage: ((e: MessageEvent<SimInput>) => void) | null;
  postMessage: (result: SimResult) => void;
};

scope.onmessage = (e) => scope.postMessage(simulate(e.data));
