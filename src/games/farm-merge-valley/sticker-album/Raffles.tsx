import { dec, int, pct, plural } from '../../../lib/format.ts';
import { sum } from '../../../lib/distribution.ts';
import type { Analysis } from './exact.ts';
import { PlanTable } from './PlanTable.tsx';
import { LEVELS } from './rules.ts';
import type { Simulation } from './useSimulation.ts';

/** Starting a raffle with a duplicate, and entering those of others. */
export function Raffles({ analysis: a, simulation }: { analysis: Analysis; simulation: Simulation }) {
  const { position: p } = a;
  const open = LEVELS.filter((l) => l >= p.from);
  const levels = open.length === 1 ? '5-star' : `${p.from + 1}-star ${open.length === 2 ? 'and' : 'to'} 5-star`;
  const useful = sum(open.map((l) => p.missing[l]!)) / sum(open.map((l) => p.size[l]!));
  const winsPerWeek = (7 * p.enter * useful) / p.entrants;
  // Taking the lower level now gives up the chance of the higher one later on the same day.
  const [low, high] = [p.dupe[p.from]!, p.dupe[4]!];
  return (
    <section className="block">
      <h2>Raffles</h2>
      <h3>Raffle your duplicate or keep its stars?</h3>
      <p>
        {p.boost > 1
          ? `Raffle it. You get ${p.boost} times the stars at once, whoever wins, and a duplicate has no other use.`
          : 'With a multiplier of 1 it makes no difference to you: the stars are the same.'}{' '}
        It works once a day, and the game only offers it for {levels} duplicates.
      </p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Stars for a duplicate, kept or raffled">
        <table>
          <thead>
            <tr>
              <th scope="col">Duplicate</th>
              <th scope="col">Keep</th>
              <th scope="col">Raffle</th>
              <th scope="col">Gain</th>
              <th scope="col">Duplicates in the next 7 days</th>
            </tr>
          </thead>
          <tbody>
            {LEVELS.map((l) => (
              <tr key={l}>
                <th scope="row">{l + 1}-star</th>
                <td>{int(p.dupe[l]!)}</td>
                <td>{l >= p.from ? int(p.dupe[l]! * p.boost) : 'Not offered'}</td>
                <td>{l >= p.from ? int(p.dupe[l]! * (p.boost - 1)) : '0'}</td>
                <td>{dec(a.weeklyDupes[l]!)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {open.length > 1 && p.boost > 1 && low > 0 && low < high && (
        <p>
          Is a {p.from + 1}-star duplicate offered first? Take it, unless you are more than {pct(low / high)} sure to get a
          5-star duplicate later that day.
        </p>
      )}

      <h3>Enter the raffles of other players</h3>
      <p>
        Enter every raffle for a sticker you miss. With {plural(p.entrants, 'player')} in it you win {pct(1 / p.entrants)}{' '}
        of the time, if every entry has the same chance.{' '}
        {p.enter === 0
          ? 'You have set this to 0 raffles a day.'
          : `Checking ${plural(p.enter, 'raffle')} a day, about ${dec(p.enter * useful)} are for a sticker you miss today, which makes ${winsPerWeek < 0.05 ? 'fewer than 0.1' : dec(winsPerWeek)} new stickers a week on average.`}{' '}
        A smaller raffle is worth more: half the players, double the chance.
      </p>
      <p>
        Raffles hold the high levels that packs rarely bring, so each win also saves you a costly vault. When a raffle ends,
        open its post to see the result: the winner gets the sticker only by opening it.
      </p>

      {p.days > 0 && <RafflePlans analysis={a} simulation={simulation} />}
    </section>
  );
}

function RafflePlans({ analysis: a, simulation }: { analysis: Analysis; simulation: Simulation }) {
  const { position: p } = a;
  const starsPerDay = (a.starsEnd - p.stars) / p.days;
  return (
    <>
      <h3>What raffles add by the reset</h3>
      <PlanTable
        label="Raffle plans compared"
        simulation={simulation}
        rows={({ raffles }) => [
          { name: 'No raffles', plan: raffles.none },
          { name: 'Start your own', plan: raffles.start },
          ...(p.enter > 0
            ? [
                { name: 'Enter others', plan: raffles.enter },
                { name: 'Both', plan: raffles.both },
              ]
            : []),
        ]}
        extra={[
          { head: 'Extra stars', cell: (plan) => int(plan.bonus) },
          {
            head: 'Same as days of duplicates',
            cell: (plan) => (starsPerDay > 0.05 ? dec(plan.bonus / starsPerDay) : 'n/a'),
          },
          { head: 'Stickers won', cell: (plan) => dec(plan.won) },
        ]}
      />
      <p className="hint">
        All four plans hold their stars as described above. Each one raffles the first duplicate of the day that the game
        offers. Averages count until the album is finished.
      </p>
    </>
  );
}
