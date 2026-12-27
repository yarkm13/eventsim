import { useId } from 'react';

interface Props {
  legend: string;
  /** Only for screen readers, when the options speak for themselves. */
  hideLegend?: boolean;
  /** The value of a plain text option is its position. */
  options: readonly (string | { value: number; label: string })[];
  value: number;
  hint?: string;
  onChange: (value: number) => void;
}

/** One of a few options, stored as a number so that it can be a parameter. */
export function Choice({ legend, hideLegend, options, value, hint, onChange }: Props) {
  const id = useId();
  return (
    <fieldset className="switch" aria-describedby={hint && `${id}-hint`}>
      <legend className={hideLegend ? 'visually-hidden' : undefined}>{legend}</legend>
      {options
        .map((option, i) => (typeof option === 'string' ? { value: i, label: option } : option))
        .map((option) => (
          <label key={option.value}>
            <input type="radio" name={id} checked={option.value === value} onChange={() => onChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      {hint && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
    </fieldset>
  );
}
