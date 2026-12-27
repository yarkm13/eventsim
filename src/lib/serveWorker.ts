/** The whole body of a worker file: answers every message with `calculate(message)`. */
export function serveWorker<Input, Result>(calculate: (input: Input) => Result): void {
  const scope = self as unknown as {
    onmessage: ((e: MessageEvent<Input>) => void) | null;
    postMessage: (result: Result) => void;
  };
  scope.onmessage = (e) => scope.postMessage(calculate(e.data));
}
