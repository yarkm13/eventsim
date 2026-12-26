import { lazy, type ComponentType } from 'react';
import type { Game, GameEvent } from '../data/catalog.ts';

export interface EventPageProps {
  game: Game;
  event: GameEvent;
}

/** One entry per event in the catalog, keyed `game/event`. */
export const eventPages: Record<string, ComponentType<EventPageProps>> = {
  'duolingo/costumes': lazy(() => import('./costumes/CostumesPage.tsx')),
};
