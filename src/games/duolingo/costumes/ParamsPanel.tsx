import { SettingsPanel } from '../../../components/SettingsPanel.tsx';
import { costumesParams, MAX_TOTAL, totalPieces, type ParamKey, type Params } from './params.ts';

interface Props {
  params: Params;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

export function ParamsPanel({ params, onChange, onReset }: Props) {
  return (
    <SettingsPanel
      spec={costumesParams}
      params={params}
      onChange={onChange}
      onReset={onReset}
      copyClickName="copy-link-costumes"
      title="Your position"
      intro="Already playing? Enter where you are now."
      fields={['owned', 'dupes', 'days']}
      hints={{
        owned: `Different pieces, out of ${totalPieces(params)}`,
        dupes: `Not exchanged yet, 0 to ${params.exchange - 1}`,
        days: 'Days of free pieces still to come. Count today if you have not collected yet. 30 is our placeholder: the real length is not confirmed.',
        seed: 'Same seed, same luck',
      }}
      groups={[
        {
          title: 'Event rules',
          fields: ['costumes', 'pieces', 'daily', 'exchange', 'price', 'bundle', 'bundlePrice', 'prize'],
          note: `Prices and prize in gems. At most ${MAX_TOTAL} pieces in total.`,
        },
        { title: 'Random check', fields: ['players', 'seed'] },
      ]}
    />
  );
}
