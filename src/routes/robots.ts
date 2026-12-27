// /robots.txt, written to a file by the build. Crawlers only read it at the root of a host, so it
// takes effect on a custom domain and not under a sub-path.

export function loader() {
  const siteUrl = import.meta.env.VITE_SITE_URL.replace(/\/+$/, '');
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`, {
    headers: { 'Content-Type': 'text/plain' },
  });
}
