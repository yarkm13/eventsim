// The pictures of each game, in src/assets/games/ by slug: <slug>.webp for banners and <slug>-card.webp for cards
// (both 3:1), and <slug>-og.jpg (1200×630) for link previews.

const files = import.meta.glob<string>('../assets/games/*', { eager: true, import: 'default' });

export interface GameImages {
  banner: string;
  card: string;
  share: string;
}

/** `undefined` for a slug without pictures. */
export function gameImages(slug: string): GameImages | undefined {
  const file = (name: string) => files[`../assets/games/${name}`];
  const banner = file(`${slug}.webp`);
  const card = file(`${slug}-card.webp`);
  const share = file(`${slug}-og.jpg`);
  return banner && card && share ? { banner, card, share } : undefined;
}
