import { Navigate } from 'react-router';
import { pageLink } from '../lib/links.ts';

/** The old address of the suggestion form. */
export default function SuggestRedirect() {
  return <Navigate to={pageLink('/contact/suggest')} replace />;
}
