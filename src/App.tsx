import { useEffect, useRef } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { games } from './data/catalog.ts';
import { usePageViews } from './lib/analytics.ts';
import { ContactFormPage } from './pages/ContactFormPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { EventPage } from './pages/EventPage.tsx';
import { GamePage } from './pages/GamePage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';

export function App() {
  const main = useRef<HTMLElement>(null);
  const path = useLocation().pathname.replace(/\/+$/, '');
  const shownPath = useRef(path);
  usePageViews(path);

  // A new page starts at the top, and screen readers follow; editing parameters does neither.
  useEffect(() => {
    if (shownPath.current === path) return;
    shownPath.current = path;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [path]);

  return (
    <>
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
          <nav aria-label="Games">
            <NavLink to="/" end>
              All games
            </NavLink>
            {games
              .filter((g) => !g.comingSoon)
              .map((g) => (
                <NavLink key={g.slug} to={`/${g.slug}`}>
                  {g.title}
                </NavLink>
              ))}
          </nav>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/contact/:form" element={<ContactFormPage />} />
          {/* The old address of the suggestion form. */}
          <Route path="/suggest" element={<Navigate to="/contact/suggest" replace />} />
          <Route path="/:game" element={<GamePage />} />
          <Route path="/:game/:event" element={<EventPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="wrap">
          <p>
            Event Simulator is an unofficial fan project. It is not affiliated with, endorsed by or connected to any
            game shown here. Game names, logos and trademarks belong to their owners.
          </p>
          <p>
            Found an error or have an idea? <Link to="/contact">Contact us</Link>.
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
    </>
  );
}
