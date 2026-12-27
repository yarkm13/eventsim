import { Choice } from '../../../components/Choice.tsx';
import { SettingsPanel } from '../../../components/SettingsPanel.tsx';
import { int } from '../../../lib/format.ts';
import { packParams, UPPER, type ParamKey, type Params } from './params.ts';
import { POINTS_CAP, RARITIES, SET_NAME } from './rules.ts';

interface Props {
  params: Params;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

const all = <P extends string>(prefix: P) => RARITIES.map((r) => `${prefix}_${r.id}` as const);

export function ParamsPanel({ params, onChange, onReset }: Props) {
  const cards = `n_${RARITIES[params.want]!.id}` as const;
  return (
    <SettingsPanel
      spec={packParams}
      params={params}
      onChange={onChange}
      onReset={onReset}
      copyClickName="copy-link-booster-packs"
      title="Your position"
      intro="Pick the rarity of the card you want, then enter what you have."
      top={
        <>
          <Choice
            legend="The card you want has"
            options={RARITIES.map((r) => r.name)}
            value={params.want}
            onChange={(i) => onChange('want', i)}
          />
          <Choice
            legend="Copies you still need"
            options={['1', '2']}
            value={params.copies - 1}
            onChange={(i) => onChange('copies', i + 1)}
          />
        </>
      }
      fields={[cards, 'held', 'perday', 'days', 'glasses']}
      hints={{
        [cards]: `${params[cards] === packParams.defaults[cards] ? `As in ${SET_NAME}. ` : ''}For another pack, count them under "Offering rates" in the game.`,
        held: `Of this expansion only, 0 to ${int(POINTS_CAP)}`,
        perday: '2 are free, 3 with the paid pass',
        days: '30 is our placeholder',
        glasses: `${params.glasspack} open one pack at once`,
        bonus: 'Always a shiny card. Use 0 for expansions before October 2025',
        bonus2: 'Differs between expansions',
        points: 'Same for every pack',
        rare: 'Five cards of 1 star or better',
        seed: 'Same seed, same luck',
      }}
      groups={[
        {
          title: 'Rules: odds',
          fields: [
            ...UPPER.map((id) => `c4_${id}` as const),
            ...UPPER.map((id) => `c5_${id}` as const),
            'rare',
            'bonus',
            'bonus2',
          ],
          note: 'Cards 1 to 3 always have 1 diamond. Whatever is left for cards 4 and 5 goes to 2 diamonds.',
        },
        {
          title: 'Rules: points and packs',
          fields: ['points', ...all('pts'), 'glasspack', 'goldpack', 'goldusd'],
          note: 'Taxes and regional prices are not included.',
        },
        { title: 'Rules: cards in the pack', fields: all('n').filter((key) => key !== cards), note: `Set for ${SET_NAME}.` },
        { title: 'Cards you already own', fields: all('own'), note: 'Only used for the collection goal.' },
        { title: 'Random check', fields: ['players', 'seed'] },
      ]}
    />
  );
}
