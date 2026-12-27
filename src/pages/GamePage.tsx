import { Link, useParams } from 'react-router';
import { Banner } from '../components/Banner.tsx';
import { GameLinks } from '../components/GameLinks.tsx';
import { games } from '../games/index.ts';
import type { EventStatus, Game } from '../games/types.ts';
import { eventDates, localToday, sortEvents } from '../lib/catalog.ts';
import { usePageTitle } from '../lib/usePageTitle.ts';
import { NotFoundPage } from './NotFoundPage.tsx';

const STATUS: Record<EventStatus, string> = { active: 'Active', upcoming: 'Upcoming', past: 'Past' };

export function GamePage() {
  const { game: slug } = useParams();
  const game = games.find((g) => g.slug === slug && !g.comingSoon);
  return game ? <Game game={game} /> : <NotFoundPage />;
}

function Game({ game }: { game: Game }) {
  usePageTitle(`/${game.slug}`);
  return (
    <>
      <Banner title={game.title} crumbs={[{ to: '/', label: 'All games' }]}>
        <p className="lead">{game.about}</p>
        <GameLinks game={game} />
      </Banner>
      <div className="wrap section">
        <h2>Events</h2>
        <ul className="cards">
          {sortEvents(game.events, localToday()).map(({ event, status }) => (
            <li key={event.slug} className="card card-link">
              <span className={`tag tag-${status}`}>{STATUS[status]}</span>
              <h3>
                <Link to={`/${game.slug}/${event.slug}`}>{event.title}</Link>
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
