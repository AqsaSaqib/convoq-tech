import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  Briefcase,
  CalendarCheck,
  CircleAlert,
  Ellipsis,
  GraduationCap,
  MessageCircle,
  ShoppingBag,
  ShoppingCart,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { usePrefersReducedMotion } from '@/motion';

export const iconFor: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  'graduation-cap': GraduationCap,
  'shopping-bag': ShoppingBag,
  ellipsis: Ellipsis,
  users: Users,
  cart: ShoppingCart,
  'calendar-check': CalendarCheck,
  message: MessageCircle,
};

/** 52px input look shared by text inputs, dropdown triggers and the date trigger. */
export const inputBase =
  'h-[52px] w-full rounded-xl border bg-white px-4 text-[0.9375rem] text-dark outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted focus-visible:outline-none';
export const inputState = (invalid?: boolean) =>
  invalid
    ? 'border-danger focus:ring-4 focus:ring-danger/15 focus-visible:ring-4 focus-visible:ring-danger/15'
    : 'border-border hover:border-primary-200 focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15';

export const errId = (name: string) => `lead-${name}-error`;

/** Friendly error with an alert icon and a small fade-in. */
export function FieldError({ name, message }: { name: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <m.p
          id={errId(name)}
          className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] font-medium text-danger"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.2 }}
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          {message}
        </m.p>
      )}
    </AnimatePresence>
  );
}

export function FieldLabel({ htmlFor, id, children, optional }: { htmlFor?: string; id?: string; children: ReactNode; optional?: string }) {
  return (
    <label htmlFor={htmlFor} id={id} className="mb-2 block text-sm font-semibold text-dark">
      {children}
      {optional && <span className="ml-1 font-normal text-body">{optional}</span>}
    </label>
  );
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  error?: string;
  optional?: string;
};

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { name, label, error, optional, className, ...rest },
  ref,
) {
  const id = `lead-${name}`;
  return (
    <div className={className}>
      <FieldLabel htmlFor={id} optional={optional}>
        {label}
      </FieldLabel>
      <input
        ref={ref}
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId(name) : undefined}
        className={cn(inputBase, inputState(!!error))}
        {...rest}
      />
      <FieldError name={name} message={error} />
    </div>
  );
});

/** Small orange tick that draws itself in (top-right of a selected card). */
export function DrawnTick() {
  const reduced = usePrefersReducedMotion();
  return (
    <m.span
      aria-hidden="true"
      className="absolute right-2.5 top-2.5 flex size-5 items-center justify-center rounded-full bg-primary"
      initial={{ scale: reduced ? 1 : 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.12 } }}
      transition={{ duration: 0.2 }}
    >
      <svg viewBox="0 0 16 16" className="size-3">
        <m.path
          d="M3.5 8.4l2.8 2.8L12.5 5"
          fill="none"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: reduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : 0.08 }}
        />
      </svg>
    </m.span>
  );
}

type Option = { id: string; label: string; icon?: string; hint?: string };

type ChoiceGroupProps = {
  name: string;
  legend: string;
  options: readonly Option[];
  value: string | undefined;
  onChange: (id: string) => void;
  onBlur?: () => void;
  error?: string;
  className?: string;
  /** Grid classes for the cards. */
  gridClassName: string;
  /** Ref for the first radio (lets the form focus the group). */
  firstRef?: (el: HTMLInputElement | null) => void;
  /** Visually-different "wide" option ids (span the full row). */
  wide?: string[];
};

/** Radio group rendered as clickable cards — fieldset/legend, real radios, arrow-key navigation built in. */
export function ChoiceGroup({ name, legend, options, value, onChange, onBlur, error, className, gridClassName, firstRef, wide = [] }: ChoiceGroupProps) {
  return (
    <fieldset className={className} aria-invalid={error ? true : undefined} aria-describedby={error ? errId(name) : undefined}>
      <legend className="mb-3 text-sm font-semibold text-dark">{legend}</legend>
      <div className={gridClassName}>
        {options.map((o, i) => {
          const checked = value === o.id;
          const Icon = o.icon ? iconFor[o.icon] : undefined;
          return (
            <label
              key={o.id}
              className={cn(
                'relative flex min-h-[52px] cursor-pointer select-none gap-3 rounded-2xl border bg-white p-4 transition-[border-color,background-color,box-shadow] duration-200',
                Icon ? 'flex-col items-start' : 'items-center',
                checked ? 'border-primary bg-primary-50 shadow-[0_0_0_1px_var(--color-primary)]' : error ? 'border-danger/60' : 'border-border hover:border-primary-200',
                'has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/20',
                wide.includes(o.id) && 'sm:col-span-2',
              )}
            >
              <input
                ref={i === 0 ? firstRef : undefined}
                type="radio"
                name={name}
                value={o.id}
                checked={checked}
                onChange={() => onChange(o.id)}
                onBlur={onBlur}
                className="sr-only"
              />
              {Icon && (
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
              )}
              <span className="pr-6">
                <span className="block text-[0.9375rem] font-semibold leading-snug text-dark">{o.label}</span>
                {o.hint && <span className="mt-0.5 block text-[0.8125rem] text-body">{o.hint}</span>}
              </span>
              <AnimatePresence>{checked && <DrawnTick />}</AnimatePresence>
            </label>
          );
        })}
      </div>
      <FieldError name={name} message={error} />
    </fieldset>
  );
}
