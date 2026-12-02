import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { usePrefersReducedMotion } from './hooks';

type MarqueeProps = {
  children: ReactNode;
  /** Pixels per second. */
  speed?: number;
  direction?: 'left' | 'right' | 'up' | 'down';
  /** CSS length between items and between the two copies. */
  gap?: string;
  /** Repeat children inside each copy so short lists still fill wide screens. */
  repeat?: number;
  pauseOnHover?: boolean;
  fade?: boolean;
  className?: string;
  /** Classes for each moving group. */
  groupClassName?: string;
  /** Rendered instead of the moving track when reduced motion is on. */
  staticFallback?: ReactNode;
  'aria-label'?: string;
};

/**
 * Seamless infinite marquee. Two identical groups translate by their own size + gap
 * via a CSS keyframe (transform only, runs on the compositor). The duplicate group is
 * aria-hidden and inert, so keyboard and screen-reader users meet each item once.
 */
export function Marquee({
  children,
  speed = 40,
  direction = 'left',
  gap = '1rem',
  repeat = 1,
  pauseOnHover = true,
  fade = true,
  className,
  groupClassName,
  staticFallback,
  'aria-label': ariaLabel,
}: MarqueeProps) {
  const reduced = usePrefersReducedMotion();
  const vertical = direction === 'up' || direction === 'down';
  const reverse = direction === 'right' || direction === 'down';
  const groupRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    const el = groupRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize(vertical ? el.offsetHeight : el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [vertical, reduced]);

  const regionProps = ariaLabel ? { role: 'region', 'aria-label': ariaLabel } : {};

  if (reduced) {
    return (
      <div className={className} {...regionProps}>
        {staticFallback ?? (
          <div className={cn('flex', vertical ? 'flex-col' : 'flex-wrap justify-center', groupClassName)} style={{ gap }}>
            {children}
          </div>
        )}
      </div>
    );
  }

  const style = {
    '--marquee-gap': gap,
    '--marquee-duration': `${Math.max(size / speed, 1)}s`,
    gap,
  } as CSSProperties;

  const group = (duplicate: boolean) => (
    <div
      ref={duplicate ? undefined : groupRef}
      aria-hidden={duplicate || undefined}
      inert={duplicate}
      className={cn(
        'flex shrink-0 will-change-transform',
        vertical ? 'animate-marquee-y flex-col' : 'animate-marquee-x flex-row',
        reverse && '[animation-direction:reverse]',
        pauseOnHover &&
          'group-hover/marquee:[animation-play-state:paused] group-focus-within/marquee:[animation-play-state:paused]',
        // Hold still until measured, so the first frame never jumps.
        size === 0 && '[animation-play-state:paused]',
        groupClassName,
      )}
      style={{ gap }}
    >
      {Array.from({ length: repeat }, (_, r) => (
        <div key={r} className="contents" aria-hidden={(!duplicate && r > 0) || undefined}>
          {children}
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        'group/marquee relative flex overflow-hidden',
        vertical ? 'flex-col' : 'flex-row',
        fade && (vertical ? 'mask-fade-y' : 'mask-fade-x'),
        className,
      )}
      style={style}
      {...regionProps}
    >
      {group(false)}
      {group(true)}
    </div>
  );
}
