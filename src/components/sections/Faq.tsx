import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { bookPath } from '@/config/site';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { faqs } from '@/data/faq';
import { cn } from '@/lib/cn';
import { Reveal, Stagger, StaggerItem, duration, ease, usePrefersReducedMotion } from '@/motion';

export function Faq() {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);
  const reduced = usePrefersReducedMotion();
  const baseId = useId();
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Arrow keys / Home / End move between questions (WAI-ARIA accordion pattern).
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = faqs.length - 1;
    const target =
      e.key === 'ArrowDown' ? (i === last ? 0 : i + 1)
      : e.key === 'ArrowUp' ? (i === 0 ? last : i - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null;
    if (target === null) return;
    e.preventDefault();
    buttonRefs.current[target]?.focus();
  };

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-surface py-24 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:self-start">
          <SectionHeading
            id="faq-title"
            align="left"
            eyebrow="FAQ"
            title="Questions, Answered Honestly."
            subtitle="The things businesses usually ask before working with us. Can’t find yours?"
          />
          <Reveal delay={0.2} className="mt-8">
            <Button href={bookPath} variant="secondary" icon={<ArrowRight className="size-4" />}>
              Ask us directly
            </Button>
          </Reveal>
        </div>

        <Stagger as="ul" className="space-y-3" stagger={0.06}>
          {faqs.map((f, i) => {
            const open = openId === f.id;
            const btnId = `${baseId}-q-${f.id}`;
            const panelId = `${baseId}-a-${f.id}`;
            return (
              <StaggerItem key={f.id} as="li">
                <div
                  className={cn(
                    'rounded-card border bg-surface transition-[border-color,box-shadow] duration-300',
                    open ? 'border-primary-200 shadow-card ring-4 ring-primary-50' : 'border-border',
                  )}
                >
                  <h3>
                    <button
                      ref={(el) => {
                        buttonRefs.current[i] = el;
                      }}
                      id={btnId}
                      type="button"
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenId(open ? null : f.id)}
                      onKeyDown={(e) => onKeyDown(e, i)}
                      className="flex w-full items-center justify-between gap-4 rounded-card px-5 py-4 text-left text-[0.9875rem] font-semibold text-dark sm:px-6 sm:py-5"
                    >
                      {f.question}
                      <m.span
                        aria-hidden="true"
                        className={cn(
                          'flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300',
                          open ? 'bg-primary text-white' : 'bg-primary-50 text-primary',
                        )}
                        animate={{ rotate: open ? 45 : 0 }}
                        transition={{ duration: 0.35, ease }}
                      >
                        <Plus className="size-4" />
                      </m.span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <m.div
                        id={panelId}
                        role="region"
                        aria-labelledby={btnId}
                        className="overflow-hidden"
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        transition={{ duration: reduced ? 0 : 0.4, ease }}
                      >
                        <m.p
                          className="px-5 pb-5 leading-relaxed text-body sm:px-6 sm:pb-6"
                          initial={{ opacity: 0, y: reduced ? 0 : 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: duration.fast + 0.1, delay: reduced ? 0 : 0.12 }}
                        >
                          {f.answer}
                        </m.p>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </section>
  );
}
