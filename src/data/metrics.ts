import { BadgePercent, CircleDollarSign, HandCoins, Users, type LucideIcon } from 'lucide-react';

/**
 * Results band. Without verified data each item shows its value proposition.
 * Set `verified: true` AND a `value` only for real, provable figures —
 * only then is the number rendered (with CountUp).
 */
export type Metric = {
  label: string;
  proposition: string;
  icon: LucideIcon;
  verified: boolean;
  value?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
};

export const metrics: Metric[] = [
  { label: 'Qualified leads', proposition: 'More of the enquiries your team wants', icon: Users, verified: false },
  { label: 'Conversion-rate lift', proposition: 'More of your visitors taking action', icon: BadgePercent, verified: false },
  { label: 'Cost-per-lead reduction', proposition: 'Less budget wasted on the wrong clicks', icon: CircleDollarSign, verified: false },
  { label: 'Ad ROI', proposition: 'Spend tied clearly to revenue', icon: HandCoins, verified: false },
];
