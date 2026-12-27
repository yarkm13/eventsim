import { useParams } from 'react-router';
import { Banner } from '../components/Banner.tsx';
import { contactForms, type ContactForm } from '../contact/forms.ts';
import NotFoundPage from './not-found.tsx';

export default function ContactFormPage() {
  const { form: slug } = useParams();
  const form = contactForms.find((f) => f.slug === slug);
  return form ? <Form form={form} /> : <NotFoundPage />;
}

function Form({ form }: { form: ContactForm }) {
  // hl=en: otherwise Google picks the form's button language from the visitor's location.
  const url = `${form.formUrl}?hl=en`;
  return (
    <>
      <Banner
        title={form.title}
        crumbs={[
          { to: '/', label: 'All games' },
          { to: '/contact', label: 'Contact' },
        ]}
      >
        <p className="lead">{form.lead}</p>
        <p>{form.details}</p>
      </Banner>
      <div className="wrap section">
        <p>
          The form is run by Google. If it does not show up,{' '}
          <a href={url} target="_blank" rel="noopener">
            open it in a new tab
          </a>
          .
        </p>
        {/* Keyed, so that moving to another form does not add to the browser history. */}
        <iframe
          key={form.slug}
          className="form-frame"
          src={`${url}&embedded=true`}
          title={`${form.title} form`}
          style={{ height: form.frameHeight }}
        />
      </div>
    </>
  );
}
