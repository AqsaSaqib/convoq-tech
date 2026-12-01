import { ArrowLeft } from 'lucide-react';
import { LegalHost } from '@/components/legal/LegalHost';
import { BackToTop } from '@/components/layout/BackToTop';
import { Footer } from '@/components/layout/Footer';
import { Contact } from '@/components/sections/Contact';
import { Logo } from '@/components/ui/Logo';
import { site } from '@/config/site';
import { MotionProvider, SmoothScrollProvider } from '@/motion';

/** Standalone page (/book/) for the "Book a Free Call" consultation form. */
export default function BookPage() {
  return (
    <MotionProvider>
      <SmoothScrollProvider>
        <a
          href="#main"
          className="sr-only z-[110] rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>

        <header className="px-3 pt-3 sm:px-5 sm:pt-4">
          <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 rounded-full border border-border/80 bg-surface/85 pl-4 pr-2 shadow-[0_12px_32px_-14px_rgb(11_21_48/0.28)] sm:pl-5">
            <a href="/" className="flex min-h-11 items-center rounded-full" aria-label={`${site.name} — home`}>
              <Logo />
            </a>
            <a
              href="/"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-soft px-4 text-sm font-semibold text-dark transition-colors hover:bg-primary-50 hover:text-primary sm:px-5"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              <span>
                Back<span className="hidden sm:inline"> to home</span>
              </span>
            </a>
          </div>
        </header>

        <main id="main">
          <Contact className="bg-soft pb-24 pt-12 sm:pb-28 sm:pt-16" />
        </main>

        <Footer linkBase="/" showCta={false} />
        <BackToTop />
        <LegalHost />
      </SmoothScrollProvider>
    </MotionProvider>
  );
}
