// Runs after `react-router build`: reads the built pages and fails on what a crawler or a visitor
// would trip over. It changes nothing.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { basename, siteDir } from '../site.config.ts';
import { games, publicRoutes } from '../src/games/index.ts';
import { pageLink } from '../src/lib/links.ts';

const siteUrl = (process.env.VITE_SITE_URL ?? '').replace(/\/+$/, '');
const problems: string[] = [];

/** As React writes text into HTML. */
const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

function read(file: string): string {
  if (existsSync(file)) return readFileSync(file, 'utf8');
  problems.push(`${file} is missing`);
  return '';
}

for (const route of publicRoutes()) {
  const file = join(siteDir, route.path, 'index.html');
  const html = read(file);
  if (!html) continue;
  const fail = (message: string) => problems.push(`${file}: ${message}`);
  const text = html.replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');

  if (!html.includes('<h1')) fail('has no heading');
  if (!html.includes(`<title>${escape(route.title)}</title>`)) fail('has the wrong title');
  const odd = /NaN|Infinity|undefined|\[object |Loading\.\.\./.exec(text);
  if (odd) fail(`shows "${odd[0]}"`);
  if (html.match(/<link rel="stylesheet"/g)?.length !== 1) fail('does not link exactly one stylesheet');
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]*\/assets\/[^"]+)"/g)) {
    if (!url!.startsWith(`${basename}assets/`) || !existsSync(join('dist/client', url!))) fail(`links ${url}, which is not there`);
  }
  if (siteUrl && !html.includes(`rel="canonical" href="${escape(siteUrl + pageLink(route.path))}"`)) {
    fail('has the wrong canonical address');
  }
  // Every page of a game is shared with its picture.
  if (siteUrl && games.some((g) => !g.comingSoon && route.path.split('/')[1] === g.slug)) {
    const image = /property="og:image" content="([^"]+)"/.exec(html)?.[1];
    if (!image || !existsSync(join('dist/client', new URL(image).pathname))) fail('has no picture for link previews');
  }
}

read(join(siteDir, '404.html'));
if (siteUrl) {
  const sitemap = read(join(siteDir, 'sitemap.xml'));
  for (const route of publicRoutes()) {
    if (!sitemap.includes(`<loc>${siteUrl}${pageLink(route.path)}</loc>`)) problems.push(`sitemap.xml misses ${route.path}`);
  }
  read(join(siteDir, 'robots.txt'));
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Checked ${publicRoutes().length} pages in ${siteDir}`);
