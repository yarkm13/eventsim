import type { Config } from '@react-router/dev/config';
import { copyFileSync, existsSync } from 'node:fs';
import { basename, siteDir } from './site.config.ts';
import { publicRoutes } from './src/games/index.ts';

/** Origin plus base path, for canonical links and the sitemap; empty when not deploying. */
const siteUrl = process.env.VITE_SITE_URL ?? '';
if (siteUrl && !/^https?:\/\/[^/]/.test(siteUrl)) throw new Error(`VITE_SITE_URL must be an absolute URL, got "${siteUrl}"`);

export default {
  appDirectory: 'src',
  buildDirectory: 'dist',
  basename,
  // No server: every page in `prerender` becomes an HTML file during the build.
  ssr: false,
  prerender: [...publicRoutes().map((r) => r.path), ...(siteUrl ? ['/sitemap.xml', '/robots.txt'] : [])],
  // GitHub Pages answers unknown addresses with 404.html. That is the fallback the framework writes:
  // the app without a page, which then shows "Page not found".
  buildEnd: () => {
    // Under a sub-path there is no home page at the root of dist/client, so the fallback is index.html there.
    const fallback = ['dist/client/__spa-fallback.html', 'dist/client/index.html'].find((file) => existsSync(file));
    if (!fallback) throw new Error('The build has no SPA fallback to use as 404.html');
    copyFileSync(fallback, `${siteDir}/404.html`);
  },
} satisfies Config;
