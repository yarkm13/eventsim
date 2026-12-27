import appStore from '../assets/badges/app-store.svg';
import googlePlay from '../assets/badges/google-play.png';
import type { Game } from '../games/types.ts';
import { countClick } from '../lib/analytics.ts';

// nofollow: we point at the games for convenience and do not vouch for them to search engines.
const external = { target: '_blank', rel: 'nofollow noopener' };

/** Official site and stores, with the badge images the stores provide. */
export function GameLinks({ game }: { game: Game }) {
  const { website, ios, android } = game.links;
  return (
    <div className="game-links">
      {website && (
        <a className="website" href={website} {...external} onClick={() => countClick(`website-${game.slug}`)}>
          {new URL(website).hostname.replace(/^www\./, '')}
        </a>
      )}
      {ios && (
        <a href={ios} {...external} onClick={() => countClick(`app-store-${game.slug}`)}>
          <img src={appStore} alt={`Download ${game.title} on the App Store`} width={120} height={40} />
        </a>
      )}
      {android && (
        <a className="google-play" href={android} {...external} onClick={() => countClick(`google-play-${game.slug}`)}>
          <img src={googlePlay} alt={`Get ${game.title} on Google Play`} width={646} height={250} />
        </a>
      )}
    </div>
  );
}
