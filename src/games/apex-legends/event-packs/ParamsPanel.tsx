import { Choice } from '../../../components/Choice.tsx';
import { SettingsPanel } from '../../../components/SettingsPanel.tsx';
import { num } from '../../../lib/format.ts';
import { MAX_ITEMS, packParams, raritiesOf, type ParamKey, type Params } from './params.ts';

interface Props {
  params: Params;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

export function ParamsPanel({ params, onChange, onReset }: Props) {
  const rarities = raritiesOf(params);
  const sum = rarities.reduce((s, r) => s + (r.items > 0 ? r.rate : 0), 0);
  const outOf = (i: number) => `Out of ${rarities[i]!.items}`;
  return (
    <SettingsPanel
      spec={packParams}
      params={params}
      onChange={onChange}
      onReset={onReset}
      copyClickName="copy-link-event-packs"
      title="Your position"
      intro="Preset: the Godzilla event of November 2026. For another event, enter its table under Rules."
      fields={['epicOwned', 'legendaryOwned', 'iconicOwned', 'mythicOwned', 'free', 'budget', 'price']}
      hints={{
        epicOwned: outOf(0),
        legendaryOwned: outOf(1),
        iconicOwned: outOf(2),
        mythicOwned: outOf(3),
        free: 'For example from the event pass',
        budget: 'The most you would spend. 7,000 is our placeholder.',
        price: 'EA lists 700 for Collection Event Packs. We assume it for other events, so check your store.',
        cheapPacks: 'Event items. 0 means every pack costs the same.',
        cheapPrice: 'Used only until you own that many',
        direct: '0 means it is not sold on its own',
        shardPacks: 'Event packs do not count',
        seed: 'Same seed, same luck',
      }}
      groups={[
        { title: 'Other prices', fields: ['direct', 'cheapPacks', 'cheapPrice'], note: 'In Apex Coins. Some events sold the first packs for less.' },
        {
          title: 'Rules',
          fields: ['epics', 'epicRate', 'legendaries', 'legendaryRate', 'iconics', 'iconicRate', 'mythics', 'mythicRate'],
          note: `Items in the event and the chance of each rarity. At most ${MAX_ITEMS} items in total. ${
            Math.abs(sum - 100) < 0.05 ? '' : `Your chances add up to ${num(sum, 2)}%, so they are used as proportions.`
          }`,
        },
        { title: 'Heirloom Shards', fields: ['shardPacks', 'shardRate', 'shardLimit', 'apexPrice'], note: 'For standard Apex Packs only.' },
        { title: 'Random check', fields: ['players', 'seed'] },
      ]}
    >
      <Choice
        legend="Rarity of the item you want"
        options={rarities.map((r) => r.name)}
        value={params.want}
        onChange={(i) => onChange('want', i)}
      />
    </SettingsPanel>
  );
}
