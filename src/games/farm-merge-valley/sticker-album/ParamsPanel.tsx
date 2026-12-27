import { Choice } from '../../../components/Choice.tsx';
import { SettingsPanel } from '../../../components/SettingsPanel.tsx';
import { int } from '../../../lib/format.ts';
import { albumParams, MAX_PACKS, type ParamKey, type Params } from './params.ts';
import { ALBUM } from './rules.ts';

interface Props {
  params: Params;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

export function ParamsPanel({ params, onChange, onReset }: Props) {
  const inAlbum = params.size1 + params.size2 + params.size3 + params.size4 + params.size5;
  const outOf = (size: number) => `Out of ${size}`;
  return (
    <SettingsPanel
      spec={albumParams}
      params={params}
      onChange={onChange}
      onReset={onReset}
      copyClickName="copy-link-sticker-album"
      title="Your position"
      intro="Count the gaps in your album. It shows the stars of stickers you do not own yet."
      fields={['missing1', 'missing2', 'missing3', 'missing4', 'missing5', 'stars', 'days', 'enter', 'entrants']}
      hints={{
        missing1: outOf(params.size1),
        missing2: outOf(params.size2),
        missing3: outOf(params.size3),
        missing4: outOf(params.size4),
        missing5: outOf(params.size5),
        stars: 'Shown in the Star Vault',
        days: 'Days of packs still to come. The album shows the time left. A new one lasts 50 days.',
        enter: 'Raffles by other players. You enter those for stickers you miss. 5 is our placeholder.',
        entrants: 'You included. 50 is our placeholder: look at a few raffle posts.',
        boost: 'Stars for starting a raffle, times the normal ones',
        from: 'The game offers 4 and 5 stars',
        seed: 'Same seed, same luck',
      }}
      groups={[
        {
          title: 'Packs you get per week',
          fields: ['pack1', 'pack2', 'pack3', 'pack4', 'pack5'],
          note: `From daily challenges, daily rewards and events. Our placeholders: count yours for a few days. At most ${MAX_PACKS} in total.`,
        },
        {
          title: 'Rules: vaults and stars',
          fields: ['price1', 'price2', 'price3', 'price4', 'price5', 'dupe1', 'dupe2', 'dupe3', 'dupe4', 'dupe5', 'boost', 'from'],
          note: 'Prices and stars per duplicate are assumptions. Your game shows the real ones.',
        },
        {
          title: 'Rules: album and packs',
          fields: [
            'size1', 'size2', 'size3', 'size4', 'size5',
            'cards1', 'cards2', 'cards3', 'cards4', 'cards5',
            'odds1', 'odds2', 'odds3', 'odds4', 'odds5',
          ],
          note: `${int(inAlbum)} stickers in total; the real album has ${ALBUM}. How they split into levels is an assumption. So are the weights, which set the level of every sticker in a pack that is not the guaranteed one.`,
        },
        { title: 'Random play', fields: ['players', 'seed'] },
      ]}
    >
      <Choice
        legend="Raffle a duplicate every day you can"
        options={[
          { value: 1, label: 'Yes' },
          { value: 0, label: 'No' },
        ]}
        value={params.raffle}
        onChange={(value) => onChange('raffle', value)}
      />
    </SettingsPanel>
  );
}
