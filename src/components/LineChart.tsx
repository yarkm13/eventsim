import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

export interface Readout {
  value: string;
  label: string;
}

interface Props {
  /** Names the chart for screen readers. */
  label: string;
  /** What one step of the x axis is, in lower case and singular: "day", "pack". */
  unit: string;
  /** Title of the x axis: "Days from now", "Packs opened". */
  xLabel: string;
  /** y at x = 0, 1, 2, ... */
  values: number[];
  yMax: number;
  formatY: (y: number) => string;
  /** Values for the tooltip of one step. */
  describe: (step: number) => Readout[];
  refX?: { at: number; label: string };
  refY?: { at: number; label: string };
}

const HEIGHT = 260;
const PAD = { top: 26, right: 14, bottom: 42, left: 46 };

/** Clean tick positions from 0 to at most `max`. */
export function ticks(max: number, count: number, whole = false): number[] {
  if (max <= 0) return [0];
  const rough = max / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  let step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= rough * 0.999)!;
  if (whole) step = Math.max(1, Math.round(step));
  return Array.from({ length: Math.floor(max / step + 1e-9) + 1 }, (_, i) => i * step);
}

export function LineChart({ label, unit, xLabel, values, yMax, formatY, describe, refX, refY }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);
  const lastX = values.length - 1;
  const name = (step: number) => `${unit.charAt(0).toUpperCase()}${unit.slice(1)} ${step}`;

  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => setWidth(Math.max(240, el.clientWidth));
    // Measure before the first paint; the observer only reports later, and not at all in a hidden tab.
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const plotWidth = width - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (at: number) => PAD.left + (at / Math.max(1, lastX)) * plotWidth;
  const y = (v: number) => PAD.top + (1 - v / (yMax || 1)) * plotHeight;
  const line = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  const bottom = PAD.top + plotHeight;

  const step = active === null ? null : Math.min(active, lastX);
  const readout = step === null ? [] : describe(step);
  const resting = refX && refX.at <= lastX ? refX.at : lastX;
  const spoken = step ?? resting;

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const left = e.clientX - box.current!.getBoundingClientRect().left;
    setActive(Math.min(lastX, Math.max(0, Math.round(((left - PAD.left) / plotWidth) * lastX))));
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') return setActive(null);
    const moves: Record<string, number> = {
      ArrowLeft: spoken - 1,
      ArrowDown: spoken - 1,
      ArrowRight: spoken + 1,
      ArrowUp: spoken + 1,
      PageDown: spoken - 7,
      PageUp: spoken + 7,
      Home: 0,
      End: lastX,
    };
    const next = moves[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(Math.min(lastX, Math.max(0, next)));
  };

  return (
    <div
      ref={box}
      className="chart"
      role="slider"
      tabIndex={0}
      aria-label={`${label}. Use the arrow keys to read each ${unit}.`}
      aria-valuemin={0}
      aria-valuemax={lastX}
      aria-valuenow={spoken}
      aria-valuetext={`${name(spoken)}: ${describe(spoken).map((r) => `${r.label} ${r.value}`).join(', ')}`}
      onPointerMove={onPointer}
      onPointerDown={onPointer}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && setActive(spoken)}
      onBlur={() => setActive(null)}
      onKeyDown={onKey}
    >
      {/* viewBox: the built HTML has the default width, which has to shrink on a phone until it is measured. */}
      <svg width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} aria-hidden="true">
        {ticks(yMax, 5).map((t) => (
          <g key={t}>
            <line className={t === 0 ? 'axis' : 'grid'} x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
            <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
              {formatY(t)}
            </text>
          </g>
        ))}
        {ticks(lastX, Math.max(2, Math.floor(plotWidth / 70)), true).map((t) => (
          <text key={t} x={x(t)} y={bottom + 18} textAnchor="middle">
            {t}
          </text>
        ))}
        <text x={PAD.left + plotWidth / 2} y={HEIGHT - 6} textAnchor="middle">
          {xLabel}
        </text>
        {refX && refX.at <= lastX && (
          <g>
            <line className="reference" x1={x(refX.at)} x2={x(refX.at)} y1={PAD.top - 8} y2={bottom} />
            <text
              className="reference-label"
              x={x(refX.at) + (x(refX.at) > width / 2 ? -6 : 6)}
              y={PAD.top - 2}
              textAnchor={x(refX.at) > width / 2 ? 'end' : 'start'}
            >
              {refX.label}
            </text>
          </g>
        )}
        {refY && refY.at <= yMax && (
          <g>
            <line className="reference" x1={PAD.left} x2={width - PAD.right} y1={y(refY.at)} y2={y(refY.at)} />
            {/* Falling line: the free corner is bottom left for a low reference, top right for a high one. */}
            <text
              className="reference-label"
              x={refY.at > yMax / 2 ? width - PAD.right : PAD.left + 6}
              y={y(refY.at) - 7}
              textAnchor={refY.at > yMax / 2 ? 'end' : 'start'}
            >
              {refY.label}
            </text>
          </g>
        )}
        <path className="area" d={`${line}L${x(lastX)} ${bottom}L${x(0)} ${bottom}Z`} />
        <path className="line" d={line} />
        {step !== null && (
          <g>
            <line className="crosshair" x1={x(step)} x2={x(step)} y1={PAD.top} y2={bottom} />
            <circle className="dot" cx={x(step)} cy={y(values[step]!)} r={5} />
          </g>
        )}
      </svg>
      {step !== null && (
        <div
          className="tooltip"
          aria-hidden="true"
          style={x(step) > width / 2 ? { right: width - x(step) + 12 } : { left: x(step) + 12 }}
        >
          <span>{name(step)}</span>
          {readout.map((r) => (
            <span key={r.label}>
              <strong>{r.value}</strong> {r.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
