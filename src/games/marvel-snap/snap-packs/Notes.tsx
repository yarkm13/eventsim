import { Sources, type Source } from '../../../components/Sources.tsx';
import { int, num } from '../../../lib/format.ts';
import { CHECKED, PACKS, published, URLS } from './rules.ts';
import type { Params } from './params.ts';

export function Assumptions() {
  return (
    <section className="block">
      <h2>What we assume</h2>
      <ul>
        <li>
          Every card you miss in a pack is equally likely. The game says the guaranteed card is one you do not own, but not
          that all have the same chance.
        </li>
        <li>
          A bonus card of the pack's series comes from the same pool. A bonus card of another series, credits, boosters and
          cosmetics are not counted, so packs are worth a little more than shown if you use those.
        </li>
        <li>
          The game guarantees a bonus card after a long run without one: the number of bonus rolls times the drop rate has
          to reach 100%. We leave this out because the page does not say when the count restarts. With the published odds it
          adds at most about 3 cards per 100 packs.
        </li>
        <li>
          You can buy the wanted card directly. The shop rotates, so you may have to wait until the card shows up. Pin it
          when it does.
        </li>
        <li>
          Pools stay as they are while you open packs. New cards join the seasonal packs, and older ones move to the
          Collector's Packs. If a card drops to a lower series, it gets cheaper. A guide we read on 27 Dec 2026 says the
          regular series drops are paused.
        </li>
      </ul>
    </section>
  );
}

/** Shows the published numbers of the chosen pack, also when the player has changed the settings. */
export function SnapSources({ params }: { params: Params }) {
  const pack = PACKS[params.pack]!;
  const { price, direct, chance, bonus } = published(params.pack, params.done);
  const items: Source[] = [
    {
      what: `Price of a ${pack.name} pack`,
      value: `${int(price)} tokens`,
      kind: 'official',
      title: 'Snap Packs launch post, April 2025. A player guide of 10 November 2026 lists the same price',
      url: URLS.prices,
      checked: CHECKED,
    },
    pack.series === 3
      ? {
          what: 'Price of a Series 3 card without a pack',
          value: `${int(direct)} tokens`,
          kind: 'assumed',
          title:
            'The game adds this amount when you buy a variant of a Series 3 card you do not own. We found no price for the card alone',
          url: URLS.odds,
          checked: CHECKED,
        }
      : {
          what: `Price of a Series ${pack.series} card without a pack`,
          value: `${int(direct)} tokens`,
          kind: 'official',
          title: 'Snap Packs launch post, April 2025. A player guide of 10 November 2026 lists the same price',
          url: URLS.prices,
          checked: CHECKED,
        },
    {
      what: `One more Series ${pack.series} card, per bonus roll`,
      value: `${num(chance, 2)}%`,
      kind: 'official',
      title: 'Snap Packs Details and Drop Rates, for your completed series. The page has no date',
      url: URLS.odds,
      checked: CHECKED,
    },
    {
      what: 'Bonus tokens per pack, on average',
      value: num(bonus, 1),
      kind: 'official',
      title: 'Worked out from the token prizes in the same drop tables, for both bonus rolls',
      url: URLS.odds,
      checked: CHECKED,
    },
    {
      what: 'Bonus cards come from the same pool as the pack',
      kind: 'reported',
      title: 'SnapComplete, a player site. The game does not state it',
      url: URLS.bonusPool,
      checked: CHECKED,
    },
    pack.missingSource === 'reported'
      ? {
          what: `Cards in the ${pack.name} pack`,
          value: int(pack.missing),
          kind: 'reported',
          title: 'Counted from the list on Snap.fan. The pool changes with every new card',
          url: URLS.pools,
          checked: CHECKED,
        }
      : {
          what: 'Cards you miss in this pack',
          value: int(pack.missing),
          kind: 'assumed',
          title: 'Our placeholder, because it depends on your collection',
        },
    {
      what: 'Tokens per week',
      value: '4,000',
      kind: 'reported',
      title: 'Estimate on Snap.fan from July 2025 for someone who plays every day. It may be out of date',
      url: URLS.income,
      checked: CHECKED,
    },
    {
      what: 'Free tokens included in that',
      value: '50 a day, 3,000 per 120 collection levels',
      kind: 'official',
      title: 'Snap Packs launch post, April 2025',
      url: URLS.prices,
      checked: CHECKED,
    },
    {
      what: 'Equal chances for all missing cards',
      kind: 'assumed',
      title: 'Not published. If the game prefers some cards, the pack results change',
    },
  ];
  return <Sources items={items} />;
}
