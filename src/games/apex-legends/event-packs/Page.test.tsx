import { expect, it } from 'vitest';
import { renderPage } from '../../renderPage.tsx';
import Page from './Page.tsx';

const all = 'epicOwned=60&legendaryOwned=60&iconicOwned=60&mythicOwned=60';

it.each([
  ['', 'nearly the whole set: up to 35 packs and 24,500 Apex Coins'],
  ['?want=1', 'about 19 packs and 13,486 Apex Coins on average'],
  ['?want=1&direct=1800', 'The store price of 1,800 is below'],
  [`?${all}`, 'You own every event item'],
  ['?mythicOwned=1', 'already own every Mythic item'],
  ['?mythics=0', 'This event has no Mythic item'],
  ['?free=60', 'without spending'],
  ['?budget=0', 'does not pay for a pack'],
  ['?epics=1&legendaries=0&iconics=0&mythics=0&want=0', 'Your next event pack holds the Epic item'],
  ['?shardPacks=499', 'Your next pack has them'],
  ['?epics=15&legendaries=15&iconics=15&mythics=15&epicRate=0.01&legendaryRate=0.01&iconicRate=50&mythicRate=0.01', 'used as proportions'],
  ['?price=100000&budget=1000000&cheapPacks=60&cheapPrice=0&direct=1000000&shardRate=100&shardLimit=1000', 'without spending'],
  ['?shardRate=0&shardLimit=1&shardPacks=999&apexPrice=0&price=0', 'without spending'],
])('event packs %s', (search, text) => {
  const html = renderPage('apex-legends/event-packs', Page, search);
  expect(html).toContain(text);
  expect(html).not.toMatch(/NaN|Infinity|undefined/);
});
