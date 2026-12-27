import { Sources, type Source } from '../../../components/Sources.tsx';
import { CHECKED, FITTED, URLS } from './rules.ts';

const OFFICIAL = 'HoYoverse, wish rules of the version 7.3 character banner';

const SOURCES: Source[] = [
  { what: 'Chance of a 5-star on a normal wish', value: '0.6%', kind: 'official', title: OFFICIAL, url: URLS.official, checked: CHECKED },
  { what: 'A 5-star is certain within', value: '90 wishes', kind: 'official', title: OFFICIAL, url: URLS.official, checked: CHECKED },
  { what: '5-stars per wish on average, guarantee included', value: '1.6%', kind: 'official', title: OFFICIAL, url: URLS.official, checked: CHECKED },
  { what: 'An open 5-star is the featured character on average', value: '55%', kind: 'official', title: OFFICIAL, url: URLS.official, checked: CHECKED },
  { what: 'After another 5-star, the next one is the featured character', value: '100%', kind: 'official', title: OFFICIAL, url: URLS.official, checked: CHECKED },
  { what: 'After 3 lost rounds in a row, the next open 5-star is the featured character', value: '100%', kind: 'official', title: 'Genshin Impact Official, Capturing Radiance', url: URLS.radiance, checked: CHECKED },
  { what: 'Rise before the guarantee', value: '6 points per wish from wish 74', kind: 'reported', title: 'HoYoLAB post on about 25 million wishes collected by players. From June 2021, so it is old', url: URLS.curve, checked: CHECKED },
  { what: 'Chance after 0 or 1 lost rounds', value: `${FITTED.share}%`, kind: 'assumed', title: 'We combine two published numbers, 50% and the 0.018% base chance of Capturing Radiance' },
  { what: 'Chance after 2 lost rounds', value: `${FITTED.shareAfterTwo}%`, kind: 'assumed', title: 'Not published. Set so that the average is the published 55%' },
  { what: 'Capturing Radiance is rare after 0 or 1 lost rounds and more likely after 2', kind: 'reported', title: 'HoYoLAB player post, without numbers', url: URLS.streak, checked: CHECKED },
  { what: 'Both character banners share one counter', kind: 'official', title: OFFICIAL, url: URLS.official, checked: CHECKED },
  { what: 'The counter carries over to the next character banner', kind: 'reported', title: 'HoYoLAB player guide, July 2025', url: URLS.carryOver, checked: CHECKED },
  { what: 'Price of a wish', value: '160 Primogems', kind: 'reported', title: 'All Things How, version 7.3 Primogems', url: URLS.income, checked: CHECKED },
  { what: 'Daily commissions, shown as a hint', value: '60 Primogems a day', kind: 'reported', title: 'All Things How, version 7.3 Primogems', url: URLS.income, checked: CHECKED },
  { what: 'Usual length of a banner', value: '21 days', kind: 'official', title: 'Genshin Impact Official, a banner of June 2026. Others can differ', url: URLS.phase, checked: CHECKED },
  { what: 'Savings of 14,400 Primogems and no daily income', kind: 'assumed', title: 'An example. Enter your own' },
];

export function Background() {
  return (
    <>
      <section className="block">
        <h2>What we assume</h2>
        <ul>
          <li>You stop as soon as you have the copies you want.</li>
          <li>
            HoYoverse does not publish the chance for each number of lost rounds, only the average and the certain case.
            If you choose "Not sure", you get the published average of 55%.
          </li>
          <li>A won round sets the lost rounds back to 0.</li>
          <li>
            Wishes also return some Starglitter, which the shop exchanges for Fates. We leave it out, so your real number
            of wishes can be a little higher.
          </li>
          <li>Featured 4-star characters and the weapon banner are not covered. The weapon banner has its own counter.</li>
        </ul>
      </section>
      <Sources items={SOURCES} />
    </>
  );
}
