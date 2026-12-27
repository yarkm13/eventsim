import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import type { Pitch } from '../games/types.ts';
import { gameImages } from '../lib/gameImages.ts';
import { pageLink } from '../lib/links.ts';

interface Props {
  title: string;
  crumbs?: { to: string; label: string }[];
  children: ReactNode;
  pitch?: Pitch;
}

export function Banner({ title, crumbs, children, pitch }: Props) {
  // A game page and its event pages show the game's picture: the address starts with its slug.
  const art = gameImages(useLocation().pathname.split('/')[1] ?? '');
  return (
    <section className="banner">
      {art && <img className="banner-art" src={art.banner} alt="" />}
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
