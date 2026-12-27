import { useId, useState } from 'react';
import { num } from '../lib/format.ts';
import { parseNumber } from '../lib/params.ts';

interface Props {
  label: string;
  /** Value in use, already inside the limits. */
  value: number;
  min: number;
  max: number;
  /** Digits allowed after the decimal point. Default 0. */
  decimals?: number;
  hint?: string;
  onChange: (value: number) => void;
}

/** Keeps the typed text while focused, so the field can be empty or out of range for a moment. */
export function NumberField({ label, value, min, max, decimals = 0, hint, onChange }: Props) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const typed = draft === null ? value : parseNumber(draft, decimals);
  const show = (n: number) => num(n, decimals);
  const note =
    typed === value ? null : typed === null ? `Using ${show(value)}` : `Allowed: ${show(min)} to ${show(max)}. Using ${show(value)}`;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode={decimals > 0 ? 'decimal' : 'numeric'}
        step={10 ** -decimals}
        min={min}
        max={max}
        value={draft ?? value}
        aria-describedby={`${id}-hint`}
        onChange={(e) => {
          setDraft(e.target.value);
          const next = parseNumber(e.target.value, decimals);
          if (next !== null) onChange(next);
        }}
        onBlur={() => setDraft(null)}
      />
      <span id={`${id}-hint`} className={note ? 'hint hint-note' : 'hint'}>
        {note ?? hint ?? `${show(min)} to ${show(max)}`}
      </span>
    </div>
  );
}
