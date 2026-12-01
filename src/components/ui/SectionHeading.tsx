import { cn } from '@/lib/cn';
import { Reveal, TextReveal } from '@/motion';

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  /** Heading id, for aria-labelledby on the section. */
  id?: string;
  className?: string;
};

/** Eyebrow + masked title reveal + subtitle. */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  tone = 'light',
  id,
  className,
}: SectionHeadingProps) {
  const dark = tone === 'dark';
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <Reveal y={12}>
          <p
            className={cn(
              'mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]',
              dark ? 'text-primary-200' : 'text-primary',
            )}
          >
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            {eyebrow}
          </p>
        </Reveal>
      )}
      <span id={id} className="block">
        <TextReveal
          as="h2"
          text={title}
          className={cn(
            'text-3xl font-bold leading-[1.15] tracking-tight text-balance sm:text-4xl lg:text-[2.75rem]',
            dark && 'text-white',
          )}
        />
      </span>
      {subtitle && (
        <Reveal delay={0.15}>
          <p className={cn('mt-4 text-base leading-relaxed sm:text-lg', dark ? 'text-on-dark' : 'text-body')}>
            {subtitle}
          </p>
        </Reveal>
      )}
    </div>
  );
}
