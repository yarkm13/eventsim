import { Choice } from '../../../components/Choice.tsx';
import { SettingsPanel } from '../../../components/SettingsPanel.tsx';
import { snapParams, type ParamKey, type Params } from './params.ts';
import { PACKS, published } from './rules.ts';

interface Props {
  params: Params;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

const DONE = ['No, some are missing', 'Series 3', 'Series 3 and 4'];

export function ParamsPanel({ params, onChange, onReset }: Props) {
  const pack = PACKS[params.pack]!;
  const fill = (packIndex: number, done: number) => {
    const values = published(packIndex, done);
    onChange('chance', values.chance);
    onChange('bonus', values.bonus);
    return values;
  };
  const choosePack = (index: number) => {
    const { price, direct } = fill(index, params.done);
    onChange('pack', index);
    onChange('price', price);
    onChange('direct', direct);
    onChange('missing', PACKS[index]!.missing);
  };
  const chooseDone = (done: number) => {
    fill(params.pack, done);
    onChange('done', done);
  };

  return (
    <SettingsPanel
      spec={snapParams}
      params={params}
      onChange={onChange}
      onReset={onReset}
      copyClickName="copy-link-snap-packs"
      title="Your position"
      intro="Choose the pack, then enter what you miss in it."
      top={
        <>
          <Choice legend="Pack" options={PACKS.map((p) => p.name)} value={params.pack} onChange={choosePack} />
          {pack.bonus.length > 1 && (
            <Choice
              legend="Have you completed a lower series?"
              options={DONE.slice(0, pack.bonus.length)}
              value={params.done}
              onChange={chooseDone}
            />
          )}
        </>
      }
      fields={['missing', 'want', 'held', 'income']}
      hints={{
        missing:
          pack.missingSource === 'reported'
            ? `This pack holds ${pack.pool}. ${pack.missing} is the whole pool as listed on 27 Dec 2026. Subtract the cards you own.`
            : `This pack holds ${pack.pool}. ${pack.missing} is our placeholder. The card shop in the game shows the pool.`,
        want: 'Cards you would otherwise buy directly',
        income: '4,000 is a player estimate from July 2025 for daily play. 350 a week are the daily free tokens.',
        direct: pack.series === 3 ? 'Our assumption for Series 3' : 'One card, without a pack',
        value: 'In tokens. 0 counts only the cards you want',
        chance: "One more card of the pack's series",
        bonus: 'Average of both bonus rolls',
        seed: 'Same seed, same luck',
      }}
      groups={[
        {
          title: 'Rules',
          fields: ['price', 'direct', 'chance', 'bonus', 'value'],
          note: 'Prices in tokens. Choosing a pack or a completed series fills in the published numbers again.',
        },
        { title: 'Random check', fields: ['players', 'seed'] },
      ]}
    />
  );
}
