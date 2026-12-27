import { int, num, pct, plural } from '../../../lib/format.ts';
import type { Analysis } from './exact.ts';

/** Standard Apex Packs: a separate chase with its own guarantee. */
export function ShardsSection({ analysis: { shards, params } }: { analysis: Analysis }) {
  return (
    <section className="block">
      <h2>Heirloom Shards are a separate chase</h2>
      <p>
        Each standard Apex Pack has a {num(params.shardRate, 3)}% chance of Heirloom Shards, and you get them in pack{' '}
        {int(params.shardLimit)} at the latest. EA leaves Collection Event Packs out of this count.
      </p>
      {shards.worst === 1 ? (
        <p>Your next pack has them.</p>
      ) : (
        <p>
          {params.shardPacks > 0 ? `After ${plural(params.shardPacks, 'pack')} without shards` : 'Counting from zero'}, they
          take {plural(Math.round(shards.average), 'more pack', 'more packs')} on average and {int(shards.worst)} at most.
          The chance to get them before the guaranteed pack is {pct(shards.early)}.{' '}
          Buying all {int(shards.worst)} at {int(params.apexPrice)} Apex Coins each would cost{' '}
          {int(shards.worst * params.apexPrice)}. Levelling up gives standard packs for free.
        </p>
      )}
      <p className="hint">The guarantee ends once you own every Heirloom Set and Prestige Skin.</p>
    </section>
  );
}
