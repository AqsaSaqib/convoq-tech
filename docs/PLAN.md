# Build plan (4 steps)

**Stack:** React 19 + Vite 6 + TypeScript, Tailwind CSS v4 (tokens in `src/index.css` `@theme`), Framer Motion (`LazyMotion` + `domAnimation`, `m.*` only), Lenis, Lucide, React Hook Form + Zod, react-phone-number-input.

## Step 1 — Foundation, motion system, hero ✅
- Design tokens, UI primitives (`Button`, `Container`, `SectionHeading`, `Card`, `Logo`)
- `src/motion/`: tokens, `Reveal`, `Stagger`, `TextReveal`, `Marquee` (horizontal + vertical), `CountUp`, `MagneticButton`, `Spotlight`, `useParallax`, Lenis `SmoothScrollProvider`
- Preloader (once per session), scroll progress, navbar (hide on scroll, active indicator, mobile menu with focus trap)
- Hero with an animated dashboard illustration, a trust-strip marquee, and the testimonials wall (placeholder content)
- Anchored placeholder sections: services, about, results, contact

## Step 2 — Services, About, Results ✅
- Services grid (Spotlight cards, icons, outcomes), process / how-we-work timeline
- About / values block with `useParallax` decorative layers
- Results: `CountUp` only for **verified** numbers from config; case-study cards

## Step 3 — Conversion ✅
- Contact section: RHF + Zod form, `react-phone-number-input`, inline validation, success state
- FAQ accordion, final CTA band, full footer (contact details from `site.ts`, hidden when empty)

## Step 4 — Polish & launch readiness ✅ (see README → Remaining setup)
- SEO: meta/OG tags, JSON-LD (Organization), sitemap/robots, real canonical URL
- Performance pass (Lighthouse), image strategy, font subsetting
- Accessibility audit (keyboard, contrast, screen reader), cross-browser QA
- Replace every placeholder (`[Agency Name]`, testimonials in `src/config/testimonials.ts`)
