import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'inverse';
type Size = 'sm' | 'md' | 'lg';

type CommonProps = {
  variant?: Variant;
  size?: Size;
  /** Trailing icon; nudges right on hover. */
  icon?: ReactNode;
  /** Light sheen that sweeps across on hover. */
  sheen?: boolean;
  className?: string;
  children: ReactNode;
};

type AsLink = CommonProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & { href: string };
type AsButton = CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & { href?: undefined };
export type ButtonProps = AsLink | AsButton;

const base =
  'group/btn relative inline-flex select-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full font-semibold transition-[background-color,border-color,color,box-shadow] duration-200 disabled:pointer-events-none disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-white shadow-cta hover:bg-primary-700',
  secondary: 'border border-border bg-surface text-dark shadow-card hover:border-primary-200 hover:text-primary',
  ghost: 'text-dark hover:bg-primary-50 hover:text-primary',
  // For dark sections.
  inverse: 'bg-surface text-primary shadow-[0_8px_30px_-10px_rgb(255_255_255/0.35)] hover:bg-primary-50',
};

const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-11 px-5 text-[0.9375rem]',
  lg: 'h-13 px-7 text-base',
};

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', icon, sheen, className, children, ...rest } = props;
  const classes = cn(base, variants[variant], sizes[size], className);

  const content = (
    <>
      {sheen && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full skew-x-[-20deg] bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-signature group-hover/btn:translate-x-[400%]"
        />
      )}
      <span className="relative">{children}</span>
      {icon && (
        <span
          aria-hidden="true"
          className="relative inline-flex transition-transform duration-300 ease-signature group-hover/btn:translate-x-1"
        >
          {icon}
        </span>
      )}
    </>
  );

  if (rest.href !== undefined) {
    return (
      <a className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </a>
    );
  }
  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={buttonProps.type ?? 'button'} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
