/**
 * FAQ content. Answers are deliberately honest — no guarantees.
 * Items marked CONFIRM contain business details to check before launch.
 */
export type FaqItem = { id: string; question: string; answer: string };

export const faqs: FaqItem[] = [
  {
    id: 'services',
    question: 'What services do you provide?',
    answer:
      'Performance marketing across Google Ads, Meta Ads and SEO, plus landing page design, conversion rate optimization, lead generation and analytics & tracking. Most clients use a combination, planned around one growth goal.',
  },
  {
    id: 'strategy',
    question: 'How do you determine the right strategy?',
    answer:
      'We start with an audit of your current accounts, tracking, website and competitors, then look at your goals, margins and sales process. The recommended channels and budget split come from that — not from a fixed package.',
  },
  {
    id: 'timeline',
    question: 'How long does it take to see results?',
    answer:
      'It depends on your market, budget and starting point. Paid campaigns usually produce useful data within the first few weeks; SEO typically takes several months to build. We can’t guarantee specific results, but we will be clear about what to expect at each stage.',
  },
  {
    id: 'budget',
    question: 'Is there a minimum ad budget?',
    // CONFIRM: add a figure here only if the agency sets a firm minimum.
    answer:
      'There is no one-size-fits-all number. The right budget depends on your industry, location and goals. On the strategy call we’ll recommend a realistic starting budget — and tell you honestly if paid ads aren’t the right fit yet.',
  },
  {
    id: 'international',
    question: 'Do you work with international clients?',
    // CONFIRM: adjust to the regions and languages the agency actually serves.
    answer:
      'We work remotely, so location is rarely a barrier. Let us know where you’re based and which markets you target, and we’ll confirm whether we’re the right fit.',
  },
  {
    id: 'measurement',
    question: 'How do you measure performance?',
    answer:
      'We set up conversion tracking first, then agree on the metrics that matter for your business — such as qualified leads, cost per lead, conversion rate and return on ad spend. You get regular reports showing results, what we changed and what’s next.',
  },
  {
    id: 'start',
    question: 'How do we get started?',
    answer:
      'Book a free strategy call. We’ll talk about your goals and current marketing, then, if it’s a good fit, follow up with an audit and a clear proposal. There’s no obligation to continue.',
  },
];
