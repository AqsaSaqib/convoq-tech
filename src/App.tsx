import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { BackToTop } from '@/components/layout/BackToTop';
import { Footer } from '@/components/layout/Footer';
import { IntroContext, Preloader, markIntroSeen, shouldShowIntro } from '@/components/layout/Intro';
import { Navbar } from '@/components/layout/Navbar';
import { ScrollProgress } from '@/components/layout/ScrollProgress';
import { Hero } from '@/components/sections/Hero';
import { Benefits } from '@/components/sections/Benefits';
import { CaseStudies } from '@/components/sections/CaseStudies';
import { Faq } from '@/components/sections/Faq';
import { FinalCta } from '@/components/sections/FinalCta';
import { Metrics } from '@/components/sections/Metrics';
import { ProblemSolution } from '@/components/sections/ProblemSolution';
import { Process } from '@/components/sections/Process';
import { Testimonials } from '@/components/sections/Testimonials';
import { TrustStrip } from '@/components/sections/TrustStrip';
import { LegalHost } from '@/components/legal/LegalHost';
import { MotionProvider, SmoothScrollProvider } from '@/motion';

export default function App() {
  const [showIntro, setShowIntro] = useState(shouldShowIntro);
  const [introReady, setIntroReady] = useState(() => !showIntro);

  useEffect(() => {
    if (showIntro) markIntroSeen();
    // Only on first mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hero starts its entrance as the overlay begins to leave.
  const reveal = useCallback(() => {
    setShowIntro(false);
    setIntroReady(true);
  }, []);

  return (
    <MotionProvider>
      <SmoothScrollProvider>
        <IntroContext.Provider value={introReady}>
          <AnimatePresence>{showIntro && <Preloader onReveal={reveal} />}</AnimatePresence>

          <a
            href="#main"
            className="sr-only z-[110] rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          <ScrollProgress />
          <Navbar />

          <main id="main">
            <Hero />
            <TrustStrip />
            <ProblemSolution />
            <Benefits />
            <FinalCta />
            <Process />
            <CaseStudies />
            <Metrics />
            <Testimonials />
            <Faq />
          </main>

          <Footer />
          <BackToTop />
          <LegalHost />
        </IntroContext.Provider>
      </SmoothScrollProvider>
    </MotionProvider>
  );
}
