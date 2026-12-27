import { int, pct } from '../../../lib/format.ts';
import { advise, nextFiveStar } from './advice.ts';
import type { Analysis } from './exact.ts';

export function Answer({ analysis: a }: { analysis: Analysis }) {
  const { headline, details } = advise(a);
  return (
    <section aria-label="Answer">
      <div className="answer">
        <h2>{headline}</h2>
        {details.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </div>
      <dl className="figures">
        <div>
          <dt>Chance with your wishes</dt>
          <dd>{pct(a.chance)}</dd>
          <dd className="hint">{int(a.wishes)} wishes by the end of the banner.</dd>
        </div>
        <div>
          <dt>Next 5-star is the featured one</dt>
          <dd>{pct(a.nextShare)}</dd>
          <dd className="hint">{nextFiveStar(a)}</dd>
        </div>
        <div>
          <dt>9 in 10 are done within</dt>
          <dd>{int(a.nine.wishes)} wishes</dd>
          <dd className="hint">Average: {int(a.mean)}.</dd>
        </div>
        <div>
          <dt>Certain within</dt>
          <dd>{int(a.certain.wishes)} wishes</dd>
          <dd className="hint">{int(a.certain.wishes * a.params.cost)} Primogems, savings included.</dd>
        </div>
      </dl>
    </section>
  );
}
