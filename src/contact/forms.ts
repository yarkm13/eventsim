// The contact section, in display order. One entry here gives a card on /contact, a page at
// /contact/<slug>, its title and description, and its prerendered file and sitemap entry.
// Also imported by scripts/prerender.ts under plain Node, so keep this file free of
// imports and of syntax that Node's type stripping cannot erase (enums, JSX...).

export interface ContactForm {
  slug: string;
  title: string;
  /** One sentence for the card and <meta description>. */
  summary: string;
  /** Banner of the form's page: what it is for, then what helps to include. */
  lead: string;
  details: string;
  /** The Google Form's /viewform address, without a query string. */
  formUrl: string;
  /** Pixels. Google's frame cannot be measured from here: check it after editing the form. */
  frameHeight: number;
}

export const contactForms: ContactForm[] = [
  {
    slug: 'suggest',
    title: 'Suggest your game',
    summary: 'Tell us which game event you would like to know the real odds of.',
    lead: 'Is there a game event you would like to know the real odds of? Tell us which game it is and how the event works.',
    details:
      'Events with random drops, collections, exchanges or a shop fit best. The more exact the rules and prices, the easier it is to add. We cannot promise to add every suggestion.',
    formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScx1VnNKV7shfdwM_y-IkhLTNUfbNipGX9Q-MX7p1R-sd9u0w/viewform',
    frameHeight: 1080,
  },
  {
    slug: 'report-error',
    title: 'Report an error',
    summary: 'A wrong rule, price, date or number? Tell us and we will check it.',
    lead: 'Do the numbers look off, or is a rule, price or date wrong? Tell us and we will check it.',
    details:
      'Say what you see and what you expected instead. If it depends on your settings, press Copy link on the event page and paste the link into your answer.',
    formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdmJqxRKnKMeIcOaQ7vmguN2r00FRKfmMofWjbVmGOZEhcnnQ/viewform',
    frameHeight: 930,
  },
  {
    slug: 'us',
    title: 'Contact us',
    summary: 'Questions, ideas and everything else.',
    lead: 'Have a question, an idea or a complaint that fits nowhere else? Write to us.',
    details:
      'The form does not ask for your address. If you would like a reply, put an email address or another way to reach you in the message.',
    formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSePfanL9kuTxyVDgvRDEx9Oe2kIH5K7nWGY3DS1CbQvDRNsCg/viewform',
    frameHeight: 820,
  },
];

export const contactPath = (form: ContactForm): string => `/contact/${form.slug}`;

/** The section's entries for publicRoutes(). */
export function contactRoutes(): { path: string; title: string; description: string }[] {
  return [
    {
      path: '/contact',
      title: 'Contact | Event Simulator',
      description: 'Suggest a game, report an error or write to Event Simulator.',
    },
    ...contactForms.map((f) => ({
      path: contactPath(f),
      title: `${f.title} | Event Simulator`,
      description: f.summary,
    })),
  ];
}
