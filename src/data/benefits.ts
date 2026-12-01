import { ChartColumn, FileChartColumn, Funnel, MessagesSquare, RefreshCw, Workflow, type LucideIcon } from 'lucide-react';

export type BenefitVisual = 'insights' | 'report' | 'funnel' | 'testing' | 'chat' | 'system';

export type Benefit = {
  title: string;
  description: string;
  icon: LucideIcon;
  /** Which state of the illustration this benefit shows. */
  visual: BenefitVisual;
};

export const benefits: Benefit[] = [
  {
    title: 'Data-driven decisions',
    description: 'Budgets move based on what the numbers show, not on hunches or habit.',
    icon: ChartColumn,
    visual: 'insights',
  },
  {
    title: 'Transparent reporting',
    description: 'Clear, regular reports that show what happened, why, and what comes next.',
    icon: FileChartColumn,
    visual: 'report',
  },
  {
    title: 'Conversion-focused strategy',
    description: 'Every campaign is planned backwards from the action you want people to take.',
    icon: Funnel,
    visual: 'funnel',
  },
  {
    title: 'Ongoing optimization',
    description: 'Ads, audiences and pages are tested and refined continuously, not set and forgotten.',
    icon: RefreshCw,
    visual: 'testing',
  },
  {
    title: 'Clear communication',
    description: 'Plain-language updates and a direct line to the people doing the work.',
    icon: MessagesSquare,
    visual: 'chat',
  },
  {
    title: 'Scalable growth systems',
    description: 'Tracking, campaigns and follow-up built to grow with you, not to be rebuilt every quarter.',
    icon: Workflow,
    visual: 'system',
  },
];
