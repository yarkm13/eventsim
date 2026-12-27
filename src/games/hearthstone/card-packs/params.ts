import { defineParams, type Values } from '../../../lib/params.ts';
import {
  COMMONS_PER_PACK, CRAFT, DISENCHANT, EPIC_AVERAGE, EPIC_CAP, FIRST_LEGENDARY_CAP, GOLDEN_AVERAGE, LEGENDARY_AVERAGE,
  LEGENDARY_CAP, PACK_DOLLARS, PACK_GOLD, PACKS_PER_WEEK, SET_CARDS,
} from './rules.ts';

export const GOAL_NEXT = 0;
export const GOAL_CARDS = 1;
export const GOAL_LEGENDARIES = 2;
export const GOAL_SET = 3;

const dust = (label: string, fallback: number) => ({ label, min: 0, max: 10_000, fallback });
const golden = (label: string, fallback: number) => ({ label, min: 0, max: 20, fallback, decimals: 1 });

/** The upper limits also keep the longest simulation usable on a phone. */
export const packParams = defineParams(
  {
    // The set and the pack.
    commons: { label: 'Common cards', min: 1, max: 100, fallback: SET_CARDS[0] },
    rares: { label: 'Rare cards', min: 1, max: 80, fallback: SET_CARDS[1] },
    epics: { label: 'Epic cards', min: 1, max: 50, fallback: SET_CARDS[2] },
    legendaries: { label: 'Legendary cards', min: 1, max: 40, fallback: SET_CARDS[3] },
    avgleg: { label: 'Packs with a Legendary, %', min: 1, max: 50, fallback: LEGENDARY_AVERAGE, decimals: 1 },
    capleg: { label: 'Legendary within, packs', min: 2, max: 60, fallback: LEGENDARY_CAP },
    capfirst: { label: 'First Legendary within, packs', min: 2, max: 60, fallback: FIRST_LEGENDARY_CAP },
    avgepic: { label: 'Packs with an Epic, %', min: 1, max: 50, fallback: EPIC_AVERAGE, decimals: 1 },
    capepic: { label: 'Epic within, packs', min: 2, max: 20, fallback: EPIC_CAP },
    perpack: { label: 'Commons per pack, average', min: 1, max: 4, fallback: COMMONS_PER_PACK, decimals: 1 },
    price: { label: 'Price of a pack, gold', min: 1, max: 10_000, fallback: PACK_GOLD },
    dollars: { label: 'Price of a pack, US dollars', min: 0, max: 100, fallback: PACK_DOLLARS, decimals: 2 },
    // Dust.
    craftc: dust('Craft a Common', CRAFT[0]),
    craftr: dust('Craft a Rare', CRAFT[1]),
    crafte: dust('Craft an Epic', CRAFT[2]),
    craftl: dust('Craft a Legendary', CRAFT[3]),
    dustc: dust('Dust from a Common', DISENCHANT[0]),
    dustr: dust('Dust from a Rare', DISENCHANT[1]),
    duste: dust('Dust from an Epic', DISENCHANT[2]),
    dustl: dust('Dust from a Legendary', DISENCHANT[3]),
    goldc: golden('Golden Common, %', GOLDEN_AVERAGE[0]),
    goldr: golden('Golden Rare, %', GOLDEN_AVERAGE[1]),
    golde: golden('Golden Epic, %', GOLDEN_AVERAGE[2]),
    goldl: golden('Golden Legendary, %', GOLDEN_AVERAGE[3]),
    signature: golden('Signature Legendary, %', GOLDEN_AVERAGE[4]),
    // The player.
    goal: { label: 'Goal', min: 0, max: 3, fallback: GOAL_SET },
    found: { label: 'First Legendary of this set found', min: 0, max: 1, fallback: 0 },
    sinceleg: { label: 'Packs since the last Legendary', min: 0, max: 59, fallback: 0 },
    sinceepic: { label: 'Packs since the last Epic', min: 0, max: 19, fallback: 0 },
    ownleg: { label: 'Legendaries owned', min: 0, max: 40, fallback: 0 },
    ownepic: { label: 'Epic copies owned', min: 0, max: 100, fallback: 0 },
    ownrare: { label: 'Rare copies owned', min: 0, max: 160, fallback: 0 },
    owncommon: { label: 'Common copies owned', min: 0, max: 200, fallback: 0 },
    wantleg: { label: 'Legendaries wanted', min: 0, max: 40, fallback: 1 },
    wantepic: { label: 'Epic copies wanted', min: 0, max: 100, fallback: 0 },
    wantrare: { label: 'Rare copies wanted', min: 0, max: 160, fallback: 0 },
    wantcommon: { label: 'Common copies wanted', min: 0, max: 200, fallback: 0 },
    dust: { label: 'Dust saved', min: 0, max: 1_000_000, fallback: 0 },
    gold: { label: 'Gold saved', min: 0, max: 1_000_000, fallback: 0 },
    week: { label: 'Packs per week', min: 0, max: 200, fallback: PACKS_PER_WEEK },
    melt: { label: 'Disenchant cards outside the goal', min: 0, max: 1, fallback: 0 },
    meltgold: { label: 'Disenchant golden and signature cards', min: 0, max: 1, fallback: 1 },
    players: { label: 'Simulated players', min: 500, max: 10_000, fallback: 5000 },
    seed: { label: 'Seed', min: 0, max: 999_999_999, fallback: 1 },
  },
  {
    limits: {
      capfirst: (p) => p.capleg,
      sinceleg: (p) => (p.found ? p.capleg : p.capfirst) - 1,
      sinceepic: (p) => p.capepic - 1,
      ownleg: (p) => p.legendaries,
      ownepic: (p) => 2 * p.epics,
      ownrare: (p) => 2 * p.rares,
      owncommon: (p) => 2 * p.commons,
      wantleg: (p) => p.legendaries - p.ownleg,
      wantepic: (p) => 2 * p.epics - p.ownepic,
      wantrare: (p) => 2 * p.rares - p.ownrare,
      wantcommon: (p) => 2 * p.commons - p.owncommon,
    },
  },
);

export type ParamKey = (typeof packParams.keys)[number];
export type Params = Values<ParamKey>;
