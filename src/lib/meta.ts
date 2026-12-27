import type { MetaDescriptor } from 'react-router';
import { publicRoutes } from '../games/index.ts';
import { pageLink } from './links.ts';

/** The <head> tags of a page. `pathname` has no base path. Addresses are written only when VITE_SITE_URL is set. */
export function pageMeta(pathname: string, siteUrl: string = import.meta.env.VITE_SITE_URL ?? ''): MetaDescriptor[] {
  const path = pathname.replace(/\/+$/, '') || '/';
  const route = publicRoutes().find((r) => r.path === path);
  if (!route) return [{ title: 'Page not found | Event Simulator' }, { name: 'robots', content: 'noindex' }];

  const { title, description } = route;
  const tags: MetaDescriptor[] = [
    { title },
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Event Simulator' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:card', content: 'summary' },
  ];
  if (siteUrl) {
    const url = siteUrl.replace(/\/+$/, '') + pageLink(path);
    tags.push({ tagName: 'link', rel: 'canonical', href: url }, { property: 'og:url', content: url });
  }
  return tags;
}
