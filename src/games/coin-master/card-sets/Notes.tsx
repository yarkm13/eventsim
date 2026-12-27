import { DataTable } from '../../../components/DataTable.tsx';
import { Sources, type Source } from '../../../components/Sources.tsx';
import type { Analysis } from './analysis.ts';
import { tierName } from './format.ts';
import { CHECKED, CHESTS, EXAMPLE_AVAILABLE, GOLD, LINKS } from './rules.ts';

export function Assumptions({ analysis: a }: { analysis: Analysis }) {
  const perChest = (tier: number) =>
    a.chests.map((c) => c.pack.reduce((sum, s) => sum + s.draws * s.chances[tier]!, 0).toFixed(2));
  return (
    <section className="block">
      <h2>What we assume</h2>
      <p>
        The game publishes its current odds on its{' '}
        <a href={LINKS.official} target="_blank" rel="nofollow noopener">
          Item Probabilities page
        </a>
        . We could not read that page, so nothing here is confirmed by the publisher. If it shows other figures, enter them
        under Rules.
      </p>
      <ul>
        <li>
          The listed odds are the chance of at least one such card in a chest, not the chance per card: they add up to far
          more than 100%. The guides do not say so themselves.
        </li>
        <li>
          Where a star level is listed at 99% or more, one card of that level is guaranteed. The other cards are drawn
          independently, with chances that lead back to the listed odds.
        </li>
        <li>
          With our default odds, the wooden chest's figures add up to slightly more than its 2 cards allow, so we scale them down by
          about 8%. What is left over in the other two chests is shared evenly by the guaranteed star levels.
        </li>
        <li>All cards of one star level that your villages offer are equally likely.</li>
        <li>The extra cards of Card Boom have the same odds as the cards that are not guaranteed.</li>
        <li>
          Duplicates are worth nothing here. The game lets you swap them for chests, so the real cost is somewhat lower.
          Spins, pet XP and set rewards are not counted either.
        </li>
      </ul>
      <DataTable
        summary="Show what this gives per chest"
        caption="Average number of cards in one chest"
        head={['Average cards', ...a.chests.map((c) => c.name)]}
        rows={() => a.available.map((_, tier) => [tier === GOLD ? 'Gold' : tierName(tier), ...perChest(tier)])}
      />
    </section>
  );
}

const list = (chest: number, stars: readonly number[]) =>
  stars.map((s) => `${CHESTS[chest]!.odds[s - 1]}% (${s}-star)`).join(', ');

const ITEMS: Source[] = [
  {
    kind: 'reported',
    what: 'Odds of the wooden chest',
    value: list(0, [1, 2, 3, 4, 5]),
    title: 'Gamer Tweak, updated June 2023. A 2022 guide repeats all but the 2-star figure',
    url: LINKS.odds2023,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Odds of the golden chest, 1 to 4 stars',
    value: list(1, [1, 2, 3, 4]),
    title: 'Gamer Tweak, updated June 2023',
    url: LINKS.odds2023,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Odds of the golden chest, 5 stars. The 2023 guide says 35.87%, the same as for 4 stars, which looks like a slip',
    value: `${CHESTS[1].odds[4]}%`,
    title: 'Gemwire, September 2022',
    url: LINKS.odds2022,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Odds of the magical chest',
    value: list(2, [1, 2, 3, 4, 5]),
    title: 'Gamer Tweak, updated June 2023, and the same in a 2022 guide',
    url: LINKS.odds2023,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Cards in a wooden, golden and magical chest',
    value: '2, 4 and 8',
    title: 'Techlomedia, June 2025',
    url: LINKS.cards,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Card Boom',
    value: '3, 6 and 12 cards',
    title: 'GameWave, in French, undated',
    url: LINKS.boom,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Cards in a set',
    value: '9',
    title: 'Pocket Gamer, January 2023',
    url: LINKS.setSize,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Gold cards can be traded only during Gold Card Trade events',
    title: 'Levvvel. Another guide says they cannot be traded at all',
    url: LINKS.gold,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'A Joker replaces any one card, gold ones included. These three chests contain none',
    title: 'Levvvel',
    url: LINKS.joker,
    checked: CHECKED,
  },
  {
    kind: 'reported',
    what: 'Duplicates can be swapped for chests',
    title: 'Simple Game Guide, December 2021',
    url: LINKS.duplicates,
    checked: CHECKED,
  },
  {
    kind: 'assumed',
    what: 'Chest prices',
    value: '1, 2 and 4 million coins',
    title: 'We found no price list. These examples make every card cost the same; read the real prices in your village',
  },
  {
    kind: 'assumed',
    what: 'Different cards per star level',
    value: `${EXAMPLE_AVAILABLE} each`,
    title: 'We found no count by star level, and it grows with your village',
  },
  {
    kind: 'assumed',
    what: 'Odds of gold cards',
    value: 'not known',
    title: 'We found no figure we trust, so they are 0 until you enter them',
  },
];

export const NumberSources = () => <Sources items={ITEMS} />;
