import { dec, int, pct } from '../../../lib/format.ts';
import { sum } from '../../../lib/distribution.ts';
import type { Analysis } from './exact.ts';
import { PlanTable } from './PlanTable.tsx';
import { LEVELS } from './rules.ts';
import type { Simulation } from './useSimulation.ts';

/** Which vault to save for, and when to open one. */
export function Vaults({ analysis: a, simulation }: { analysis: Analysis; simulation: Simulation }) {
  const { price, missing, days } = a.position;
  const end = a.byDay.at(-1)!.missing;
  const bill = LEVELS.map((l) => end[l]! * price[l]!);
  const main = bill.indexOf(Math.max(...bill));
  const share = sum(bill) > 0 ? bill[main]! / sum(bill) : 0;
  return (
    <section className="block">
      <h2>Which vault to save for</h2>
      <p>
        {share > 0.005
          ? `Mostly the ${main + 1}-star vault: on average it makes up ${pct(share)} of the stars you will need. `
          : 'Packs and raffles should find practically everything you miss. '}
        We assume that a vault gives one new sticker of its own level.
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Missing stickers and vault stars by level">
        <table>
          <thead>
            <tr>
              <th scope="col">Level</th>
              <th scope="col">Missing now</th>
              <th scope="col">Missing at the reset</th>
              <th scope="col">Chance to find all without vaults</th>
              <th scope="col">Stars to buy the rest</th>
            </tr>
          </thead>
          <tbody>
            {LEVELS.map((l) => (
              <tr key={l}>
                <th scope="row">{l + 1}-star</th>
                <td>{int(missing[l]!)}</td>
                <td>{dec(end[l]!)}</td>
                <td>{pct(a.complete[l]!)}</td>
                <td>{int(bill[l]!)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">Averages for day {days}, calculated exactly, with no vault opened before.</p>
      <h3>When to open them</h3>
      <PlanTable
        label="Vault plans compared"
        simulation={simulation}
        rows={({ spend }) => [
          { name: 'Never open a vault', plan: spend.never },
          { name: 'Open the cheapest as soon as possible', plan: spend.early },
          { name: 'Save for the highest level, open at once', plan: spend.top },
          { name: 'Hold until everything is covered, or the last day', plan: spend.hold },
        ]}
      />
      <p>
        {a.waitingIsBest ? (
          <>
            <strong>Why wait?</strong> A vault sells the same new sticker on the last day as today. Until then packs may
            bring it for free, and you keep the whole price. Buying early only turns a later copy into a few duplicate
            stars. So waiting wins whenever a vault costs more than one duplicate pays, raffled or not, whatever the exact prices are.
          </>
        ) : (
          <>
            With these prices a vault costs less than a single duplicate of its level pays. Then opening it early gains
            stars. If your game does not show such prices, check the settings.
          </>
        )}
      </p>
      <p>
        Two reasons not to wait: you want the reward of a set now, or you might miss the last day. Unused stars are lost at
        the reset. Bad luck in the tables means that 9 in 10 players miss this many or fewer.
      </p>
    </section>
  );
}
