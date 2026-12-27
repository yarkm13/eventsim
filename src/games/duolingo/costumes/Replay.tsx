import { useEffect, useMemo, useState } from 'react';
import { NumberField } from '../../../components/NumberField.tsx';
import { int, plural } from '../../../lib/format.ts';
import { replay, type Received, type SimInput } from './simulate.ts';

interface Props {
  input: SimInput;
  costumes: number;
  pieces: number;
}

export function Replay({ input, costumes, pieces }: Props) {
  const [player, setPlayer] = useState(1);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const chosen = Math.min(player, input.players);
  const run = useMemo(() => replay(input, chosen), [input, chosen]);
  const last = run.steps.length;
  const shown = Math.min(step, last);
  const current = run.steps[shown - 1];

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, last)), 450);
    return () => clearInterval(timer);
  }, [playing, last]);
  const running = playing && shown < last;

  const go = (to: number) => {
    setPlaying(false);
    setStep(Math.min(last, Math.max(0, to)));
  };
  const choose = (n: number) => {
    setPlayer(Math.max(1, n));
    go(0);
  };

  const owned = new Set(run.start);
  const fresh = new Set<number>();
  run.steps.slice(0, shown).forEach((s, i) => {
    for (const r of s.received) {
      for (const piece of [r.isNew ? r.piece : null, r.exchangedFor]) {
        if (piece === null) continue;
        owned.add(piece);
        if (i === shown - 1) fresh.add(piece);
      }
    }
  });
  const name = (piece: number) => `Costume ${Math.floor(piece / pieces) + 1}, piece ${(piece % pieces) + 1}`;
  const dupes = current?.dupesAfter ?? input.dupes;
  const total = costumes * pieces;

  const title = !current
    ? 'Start'
    : current.kind === 'day'
      ? `Day ${current.number}`
      : `Purchase ${current.number}: ${int(current.cost)} gems`;
  const ending =
    shown < last
      ? null
      : run.finished
        ? `Collection complete${run.spend > 0 ? ` after spending ${int(run.spend)} gems` : ' for free'}.`
        : `Stopped with ${plural(total - owned.size, 'piece')} missing${run.spend > 0 ? ` after spending ${int(run.spend)} gems` : ' and nothing spent'}.`;

  return (
    <div className="costumes-replay">
      <div className="costumes-replay-controls">
        <NumberField
          label="Player number"
          value={chosen}
          min={1}
          max={input.players}
          onChange={choose}
        />
        <button type="button" className="button" onClick={() => choose((chosen % input.players) + 1)}>
          Next player
        </button>
      </div>
      <div className="costumes-replay-controls">
        <button type="button" className="button" onClick={() => go(shown - 1)} disabled={shown === 0}>
          Back
        </button>
        <button
          type="button"
          className="button button-primary"
          disabled={last === 0}
          onClick={() => {
            if (!running && shown === last) setStep(0);
            setPlaying(!running);
          }}
        >
          {running ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="button" onClick={() => go(shown + 1)} disabled={shown === last}>
          Forward
        </button>
        <input
          type="range"
          min={0}
          max={last}
          value={shown}
          disabled={last === 0}
          aria-label="Step"
          aria-valuetext={title}
          onChange={(e) => go(Number(e.target.value))}
        />
      </div>
      <div className="costumes-replay-body">
        <div>
          <div
            className="costumes-pieces"
            role="img"
            aria-label={`${owned.size} of ${total} pieces collected`}
            style={{ gridTemplateColumns: `repeat(${pieces}, minmax(0, 1fr))`, maxWidth: `${pieces * 34}px` }}
          >
            {Array.from({ length: total }, (_, piece) => (
              <span
                key={piece}
                title={name(piece)}
                className={fresh.has(piece) ? 'costumes-piece costumes-piece-fresh' : owned.has(piece) ? 'costumes-piece costumes-piece-owned' : 'costumes-piece'}
              />
            ))}
          </div>
          <p className="costumes-legend">
            <span>
              <i className="costumes-piece costumes-piece-owned" /> Owned
            </span>
            <span>
              <i className="costumes-piece costumes-piece-fresh" /> New in this step
            </span>
            <span>
              <i className="costumes-piece" /> Missing
            </span>
          </p>
          <p className="hint">One row per costume.</p>
        </div>
        <div className="costumes-replay-log" aria-live={running ? 'off' : 'polite'}>
          <h4>{title}</h4>
          <p>
            <strong>{owned.size}</strong> of {total} pieces, <strong>{dupes}</strong> of {input.rules.exchange} duplicates
          </p>
          {current ? (
            <ol>
              {current.received.map((r, i) => (
                <li key={i}>{describe(r, name)}</li>
              ))}
            </ol>
          ) : (
            <p>{last === 0 ? '' : 'Press Play, or step forward one day at a time.'}</p>
          )}
          {ending && <p className="costumes-replay-end">{ending}</p>}
        </div>
      </div>
    </div>
  );
}

function describe(r: Received, name: (piece: number) => string): string {
  if (r.isNew) return `${name(r.piece)}: new`;
  if (r.exchangedFor === null) return `${name(r.piece)}: duplicate`;
  return `${name(r.piece)}: duplicate. Counter full, exchanged for ${name(r.exchangedFor)}`;
}
