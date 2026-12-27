import { useState } from 'react';
import { Link } from 'react-router';
import { Banner } from '../components/Banner.tsx';
import { games } from '../games/index.ts';
import type { Genre } from '../games/types.ts';
import { filterGames, genresOf } from '../lib/catalog.ts';
import { plural } from '../lib/format.ts';
import { usePageTitle } from '../lib/usePageTitle.ts';

const GENRES = [null, ...genresOf(games)];

export function HomePage() {
  usePageTitle('/');
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState<Genre | null>(null);
  const shown = filterGames(games, query, genre);
  const text = query.trim(); // Never empty when nothing is shown: every genre listed has a game.
  const filtered = text !== '' || genre !== null;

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
          <div className="toggles" role="group" aria-label="Filter by genre">
            {GENRES.map((g) => (
              <button key={g ?? 'All'} type="button" className="button" aria-pressed={g === genre} onClick={() => setGenre(g)}>
                {g ?? 'All'}
              </button>
            ))}
          </div>
          <label className="filter">
            <span>Filter by title</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Duolingo" />
          </label>
        </div>
        <p className="visually-hidden" role="status">
          {filtered && `${plural(shown.length, 'game')} found`}
        </p>
        {shown.length === 0 ? (
          <div className="empty">
            <p>
              No game matches “{text}”{genre !== null && ` in the genre ${genre}`}.
            </p>
            <button
              type="button"
              className="button"
              onClick={() => {
                setQuery('');
                setGenre(null);
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <ul className="cards">
            {shown.map((g) => (
              <li key={g.slug} className={g.comingSoon ? 'card card-muted' : 'card card-link'}>
                <div className="card-tags">
                  <span className={g.comingSoon ? 'tag tag-past' : 'tag tag-active'}>
                    {g.comingSoon ? 'Coming soon' : plural(g.events.length, 'event')}
                  </span>
                  <span className="genre">{g.genre}</span>
                </div>
                <h3>{g.comingSoon ? g.title : <Link to={`/${g.slug}`}>{g.title}</Link>}</h3>
                <p>{g.summary}</p>
              </li>
            ))}
            {!filtered && (
              <li className="card card-muted">
                <span className="tag tag-past">Coming soon</span>
                <h3>More games</h3>
                <p>More games are on the way. Tell us which one to add next.</p>
                <Link to="/contact/suggest" className="button card-button">
                  Suggest your game
                </Link>
              </li>
            )}
          </ul>
        )}
      </div>
    </>
  );
}
