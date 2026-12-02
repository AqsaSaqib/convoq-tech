import {
  Activity,
  Coins,
  Compass,
  Crosshair,
  EyeOff,
  MousePointerClick,
  ChartLine,
  TrendingDown,
  type LucideIcon,
} from 'lucide-react';

export type Point = { title: string; detail: string; icon: LucideIcon };

export const problems: Point[] = [
  { title: 'Inconsistent lead generation', detail: 'Some months are busy, others go quiet.', icon: Activity },
  { title: 'High ad costs', detail: 'Budget spent on clicks that never convert.', icon: Coins },
  { title: 'Low landing-page conversion', detail: 'Visitors arrive, look around and leave.', icon: MousePointerClick },
  { title: 'Unclear performance', detail: 'No one can say which channel actually works.', icon: EyeOff },
  { title: 'Difficulty scaling profitably', detail: 'Spending more doesn’t mean earning more.', icon: TrendingDown },
];

export const solutions: Point[] = [
  { title: 'Strategy', detail: 'A plan built around your goals, margins and customers.', icon: Compass },
  { title: 'Targeted campaigns', detail: 'Reach the people most likely to buy, on the right channels.', icon: Crosshair },
  { title: 'Conversion optimization', detail: 'Pages and offers that turn visits into enquiries.', icon: MousePointerClick },
  { title: 'Performance tracking', detail: 'Know what every channel and campaign returns.', icon: ChartLine },
];
