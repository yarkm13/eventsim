import { Link } from 'react-router';
import { Banner } from '../components/Banner.tsx';
import { contactForms, contactPath } from '../contact/forms.ts';
import { usePageTitle } from '../lib/usePageTitle.ts';

export function ContactPage() {
  usePageTitle('/contact');
  return (
    <>
      <Banner title="Contact" crumbs={[{ to: '/', label: 'All games' }]}>
        <p className="lead">Suggest a game, tell us what is wrong or just say hello. No account is needed.</p>
      </Banner>
      <div className="wrap section">
        <h2>What is it about?</h2>
        <ul className="cards">
          {contactForms.map((f) => (
            <li key={f.slug} className="card card-link">
              <h3>
                <Link to={contactPath(f)}>{f.title}</Link>
              </h3>
              <p>{f.summary}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
