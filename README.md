# Event Simulator

A static web app that simulates limited-time game events: how long a collection takes, what the odds are, and when buying extra pieces is worth it. Every page is built as HTML, and the calculations run in the browser. There is no backend and no login. Simulation parameters are kept in the URL, so a link reproduces a setup.

This is an unofficial fan project. It is not affiliated with, endorsed by or sponsored by any of the games it covers. Game names and trademarks belong to their owners.

## Local development

Requires Node 24 or newer.

```sh
npm ci
npm run dev        # dev server
npm run typecheck
npm test
npm run build      # build in dist/client/, then check the pages
npm run preview    # serve dist/client/ locally
```

With Docker instead of a local Node, see the commands at the top of `compose.yaml`.

The build reads two optional variables. `BASE_PATH` is the path the site is served under, such as `/eventsim`; the site is then written to `dist/client/eventsim/`. `VITE_SITE_URL` is the full public address; with it the pages get canonical links and the build writes `sitemap.xml` and `robots.txt`.

`npm run preview` does not behave like GitHub Pages for every address: it answers unknown ones with status 200, and does not redirect to the trailing slash.

## Deployment

`.github/workflows/ci.yml` runs the type check, tests and build on every pull request. On a push to `main`, or a manual run on `main` from the Actions tab, it runs the same steps and then deploys to GitHub Pages.

One manual step is needed once: in the repository, open Settings > Pages and set Source to "GitHub Actions". Until then the workflow fails on `main` at "Read Pages URL".

The base path and site URL come from the Pages settings, so nothing in the code names the domain. After adding or changing a custom domain, run the workflow again: the published build still has the old base path until then.

## How pages are built

The site uses React Router in framework mode with `ssr: false`: `react-router build` writes an HTML file for every address in `publicRoutes()` in `src/games/index.ts`, and no server runs afterwards.

- `src/root.tsx` is the document around every page. Titles, descriptions and Open Graph tags come from `publicRoutes()` through `src/lib/meta.ts`.
- `src/routes.ts` is the route table. Each event's `Page.tsx` is a route of its own, taken from the catalog.
- The HTML is built with the default settings and without the visitor's date. Settings in a link and anything that depends on today, such as the days left, are applied after loading.
- Internal links go through `pageLink()`, which adds the trailing slash GitHub Pages serves a page under.
- All styles end up in one stylesheet. JavaScript is split by page.
- Unknown addresses get `404.html`, which is the app without a page.
- `scripts/check-build.ts` runs after the build and fails on a page with a missing heading, file or address.

## Contact section

`/contact` shows a card for every form in `src/contact/forms.ts`. To add one, publish a Google Form and add an entry there with its `/viewform` address: the card and the page at `/contact/<slug>` follow from the entry. Set `frameHeight` so the whole form fits, and check it again after editing the form.

## Analytics

`src/lib/analytics.ts` counts page views and a few clicks with GoatCounter, in production builds only. It sets no cookies and sends the page path without the query string. If you fork this project, change `ENDPOINT` there to your own site or remove the `startAnalytics()` call from `src/entry.client.tsx`.

## Adding a game or event

Each game has a folder in `src/games/`, and each event a folder inside its game. The folder names are the slugs and become the URL: `/<game>/<event>`.

```
src/games/<game>/game.ts           title, genre, summary, search title, banner text, links, events
src/games/<game>/<event>/event.ts  title, summary, search title, banner text, dates
src/games/<game>/<event>/Page.tsx  the page, as default export without props
```

1. For a new game, create `game.ts` and add it to `games` in `src/games/index.ts`. A game with `comingSoon: true` gets a card but no page. Put its pictures in `src/assets/games/`: `<slug>.webp` for banners (3:1), `<slug>-card.webp` for its card (840×280) and `<slug>-og.jpg` for link previews (1200×630).
2. For an event, create `event.ts` and list it in `game.ts`. Then create `Page.tsx`, which imports its own `../game.ts` and `./event.ts`: its route comes from the catalog, so there is nothing to register.
3. Keep everything only this event needs in its folder: rules, parameters, maths, worker, styles and tests. Start every CSS class with the event's name, because all styles share one stylesheet. Shared maths is in `src/lib/`, shared interface parts in `src/components/`.

`src/games/games.test.ts` checks every game and renders every page without being edited.

`game.ts` and `event.ts` are also read by plain Node, to check the build. They may only import each other and `types.ts`, with the `.ts` extension, and `import type` for types.

Dates are inclusive `YYYY-MM-DD` strings, or `null` when not confirmed. They decide whether an event is shown as active, upcoming or past. An event with `permanent: true`, such as card packs that are always in the game, has no dates and is always active.
