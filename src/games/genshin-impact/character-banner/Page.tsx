import { useMemo } from 'react';
import { Banner } from '../../../components/Banner.tsx';
import { eventDates } from '../../../lib/catalog.ts';
import { pct } from '../../../lib/format.ts';
import { useUrlParams } from '../../../lib/useUrlParams.ts';
import game from '../game.ts';
import event from './event.ts';
import { Answer } from './Answer.tsx';
import { Background } from './Background.tsx';
import { analyse } from './exact.ts';
import { Options } from './Options.tsx';
import { bannerParams } from './params.ts';
import { ParamsPanel } from './ParamsPanel.tsx';
import { RandomCheck } from './RandomCheck.tsx';
import { Rates } from './Rates.tsx';
import { Targets } from './Targets.tsx';
import { WishChart } from './WishChart.tsx';
import './character-banner.css';

export default function CharacterBannerPage() {
  const { params, set, reset } = useUrlParams(bannerParams);
  const analysis = useMemo(() => analyse(params), [params]);

  return (
    <>
      <Banner
        title={event.title}
        pitch={event.pitch}
        crumbs={[
          { to: '/', label: 'All games' },
          { to: `/${game.slug}`, label: game.title },
        ]}
      >
        <p className="lead">
          Each wish has a small chance of a 5-star character, and wish {params.hard} without one makes it certain. If the
          5-star is not the featured character, the next one is guaranteed to be.
        </p>
        <p>{eventDates(event)}. The featured character changes, the rules stay.</p>
        <dl className="odds">
          <div>
            <dt>5-star on a normal wish</dt>
            <dd>{pct(params.rate / 100)}</dd>
          </div>
          <div>
            <dt>5-stars per wish on average, guarantee included</dt>
            <dd>{pct(analysis.averages.rate)}</dd>
          </div>
          <div>
            <dt>A 5-star without a guarantee is the featured one, on average</dt>
            <dd>{pct(analysis.averages.share)}</dd>
          </div>
          <div>
            <dt>The 5-star after another character is the featured one</dt>
            <dd>100%</dd>
          </div>
        </dl>
      </Banner>
      <div className="wrap section layout">
        <ParamsPanel params={params} onChange={set} onReset={reset} />
        <div className="results">
          <Answer analysis={analysis} />
          <WishChart analysis={analysis} />
          <Targets analysis={analysis} />
          <Options analysis={analysis} />
          <Rates analysis={analysis} />
          <RandomCheck analysis={analysis} />
          <Background />
        </div>
      </div>
    </>
  );
}
