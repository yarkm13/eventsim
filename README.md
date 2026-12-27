# Event Simulator

A static web app that simulates limited-time game events: how long a collection takes, what the odds are, and when buying extra pieces is worth it. Everything runs in the browser. There is no backend and no login. Simulation parameters are kept in the URL, so a link reproduces a setup.

This is an unofficial fan project. It is not affiliated with, endorsed by or sponsored by any of the games it covers. Game names and trademarks belong to their owners.

## Local development

Requires Node 24 or newer.

```sh
npm ci
npm run dev        # dev server
npm run typecheck
npm test
npm run build      # production build in dist/, including one HTML file per route
npm run preview    # serve dist/ locally
```

## Deployment

`.github/workflows/ci.yml` runs the type check, tests and build on every pull request. On a push to `main`, or a manual run on `main` from the Actions tab, it runs the same steps and then deploys to GitHub Pages.

One manual step is needed once: in the repository, open Settings > Pages and set Source to "GitHub Actions". Until then the workflow fails on `main` at "Read Pages URL".

The base path and site URL come from the Pages settings, so nothing in the code names the domain. After adding or changing a custom domain, run the workflow again: the published build still has the old base path until then.

GitHub Pages has no rewrites, so `scripts/prerender.ts` writes an HTML file with its own title and description for each route. It takes the routes from `publicRoutes()` in `src/games/index.ts`.

## Contact section

`/contact` shows a card for every form in `src/contact/forms.ts`. To add one, publish a Google Form and add an entry there with its `/viewform` address: the card, the page at `/contact/<slug>` and its prerendered file follow from the entry. Set `frameHeight` so the whole form fits, and check it again after editing the form.

## Analytics

`src/lib/analytics.ts` counts page views and a few clicks with GoatCounter, in production builds only. It sets no cookies and sends the page path without the query string. If you fork this project, change `ENDPOINT` there to your own site or remove the `startAnalytics()` call from `src/main.tsx`.

## Adding a game or event

Each game has a folder in `src/games/`, and each event a folder inside its game. The folder names are the slugs and become the URL: `/<game>/<event>`.

```
src/games/<game>/game.ts           title, genre, summary, links, list of events
src/games/<game>/<event>/event.ts  title, summary, dates
src/games/<game>/<event>/Page.tsx  the page, as default export
```

1. For a new game, create `game.ts` and add it to `games` in `src/games/index.ts`. A game with `comingSoon: true` gets a card but no page.
2. For an event, create `event.ts` and list it in `game.ts`. Then create `Page.tsx`: it is found by its path, so there is nothing to register.
3. Keep everything only this event needs in its folder: rules, parameters, maths, worker, styles and tests. Start every CSS class with the event's name, because the styles of visited pages stay loaded. Shared maths is in `src/lib/`, shared interface parts in `src/components/`.

`src/games/games.test.ts` checks every game and renders every page without being edited.

`game.ts` and `event.ts` are also read by plain Node when the site is built. They may only import each other and `types.ts`, with the `.ts` extension, and `import type` for types.

Dates are inclusive `YYYY-MM-DD` strings, or `null` when not confirmed. They decide whether an event is shown as active, upcoming or past. An event with `permanent: true`, such as card packs that are always in the game, has no dates and is always active.
