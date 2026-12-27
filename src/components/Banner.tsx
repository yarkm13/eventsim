import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { pageLink } from '../lib/links.ts';

interface Props {
  title: string;
  crumbs?: { to: string; label: string }[];
  children: ReactNode;
}

export function Banner({ title, crumbs, children }: Props) {
  return (
    <section className="banner">
      <div className="wrap">
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c) => (
              <span key={c.to}>
                <Link to={pageLink(c.to)}>{c.label}</Link>
                <span aria-hidden="true"> / </span>
              </span>
            ))}
            <span aria-current="page">{title}</span>
          </nav>
        )}
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}
