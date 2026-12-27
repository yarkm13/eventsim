import { Choice } from '../../../components/Choice.tsx';
import { SettingsPanel } from '../../../components/SettingsPanel.tsx';
import { cardSetsParams, MAX_MISSING, type ParamKey, type Params } from './params.ts';
import { LINKS } from './rules.ts';

interface Props {
  params: Params;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

export function ParamsPanel({ params, onChange, onReset }: Props) {
  return (
    <SettingsPanel
      spec={cardSetsParams}
      params={params}
      onChange={onChange}
      onReset={onReset}
      copyClickName="copy-link-card-sets"
      title="Cards you miss"
      intro={`By star level. Count only the ones you want now, such as those of one or two sets, up to ${MAX_MISSING} in total.`}
      fields={[]}
      hints={{
        trades: 'Missing normal cards you expect from friends. We use them where they save the most coins.',
        g5: 'Disputed: 5.95 or 35.87',
        w2: 'From one guide only',
        wg: '0 = not known',
        gg: '0 = not known',
        mg: '0 = not known',
        all1: 'Assumed',
        all2: 'Assumed',
        all3: 'Assumed',
        all4: 'Assumed',
        all5: 'Assumed',
        allGold: 'Assumed',
        seed: 'Same seed, same luck',
      }}
      groups={[
        {
          title: 'Cards in your villages',
          fields: ['all1', 'all2', 'all3', 'all4', 'all5', 'allGold'],
          note: 'How many different cards you can get so far, by star level. 20 each is our placeholder. More cards mean more chests for each one you miss.',
        },
        {
          title: 'Rules',
          fields: ['w1', 'w2', 'w3', 'w4', 'w5', 'wg', 'g1', 'g2', 'g3', 'g4', 'g5', 'gg', 'm1', 'm2', 'm3', 'm4', 'm5', 'mg'],
          note: (
            <>
              Percent of chests with at least one such card. Not confirmed: the figures come from guides of 2022 and 2023.
              Compare them with the{' '}
              <a href={LINKS.official} target="_blank" rel="nofollow noopener">
                official list
              </a>
              . From 99% on, we count one card of that level as guaranteed.
            </>
          ),
        },
        { title: 'Random check', fields: ['players', 'seed'] },
      ]}
    >
      {(field) => (
        <>
          <div className="field-grid">{(['need1', 'need2', 'need3', 'need4', 'need5', 'needGold'] as const).map(field)}</div>
          <h3>Chest prices and coins</h3>
          <p className="hint">In million coins, as your village shows them. Our prices are only examples.</p>
          <div className="field-grid">{(['wooden', 'golden', 'magical', 'coins'] as const).map(field)}</div>
          {field('trades')}
          <Choice
            legend="Card Boom"
            hideLegend
            options={['No Card Boom', 'Card Boom on']}
            value={params.boom}
            onChange={(value) => onChange('boom', value)}
          />
        </>
      )}
    </SettingsPanel>
  );
}
