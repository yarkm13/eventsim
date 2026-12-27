import { describe, expect, it } from 'vitest';
import { publicRoutes } from '../games/index.ts';
import { pageLink } from './links.ts';
import { pageMeta } from './meta.ts';

const SITE = 'https://example.test/eventsim';

describe('pageMeta', () => {
  it('writes title, description, Open Graph and canonical tags for every public page', () => {
    for (const route of publicRoutes()) {
      const tags = pageMeta(`${route.path}/`, SITE);
      const url = SITE + pageLink(route.path);
      expect(tags).toContainEqual({ title: route.title });
      expect(tags).toContainEqual({ name: 'description', content: route.description });
      expect(tags).toContainEqual({ property: 'og:title', content: route.title });
      expect(tags).toContainEqual({ property: 'og:url', content: url });
      expect(tags).toContainEqual({ tagName: 'link', rel: 'canonical', href: url });
    }
  });

  it('writes no address when the site has none', () => {
    expect(JSON.stringify(pageMeta('/duolingo', ''))).not.toMatch(/canonical|og:url|og:image/);
  });

  it("shares a game page and its event pages with the game's picture", () => {
    for (const path of ['/duolingo', '/duolingo/costumes']) {
      expect(pageMeta(path, SITE)).toContainEqual({
        property: 'og:image',
        content: expect.stringMatching(/^https:\/\/example\.test\/.*duolingo-og.*\.jpg$/),
      });
    }
    expect(JSON.stringify(pageMeta('/', SITE))).not.toContain('og:image');
  });

  it('keeps unknown pages out of search results', () => {
    expect(pageMeta('/nope', SITE)).toContainEqual({ name: 'robots', content: 'noindex' });
  });
});
