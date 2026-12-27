import type { Source } from '../../../components/Sources.tsx';
import { int, num } from '../../../lib/format.ts';
import { CHECKED, PACK, POINTS_CAP, RARITIES, SET_NAME, URLS } from './rules.ts';

const checked = CHECKED;
const each = (value: (r: (typeof RARITIES)[number]) => string) =>
  RARITIES.map((r) => `${r.name} ${value(r)}`).join(', ');
const slot = (key: 'fourth' | 'fifth') =>
  RARITIES.filter((r) => r[key] > 0).map((r) => `${r.name} ${num(r[key], 3)}%`).join(', ');

export const SOURCES: Source[] = [
  { kind: 'official', what: 'Free packs per day', value: String(PACK.perDay), title: 'Official site', url: URLS.official, checked },
  {
    kind: 'reported',
    what: 'Points per pack, and the prices of diamond, star and crown cards',
    value: `${PACK.points} per pack; ${RARITIES.filter((r) => !r.id.startsWith('w')).map((r) => `${r.name} ${int(r.price)}`).join(', ')}`,
    title: 'Serebii, booster packs',
    url: URLS.serebii,
    checked,
  },
  {
    kind: 'reported',
    what: 'Prices of shiny cards',
    value: RARITIES.filter((r) => r.id.startsWith('w')).map((r) => `${r.name} ${int(r.price)}`).join(', '),
    title: 'PocketCards.net; Dexerto has the same price for 2 shiny stars',
    url: URLS.rates,
    checked,
  },
  { kind: 'reported', what: 'Fourth card', value: slot('fourth'), title: 'PocketCards.net, pull rates of December 2026', url: URLS.rates, checked },
  { kind: 'reported', what: 'Fifth card', value: slot('fifth'), title: 'PocketCards.net, pull rates of December 2026', url: URLS.rates, checked },
  {
    kind: 'reported',
    what: 'Sixth card',
    value: `in ${num(PACK.bonus, 3)}% of packs, always shiny; ${num(PACK.bonusTwo, 3)}% of them have 2 shiny stars`,
    title: 'PocketCards.net. The second figure differs between expansions (about 25% was reported for Mega Shine), and we found none for the newest one',
    url: URLS.rates,
    checked,
  },
  {
    kind: 'reported',
    what: 'Rare pack',
    value: `${num(PACK.rare, 3)}%, every card equally likely`,
    title: 'Serebii, booster packs',
    url: URLS.serebii,
    checked,
  },
  {
    kind: 'reported',
    what: `Cards in the ${SET_NAME} pack`,
    value: each((r) => String(r.cards)),
    title: 'PocketCards.net, card list of the expansion of December 2026',
    url: URLS.set,
    checked,
  },
  {
    kind: 'reported',
    what: 'Points only buy cards of the expansion they came from',
    title: 'Retro Dodo, quoting the official site in December 2024; TechTimes said in July 2026 that this has not changed',
    url: URLS.officialPoints,
    checked,
  },
  {
    kind: 'reported',
    what: 'Most points you can hold',
    value: `${int(POINTS_CAP)}, then no more packs until you spend some`,
    title: 'WIN.gg, from player reports of January 2025. Old, and we found nothing newer',
    url: URLS.cap,
    checked,
  },
  {
    kind: 'reported',
    what: 'Opening a pack early',
    value: `${PACK.hourglasses} hourglasses or ${PACK.gold} Poké Gold`,
    title: 'Serebii: an hourglass takes 1 hour off the 12-hour wait, a Poké Gold 2 hours',
    url: URLS.serebii,
    checked,
  },
  {
    kind: 'reported',
    what: 'Price of 100 Poké Gold',
    value: `$${PACK.goldPrice}`,
    title: 'Serebii, shop. Prices in the US, without bonus gold',
    url: URLS.shop,
    checked,
  },
  {
    kind: 'reported',
    what: 'Shinedust for a trade',
    value: RARITIES.map((r) => `${r.name} ${r.shinedust === null ? 'not possible' : int(r.shinedust)}`).join(', '),
    title: 'Serebii, trades. Its text and its table disagree on cards above 1 star; we use the table',
    url: URLS.trades,
    checked,
  },
  {
    kind: 'reported',
    what: 'Guarantee of a 4-diamond card or better after unlucky packs, since July 2026',
    value: 'not included',
    title: 'TechTimes. The game has not said how many packs it takes',
    url: URLS.pity,
    checked,
  },
  { kind: 'assumed', what: 'Days you will keep opening', value: '30', title: 'A placeholder. Enter your own plan' },
];
