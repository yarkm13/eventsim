// The pages are built as HTML. What depends on the visitor (their date, their link's settings) has to
// wait until React has taken that HTML over, or the two would not match.

import { createContext, useContext, useSyncExternalStore } from 'react';
import { localToday } from './catalog.ts';

/** Set by tests, which draw a page the way it looks after loading, without a browser. */
export const AfterLoading = createContext(false);

const subscribe = () => () => {};

/** False while HTML is drawn on the server or taken over in the browser, true afterwards. */
export function useHydrated(): boolean {
  const afterLoading = useContext(AfterLoading);
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => afterLoading,
  );
}

/** The visitor's date, or null while it may not be used yet. */
export function useToday(): string | null {
  return useHydrated() ? localToday() : null;
}
