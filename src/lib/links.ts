/** A page's address with the trailing slash GitHub Pages serves it under, so that following it needs no redirect. */
export const pageLink = (path: string): string => (path === '/' ? '/' : `${path}/`);
