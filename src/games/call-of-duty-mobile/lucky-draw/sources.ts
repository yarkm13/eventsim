import type { Source } from '../../../components/Sources.tsx';

const checked = '2026-12-27';

export const SOURCES: Source[] = [
  {
    kind: 'reported',
    what: 'Starting odds of the ten prizes',
    value: '0.08% for the top prize up to 29%',
    title: 'GuruGamer, The Order Draw, May 2021. An old draw: check the odds shown in the game for yours',
    url: 'https://gurugamer.com/mobile-games/cod-mobile-the-order-draw-guide-17018',
    checked,
  },
  {
    kind: 'reported',
    what: 'The same ten percentages in another draw',
    title: 'GINX, Ignition Point Draw, page last updated in July 2024',
    url: 'https://www.ginx.tv/en/cod-mobile-ignition-point-draw-get-helicopter-direct-fire-support-blackjack-and-more',
    checked,
  },
  {
    kind: 'reported',
    what: 'Prices of the ten draws, when the first costs 10 CP',
    value: '10 to 1,800 CP, 4,950 in total',
    title: 'Alejandrawr blog, November 2026. Not confirmed by the publisher',
    url: 'https://alejandrawr.ph/blog/codm-draw-cost/',
    checked,
  },
  {
    kind: 'reported',
    what: 'Whole-draw totals for a first draw of 10, 20 or 30 CP',
    value: '4,950 to 14,730 CP',
    title: 'Gfinity, May 2025',
    url: 'https://www.gfinityesports.com/article/cod-mobile-season-4-best-lucky-draws',
    checked,
  },
  {
    kind: 'reported',
    what: 'Similar totals, and lower ones for simpler legendary weapons',
    value: '4,550 CP from a first draw of 10',
    title: 'India Today Gaming, October 2024',
    url: 'https://www.indiatodaygaming.com/guide/call-of-duty/story/how-much-cp-do-you-really-need-for-every-draw-type-in-cod-mobile-explained-in-details-5584',
    checked,
  },
  {
    kind: 'reported',
    what: 'A won prize leaves the pool, the chances of the rest rise, and the tenth draw gives the last prize',
    title: 'Alejandrawr blog, November 2026',
    url: 'https://alejandrawr.ph/blog/codm-draw-cost/',
    checked,
  },
  {
    kind: 'assumed',
    what: 'How much the chances rise',
    value: 'in proportion to the starting odds',
    title: 'The usual reading of the rule. We found no exact formula',
  },
  {
    kind: 'assumed',
    what: 'Your budget',
    value: '1,000 CP',
    title: 'Only a placeholder. Enter your own',
  },
];
