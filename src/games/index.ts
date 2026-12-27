// The catalog: every game with its events. See types.ts for what these files may import.

import { contactRoutes } from '../contact/forms.ts';
import apexLegends from './apex-legends/game.ts';
import callOfDutyMobile from './call-of-duty-mobile/game.ts';
import coinMaster from './coin-master/game.ts';
import duolingo from './duolingo/game.ts';
import farmMergeValley from './farm-merge-valley/game.ts';
import genshinImpact from './genshin-impact/game.ts';
import hearthstone from './hearthstone/game.ts';
import marvelSnap from './marvel-snap/game.ts';
import monopolyGo from './monopoly-go/game.ts';
import pokemonTcgPocket from './pokemon-tcg-pocket/game.ts';
import type { EventStatus, Game, GameEvent } from './types.ts';

/** In display order. */
export const games: Game[] = [
  duolingo,
  monopolyGo,
  pokemonTcgPocket,
  callOfDutyMobile,
  apexLegends,
  marvelSnap,
  hearthstone,
  genshinImpact,
  coinMaster,
  farmMergeValley,
];

/** `today` is a local ISO date. Missing dates never exclude an event, so an undated event is active. */
export function eventStatus(event: GameEvent, today: string): EventStatus {
  if (event.permanent) return 'active';
  if (event.endsOn !== null && event.endsOn < today) return 'past';
  if (event.startsOn !== null && event.startsOn > today) return 'upcoming';
  return 'active';
}

/** Public app routes without the base path, so no game may use the slug "contact" or "suggest". Coming-soon games have no page. */
export function publicRoutes(): { path: string; title: string; description: string }[] {
  const live = games.filter((g) => !g.comingSoon);
  return [
    { path: '/', title: 'Game event odds calculator | Event Simulator', description: 'Work out the real odds behind limited-time game events.' },
    ...contactRoutes(),
    ...live.flatMap((g) => [
      { path: `/${g.slug}`, title: `${g.seoTitle} | Event Simulator`, description: g.summary },
      ...g.events.map((e) => ({
        path: `/${g.slug}/${e.slug}`,
        title: `${e.seoTitle} | Event Simulator`,
        description: e.summary,
      })),
    ]),
  ];
}
