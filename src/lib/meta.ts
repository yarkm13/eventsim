import type { MetaDescriptor } from 'react-router';
import { publicRoutes } from '../games/index.ts';
import { gameImages } from './gameImages.ts';
import { pageLink } from './links.ts';

/** The <head> tags of a page. `pathname` has no base path. Addresses are written only when VITE_SITE_URL is set. */
export function pageMeta(pathname: string, siteUrl: string = import.meta.env.VITE_SITE_URL ?? ''): MetaDescriptor[] {
  const path = pathname.replace(/\/+$/, '') || '/';
  const route = publicRoutes().find((r) => r.path === path);
  if (!route) return [{ title: 'Page not found | Event Simulator' }, { name: 'robots', content: 'noindex' }];

  const { title, description } = route;
  // Link previews need a full address, so there is no picture without VITE_SITE_URL.
  const art = siteUrl ? gameImages(path.split('/')[1] ?? '') : undefined;
  const tags: MetaDescriptor[] = [
    { title },
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Event Simulator' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:card', content: art ? 'summary_large_image' : 'summary' },
  ];
  if (siteUrl) {
    const url = siteUrl.replace(/\/+$/, '') + pageLink(path);
    tags.push({ tagName: 'link', rel: 'canonical', href: url }, { property: 'og:url', content: url });
  }
  if (art) {
    tags.push(
      { property: 'og:image', content: new URL(art.share, siteUrl).href },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
    );
  }
  return tags;
}
