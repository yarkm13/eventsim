import { index, route, type RouteConfig } from '@react-router/dev/routes';
import { games } from './games/index.ts';

export default [
  index('routes/home.tsx'),
  route('contact', 'routes/contact.tsx'),
  route('contact/:form', 'routes/contact-form.tsx'),
  route('suggest', 'routes/suggest.tsx'),
  route(':game', 'routes/game.tsx'),
  // Every event's Page.tsx is a page of its own, taken from the catalog.
  ...games
    .filter((g) => !g.comingSoon)
    .flatMap((g) => g.events.map((e) => route(`${g.slug}/${e.slug}`, `games/${g.slug}/${e.slug}/Page.tsx`))),
  // Without a public address there is nothing to list, and a loader may only be on a prerendered page.
  ...(process.env.VITE_SITE_URL
    ? [route('sitemap.xml', 'routes/sitemap.ts'), route('robots.txt', 'routes/robots.ts')]
    : []),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
