// Runs after `vite build`: node scripts/prerender.ts [outDir]
//
// GitHub Pages cannot rewrite unknown paths to index.html, so every route gets its own
// copy of the built shell with its own title and description. Asset URLs in the shell are
// absolute (they include the base path), so the copies work at any depth.
//
// Each route is written twice:
//   duolingo.html        served for /duolingo
//   duolingo/index.html  served for /duolingo/
// With only the directory, Pages would answer /duolingo with a 301 to /duolingo/; with only
// the file, /duolingo/ would be a 404. The canonical URL is the one without the slash.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { publicRoutes } from '../src/data/catalog.ts';

const outDir = resolve(process.argv[2] ?? 'dist');
/** Origin plus base path without a trailing slash; empty when not deploying. */
const siteUrl = (process.env.SITE_URL ?? '').trim().replace(/\/+$/, '');

if (siteUrl && !/^https?:\/\/[^/]/.test(siteUrl)) fail(`SITE_URL must be an absolute URL, got "${siteUrl}"`);

const shellPath = join(outDir, 'index.html');
if (!existsSync(shellPath)) fail(`${shellPath} not found. Run "vite build" first.`);
const shell = readFileSync(shellPath, 'utf8');
if (!/<\/head>/i.test(shell)) fail(`${shellPath} has no </head>.`);

const routes = publicRoutes();

for (const route of routes) {
  const { title, description } = route;
  let html = setTag(shell, /<title\b[^>]*>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = setMeta(html, 'name', 'description', description);
  if (siteUrl) {
    const url = absoluteUrl(route.path);
    html = setTag(html, /<link\b[^>]*\brel=["']?canonical\b[^>]*>/i, `<link rel="canonical" href="${escapeHtml(url)}">`);
    html = setMeta(html, 'property', 'og:url', url);
    html = setMeta(html, 'property', 'og:title', title);
    html = setMeta(html, 'property', 'og:description', description);
  }
  const name = route.path.replace(/^\/+|\/+$/g, '');
  if (name === '') {
    write('index.html', html);
  } else {
    write(`${name}.html`, html);
    write(`${name}/index.html`, html);
  }
}

// Pages serves this with status 404 for unknown paths; the client router shows its not-found page.
write('404.html', setMeta(shell, 'name', 'robots', 'noindex'));
write('.nojekyll', '');

if (siteUrl) {
  const urls = routes.map((r) => `  <url><loc>${escapeHtml(absoluteUrl(r.path))}</loc></url>`).join('\n');
  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  // Crawlers only read robots.txt at the root of a host, so this one takes effect on a custom domain.
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
}

console.log(`Prerendered ${routes.length} routes into ${outDir}${siteUrl ? ` for ${siteUrl}` : ' (SITE_URL not set)'}`);

function absoluteUrl(path: string): string {
  return siteUrl + path;
}

function write(file: string, content: string): void {
  const target = join(outDir, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

/** Replaces the first match, or inserts the tag at the end of <head>. */
function setTag(html: string, pattern: RegExp, tag: string): string {
  // Replacement functions, because "$" is special in replacement strings.
  if (pattern.test(html)) return html.replace(pattern, () => tag);
  return html.replace(/<\/head>/i, (end) => `  ${tag}\n  ${end}`);
}

function setMeta(html: string, attribute: 'name' | 'property', key: string, content: string): string {
  // Quoted values are matched as a unit so that ">" inside one does not end the tag early.
  const part = `(?:[^>"']|"[^"]*"|'[^']*')*?`;
  const pattern = new RegExp(`<meta\\b${part}\\s${attribute}=["']?${key}(?=["'\\s/>])["']?${part}>`, 'i');
  return setTag(html, pattern, `<meta ${attribute}="${key}" content="${escapeHtml(content)}">`);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fail(message: string): never {
  console.error(`prerender: ${message}`);
  process.exit(1);
}
