import {
  ChartColumn,
  Gauge,
  LayoutTemplate,
  Magnet,
  Megaphone,
  MousePointerClick,
  Search,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';

export type Service = {
  slug: string;
  title: string;
  benefit: string;
  icon: LucideIcon;
};

/**
 * Single source of truth for services. Used by the Services section and by the
 * contact form (Step 3) to preselect the service a visitor clicked.
 */
export const services = [
  {
    slug: 'performance-marketing',
    title: 'Performance Marketing',
    benefit: 'Full-funnel campaigns planned around revenue and qualified leads, not vanity metrics.',
    icon: Gauge,
  },
  {
    slug: 'google-ads',
    title: 'Google Ads',
    benefit: 'Capture high-intent searches with tightly structured, properly tracked campaigns.',
    icon: Search,
  },
  {
    slug: 'meta-ads',
    title: 'Meta Ads',
    benefit: 'Creative-led Facebook and Instagram campaigns aimed at the audiences most likely to buy.',
    icon: Megaphone,
  },
  {
    slug: 'seo',
    title: 'SEO',
    benefit: 'Technical, content and on-page work that builds organic visibility over time.',
    icon: TrendingUp,
  },
  {
    slug: 'landing-page-design',
    title: 'Landing Page Design',
    benefit: 'Fast, focused pages designed around a single, clear conversion goal.',
    icon: LayoutTemplate,
  },
  {
    slug: 'cro',
    title: 'CRO',
    benefit: 'Research and structured testing that turn more of your existing traffic into leads.',
    icon: MousePointerClick,
  },
  {
    slug: 'lead-generation',
    title: 'Lead Generation',
    benefit: 'Offers, forms and follow-up flows that bring in enquiries your team can actually close.',
    icon: Magnet,
  },
  {
    slug: 'analytics-tracking',
    title: 'Analytics & Tracking',
    benefit: 'Reliable conversion tracking so every budget decision is based on real data.',
    icon: ChartColumn,
  },
] as const satisfies readonly Service[];

export type ServiceSlug = (typeof services)[number]['slug'];

export function isServiceSlug(value: string | null | undefined): value is ServiceSlug {
  return !!value && services.some((s) => s.slug === value);
}

export function getService(slug: ServiceSlug) {
  return services.find((s) => s.slug === slug)!;
}
