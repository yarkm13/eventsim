import { useId, useState } from 'react';
import { int } from '../lib/format.ts';

interface Props {
  label: string;
  /** Value in use, already inside the limits. */
  value: number;
  min: number;
  max: number;
  hint?: string;
  parse: (text: string) => number | null;
  onChange: (value: number) => void;
}

/** Keeps the typed text while focused, so the field can be empty or out of range for a moment. */
export function NumberField({ label, value, min, max, hint, parse, onChange }: Props) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const typed = draft === null ? value : parse(draft);
  const note =
    typed === value ? null : typed === null ? `Using ${int(value)}` : `Allowed: ${int(min)} to ${int(max)}. Using ${int(value)}`;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        step={1}
        min={min}
        max={max}
        value={draft ?? value}
        aria-describedby={`${id}-hint`}
        onChange={(e) => {
          setDraft(e.target.value);
          const next = parse(e.target.value);
          if (next !== null) onChange(next);
        }}
        onBlur={() => setDraft(null)}
      />
      <span id={`${id}-hint`} className={note ? 'hint hint-note' : 'hint'}>
        {note ?? hint ?? `${int(min)} to ${int(max)}`}
      </span>
    </div>
  );
}
