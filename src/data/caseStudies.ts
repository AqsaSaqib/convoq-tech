import { Building2, ShoppingBag, Stethoscope, type LucideIcon } from 'lucide-react';

/**
 * ILLUSTRATIVE PROJECTS — example scopes of work, not real client results.
 * Replace with real, approved case studies. Only add `value` + `verified: true`
 * to an outcome when the figure is real and can be backed up.
 */
export type CaseOutcome = {
  label: string;
  value?: string;
  verified?: boolean;
};

export type CaseStudy = {
  id: string;
  category: string;
  title: string;
  challenge: string;
  strategy: string;
  services: string[];
  outcomes: CaseOutcome[];
  icon: LucideIcon;
  /** Marks example work so it can never be mistaken for a real result. */
  illustrative: boolean;
};

export const caseStudies: CaseStudy[] = [
  {
    id: 'ecommerce-growth',
    category: 'E-commerce',
    title: 'Making paid social profitable for an online store',
    challenge:
      'Rising ad costs and a low add-to-cart rate meant every new customer cost more than their first order was worth.',
    strategy:
      'Rebuilt the account around product-level audiences, introduced creative testing cycles and simplified the product pages.',
    services: ['Meta Ads', 'CRO', 'Analytics & Tracking'],
    outcomes: [{ label: 'Return on ad spend' }, { label: 'Cost per purchase' }, { label: 'Add-to-cart rate' }],
    icon: ShoppingBag,
    illustrative: true,
  },
  {
    id: 'local-services-leads',
    category: 'Local services',
    title: 'A steady flow of qualified enquiries for a service business',
    challenge:
      'Lead volume swung month to month and many enquiries were outside the service area or budget.',
    strategy:
      'Tightened search targeting, added qualifying questions to the forms and launched dedicated landing pages per service.',
    services: ['Google Ads', 'Landing Page Design', 'Lead Generation'],
    outcomes: [{ label: 'Qualified leads per month' }, { label: 'Cost per lead' }, { label: 'Lead-to-booking rate' }],
    icon: Building2,
    illustrative: true,
  },
  {
    id: 'healthcare-visibility',
    category: 'Healthcare',
    title: 'Clear attribution and organic growth for a clinic group',
    challenge:
      'Bookings came from many channels, but no one could tell which ones were worth the investment.',
    strategy:
      'Set up end-to-end conversion tracking, built a reporting dashboard and started a focused local SEO programme.',
    services: ['SEO', 'Analytics & Tracking', 'Performance Marketing'],
    outcomes: [{ label: 'Organic bookings' }, { label: 'Tracked conversion paths' }, { label: 'Blended cost per booking' }],
    icon: Stethoscope,
    illustrative: true,
  },
];
