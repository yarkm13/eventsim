// /sitemap.xml, written to a file by the build. Only a route when VITE_SITE_URL is set.
import { publicRoutes } from '../games/index.ts';
import { pageLink } from '../lib/links.ts';

export function loader() {
  const siteUrl = import.meta.env.VITE_SITE_URL.replace(/\/+$/, '');
  const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const urls = publicRoutes()
    .map((r) => `  <url><loc>${escape(siteUrl + pageLink(r.path))}</loc></url>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
