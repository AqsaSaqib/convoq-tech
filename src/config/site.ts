/**
 * Central business details. Replace placeholders before launch.
 * Empty strings are treated as "not provided" and hidden in the UI.
 * Never put invented business details here.
 */
export const site = {
  name: 'Convoq Tech',
  tagline: 'Strategy. Performance. Measurable Growth.',
  description:
    'Performance-driven marketing that helps ambitious businesses attract qualified leads, increase conversions, and scale with confidence.',
  /** Canonical URL placeholder — replace with the real domain (used for canonical, OG, sitemap, robots). */
  url: 'https://www.example.com',
  /** Page <title> and social-share title. */
  seoTitle: 'Convoq Tech — Performance-Driven Digital Marketing',
  /** Absolute URL or /public path to a 1200×630 PNG/JPG share image. Empty = omitted. */
  ogImage: '' as string,
  /** e.g. "@agency" — empty = omitted. */
  twitterHandle: '' as string,
  locale: 'en_US',
  contact: {
    email: '' as string,
    phone: '' as string,
    address: '' as string,
  },
  social: {
    linkedin: '' as string,
    instagram: '' as string,
    facebook: '' as string,
    x: '' as string,
  },
} as const;

/** Separate page that holds the consultation booking form. */
export const bookPath = '/book/';

export const navLinks = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Results', id: 'results' },
  { label: 'Testimonials', id: 'testimonials' },
  { label: 'Contact', id: 'contact', href: bookPath },
] as const;

/** Section links scroll on the home page; the Contact link opens the booking page. */
export const navHref = (link: (typeof navLinks)[number], base = '') =>
  'href' in link ? link.href : `${base}#${link.id}`;

export type SectionId = (typeof navLinks)[number]['id'];
