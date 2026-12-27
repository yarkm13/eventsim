import { showDate } from '../lib/format.ts';

export type Source = {
  /** The rule or number, such as "Chance of a five-star card". */
  what: string;
  value?: string;
  /** Title of the source; for an assumption, the reason for it. */
  title: string;
  url?: string;
} & (
  | { kind: 'official' | 'reported'; /** ISO date on which the source was last read. */ checked: string }
  | { kind: 'assumed'; checked?: string }
);

const KINDS: Record<Source['kind'], { label: string; meaning: string }> = {
  official: { label: 'Official', meaning: 'published by the game' },
  reported: { label: 'Reported', meaning: 'found by players or the press' },
  assumed: { label: 'Assumed', meaning: 'our own guess, so change it if you know better' },
};

/** Where the numbers of an event come from and how far to trust each one. A `.block` section with its own heading. */
export function Sources({ items }: { items: Source[] }) {
  const used = (Object.keys(KINDS) as Source['kind'][]).filter((kind) => items.some((s) => s.kind === kind));
  return (
    <section className="block">
      <h2>Where the numbers come from</h2>
      <p>{used.map((kind) => `${KINDS[kind].label}: ${KINDS[kind].meaning}.`).join(' ')}</p>
      <ul className="sources">
        {items.map((s) => (
          <li key={s.what}>
            <span className={`tag source-${s.kind}`}>{KINDS[s.kind].label}</span>
            <div>
              <p>
                {s.what}
                {s.value !== undefined && (
                  <>
                    : <strong>{s.value}</strong>
                  </>
                )}
              </p>
              <p className="hint">
                {s.url ? (
                  <a href={s.url} target="_blank" rel="nofollow noopener">
                    {s.title}
                  </a>
                ) : (
                  s.title
                )}
                {s.checked && `, checked on ${showDate(s.checked)}`}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
