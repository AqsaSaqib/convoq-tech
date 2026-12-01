import { forwardRef, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { usePrefersReducedMotion } from '@/motion';
import { formatCalendarDate } from '../time';
import { errId, inputBase, inputState } from './primitives';

type DatePickerProps = {
  name: string;
  labelledBy: string;
  value: string; // "YYYY-MM-DD" or ""
  /** Earliest selectable date ("YYYY-MM-DD"). */
  min: string;
  /** Today's date (gets the orange dot). */
  today: string;
  onChange: (date: string) => void;
  onBlur?: () => void;
  error?: string;
};

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const pad = (n: number) => String(n).padStart(2, '0');
const toKey = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const fromKey = (k: string) => {
  const [y, mo, d] = k.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, d));
};
const addDays = (k: string, n: number) => {
  const d = fromKey(k);
  d.setUTCDate(d.getUTCDate() + n);
  return toKey(d);
};
const addMonths = (k: string, n: number) => {
  const d = fromKey(k);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return toKey(d);
};
const monthKey = (k: string) => k.slice(0, 7);
const longLabel = (k: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(fromKey(k));
const monthTitle = (k: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(fromKey(k));

/** Monday-first weeks covering the month of `k` (null = padding cell). */
function monthGrid(k: string): (string | null)[][] {
  const first = fromKey(`${monthKey(k)}-01`);
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday = 0
  const cells: (string | null)[] = [...Array(lead).fill(null)];
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${monthKey(k)}-${pad(d)}`);
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/**
 * Custom date picker (no native date input). Popover with a Monday-first grid,
 * roving focus and full keyboard support: arrows (±1 day / ±1 week), Home/End
 * (week start/end), PageUp/PageDown (±1 month), Enter/Space select, Esc closes.
 */
export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  { name, labelledBy, value, min, today, onChange, onBlur, error },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const dialogId = useId();
  const titleId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const gridRef = useRef<HTMLTableElement>(null);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(value || min);
  const view = monthKey(focused);
  const canGoBack = view > monthKey(min);

  const clamp = (k: string) => (k < min ? min : k);

  const openPicker = () => {
    setFocused(value && value >= min ? value : min);
    setOpen(true);
  };
  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };
  const pick = (k: string) => {
    if (k < min) return;
    onChange(k);
    close();
  };

  // Move DOM focus to the focused day while open.
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() =>
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus({ preventScroll: true }),
    );
    return () => cancelAnimationFrame(id);
  }, [open, focused]);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onGridKey = (e: KeyboardEvent) => {
    const map: Record<string, () => string> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -((fromKey(focused).getUTCDay() + 6) % 7)),
      End: () => addDays(focused, 6 - ((fromKey(focused).getUTCDay() + 6) % 7)),
      PageUp: () => addMonths(focused, -1),
      PageDown: () => addMonths(focused, 1),
    };
    if (map[e.key]) {
      e.preventDefault();
      setFocused(clamp(map[e.key]()));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(focused);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={(el) => {
          triggerRef.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        aria-labelledby={`${labelledBy} ${dialogId}-value`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId(name) : undefined}
        onClick={() => (open ? close(false) : openPicker())}
        onBlur={() => !open && onBlur?.()}
        className={cn(inputBase, inputState(!!error), 'flex items-center justify-between gap-3 pr-3 text-left', open && 'border-primary ring-4 ring-primary/15')}
      >
        <span id={`${dialogId}-value`} className={cn(!value && 'text-muted')}>
          {value ? formatCalendarDate(value) : 'Select a date'}
        </span>
        <Calendar aria-hidden="true" className="size-5 shrink-0 text-primary" />
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            id={dialogId}
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                close();
              }
            }}
            className="absolute left-0 top-[calc(100%+0.5rem)] z-40 w-[min(20.5rem,calc(100vw-3rem))] rounded-3xl border border-border bg-white p-4 shadow-lift"
            style={{ originX: 0, originY: 0 }}
            initial={{ opacity: 0, scale: reduced ? 1 : 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.96, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18 }}
          >
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setFocused(clamp(addMonths(focused, -1)))}
                disabled={!canGoBack}
                aria-label="Previous month"
                className="flex size-10 items-center justify-center rounded-full text-dark transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </button>
              <p id={titleId} aria-live="polite" className="text-[0.9375rem] font-semibold text-dark">
                {monthTitle(focused)}
              </p>
              <button
                type="button"
                onClick={() => setFocused(addMonths(focused, 1))}
                aria-label="Next month"
                className="flex size-10 items-center justify-center rounded-full text-dark transition-colors hover:bg-soft"
              >
                <ChevronRight aria-hidden="true" className="size-5" />
              </button>
            </div>

            <table ref={gridRef} role="grid" aria-labelledby={titleId} className="w-full border-collapse" onKeyDown={onGridKey}>
              <thead>
                <tr>
                  {WEEKDAYS.map((d) => (
                    <th key={d} scope="col" className="pb-1.5 text-center text-xs font-medium text-body">
                      <abbr title={d} className="no-underline">
                        {d.slice(0, 2)}
                      </abbr>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthGrid(focused).map((week, wi) => (
                  <tr key={wi}>
                    {week.map((k, di) => {
                      if (!k) return <td key={di} />;
                      const past = k < min;
                      const isSelected = k === value;
                      const isToday = k === today;
                      return (
                        <td key={k} className="p-0.5 text-center">
                          <button
                            type="button"
                            data-date={k}
                            tabIndex={k === focused ? 0 : -1}
                            aria-selected={isSelected}
                            aria-disabled={past || undefined}
                            aria-label={`${longLabel(k)}${isToday ? ' (today)' : ''}${past ? ' (unavailable)' : ''}`}
                            onClick={() => pick(k)}
                            className={cn(
                              'relative mx-auto flex size-10 items-center justify-center rounded-full text-sm tabular-nums outline-none transition-colors',
                              'focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                              isSelected
                                ? 'bg-primary font-semibold text-white'
                                : past
                                  ? 'cursor-not-allowed text-body/40'
                                  : 'text-dark hover:bg-soft',
                            )}
                          >
                            {Number(k.slice(8))}
                            {isToday && !isSelected && (
                              <span aria-hidden="true" className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-primary" />
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
});

