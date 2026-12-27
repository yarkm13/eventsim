import { lazy, type ComponentType } from 'react';
import type { EventPageProps } from './types.ts';

const files = import.meta.glob<{ default: ComponentType<EventPageProps> }>('./*/*/Page.tsx');

/** Loaders for every Page.tsx, keyed `game/event`. A new page registers itself by being there. */
export const pageLoaders = Object.fromEntries(
  Object.entries(files).map(([file, load]) => [file.slice('./'.length, -'/Page.tsx'.length), load]),
);

/** The same pages as components that load on first use, each in its own chunk. */
export const eventPages: Record<string, ComponentType<EventPageProps>> = Object.fromEntries(
  Object.entries(pageLoaders).map(([key, load]) => [key, lazy(load)]),
);
