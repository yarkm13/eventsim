// The document around every page.

import { useEffect, useRef, type ReactNode } from 'react';
import { Link, Links, Meta, NavLink, Outlet, Scripts, ScrollRestoration, useLocation } from 'react-router';
import favicon from './assets/favicon.svg?no-inline';
import { usePageViews } from './lib/analytics.ts';
import { pageLink } from './lib/links.ts';
import { pageMeta } from './lib/meta.ts';
import './styles.css';

/** Title, description and Open Graph tags of every page, from publicRoutes(). */
export const meta = ({ location }: { location: { pathname: string } }) => pageMeta(location.pathname);

export const links = () => [{ rel: 'icon', type: 'image/svg+xml', href: favicon }];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content="#0c2a36" />
        <Meta />
        <Links />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="topbar">
          <div className="wrap topbar-row">
            <Link to="/" className="brand">
              <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                <path d="M1 1h5v5H1zM7.5 1h5v5h-5zM1 7.5h5v5H1zM7.5 7.5h5v5h-5zM14 7.5h5v5h-5zM1 14h5v5H1z" fill="currentColor" />
                <path d="M14.5 1.5h4v4h-4zM8 14.5h4v4H8zM14.5 14.5h4v4h-4z" fill="none" stroke="currentColor" opacity=".6" />
              </svg>
              Event Simulator
            </Link>
            <nav aria-label="Main">
              <NavLink to="/" end>
                All games
              </NavLink>
              <NavLink to={pageLink('/contact')}>Contact Us</NavLink>
            </nav>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer className="footer">
          <div className="wrap">
            <p>
              Event Simulator is an unofficial fan project. It is not affiliated with, endorsed by or connected to any
              game shown here. Game names, logos and trademarks belong to their owners.
            </p>
            <p>
              Found an error or have an idea? <Link to={pageLink('/contact')}>Contact us</Link>.
            </p>
            <p>Everything is calculated in your browser. Results are estimates based on the assumptions on each page.</p>
            <p>
              Visits are counted without cookies, using{' '}
              <a href="https://www.goatcounter.com/" target="_blank" rel="nofollow noopener">
                GoatCounter
              </a>
              . Your simulation settings are not sent.
            </p>
          </div>
        </footer>
        <noscript>Changing settings and running simulations needs JavaScript.</noscript>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  const path = useLocation().pathname.replace(/\/+$/, '');
  const shownPath = useRef(path);
  usePageViews(path);

  // Screen readers follow to a new page; editing parameters does not move them.
  useEffect(() => {
    if (shownPath.current === path) return;
    shownPath.current = path;
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [path]);

  return <Outlet />;
}

/** Only in 404.html, until the app has read the address. */
export function HydrateFallback() {
  return <p className="wrap section">Loading...</p>;
}

/** Mostly for a tab left open across a new release, when an old file is gone. */
export function ErrorBoundary() {
  return (
    <div className="wrap section">
      <h1>This page did not load</h1>
      <p>The site may have just been updated. Reloading usually fixes it.</p>
      <button type="button" className="button button-primary" onClick={() => window.location.reload()}>
        Reload
      </button>
    </div>
  );
}
