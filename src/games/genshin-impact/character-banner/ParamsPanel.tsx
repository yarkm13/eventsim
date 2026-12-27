import { Choice } from '../../../components/Choice.tsx';
import { SettingsPanel } from '../../../components/SettingsPanel.tsx';
import { bannerParams, UNKNOWN, type ParamKey, type Params } from './params.ts';

interface Props {
  params: Params;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

export function ParamsPanel({ params, onChange, onReset }: Props) {
  const streaks = [UNKNOWN, 0, 1, 2, 3].filter((s) => s <= bannerParams.maxOf('streak', params));
  return (
    <SettingsPanel
      spec={bannerParams}
      params={params}
      onChange={onChange}
      onReset={onReset}
      copyClickName="copy-link-character-banner"
      title="Your position"
      intro="The savings are an example. Enter your own."
      fields={['primogems', 'fates', 'since', 'copies', 'days', 'income']}
      hints={{
        primogems: `${params.cost} make one wish`,
        fates: 'One Fate is one wish',
        since: `On character banners, 0 to ${params.hard - 1}. The wish history in the game shows it.`,
        copies: '1 is the character, 7 is every constellation',
        days: 'A banner usually lasts 21 days. Only matters with a daily income.',
        income: 'Daily commissions give 60. Events and the Abyss add more, so average your own.',
        hard: 'Published: 90',
        rate: 'Published: 0.6',
        softFrom: 'Measured by players: 74',
        softStep: 'Measured by players: 6',
        share: 'Published 50, plus the 0.018% base chance of Capturing Radiance',
        shareTwo: 'Our estimate, so that the average is the published 55%',
        price: 'In your currency. 0 means not set.',
        seed: 'Same seed, same luck',
      }}
      groups={[
        {
          title: 'Rules',
          fields: ['rate', 'hard', 'softFrom', 'softStep', 'share', 'shareTwo', 'cost', 'price'],
          note: 'After 3 lost rounds in a row the next open 5-star is always the featured character.',
        },
        { title: 'Random check', fields: ['players', 'seed'] },
      ]}
    >
      <Choice
        legend="Was your last 5-star on a character banner the featured one?"
        options={['Yes, or none yet', 'No, next is guaranteed']}
        value={params.guaranteed}
        onChange={(value) => onChange('guaranteed', value)}
      />
      <Choice
        legend={`Lost rounds in a row${params.guaranteed ? ', before the current one' : ''}`}
        options={streaks.map((value) => ({ value, label: value === UNKNOWN ? 'Not sure' : String(value) }))}
        value={params.streak}
        hint="A round is lost when you get another 5-star first and the featured one second. A win sets this back to 0."
        onChange={(value) => onChange('streak', value)}
      />
    </SettingsPanel>
  );
}
