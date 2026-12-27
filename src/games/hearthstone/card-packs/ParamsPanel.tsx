import { Choice } from '../../../components/Choice.tsx';
import { SettingsPanel } from '../../../components/SettingsPanel.tsx';
import { int } from '../../../lib/format.ts';
import { GOAL_CARDS, GOAL_LEGENDARIES, GOAL_NEXT, GOAL_SET, packParams, type ParamKey, type Params } from './params.ts';

interface Props {
  params: Params;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

const GOALS = [
  { value: GOAL_SET, label: 'Full set' },
  { value: GOAL_LEGENDARIES, label: 'All Legendaries' },
  { value: GOAL_CARDS, label: 'Cards I choose' },
  { value: GOAL_NEXT, label: 'Next Legendary' },
];
const WANTED = ['wantleg', 'wantepic', 'wantrare', 'wantcommon'] as const;

export function ParamsPanel({ params, onChange, onReset }: Props) {
  return (
    <SettingsPanel
      spec={packParams}
      params={params}
      onChange={onChange}
      onReset={onReset}
      copyClickName="copy-link-card-packs"
      title="Your position"
      intro="For one card set. Guarantees and repeats are counted for each set separately."
      fields={['sinceleg', 'sinceepic', 'ownleg', 'ownepic', 'ownrare', 'owncommon', 'dust', 'gold', 'week']}
      hints={{
        sinceleg: params.found
          ? `Packs of this set, 0 to ${params.capleg - 1}`
          : `Or all packs of this set opened so far, if none had a Legendary. 0 to ${params.capfirst - 1}`,
        sinceepic: `Packs of this set, 0 to ${params.capepic - 1}`,
        ownleg: `Different ones from packs, out of ${params.legendaries}`,
        ownepic: `Count up to 2 of each card, ${2 * params.epics} in total`,
        ownrare: `Count up to 2 of each card, ${2 * params.rares} in total`,
        owncommon: `Count up to 2 of each card, ${2 * params.commons} in total`,
        dust: 'Arcane Dust you are ready to spend on this goal',
        gold: `Add ${int(params.price)} for each pack you hold unopened`,
        week: 'Our placeholder is 5. Enter your own pace',
      }}
      groups={[
        {
          title: 'Rules: cards in the set',
          fields: ['commons', 'rares', 'epics', 'legendaries'],
          note: 'Different cards that come from packs. The defaults are for Reign of the Black Empire (October 2026). Change them for another set, or when new cards join its packs.',
        },
        {
          title: 'Rules: odds and prices',
          fields: ['avgleg', 'capleg', 'capfirst', 'avgepic', 'capepic', 'perpack', 'price', 'dollars'],
          note: 'The percentages are averages that already include the guarantee. An average lower than the guarantee alone gives has no effect.',
        },
        {
          title: 'Rules: dust',
          fields: ['craftc', 'craftr', 'crafte', 'craftl', 'dustc', 'dustr', 'duste', 'dustl', 'goldc', 'goldr', 'golde', 'goldl', 'signature'],
          note: 'The percentages are packs that hold such a card. Golden cards give 50, 100, 400 or 1,600 dust by rarity, signature Legendaries 1,600.',
        },
        { title: 'Random check', fields: ['players', 'seed'] },
      ]}
    >
      {(field) => (
        <>
          <Choice
            legend="First Legendary of this set"
            value={params.found}
            options={[
              { value: 0, label: 'Not yet' },
              { value: 1, label: 'Found' },
            ]}
            hint="From a pack of this set. The first one comes sooner."
            onChange={(v) => onChange('found', v)}
          />
          <Choice legend="Your goal" value={params.goal} options={GOALS} onChange={(v) => onChange('goal', v)} />
          {params.goal === GOAL_CARDS && <div className="field-grid">{WANTED.map(field)}</div>}
          {(params.goal === GOAL_CARDS || params.goal === GOAL_LEGENDARIES) && (
            <Choice
              legend="New cards outside your goal"
              value={params.melt}
              options={[
                { value: 0, label: 'Keep' },
                { value: 1, label: 'Disenchant' },
              ]}
              hint="Spare copies always become dust."
              onChange={(v) => onChange('melt', v)}
            />
          )}
          {params.goal !== GOAL_NEXT && (
            <Choice
              legend="Golden and signature cards"
              value={params.meltgold}
              options={[
                { value: 0, label: 'Keep' },
                { value: 1, label: 'Disenchant' },
              ]}
              hint="With the default values, a golden card gives at least the dust to craft its normal version."
              onChange={(v) => onChange('meltgold', v)}
            />
          )}
        </>
      )}
    </SettingsPanel>
  );
}
