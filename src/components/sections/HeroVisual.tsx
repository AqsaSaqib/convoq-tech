import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  m,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
  type Transition,
} from 'framer-motion';
import { ArrowUpRight, BellRing, Megaphone, Search, TrendingUp, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { CountUp, duration, ease, useCursorEffects, usePrefersReducedMotion } from '@/motion';

/* ------------------------------------------------------------------ */
/* ILLUSTRATIVE SAMPLE DATA — decoration, not claimed client results.  */
/* Figures are internally consistent: 26,750 clicks → 1,284 leads      */
/* (4.8%) → 186 customers (14.5% of leads).                            */
/* ------------------------------------------------------------------ */

const CURVE = [98, 94, 96, 86, 82, 84, 70, 62, 54, 40, 26];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const BARS = [0.42, 0.5, 0.46, 0.62, 0.7, 0.66, 0.84, 1];
const funnel = [
  { label: 'Clicks', value: 26750, width: 1, tone: 'bg-primary text-white' },
  { label: 'Leads', value: 1284, width: 0.7, tone: 'bg-primary/80 text-white' },
  { label: 'Customers', value: 186, width: 0.44, tone: 'bg-accent text-dark' },
];
const sources: { label: string; icon: LucideIcon; share: number; tone: string }[] = [
  { label: 'Google Ads', icon: Search, share: 46, tone: 'bg-primary' },
  { label: 'Meta Ads', icon: Megaphone, share: 32, tone: 'bg-primary-400' },
  { label: 'SEO', icon: TrendingUp, share: 22, tone: 'bg-accent' },
];
const NOTIFY_EVERY = 6000;

/** Smooth path through evenly spaced points (Catmull-Rom → cubic Bézier). */
function smoothPath(values: number[], width = 320) {
  const step = width / (values.length - 1);
  const pts = values.map((y, i) => [i * step, y] as const);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}
const LINE = smoothPath(CURVE);
const AREA = `${LINE} L320,120 L0,120 Z`;
const END = { x: 320, y: CURVE[CURVE.length - 1] };

const cardBase = 'rounded-[18px] border border-border bg-surface shadow-lift';

export function HeroVisual({ play }: { play: boolean }) {
  const reduced = usePrefersReducedMotion();
  const cursor = useCursorEffects();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef);

  // Shared pointer position (-0.5…0.5), springed; each layer scales it by its depth.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 70, damping: 18 });
  const sy = useSpring(py, { stiffness: 70, damping: 18 });
  useEffect(() => {
    if (!cursor || !inView) return;
    const onMove = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      px.set(0);
      py.set(0);
    };
  }, [cursor, inView, px, py]);

  // `idle` = loops may run (on screen, motion allowed). Off-screen loops stop to save CPU/battery.
  const idle = inView && !reduced;
  const layer = { sx, sy, play, reduced, idle, parallax: cursor };

  /** Timed animation helper: jumps straight to the final state under reduced motion. */
  const timed = <T extends object>(from: T, to: T, delay: number, dur = 0.8) => ({
    initial: reduced ? to : from,
    animate: play ? to : undefined,
    transition: (reduced ? { duration: 0 } : { duration: dur, ease, delay }) as Transition,
  });

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label="Illustrative marketing dashboard with sample data: lead growth chart, conversion rate, a clicks-to-leads-to-customers funnel, lead sources and a new-lead notification."
      className="relative isolate mx-auto grid w-full max-w-[35rem] gap-3 p-3 sm:grid-cols-2 sm:gap-4 sm:p-5 lg:block lg:h-[36rem] lg:p-0"
    >
      {/* Soft blue glow */}
      <Layer {...layer} depth={-0.4} className="pointer-events-none absolute inset-0 -z-20" enter={false}>
        <div className="absolute left-1/2 top-1/2 size-[95%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-200/60 blur-3xl" />
      </Layer>

      {/* Stage: one framed canvas that ties the cards together */}
      <Layer
        {...layer}
        depth={-0.15}
        delay={0.05}
        className="pointer-events-none absolute inset-0 -z-10 lg:inset-x-5 lg:bottom-2 lg:top-12"
      >
        <div className="relative h-full overflow-hidden rounded-[28px] border border-primary-200/70 bg-linear-to-br from-surface/90 via-primary-50 to-primary-100/70 shadow-[inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-sm">
          <div className="bg-dot-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
          <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block">
            <div className="size-[26rem] rounded-full border border-primary-200/80" />
            <div className="absolute inset-[4.5rem] rounded-full border border-dashed border-primary-200" />
            <m.div
              className="absolute inset-0"
              // Paused loops need an explicit rest target (removing `animate` wouldn't stop them).
              animate={idle ? { rotate: 360 } : { rotate: 0 }}
              transition={idle ? { duration: 40, repeat: Infinity, ease: 'linear' } : { duration: 0 }}
            >
              <span className="absolute left-1/2 top-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_5px_rgb(201_151_28/0.15)]" />
            </m.div>
          </div>
        </div>
      </Layer>

      {/* ── Large: qualified leads + growth curve ───────────────────── */}
      <Layer
        {...layer}
        depth={0.5}
        delay={0.2}
        float={7}
        className="sm:col-span-2 lg:absolute lg:left-0 lg:top-[5.5rem] lg:z-10 lg:w-[67%]"
      >
        <div className={cn(cardBase, 'p-5')}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary-50 text-primary">
                <TrendingUp className="size-[1.1rem]" />
              </span>
              <div>
                <p className="text-sm font-semibold text-dark">Qualified leads</p>
                <p className="text-xs text-muted">Last 6 months</p>
              </div>
            </div>
            <span className="rounded-full border border-border px-2 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wider text-muted">
              Sample data
            </span>
          </div>

          <div className="mt-4 flex items-end gap-2.5">
            <CountUp
              to={1284}
              play={play}
              delay={0.5}
              duration={1.6}
              className="text-[2rem] font-bold leading-none tracking-tight text-dark"
            />
            <DeltaChip label="+18.6%" />
          </div>

          <div className="relative mt-4">
            <svg viewBox="-6 -14 332 138" className="h-auto w-full overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="hero-curve-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[40, 80].map((y) => (
                <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="var(--color-border)" strokeDasharray="3 5" />
              ))}
              <m.path d={AREA} fill="url(#hero-curve-fill)" {...timed({ opacity: 0 }, { opacity: 1 }, 1.5, 0.9)} />
              <m.path
                d={LINE}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="3"
                strokeLinecap="round"
                {...timed({ pathLength: 0 }, { pathLength: 1 }, 0.6, 1.5)}
              />
              <m.g {...timed({ opacity: 0 }, { opacity: 1 }, 2, 0.4)}>
                <line x1={END.x} x2={END.x} y1={END.y} y2="120" stroke="var(--color-accent)" strokeDasharray="2 4" />
                <circle cx={END.x} cy={END.y} r="10" fill="var(--color-accent)" opacity="0.18" />
                <circle cx={END.x} cy={END.y} r="5" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="3" />
                {/* Tooltip bubble */}
                <g transform={`translate(${END.x - 74} ${END.y - 34})`}>
                  <rect width="62" height="24" rx="8" fill="var(--color-dark)" />
                  <text x="31" y="16" textAnchor="middle" fontSize="11" fontWeight="600" fill="white">
                    Jun · 312
                  </text>
                </g>
              </m.g>
            </svg>
            <div className="mt-1.5 flex justify-between px-0.5 text-[0.625rem] font-medium text-muted">
              {MONTHS.map((mo) => (
                <span key={mo}>{mo}</span>
              ))}
            </div>
          </div>
        </div>
      </Layer>

      {/* ── Small: conversion rate + mini bars (tablet & desktop) ────── */}
      <Layer
        {...layer}
        depth={1.1}
        delay={0.4}
        float={6}
        className="hidden sm:block lg:absolute lg:right-0 lg:top-[9.5rem] lg:z-20 lg:w-[34%]"
      >
        <div className={cn(cardBase, 'h-full p-4')}>
          <p className="text-xs font-medium text-muted">Conversion rate</p>
          <div className="mt-1 flex items-center gap-2">
            <CountUp
              to={4.8}
              decimals={1}
              suffix="%"
              play={play}
              delay={0.7}
              className="text-2xl font-bold tracking-tight text-dark"
            />
            <DeltaChip label="+0.9 pts" />
          </div>
          <div className="mt-3 flex h-12 items-end gap-1.5" aria-hidden="true">
            {BARS.map((h, i) => (
              <m.span
                key={i}
                className={cn(
                  'block flex-1 origin-bottom rounded-[4px]',
                  i === BARS.length - 1 ? 'bg-accent' : 'bg-primary/20',
                )}
                style={{ height: `${h * 100}%` }}
                {...timed({ scaleY: 0 }, { scaleY: 1 }, 0.9 + i * 0.06, 0.6)}
              />
            ))}
          </div>
        </div>
      </Layer>

      {/* ── Medium: funnel with figures ─────────────────────────────── */}
      <Layer
        {...layer}
        depth={0.9}
        delay={0.35}
        float={8.5}
        className="lg:absolute lg:right-0 lg:top-[20.25rem] lg:z-20 lg:w-[48%]"
      >
        <div className={cn(cardBase, 'h-full p-5')}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-dark">Funnel</p>
            <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted">30 days</span>
          </div>
          <ul className="mt-4 space-y-2">
            {funnel.map((f, i) => (
              <li key={f.label} className="flex items-center gap-3">
                <span className="w-[4.25rem] shrink-0 text-xs text-muted">{f.label}</span>
                <span className="flex flex-1 justify-center">
                  <m.span
                    className={cn(
                      'flex h-8 items-center justify-center rounded-lg text-xs font-bold',
                      f.tone,
                    )}
                    style={{ width: `${f.width * 100}%` }}
                    {...timed({ opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1 }, 0.85 + i * 0.15, 0.7)}
                  >
                    <CountUp to={f.value} play={play} delay={0.95 + i * 0.15} duration={1.3} />
                  </m.span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted">
            Lead → customer
            <span className="font-semibold text-dark">14.5%</span>
          </p>
        </div>
      </Layer>

      {/* ── Small: lead sources (desktop) ───────────────────────────── */}
      <Layer
        {...layer}
        depth={1.25}
        delay={0.5}
        float={6.5}
        className="hidden lg:absolute lg:bottom-6 lg:left-[3%] lg:z-30 lg:block lg:w-[47%]"
      >
        <div className={cn(cardBase, 'p-4')}>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Lead sources</p>
          <div className="mt-3 flex h-2 gap-1 overflow-hidden rounded-full" aria-hidden="true">
            {sources.map((s, i) => (
              <m.span
                key={s.label}
                className={cn('block h-full origin-left rounded-full', s.tone)}
                style={{ width: `${s.share}%` }}
                {...timed({ scaleX: 0 }, { scaleX: 1 }, 1.1 + i * 0.12, 0.6)}
              />
            ))}
          </div>
          <ul className="mt-3 space-y-1.5">
            {sources.map(({ label, icon: Icon, share, tone }) => (
              <li key={label} className="flex items-center gap-2 text-xs">
                <span className={cn('size-2 rounded-full', tone)} />
                <Icon className="size-3.5 text-primary" />
                <span className="font-medium text-dark">{label}</span>
                <span className="ml-auto font-semibold tabular-nums text-dark">{share}%</span>
              </li>
            ))}
          </ul>
        </div>
      </Layer>

      {/* ── Tiny pill: ROAS (desktop) ───────────────────────────────── */}
      <Layer
        {...layer}
        depth={1.6}
        delay={0.62}
        float={5.5}
        className="hidden lg:absolute lg:left-[6%] lg:top-6 lg:z-30 lg:block"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1.5 pl-1.5 pr-3.5 text-xs font-semibold text-dark shadow-card">
          <span className="flex size-6 items-center justify-center rounded-full bg-accent text-dark">
            <ArrowUpRight className="size-3.5" strokeWidth={2.75} />
          </span>
          ROAS
          <CountUp to={4.2} decimals={1} suffix="×" play={play} delay={1} className="text-primary" />
        </span>
      </Layer>

      {/* ── Small: notification — enters last, refreshes every ~6s ───── */}
      <Layer
        {...layer}
        depth={1.35}
        delay={0.95}
        float={6.5}
        fromX={24}
        className="self-start sm:col-span-2 lg:absolute lg:right-0 lg:top-3 lg:z-30 lg:w-[54%]"
      >
        <LeadNotification active={play && inView && !reduced} />
      </Layer>
    </div>
  );
}

function DeltaChip({ label }: { label: string }) {
  return (
    <span className="mb-0.5 inline-flex items-center gap-0.5 rounded-full bg-success-50 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-success-700">
      <ArrowUpRight className="size-3" strokeWidth={2.5} />
      {label}
    </span>
  );
}

type LayerProps = {
  children: ReactNode;
  className?: string;
  /** Parallax rate: higher = closer to the viewer. */
  depth: number;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  parallax: boolean;
  play: boolean;
  reduced: boolean;
  /** Idle loops allowed (in view, no reduced motion). */
  idle: boolean;
  delay?: number;
  /** Idle float period in seconds. */
  float?: number;
  fromX?: number;
  enter?: boolean;
};

/** One card: parallax offset → entrance (scale + fade) → idle float. Transforms only. */
function Layer({
  children,
  className,
  depth,
  sx,
  sy,
  parallax,
  play,
  reduced,
  idle,
  delay = 0,
  float,
  fromX = 0,
  enter = true,
}: LayerProps) {
  const x = useTransform(sx, (v) => v * 28 * depth);
  const y = useTransform(sy, (v) => v * 20 * depth);
  const floating = !!float && idle;

  return (
    <m.div className={className} style={parallax ? { x, y } : undefined}>
      <m.div
        className="h-full"
        initial={enter ? (reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 18, x: fromX }) : false}
        animate={enter && play ? { opacity: 1, scale: 1, y: 0, x: 0 } : undefined}
        transition={reduced ? { duration: duration.fast } : { duration: 0.8, ease, delay }}
      >
        <m.div
          className="h-full"
          animate={floating ? { y: [0, -7, 0] } : { y: 0 }}
          transition={
            floating ? { duration: float, repeat: Infinity, ease: 'easeInOut', delay: delay + 1.2 } : { duration: 0.4 }
          }
        >
          {children}
        </m.div>
      </m.div>
    </m.div>
  );
}

const leadFeed = [
  { source: 'Google Ads', page: 'Pricing page' },
  { source: 'Meta Ads', page: 'Free audit form' },
  { source: 'SEO', page: 'Contact form' },
];

function LeadNotification({ active }: { active: boolean }) {
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setCycle((c) => c + 1), NOTIFY_EVERY);
    return () => window.clearInterval(t);
  }, [active]);

  const item = leadFeed[cycle % leadFeed.length];

  return (
    <div className={cn(cardBase, 'flex items-center gap-3.5 overflow-hidden p-3.5')}>
      <span className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary">
        <BellRing className="size-5" />
        <span className="absolute -right-0.5 -top-0.5 flex size-3">
          <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-60" />
          <span className="relative size-3 rounded-full border-2 border-surface bg-success" />
        </span>
      </span>
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={cycle}
          className="min-w-0 flex-1"
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          transition={{ duration: 0.45, ease }}
        >
          <p className="flex items-center justify-between gap-2 text-sm font-semibold text-dark">
            New lead captured
            <span className="shrink-0 text-[0.625rem] font-medium text-muted">just now</span>
          </p>
          <p className="truncate text-xs text-muted">
            {item.page} · via <span className="font-medium text-primary">{item.source}</span>
          </p>
        </m.div>
      </AnimatePresence>
    </div>
  );
}
