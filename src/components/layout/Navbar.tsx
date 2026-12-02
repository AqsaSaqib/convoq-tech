import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { AnimatePresence, m, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { bookPath, navHref, navLinks, site } from '@/config/site';
import { cn } from '@/lib/cn';
import { MagneticButton, duration, ease, stagger, useMediaQuery, useScrollLock, useSmoothScroll } from '@/motion';
import { useActiveSection } from './useActiveSection';

const sectionIds = navLinks.map((l) => l.id);
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Floating "island" navbar: a glass pill detached from the viewport edges.
 * Becomes more opaque with a shadow once scrolled, hides on scroll-down and
 * returns on scroll-up. A white pill slides behind the active section's link.
 */
export function Navbar() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { navigateTo } = useSmoothScroll();

  useScrollLock(open);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 12);
    if (open) return;
    if (y > 160 && y - prev > 2) setHidden(true);
    else if (prev - y > 2 || y <= 160) setHidden(false);
  });

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (isDesktop) setOpen(false);
  }, [isDesktop]);

  useEffect(() => {
    if (open) headerRef.current?.querySelector<HTMLElement>('#mobile-menu a')?.focus();
  }, [open]);

  // Escape closes; Tab stays inside the header (pill + menu card) while open.
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab' || !headerRef.current) return;
    const items = Array.from(headerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onMobileLink = (e: MouseEvent, hash: string) => {
    e.preventDefault();
    close(false);
    requestAnimationFrame(() => navigateTo(hash));
  };

  const solid = scrolled || open;

  return (
    <>
      {/* Dim the page behind the mobile menu. Outside the header: a transformed parent would trap position:fixed. */}
      <AnimatePresence>
        {open && (
          <m.div
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-dark/30 backdrop-blur-[2px] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.fast }}
            onClick={() => close(false)}
          />
        )}
      </AnimatePresence>
    <m.header
      ref={headerRef}
      onKeyDown={onKeyDown}
      onFocusCapture={() => setHidden(false)}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
      initial={false}
      animate={{ y: hidden ? '-120%' : '0%' }}
      transition={{ duration: 0.4, ease }}
    >
      <div className="relative mx-auto max-w-6xl">
        {/* The pill */}
        <div className="relative flex h-16 items-center justify-between gap-4 rounded-full pl-4 pr-2 sm:pl-5">
          {/* Glass layer: present at the top, fuller + shadow once scrolled (opacity-only transition) */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-white/70 bg-surface/55 shadow-[0_1px_0_rgb(255_255_255/0.8)_inset] backdrop-blur-xl"
          />
          <m.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-border/80 bg-surface/85 shadow-[0_12px_32px_-14px_rgb(11_21_48/0.28)]"
            initial={false}
            animate={{ opacity: solid ? 1 : 0 }}
            transition={{ duration: duration.fast }}
          />

          <a href="#home" className="relative flex min-h-11 items-center rounded-full" aria-label={`${site.name} — back to top`}>
            <Logo />
          </a>

          <nav aria-label="Primary" className="relative hidden lg:block">
            <DesktopLinks active={active} />
          </nav>

          <div className="relative flex items-center gap-2">
            <div className="hidden sm:block">
              <MagneticButton>
                <Button href={bookPath} size="md" icon={<ArrowRight className="size-4" />} className="h-12 px-5 text-sm">
                  Book a Free Call
                </Button>
              </MagneticButton>
            </div>

            <button
              ref={toggleRef}
              type="button"
              className={cn(
                'flex size-12 items-center justify-center rounded-full transition-colors lg:hidden',
                open ? 'bg-dark text-white' : 'bg-soft text-dark hover:bg-primary-50',
              )}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              <span aria-hidden="true" className="relative block h-3 w-[1.125rem]">
                {[0, 1].map((i) => (
                  <m.span
                    key={i}
                    className="absolute left-0 h-0.5 w-full rounded-full bg-current"
                    style={{ top: i === 0 ? 0 : 10 }}
                    initial={false}
                    animate={open ? { y: i === 0 ? 5 : -5, rotate: i === 0 ? 45 : -45 } : { y: 0, rotate: 0 }}
                    transition={{ duration: 0.3, ease }}
                  />
                ))}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile: floating card under the pill */}
        <AnimatePresence>
          {open && (
              <m.div
                id="mobile-menu"
                data-lenis-prevent
                className="absolute inset-x-0 top-full mt-3 max-h-[calc(100dvh-6.5rem)] overflow-y-auto rounded-[28px] border border-border bg-surface p-3 shadow-lift lg:hidden"
                style={{ originY: 0 }}
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98, transition: { duration: duration.fast } }}
                transition={{ duration: 0.3, ease }}
              >
                <nav aria-label="Mobile">
                  <m.ul
                    initial="hidden"
                    animate="show"
                    variants={{ show: { transition: { staggerChildren: stagger, delayChildren: 0.04 } } }}
                  >
                    {navLinks.map((link) => {
                      const isActive = active === link.id;
                      return (
                        <m.li
                          key={link.id}
                          variants={{
                            hidden: { opacity: 0, y: 10 },
                            show: { opacity: 1, y: 0, transition: { duration: duration.base, ease } },
                          }}
                        >
                          <a
                            href={navHref(link)}
                            onClick={(e) => ('href' in link ? close(false) : onMobileLink(e, `#${link.id}`))}
                            aria-current={isActive ? 'true' : undefined}
                            className={cn(
                              'flex min-h-14 items-center justify-between rounded-2xl px-4 text-lg font-semibold tracking-tight transition-colors',
                              isActive ? 'bg-primary-50 text-primary' : 'text-dark hover:bg-soft',
                            )}
                          >
                            {link.label}
                            <ArrowUpRight aria-hidden="true" className={cn('size-5', isActive ? 'opacity-100' : 'opacity-30')} />
                          </a>
                        </m.li>
                      );
                    })}
                  </m.ul>
                </nav>
                <m.div
                  className="mt-2 border-t border-border p-1 pt-3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: duration.base, ease, delay: 0.04 + navLinks.length * stagger }}
                >
                  <Button
                    href={bookPath}
                    size="lg"
                    className="w-full"
                    icon={<ArrowRight className="size-4" />}
                    onClick={() => close(false)}
                  >
                    Book a Free Call
                  </Button>
                  {site.contact.email && (
                    <a href={`mailto:${site.contact.email}`} className="mt-3 flex min-h-11 items-center justify-center text-sm text-body">
                      {site.contact.email}
                    </a>
                  )}
                </m.div>
              </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.header>
    </>
  );
}

/**
 * Links in a soft inner track; a white pill slides to the active section.
 * The pill moves with a transform (x); its width eases on the pill element only,
 * which is absolutely positioned and never shifts surrounding layout.
 */
function DesktopLinks({ active }: { active: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pill, setPill] = useState({ x: 0, w: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const el = linkRefs.current[active];
      if (!el) return setPill((p) => ({ ...p, w: 0 }));
      setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [active]);

  return (
    <ul ref={listRef} className="relative flex items-center gap-0.5 rounded-full bg-soft/80 p-1 ring-1 ring-border/60">
      <m.span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 left-0 top-1 rounded-full bg-surface shadow-[0_1px_2px_rgb(11_21_48/0.08),0_4px_12px_-4px_rgb(11_21_48/0.12)]"
        initial={false}
        animate={{ x: pill.x, width: pill.w, opacity: pill.w ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
      />
      {navLinks.map((link) => (
        <li key={link.id} className="relative">
          <a
            ref={(el) => {
              linkRefs.current[link.id] = el;
            }}
            href={navHref(link)}
            aria-current={active === link.id ? 'true' : undefined}
            className={cn(
              'flex h-11 items-center rounded-full px-4 text-[0.875rem] font-medium transition-colors duration-200',
              active === link.id ? 'text-primary' : 'text-body hover:text-dark',
            )}
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
