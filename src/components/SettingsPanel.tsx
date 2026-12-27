import { useState, type ReactNode } from 'react';
import { countClick } from '../lib/analytics.ts';
import type { ParamSpec, Values } from '../lib/params.ts';
import { NumberField } from './NumberField.tsx';

export interface FieldGroup<K extends string> {
  title: string;
  fields: readonly K[];
  /** Shown below the fields. */
  note?: ReactNode;
}

interface Props<K extends string> {
  spec: ParamSpec<K>;
  params: Values<K>;
  onChange: (key: K, value: number) => void;
  onReset: () => void;
  /** Heading and introduction of the fields that are always visible. */
  title: string;
  intro: ReactNode;
  fields: readonly K[];
  /** Collapsed at first. */
  groups: readonly FieldGroup<K>[];
  /** Replaces the default hint of a field, which is its range. */
  hints?: Partial<Record<K, string>>;
  /** Name under which clicks on "Copy link" are counted, such as "copy-link-costumes". */
  copyClickName: string;
  /** Controls that decide what the fields mean, so they come before them. */
  top?: ReactNode;
  /** Other controls, between the visible fields and the groups. A function gets a way to draw more fields. */
  children?: ReactNode | ((field: (key: K) => ReactNode) => ReactNode);
}

/** The settings of an event page, with a link that reproduces them. Goes first inside `.layout`. */
export function SettingsPanel<K extends string>(props: Props<K>) {
  const { spec, params, onChange, onReset, title, intro, fields, groups, hints, copyClickName, top, children } = props;
  const [copied, setCopied] = useState<{ query: string; link: string; ok: boolean } | null>(null);
  const query = spec.serialize(params, true);
  const result = copied?.query === query ? copied : null;

  const copy = async () => {
    countClick(copyClickName);
    const link = `${window.location.origin}${window.location.pathname}?${query}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied({ query, link, ok: true });
    } catch {
      setCopied({ query, link, ok: false });
    }
  };

  const field = (key: K) => (
    <NumberField
      key={key}
      label={spec.fields[key].label}
      value={params[key]}
      min={spec.fields[key].min}
      max={spec.maxOf(key, params)}
      decimals={spec.fields[key].decimals}
      hint={hints?.[key]}
      onChange={(value) => onChange(key, value)}
    />
  );

  return (
    <form className="panel" aria-label="Simulation settings" onSubmit={(e) => e.preventDefault()}>
      <h2>{title}</h2>
      <p className="hint">{intro}</p>
      {top}
      {fields.map(field)}
      {typeof children === 'function' ? children(field) : children}
      {groups.map((group) => (
        <details key={group.title}>
          <summary>{group.title}</summary>
          <div className="field-grid">{group.fields.map(field)}</div>
          {group.note && <p className="hint">{group.note}</p>}
        </details>
      ))}
      <div className="panel-actions">
        <button type="button" className="button button-primary" onClick={copy}>
          Copy link
        </button>
        <button type="button" className="button" onClick={onReset}>
          Reset
        </button>
      </div>
      <p role="status" className="hint">
        {result && (result.ok ? 'Link copied with all settings.' : 'Copying is blocked here. Select the link below.')}
      </p>
      {result && !result.ok && (
        <input className="link-box" readOnly value={result.link} aria-label="Link to this setup" onFocus={(e) => e.target.select()} />
      )}
    </form>
  );
}
