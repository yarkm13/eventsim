// Covers every game and event by itself: nothing to edit here when one is added.

import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import { gameImages } from '../lib/gameImages.ts';
import { games } from './index.ts';
import { renderPage } from './renderPage.tsx';
import type { Game, GameEvent } from './types.ts';

const gameFiles = import.meta.glob<{ default: Game }>('./*/game.ts', { eager: true });
const eventFiles = import.meta.glob<{ default: GameEvent }>('./*/*/event.ts', { eager: true });

const pageFiles = import.meta.glob<{ default: ComponentType }>('./*/*/Page.tsx');
/** Keyed `game/event`. */
const pageLoaders = Object.fromEntries(
  Object.entries(pageFiles).map(([file, load]) => [file.slice('./'.length, -'/Page.tsx'.length), load]),
);

const live = games.filter((g) => !g.comingSoon);
const paths = live.flatMap((g) => g.events.map((e) => `${g.slug}/${e.slug}`));

describe('catalog', () => {
  it('lists every game folder once, with the folder name as slug', () => {
    expect(games.map((g) => `./${g.slug}/game.ts`).sort()).toEqual(Object.keys(gameFiles).sort());
    for (const [file, { default: game }] of Object.entries(gameFiles)) expect(file).toBe(`./${game.slug}/game.ts`);
  });

  it.each(live.map((g) => [g.slug, g] as const))('%s is ready to be shown', (slug, game) => {
    expect(game.events.length).toBeGreaterThan(0);
    expect(game.about).not.toBe('');
    expect(gameImages(slug)).toBeDefined();
    for (const { seoTitle, pitch } of [game, ...game.events]) {
      // Search results cut off longer titles.
      expect(seoTitle.length).toBeLessThanOrEqual(55);
      expect(pitch.text.length).toBeGreaterThan(0);
    }
    for (const e of game.events) {
      expect(eventFiles[`./${slug}/${e.slug}/event.ts`]?.default).toBe(e);
      if (e.permanent) expect([e.startsOn, e.endsOn]).toEqual([null, null]);
    }
    const pages = Object.keys(pageLoaders).filter((key) => key.startsWith(`${slug}/`));
    expect(pages.sort()).toEqual(game.events.map((e) => `${slug}/${e.slug}`).sort());
  });
});

describe('event pages with default parameters', () => {
  it.each(paths)('%s', { timeout: 30_000 }, async (path) => {
    const { default: Page } = await pageLoaders[path]!();
    const html = renderPage(path, Page);
    expect(html).toContain('<h1>');
    const [game, event] = path.split('/');
    const { pitch } = live.find((g) => g.slug === game)!.events.find((e) => e.slug === event)!;
    expect(html).toContain(pitch.answers![0]!.replaceAll('&', '&amp;'));
    expect(html).not.toMatch(/NaN|Infinity|undefined|\[object Object\]/);
  });
});
