import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Check, ChevronDown, Search } from 'lucide-react';
import { countries, countryName, flagUrl } from '@/lib/countries';
import { cn } from '@/lib/cn';
import { dialCode, isPhoneCountry } from '../phone';

/** Shown first in the list; everything else follows alphabetically. */
const PINNED = ['PK', 'AE', 'SA', 'GB', 'US', 'CA', 'IN', 'AU'];

const ALIASES: Record<string, string> = {
  GB: 'uk united kingdom britain england',
  US: 'usa america united states',
  AE: 'uae emirates dubai',
  SA: 'ksa saudi',
};

export function Flag({ code, className }: { code: string; className?: string }) {
  const src = flagUrl(code);
  return src ? (
    <img src={src} alt="" width={22} height={15} loading="lazy" className={cn('h-[15px] w-[22px] shrink-0 rounded-[3px] object-cover shadow-[0_0_0_1px_rgb(0_0_0/0.08)]', className)} />
  ) : (
    <span className={cn('h-[15px] w-[22px] shrink-0 rounded-[3px] bg-soft', className)} />
  );
}

type CountryPickerProps = {
  value: string;
  onChange: (code: string) => void;
  /** Visible label id of the WhatsApp field (for context). */
  describedBy?: string;
};

/**
 * Flag + dial-code trigger that opens a searchable country list.
 * Search box is an ARIA combobox; ↑/↓ move, Enter selects, Esc closes and returns focus.
 */
export function CountryPicker({ value, onChange, describedBy }: CountryPickerProps) {
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const all = useMemo(() => {
    const phone = countries.filter((c) => isPhoneCountry(c.code));
    const pinned = PINNED.map((code) => phone.find((c) => c.code === code)!).filter(Boolean);
    return [...pinned, ...phone.filter((c) => !PINNED.includes(c.code))];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, '');
    if (!q) return all;
    return all.filter((c) =>
      `${c.name} ${c.code} ${dialCode(c.code).slice(1)} ${ALIASES[c.code] ?? ''}`.toLowerCase().includes(q),
    );
  }, [all, query]);

  const openList = () => {
    setQuery('');
    setActive(Math.max(0, all.findIndex((c) => c.code === value)));
    setOpen(true);
  };
  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };
  const choose = (code?: string) => {
    if (!code) return;
    onChange(code);
    close();
  };

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const last = filtered.length - 1;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(last, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(filtered[active]?.code ?? filtered[0]?.code);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'Tab') {
      close(false);
    }
  };

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code: ${countryName(value)} ${dialCode(value)}. Change country`}
        aria-describedby={describedBy}
        onClick={() => (open ? close(false) : openList())}
        className={cn(
          'flex h-[52px] items-center gap-2 rounded-xl border bg-white pl-3 pr-2.5 text-[0.9375rem] font-medium text-dark outline-none transition-[border-color,box-shadow]',
          'border-border hover:border-primary-200 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15',
          open && 'border-primary ring-4 ring-primary/15',
        )}
      >
        <Flag code={value} />
        <span className="tabular-nums">{dialCode(value)}</span>
        <ChevronDown aria-hidden="true" className={cn('size-4 text-primary transition-transform', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            className="absolute left-0 top-[calc(100%+0.5rem)] z-40 w-[min(20rem,calc(100vw-3rem))] rounded-2xl border border-border bg-white p-2 shadow-lift"
            style={{ originX: 0, originY: 0 }}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ duration: 0.16 }}
          >
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-label="Search countries"
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={filtered[active] ? `${listId}-${filtered[active].code}` : undefined}
                autoComplete="off"
                placeholder="Search country or code"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onKey}
                className="h-11 w-full rounded-xl border border-border bg-white pl-9 pr-3 text-sm text-dark outline-none placeholder:text-muted focus:border-primary focus:ring-4 focus:ring-primary/15"
              />
            </div>
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label="Countries"
              data-lenis-prevent
              className="mt-2 max-h-64 overflow-y-auto overscroll-contain"
              onMouseDown={(e) => e.preventDefault()}
            >
              {filtered.length === 0 && <li className="px-3 py-3 text-sm text-body">No matching country</li>}
              {filtered.map((c, i) => (
                <li
                  key={c.code}
                  id={`${listId}-${c.code}`}
                  data-i={i}
                  role="option"
                  aria-selected={c.code === value}
                  onClick={() => choose(c.code)}
                  onMouseMove={() => i !== active && setActive(i)}
                  className={cn(
                    'flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm',
                    i === active ? 'bg-soft' : '',
                    i === PINNED.length - 1 && !query && 'mb-1 border-b border-border/60 pb-1',
                  )}
                >
                  <Flag code={c.code} />
                  <span className="min-w-0 flex-1 truncate text-dark">{c.name}</span>
                  <span className="tabular-nums text-body">{dialCode(c.code)}</span>
                  {c.code === value && <Check aria-hidden="true" className="size-4 text-primary" />}
                </li>
              ))}
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
