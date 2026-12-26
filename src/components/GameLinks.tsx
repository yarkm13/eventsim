import type { Game } from '../data/catalog.ts';

const base = import.meta.env.BASE_URL;
// nofollow: we point at the games for convenience and do not vouch for them to search engines.
const external = { target: '_blank', rel: 'nofollow noopener' };

/** Official site and stores, with the badge images the stores provide. */
export function GameLinks({ game }: { game: Game }) {
  const { website, ios, android } = game.links;
  return (
    <div className="game-links">
      {website && (
        <a className="website" href={website} {...external}>
          {new URL(website).hostname.replace(/^www\./, '')}
        </a>
      )}
      {ios && (
        <a href={ios} {...external}>
          <img src={`${base}badges/app-store.svg`} alt={`Download ${game.title} on the App Store`} width={120} height={40} />
        </a>
      )}
      {android && (
        <a className="google-play" href={android} {...external}>
          <img src={`${base}badges/google-play.png`} alt={`Get ${game.title} on Google Play`} width={646} height={250} />
        </a>
      )}
    </div>
  );
}
