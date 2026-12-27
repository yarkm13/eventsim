import { Link, useParams } from 'react-router';
import { Banner } from '../components/Banner.tsx';
import { GameLinks } from '../components/GameLinks.tsx';
import { games } from '../games/index.ts';
import type { EventStatus, Game } from '../games/types.ts';
import { eventDates, sortEvents } from '../lib/catalog.ts';
import { pageLink } from '../lib/links.ts';
import { useToday } from '../lib/useHydrated.ts';
import NotFoundPage from './not-found.tsx';

const STATUS: Record<EventStatus, string> = { active: 'Active', upcoming: 'Upcoming', past: 'Past' };

export default function GamePage() {
  const { game: slug } = useParams();
  const game = games.find((g) => g.slug === slug && !g.comingSoon);
  return game ? <Game game={game} /> : <NotFoundPage />;
}

function Game({ game }: { game: Game }) {
  const today = useToday();
  return (
    <>
      <Banner title={game.title} crumbs={[{ to: '/', label: 'All games' }]} pitch={game.pitch}>
        <p className="lead">{game.about}</p>
        <GameLinks game={game} />
      </Banner>
      <div className="wrap section">
        <h2>Events</h2>
        <ul className="cards">
          {sortEvents(game.events, today).map(({ event, status }) => (
            <li key={event.slug} className="card card-link">
              {status && <span className={`tag tag-${status}`}>{STATUS[status]}</span>}
              <h3>
                <Link to={pageLink(`/${game.slug}/${event.slug}`)}>{event.title}</Link>
              </h3>
              <p>{event.summary}</p>
              <p className="card-meta">{eventDates(event)}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
