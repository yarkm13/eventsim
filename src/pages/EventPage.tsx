import { Component, Suspense, type ReactNode } from 'react';
import { useParams } from 'react-router';
import { games } from '../games/index.ts';
import { eventPages } from '../games/pages.ts';
import type { Game, GameEvent } from '../games/types.ts';
import { usePageTitle } from '../lib/usePageTitle.ts';
import { NotFoundPage } from './NotFoundPage.tsx';

export function EventPage() {
  const { game: gameSlug, event: eventSlug } = useParams();
  const game = games.find((g) => g.slug === gameSlug && !g.comingSoon);
  const event = game?.events.find((e) => e.slug === eventSlug);
  if (!game || !event || !eventPages[`${game.slug}/${event.slug}`]) return <NotFoundPage />;
  return <Loaded key={`${game.slug}/${event.slug}`} game={game} event={event} />;
}

function Loaded({ game, event }: { game: Game; event: GameEvent }) {
  const path = `${game.slug}/${event.slug}`;
  usePageTitle(`/${path}`);
  const Page = eventPages[path]!;
  return (
    <LoadError>
      <Suspense fallback={<p className="wrap section">Loading the simulator...</p>}>
        <Page game={game} event={event} />
      </Suspense>
    </LoadError>
  );
}

/** Mostly for a tab left open across a new release, when the old file is gone. */
class LoadError extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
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
}
