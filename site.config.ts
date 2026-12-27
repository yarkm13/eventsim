// Where the site lives, for vite.config.ts, react-router.config.ts and scripts/check-build.ts.
// BASE_PATH is "/eventsim" on GitHub project pages and empty at a domain root and in local development.
// CI passes it from actions/configure-pages.

const folder = (process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '');

/** The path every page address starts with. */
export const basename = folder ? `/${folder}/` : '/';

// Vite's `base` stays "/" and the folder is part of the file names instead. That way assets and pages
// land in the same folder; with Vite's `base`, React Router writes the pages one level below the assets.
export const assetsDir = folder ? `${folder}/assets` : 'assets';

/** The folder of the build that is published. */
export const siteDir = folder ? `dist/client/${folder}` : 'dist/client';
