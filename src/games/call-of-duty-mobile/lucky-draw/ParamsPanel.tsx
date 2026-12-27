import { useId } from 'react';
import { SettingsPanel } from '../../../components/SettingsPanel.tsx';
import { num } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';
import { luckyDrawParams, ODDS_KEYS, PRICE_KEYS, WON_KEYS, type ParamKey, type Params } from './params.ts';
import { PRIZES } from './rules.ts';

interface Props {
  params: Params;
  analysis: Analysis;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

export function ParamsPanel({ params, analysis, onChange, onReset }: Props) {
  const id = useId();
  const sum = num(analysis.oddsTotal, 3);
  return (
    <SettingsPanel
      spec={luckyDrawParams}
      params={params}
      onChange={onChange}
      onReset={onReset}
      copyClickName="copy-link-lucky-draw"
      title="Your position"
      intro="Nothing drawn yet? Leave all prizes unticked."
      fields={['budget', 'rate']}
      hints={{
        budget: 'From now on, without what you already paid. 1,000 is only a placeholder.',
        rate: 'Optional. 0 hides money amounts. Take it from the CP pack you would buy.',
        seed: 'Same seed, same luck',
      }}
      groups={[
        {
          title: 'Rules: prices',
          fields: PRICE_KEYS,
          note: 'Prices differ between draws and between players. The defaults are for a legendary draw that starts at 10 CP.',
        },
        {
          title: 'Rules: starting odds',
          fields: ODDS_KEYS,
          note: `Enter the odds shown before the first draw, also for prizes you have already won. They add up to ${sum}%${sum === '100' ? '' : ', so we scale them to 100%'}. The names are only examples of prize types.`,
        },
        { title: 'Random check', fields: ['players', 'seed'] },
      ]}
    >
      <div className="field">
        <label htmlFor={id}>{luckyDrawParams.fields.want.label}</label>
        <select
          id={id}
          className="lucky-draw-select"
          value={params.want}
          onChange={(e) => onChange('want', Number(e.target.value))}
        >
          {PRIZES.map((prize, i) => (
            <option key={prize.name} value={i + 1}>
              {prize.name} ({num(params[ODDS_KEYS[i]!], 3)}%)
            </option>
          ))}
        </select>
      </div>
      <fieldset className="lucky-draw-won">
        <legend>Prizes you already won</legend>
        {WON_KEYS.map((key) => (
          <label key={key}>
            <input type="checkbox" checked={params[key] === 1} onChange={(e) => onChange(key, e.target.checked ? 1 : 0)} />
            {luckyDrawParams.fields[key].label}
          </label>
        ))}
      </fieldset>
    </SettingsPanel>
  );
}
