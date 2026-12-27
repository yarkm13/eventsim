import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Pitch } from '../games/types.ts';
import { pageLink } from '../lib/links.ts';

interface Props {
  title: string;
  crumbs?: { to: string; label: string }[];
  children: ReactNode;
  pitch?: Pitch;
}

export function Banner({ title, crumbs, children, pitch }: Props) {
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
        {pitch && (
          <div className="pitch">
            <h2>{pitch.heading}</h2>
            {pitch.text.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {pitch.answers && (
              <ul>
                {pitch.answers.map((answer) => (
                  <li key={answer}>{answer}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
