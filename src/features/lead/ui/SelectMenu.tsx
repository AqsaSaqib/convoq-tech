import { forwardRef, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { errId, inputBase, inputState } from './primitives';

export type MenuOption = { value: string; label: string };

type SelectMenuProps = {
  name: string;
  labelledBy: string;
  value: string | undefined;
  options: MenuOption[];
  placeholder: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  disabled?: boolean;
  /** Shown inside the list when there are no options. */
  emptyText?: string;
};

/**
 * Styled, accessible single-select (ARIA 1.2 "select-only combobox").
 * Keys: ↑/↓ move, Enter/Space choose or open, Esc closes, Home/End, type-ahead.
 */
export const SelectMenu = forwardRef<HTMLDivElement, SelectMenuProps>(function SelectMenu(
  { name, labelledBy, value, options, placeholder, onChange, onBlur, error, disabled, emptyText = 'No options' },
  ref,
) {
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const typed = useRef({ text: '', at: 0 });
  const selected = options.find((o) => o.value === value);

  const openMenu = () => {
    if (disabled) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const choose = (i: number) => {
    const o = options[i];
    if (!o) return;
    onChange(o.value);
    setOpen(false);
  };

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const last = options.length - 1;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) openMenu();
        else setActive((a) => Math.min(last, a + 1));
        return;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) openMenu();
        else setActive((a) => Math.max(0, a - 1));
        return;
      case 'Home':
        if (open) {
          e.preventDefault();
          setActive(0);
        }
        return;
      case 'End':
        if (open) {
          e.preventDefault();
          setActive(last);
        }
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (open) choose(active);
        else openMenu();
        return;
      case 'Escape':
        if (open) {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        }
        return;
      case 'Tab':
        setOpen(false);
        return;
    }
    // Type-ahead: jump to the first option starting with the typed letters.
    if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at > 700 ? '' : typed.current.text) + e.key.toLowerCase(), at: now };
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (i >= 0) {
        if (!open) openMenu();
        setActive(i);
      }
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <div
        ref={ref}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelledBy}
        aria-activedescendant={open && options[active] ? `${listId}-${active}` : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId(name) : undefined}
        aria-disabled={disabled || undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          if (!wrapRef.current?.contains(e.relatedTarget as Node | null)) {
            setOpen(false);
            onBlur?.();
          }
        }}
        className={cn(
          inputBase,
          inputState(!!error),
          'flex cursor-pointer items-center justify-between gap-3 pr-3',
          open && 'border-primary ring-4 ring-primary/15',
          disabled && 'cursor-not-allowed bg-soft/40 opacity-70',
        )}
      >
        <span className={cn('truncate', !selected && 'text-muted')}>{selected?.label ?? placeholder}</span>
        <ChevronDown aria-hidden="true" className={cn('size-5 shrink-0 text-primary transition-transform duration-200', open && 'rotate-180')} />
      </div>

      <AnimatePresence>
        {open && (
          <m.ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={labelledBy}
            data-lenis-prevent
            className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 max-h-72 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-white p-1.5 shadow-lift"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.16 }}
            style={{ originY: 0 }}
            onMouseDown={(e) => e.preventDefault()}
          >
            {options.length === 0 && <li className="px-3 py-3 text-sm text-body">{emptyText}</li>}
            {options.map((o, i) => (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                data-i={i}
                role="option"
                aria-selected={o.value === value}
                onClick={() => choose(i)}
                onMouseMove={() => i !== active && setActive(i)}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-[0.9375rem]',
                  i === active ? 'bg-soft text-dark' : 'text-dark',
                )}
              >
                {o.label}
                {o.value === value && <Check aria-hidden="true" className="size-4 shrink-0 text-primary" />}
              </li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>
    </div>
  );
});
