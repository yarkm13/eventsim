import { dec, int, pct, plural } from '../../../lib/format.ts';
import { simulatedPct } from '../../../lib/simulated.ts';
import { chooseVault } from './advice.ts';
import type { Analysis } from './exact.ts';
import { PACKS, ROLLOVER, TIERS } from './rules.ts';
import type { PlanName, SimResult } from './simulate.ts';

/** What is missing level by level, and what the player's own packs do about it. */
export function TierTable({ analysis: a }: { analysis: Analysis }) {
  return (
    <section className="block">
      <h2>Which stickers hold you back</h2>
      <p>What your own packs bring by the last day, calculated without vaults, trades and Wild Stickers.</p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Outlook by sticker level">
        <table>
          <thead>
            <tr>
              <th scope="col">Level</th>
              <th scope="col">Missing now</th>
              <th scope="col">Any given one arrives</th>
              <th scope="col">Missing at the end</th>
              <th scope="col">All of them</th>
            </tr>
          </thead>
          <tbody>
            {a.tiers
              .filter((t) => t.missing > 0)
              .map((t) => (
                <tr key={t.tier}>
                  <th scope="row">
                    {TIERS[t.tier]!.name}
                    {t === a.bottleneck && ' (hardest)'}
                  </th>
                  <td>{int(t.missing)}</td>
                  <td>{pct(t.each)}</td>
                  <td>{dec(t.left)}</td>
                  <td>{pct(t.complete)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** What one more pack of each colour is worth to this album. */
export function PackTable({ analysis: a }: { analysis: Analysis }) {
  return (
    <section className="block">
      <h2>What one more pack brings</h2>
      <p>
        For the stickers you miss right now. Use it to choose which event prize to play for. A bought pack is no better than
        an earned one, and the fuller your album, the fewer new stickers either brings.
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="New stickers per pack">
        <table>
          <thead>
            <tr>
              <th scope="col">Pack</th>
              <th scope="col">Stickers</th>
              <th scope="col">New on average</th>
              <th scope="col">New gold on average</th>
              <th scope="col">Nothing new</th>
            </tr>
          </thead>
          <tbody>
            {a.packs.map((pack, i) => (
              <tr key={PACKS[i]!.key}>
                <th scope="row">{PACKS[i]!.name}</th>
                <td>{PACKS[i]!.stickers}</td>
                <td>{pack.fresh.toFixed(2)}</td>
                <td>{pack.freshGold.toFixed(2)}</td>
                <td>{pct(pack.nothing)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const PLAN_ROWS: readonly PlanName[] = ['none', 'middle', 'top'];

export function VaultSection({ analysis: a, sim }: { analysis: Analysis; sim: SimResult | null }) {
  const { params: p } = a;
  const names: Record<PlanName, string> = {
    packs: '',
    none: 'Open no vault',
    middle: `${int(p.v2)} stars, as soon as possible`,
    top: `Save for ${int(p.v3)} stars`,
  };
  const choice = sim && chooseVault(sim);
  return (
    <section className="block">
      <h2>Which vault to save for</h2>
      {sim && a.missing > 0 && (
        <>
          <p>
            The same players with three plans. These figures can only be simulated, with{' '}
            {plural(sim.players, 'player')} per plan.
          </p>
          <div className="scroll" tabIndex={0} role="region" aria-label="Vault plans compared">
            <table>
              <thead>
                <tr>
                  <th scope="col">Plan</th>
                  <th scope="col">Album finished</th>
                  <th scope="col">Missing at the end</th>
                  <th scope="col">Vaults opened</th>
                  <th scope="col">Rolls from vaults</th>
                </tr>
              </thead>
              <tbody>
                {PLAN_ROWS.map((name) => {
                  const plan = sim.plans[name];
                  return (
                    <tr key={name}>
                      <th scope="row">
                        {names[name]}
                        {name !== 'none' && name === choice && ' (best for the album)'}
                      </th>
                      <td>{simulatedPct(plan.finish, sim.players)}</td>
                      <td>
                        {dec(plan.meanMissing)} ± {((1.96 * plan.sdMissing) / Math.sqrt(sim.players)).toFixed(2)}
                      </td>
                      <td>{dec(plan.vaults.reduce((sum, n) => sum + n, 0))}</td>
                      <td>{int(plan.rolls)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      <h3>What a vault gives for its stars</h3>
      <div className="scroll" tabIndex={0} role="region" aria-label="Vaults compared">
        <table>
          <thead>
            <tr>
              <th scope="col">Vault</th>
              <th scope="col">Rolls</th>
              <th scope="col">Rolls per 100 stars</th>
              <th scope="col">Stickers</th>
              <th scope="col">New for you</th>
              <th scope="col">New per 100 stars</th>
            </tr>
          </thead>
          <tbody>
            {a.vaults.map((v, i) => (
              <tr key={i}>
                <th scope="row">{int(v.cost)} stars</th>
                <td>{int(v.rolls)}</td>
                <td>{int((v.rolls * 100) / v.cost)}</td>
                <td>{int(v.stickers)}</td>
                <td>{v.fresh.toFixed(2)}</td>
                <td>{((v.fresh * 100) / v.cost).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">New stickers are averages for what you miss now, before any swaps in a Swap Pack.</p>
      <p>
        <strong>Keeping stars is an option too.</strong> When the album ends, unused stars turn into rolls: at most{' '}
        {ROLLOVER.rolls} rolls for {ROLLOVER.stars} stars or more, and the stars above that are lost. {p.v3rolls < ROLLOVER.rolls &&
          `If you no longer need stickers, that beats the ${int(p.v3rolls)} rolls of the ${int(p.v3)}-star vault. `}
        A vault also uses up the duplicates behind its stars, so trade the useful ones first.
      </p>
    </section>
  );
}
