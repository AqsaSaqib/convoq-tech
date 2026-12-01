import { Fragment, type ReactNode } from 'react';
import { m, type Variants } from 'framer-motion';
import { usePrefersReducedMotion } from './hooks';
import { duration, ease, revealAmount, stagger as staggerToken } from './tokens';

type TextRevealProps = {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  /** Controlled mode: play when true. Omit to trigger on scroll into view. */
  play?: boolean;
  delay?: number;
  stagger?: number;
  /** Custom render for a word (e.g. to highlight one). Receives the word and its index. */
  renderWord?: (word: string, index: number) => ReactNode;
};

const wordVariants: Variants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { duration: duration.slow, ease } },
};
const wordVariantsReduced: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: duration.fast } },
};

/**
 * Splits a heading into words and slides each up from behind a mask.
 * The real sentence is kept in an sr-only span; the animated copy is aria-hidden.
 */
export function TextReveal({
  text,
  as: Tag = 'h2',
  className,
  play,
  delay = 0,
  stagger = staggerToken,
  renderWord,
}: TextRevealProps) {
  const reduced = usePrefersReducedMotion();
  const words = text.split(' ');
  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduced ? 0 : stagger, delayChildren: reduced ? 0 : delay } },
  };
  const trigger =
    play === undefined
      ? { whileInView: 'show', viewport: { once: true, amount: revealAmount } }
      : { animate: play ? 'show' : 'hidden' };

  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <m.span aria-hidden="true" variants={container} initial="hidden" {...trigger}>
        {words.map((word, i) => (
          <Fragment key={i}>
            <span className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-top">
              <m.span className="relative inline-block" variants={reduced ? wordVariantsReduced : wordVariants}>
                {renderWord ? renderWord(word, i) : word}
              </m.span>
            </span>
            {i < words.length - 1 && ' '}
          </Fragment>
        ))}
      </m.span>
    </Tag>
  );
}
