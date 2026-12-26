import { useState } from 'react';
import { NumberField } from '../../components/NumberField.tsx';
import { countClick } from '../../lib/analytics.ts';
import { FIELDS, MAX_TOTAL, maxOf, parseNumber, serializeParams, type ParamKey, type Params } from './params.ts';

interface Props {
  params: Params;
  onChange: (key: ParamKey, value: number) => void;
  onReset: () => void;
}

const RULES: ParamKey[] = ['costumes', 'pieces', 'daily', 'exchange', 'price', 'bundle', 'bundlePrice', 'prize'];

export function ParamsPanel({ params, onChange, onReset }: Props) {
  const [copied, setCopied] = useState<{ link: string; ok: boolean } | null>(null);
  const link = `${window.location.origin}${window.location.pathname}?${serializeParams(params, true)}`;

  const copy = async () => {
    countClick('copy-link-costumes');
    try {
      await navigator.clipboard.writeText(link);
      setCopied({ link, ok: true });
    } catch {
      setCopied({ link, ok: false });
    }
  };

  const field = (key: ParamKey, hint?: string) => (
    <NumberField
      key={key}
      label={FIELDS[key].label}
      value={params[key]}
      min={FIELDS[key].min}
      max={maxOf(key, params)}
      hint={hint}
      parse={parseNumber}
      onChange={(value) => onChange(key, value)}
    />
  );

  return (
    <form className="panel" aria-label="Simulation settings" onSubmit={(e) => e.preventDefault()}>
      <h2>Your position</h2>
      <p className="hint">Already playing? Enter where you are now.</p>
      {field('owned', `Different pieces, out of ${params.costumes * params.pieces}`)}
      {field('dupes', `Not exchanged yet, 0 to ${params.exchange - 1}`)}
      {field(
        'days',
        'Days of free pieces still to come. Count today if you have not collected yet. 30 is our placeholder: the real length is not confirmed.',
      )}
      <details>
        <summary>Event rules</summary>
        <div className="field-grid">{RULES.map((key) => field(key))}</div>
        <p className="hint">Prices and prize in gems. At most {MAX_TOTAL} pieces in total.</p>
      </details>
      <details>
        <summary>Random check</summary>
        <div className="field-grid">
          {field('players')}
          {field('seed', 'Same seed, same luck')}
        </div>
      </details>
      <div className="panel-actions">
        <button type="button" className="button button-primary" onClick={copy}>
          Copy link
        </button>
        <button type="button" className="button" onClick={onReset}>
          Reset
        </button>
      </div>
      <p role="status" className="hint">
        {copied?.link === link && (copied.ok ? 'Link copied with all settings.' : 'Copying is blocked here. Select the link below.')}
      </p>
      {copied?.link === link && !copied.ok && (
        <input className="link-box" readOnly value={link} aria-label="Link to this setup" onFocus={(e) => e.target.select()} />
      )}
    </form>
  );
}
