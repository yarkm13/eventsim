# Event Simulator

A static web app that simulates limited-time game events: how long a collection takes, what the odds are, and when buying extra pieces is worth it. Everything runs in the browser. There is no backend and no login. Simulation parameters are kept in the URL, so a link reproduces a setup.

This is an unofficial fan project. It is not affiliated with, endorsed by or sponsored by Duolingo.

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

GitHub Pages has no rewrites, so `scripts/prerender.ts` writes an HTML file with its own title and description for each route. It takes the routes from `publicRoutes()` in `src/data/catalog.ts`.

## Contact section

`/contact` shows a card for every form in `src/contact/forms.ts`. To add one, publish a Google Form and add an entry there with its `/viewform` address: the card, the page at `/contact/<slug>` and its prerendered file follow from the entry. Set `frameHeight` so the whole form fits, and check it again after editing the form.

## Analytics

`src/lib/analytics.ts` counts page views and a few clicks with GoatCounter, in production builds only. It sets no cookies and sends the page path without the query string. If you fork this project, change `ENDPOINT` there to your own site or remove the `startAnalytics()` call from `src/main.tsx`.

## Adding a game or event

1. Add the game, or an event inside a game, to `games` in `src/data/catalog.ts`. The slugs become the URL: `/<game>/<event>`. A game with `comingSoon: true` gets a card but no page.
2. For an event, create its page component and register it in `src/events/registry.ts`.

Dates are inclusive `YYYY-MM-DD` strings, or `null` when not confirmed. They decide whether an event is shown as active, upcoming or past.
