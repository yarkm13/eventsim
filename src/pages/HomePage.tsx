import { useState } from 'react';
import { Link } from 'react-router';
import { Banner } from '../components/Banner.tsx';
import { games } from '../data/catalog.ts';
import { filterByTitle } from '../lib/catalog.ts';
import { plural } from '../lib/format.ts';
import { usePageTitle } from '../lib/usePageTitle.ts';

export function HomePage() {
  usePageTitle('/');
  const [query, setQuery] = useState('');
  const shown = filterByTitle(games, query);

  return (
    <>
      <Banner title="Know the odds before you spend">
        <p className="lead">
          Limited-time events mix luck, daily rewards and a shop. Event Simulator works out how long a collection really
          takes, how likely you are to finish, and whether buying extras is worth it.
        </p>
        <p>Pick a game, choose an event and enter your own progress. It is free and needs no account.</p>
      </Banner>
      <div className="wrap section">
        <div className="section-head">
          <h2>Games</h2>
          <label className="filter">
            <span>Filter by title</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Duolingo" />
          </label>
        </div>
        <p className="visually-hidden" role="status">
          {query.trim() === '' ? '' : `${plural(shown.length, 'game')} found`}
        </p>
        {shown.length === 0 ? (
          <div className="empty">
            <p>No game matches “{query.trim()}”.</p>
            <button type="button" className="button" onClick={() => setQuery('')}>
              Clear filter
            </button>
          </div>
        ) : (
          <ul className="cards">
            {shown.map((g) =>
              g.comingSoon ? (
                <li key={g.slug} className="card card-muted">
                  <span className="tag tag-past">Coming soon</span>
                  <h3>{g.title}</h3>
                  <p>{g.summary}</p>
                  <Link to="/contact/suggest" className="button card-button">
                    Suggest your game
                  </Link>
                </li>
              ) : (
                <li key={g.slug} className="card card-link">
                  <span className="tag tag-active">{plural(g.events.length, 'event')}</span>
                  <h3>
                    <Link to={`/${g.slug}`}>{g.title}</Link>
                  </h3>
                  <p>{g.summary}</p>
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </>
  );
}
