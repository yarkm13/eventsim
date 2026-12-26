import { useEffect } from 'react';
import { pageTitle } from './catalog.ts';

/** `path` as listed in publicRoutes(); anything else gets the not-found title. */
export function usePageTitle(path: string): void {
  useEffect(() => {
    document.title = pageTitle(path);
  }, [path]);
}
