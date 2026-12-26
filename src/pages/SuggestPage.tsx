import { Banner } from '../components/Banner.tsx';
import { usePageTitle } from '../lib/usePageTitle.ts';

// hl=en: otherwise Google picks the form's button language from the visitor's location.
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLScx1VnNKV7shfdwM_y-IkhLTNUfbNipGX9Q-MX7p1R-sd9u0w/viewform?hl=en';

export function SuggestPage() {
  usePageTitle('/suggest');
  return (
    <>
      <Banner title="Suggest your game" crumbs={[{ to: '/', label: 'All games' }]}>
        <p className="lead">
          Is there a game event you would like to know the real odds of? Tell us which game it is and how the event works.
        </p>
        <p>
          Events with random drops, collections, exchanges or a shop fit best. The more exact the rules and prices, the
          easier it is to add. We cannot promise to add every suggestion.
        </p>
      </Banner>
      <div className="wrap section">
        <p>
          The form is run by Google. If it does not show up,{' '}
          <a href={FORM} target="_blank" rel="noopener">
            open it in a new tab
          </a>
          .
        </p>
        <iframe className="form-frame" src={`${FORM}&embedded=true`} title="Suggest your game form" />
      </div>
    </>
  );
}
