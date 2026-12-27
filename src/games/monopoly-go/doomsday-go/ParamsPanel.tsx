import { Choice } from '../../../components/Choice.tsx';
import { SettingsPanel } from '../../../components/SettingsPanel.tsx';
import { estimateMissing } from './exact.ts';
import { type albumParams, ODDS_PACKS, oddsKeys, type ParamKey, type Params } from './params.ts';
import { ALBUM_DAYS, albumTiers, PACKS, TIERS } from './rules.ts';

interface Props {
  /** Its defaults follow the date, so the page passes it in. */
  spec: typeof albumParams;
  params: Params;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

const packName = (key: string) => PACKS.find((pack) => pack.key === key)!.name;

const packHints = Object.fromEntries(
  PACKS.map(({ key, stickers, guaranteed }) => [
    key,
    stickers === 1 ? '1 sticker' : `${stickers} stickers, one with ${guaranteed} stars`,
  ]),
);

export function ParamsPanel({ spec, params, onChange, onReset }: Props) {
  const fillMissing = (counts: readonly number[]) => TIERS.forEach((t, i) => onChange(t.key, counts[i]!));
  const chooseAlbum = (album: number) => {
    onChange('album', album);
    fillMissing(albumTiers(album));
  };
  const missingHints = Object.fromEntries(TIERS.map((t, i) => [t.key, `of ${albumTiers(params.album)[i]}`]));

  return (
    <SettingsPanel
      spec={spec}
      params={params}
      onChange={onChange}
      onReset={onReset}
      copyClickName="copy-link-doomsday-go"
      title="Your position"
      intro="Already playing? Enter what you still miss and what you usually open."
      fields={['days', 'stars']}
      hints={{
        days: 'Until 27 January 2027. Count today if you have not opened today\u2019s packs yet.',
        stars: 'From duplicates, not used yet',
        trades: 'New regular stickers you get from others',
        wilds: 'In total until the end. Add gold swaps from a Golden Blitz.',
        ...missingHints,
        ...packHints,
        goldshare: 'Our assumption',
        players: 'Fewer if you open many packs',
        seed: 'Same seed, same luck',
      }}
      groups={[
        {
          title: 'Rules: vaults',
          fields: ['v1', 'v1rolls', 'v2', 'v2rolls', 'v2pink', 'v2blue', 'v3', 'v3rolls', 'v3blue', 'v3purple', 'v3swap'],
          note: 'Guides disagree on the number of packs. Correct them here if your game shows something else.',
        },
        ...ODDS_PACKS.map((pack) => ({
          title: `Rules: odds of the ${pack} pack`,
          fields: oddsKeys(pack),
          note: `For each sticker that is not guaranteed, in percent. The rest is 1 star. These are from July 2025: tap the i on the pack in the shop for the current ones.${
            pack === 'purple' ? ' The red and Swap Packs use them too.' : ''
          }`,
        })),
        {
          title: 'Rules: guaranteed stickers',
          fields: ['goldshare'],
          note: 'How often the guaranteed sticker of a blue or purple pack is a gold one. The game does not say.',
        },
        { title: 'Random check', fields: ['players', 'seed'] },
      ]}
    >
      {(field) => (
        <>
          <Choice
            legend="Which album"
            hideLegend
            options={['First album', 'Prestige']}
            value={params.album}
            hint="Switching the album starts it empty."
            onChange={chooseAlbum}
          />

          <div role="group" aria-label="Stickers you still miss">
            <h3>Stickers you still miss</h3>
            <div className="field-grid">{TIERS.map((t) => field(t.key))}</div>
          </div>
          <div className="panel-actions">
            <button type="button" className="button" onClick={() => fillMissing(albumTiers(params.album))}>
              New album
            </button>
            <button
              type="button"
              className="button"
              disabled={params.days >= ALBUM_DAYS}
              onClick={() => fillMissing(estimateMissing(params))}
            >
              Estimate for me
            </button>
          </div>
          <p className="hint">
            The estimate is an average player who opened the packs below since the first day. It ignores trades and vaults.
          </p>

          <div role="group" aria-label="Packs you open per week">
            <h3>Packs you open per week</h3>
            <div className="field-grid">{PACKS.map((pack) => field(pack.key))}</div>
            <p className="hint">
              These counts are our placeholder, not a measured average. Count your own for a few days. {packName('red')} packs
              come from finishing all three weekly Community Chests.
            </p>
          </div>
          <div role="group" aria-label="Help from others">
            <h3>Trades and Wild Stickers</h3>
            <div className="field-grid">
              {field('trades')}
              {field('wilds')}
            </div>
          </div>
        </>
      )}
    </SettingsPanel>
  );
}
