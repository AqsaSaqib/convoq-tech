import { cn } from '@/lib/cn';
import { site } from '@/config/site';

/** Original placeholder mark: rising line with an accent node. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8 shrink-0', className)}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path
        d="M8 21.5 13.5 16l3.5 3.5L24 12.5"
        fill="none"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="12.5" r="2" className="fill-accent" />
    </svg>
  );
}

export function Logo({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className={cn('whitespace-nowrap text-[1.05rem] font-bold tracking-tight', tone === 'dark' ? 'text-white' : 'text-dark')}>
        {site.name}
      </span>
    </span>
  );
}
