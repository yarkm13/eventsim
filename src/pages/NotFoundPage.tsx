import { Link } from 'react-router';
import { Banner } from '../components/Banner.tsx';
import { usePageTitle } from '../lib/usePageTitle.ts';

export function NotFoundPage() {
  usePageTitle('');
  return (
    <>
      <Banner title="Page not found">
        <p className="lead">There is no game or event at this address. It may have been renamed.</p>
      </Banner>
      <div className="wrap section">
        <Link to="/" className="button button-primary">
          See all games
        </Link>
      </div>
    </>
  );
}
