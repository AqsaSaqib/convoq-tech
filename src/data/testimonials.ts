/**
 * REAL client testimonials only. Add entries as they are approved by clients.
 * - `rating` must be a real rating the client gave (1–5); omit it otherwise.
 * - `photo` is optional (path under /public or a full URL you have rights to).
 * - `highlight` (optional) must be an exact substring of `quote`; it is emphasised.
 */
export type Testimonial = {
  quote: string;
  highlight?: string;
  name: string;
  role: string;
  company?: string;
  photo?: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  /** Set only on layout samples below — renders a visible "Sample" badge. */
  sample?: boolean;
};

export const testimonials: Testimonial[] = [];

/** Real reviews needed before the wall runs on real content alone. */
export const MARQUEE_MIN = 4;

/**
 * LAYOUT SAMPLES — not real reviews. Shown (each badged "Sample") only while
 * there are fewer than MARQUEE_MIN real testimonials. Set to `false` before
 * launch if you prefer "Client review coming soon" placeholders instead.
 */
export const SHOW_SAMPLE_REVIEWS = true;

const sample = (quote: string, highlight: string, role: string): Testimonial => ({
  quote,
  highlight,
  name: '[Client Name]',
  role,
  sample: true,
});

export const sampleTestimonials: Testimonial[] = [
  sample(
    'We finally know which campaigns bring in real enquiries. The weekly reporting is clear and every decision is explained.',
    'which campaigns bring in real enquiries',
    'Founder · [Company], Home Services',
  ),
  sample(
    'Our old landing pages looked fine but did not convert. The rebuild was fast, tested properly and easy to update.',
    'tested properly and easy to update',
    'Marketing Lead · [Company], SaaS',
  ),
  sample(
    'Tracking was a mess across three tools. Now every lead is attributed from first click to closed deal in our CRM.',
    'attributed from first click to closed deal',
    'Operations Manager · [Company], Professional Services',
  ),
  sample(
    'They challenged our assumptions about who we were targeting. The new audience strategy changed the quality of our pipeline.',
    'changed the quality of our pipeline',
    'Director · [Company], Education',
  ),
  sample(
    'Communication is the standout. We always know what is being tested, why, and what happens next.',
    'what is being tested, why, and what happens next',
    'Owner · [Company], Retail',
  ),
  sample(
    'Search and social finally work together instead of competing for budget. Planning each month feels calm and deliberate.',
    'work together instead of competing for budget',
    'Head of Growth · [Company], E-commerce',
  ),
  sample(
    'Onboarding was thorough without being slow. Within the first weeks we had clean data and a clear testing roadmap.',
    'clean data and a clear testing roadmap',
    'CEO · [Company], Healthcare',
  ),
  sample(
    'Honest advice, even when it meant spending less. That is why we trust their recommendations on where to grow next.',
    'Honest advice, even when it meant spending less',
    'Co-founder · [Company], Hospitality',
  ),
  sample(
    'The dashboards are simple enough for our whole team. Everyone can see what is working at a glance.',
    'see what is working at a glance',
    'Sales Manager · [Company], B2B Manufacturing',
  ),
  sample(
    'They treat our budget like it is their own. Every change comes with a reason and a way to measure it.',
    'Every change comes with a reason',
    'Managing Director · [Company], Financial Services',
  ),
  sample(
    'Our cost of acquiring customers finally makes sense, and we understand exactly where the leads come from.',
    'we understand exactly where the leads come from',
    'Founder · [Company], Fitness',
  ),
  sample(
    'Clear process, no jargon, and a team that actually answers the phone. Exactly what we were looking for.',
    'a team that actually answers the phone',
    'Practice Manager · [Company], Dental',
  ),
];
