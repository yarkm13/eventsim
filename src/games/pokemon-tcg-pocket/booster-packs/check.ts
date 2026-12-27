// The slow part of the page: the exact collection results, and the random check of everything.

import { compareChance, compareMean, type Comparison } from '../../../lib/compare.ts';
import { dec, int } from '../../../lib/format.ts';
import { analyseCollection, type Collection } from './collect.ts';
import type { Params } from './params.ts';
import { analyseRace } from './race.ts';
import { simulate } from './simulate.ts';

export interface Checked {
  collection: Collection;
  comparison: Comparison[];
}

export function analyseWithCheck(p: Params): Checked {
  const collection = analyseCollection(p);
  const race = analyseRace(p);
  const checkAt = Math.min(collection.median ?? 600, 600, collection.withPoints.length - 1);
  const s = simulate(p, checkAt);
  const after = `after ${int(checkAt)} packs`;
  return {
    collection,
    comparison: [
      compareChance(`Has the card by day ${int(p.days)}`, race.byEnd, s.byEnd, s.players),
      compareChance('Pulled before the points were enough', race.luckyFirst, s.luckyFirst, s.players),
      compareMean('Average packs until the card', race.mean, s.meanPacks, {
        sd: race.sd,
        extreme: race.guarantee,
        players: s.players,
        format: dec,
      }),
      compareChance(`Collection complete ${after}, with points`, collection.withPoints[checkAt]!, s.withPoints, s.collectors),
      compareChance(`Collection complete ${after}, by luck alone`, collection.luckOnly[checkAt]!, s.luckOnly, s.collectors),
    ],
  };
}

