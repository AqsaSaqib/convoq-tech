# Convoq Tech — One-Page Marketing Agency Website

A production-ready, single-page website for a performance-marketing agency: premium motion, honest content
placeholders, and a lead-generation form with country detection, international phone validation and
per-currency budgets.

**Stack:** React 19 · Vite 6 · TypeScript · Tailwind CSS v4 · Framer Motion (`LazyMotion` + `domAnimation`) ·
Lenis · Lucide · React Hook Form + Zod · libphonenumber-js · Vercel Functions (`/api`)

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check (tsc -b) + production build → dist/
npm run preview    # serve dist/ on http://localhost:4173
```

Requires Node 18+ (developed on Node 24).

---

## What's on the page

| Section | Anchor | Notes |
|---|---|---|
| Preloader | — | ≤1.2 s, once per session, skipped with reduced motion |
| Navbar | — | Frosted on scroll, hides on scroll-down, sliding active-section underline, accessible mobile menu |
| Hero | `#home` | Masked word reveal, magnetic CTA, animated sample-data dashboard, Audit → Strategy → Launch → Scale |
| Trust strip | `#trust` | Capability marquee (no logos/partnerships implied) |
| Problem → Solution | `#problem` | Scroll-drawn connector, check-draw solutions |
| Benefits ("Why work with us") | `#about` | Sticky-scroll showcase (desktop), stacked reveals (mobile) |
| Final CTA ("Let's talk") | `#get-started` | Rotating rings + drifting glow |
| Process ("How we work") | `#process` | Scroll-linked timeline fill |
| Case studies | `#results` | Illustrative projects, shared-layout modal |
| Focus metrics | `#metrics` | Bento; numbers only render when `verified: true` |
| Contact (separate page) | `/book/` | 3-step consultation booking form on its own page; every "Book a Free Call" / strategy-call button opens it — see below |
| Testimonials | `#testimonials` | Vertical-column wall; badged samples until real reviews exist |
| FAQ | `#faq` | WAI-ARIA accordion |
| Footer | — | Brand, quick links, CTA, legal dialogs, oversized wordmark, back-to-top |

---

## Project structure

```
src/
  config/        site.ts (business details, SEO), budgets.ts (budget tiers per currency)
  data/          All section content — services, benefits, process, caseStudies,
                 metrics, testimonials, faq, problemSolution
  motion/        The motion system (see below)
  components/
    ui/          Button, Container, Card, SectionHeading, Logo, ServiceLink
    layout/      Navbar, Intro (preloader), ScrollProgress, Footer, BackToTop
    sections/    One file per page section
    legal/       LegalDialog + template Privacy/Terms text
  features/lead/ Consultation booking form
    config.ts    ALL copy, services, goals, countries→currency, budget tiers, timezones, hours
    schema.ts    The one zod schema (per-step on the client, whole on the server)
    time.ts      PKT slot maths + local-time labels   phone.ts  libphonenumber helpers
    detect.ts    Country detection (IP → timezone → language → default)   analytics.ts  Pixel/GA4
    ui/          LeadForm, SelectMenu, DatePicker, CountryPicker, primitives
  lib/           countries (names + flags), serviceSelection, legal, useFocusTrap, cn
api/             Vercel Functions: geo.ts (GET /api/geo), lead.ts (POST /api/lead)
server/          leadHandlers.ts (shared by /api and the local dev/preview middleware), env.ts
server-examples/ Cloudflare Pages Functions wiring
public/          favicon.svg, site.webmanifest
vite.config.ts   Includes the `seo()` plugin (head tags, JSON-LD, robots.txt, sitemap.xml)
```

---

## The motion system (`src/motion/`)

All motion reads from **`src/motion/tokens.ts`**:

```ts
export const duration = { fast: 0.2, base: 0.5, slow: 0.8 };
export const ease = [0.22, 1, 0.36, 1];   // signature ease-out
export const stagger = 0.08;               // seconds between staggered children
export const revealDistance = 24;          // px a revealed element rises
export const revealAmount = 0.2;           // visible fraction that triggers a reveal
```

Change these to retune the whole site. The same ease is exposed to CSS as `--ease-signature`
(`ease-signature` utility) in `src/index.css`.

| Building block | Use |
|---|---|
| `<Reveal>` | Fade + rise once at ~20 % visibility |
| `<Stagger>` / `<StaggerItem>` | Sequential child reveals |
| `<TextReveal>` | Word-by-word masked slide-up; real text kept in an sr-only span |
| `<Marquee>` | Horizontal or vertical infinite loop (CSS transform), pause on hover/focus, edge fades |
| `<CountUp>` | Animates a number in view — used only for verified/sample-labelled numbers |
| `<MagneticButton>` | Cursor-follow on fine pointers |
| `<Spotlight>` | Cursor glow on cards (fine pointers) |
| `useParallax()` | Small scroll-linked translate for decorative layers |
| `SmoothScrollProvider` | Lenis on Framer's frame loop; every `#anchor` link gets the sticky-header offset and moves focus |

Rules enforced throughout: transform/opacity only; reveals fire **once**; infinite loops pause when off-screen;
`prefers-reduced-motion` disables Lenis, parallax, marquees, magnetic/spotlight, shake and loops (content shows
with quick fades); cursor effects are off on touch devices. `layoutId` (case-study modal) uses `domMax`, which is
code-split into its own chunk.

---

## Environment variables

Copy `.env.example` → `.env.local`. **Anything starting with `VITE_` is public** — never put secrets there.

| Variable | Where | Purpose |
|---|---|---|
| `LEAD_WEBHOOK_URL` | server | Where each lead is POSTed (10 s timeout). Zapier/Make/n8n, CRM webhook, Google Apps Script → Sheet… |
| `RESEND_API_KEY`, `LEAD_TO_EMAIL`, `LEAD_FROM_EMAIL` | server | Optional: also email each lead via Resend |
| `VITE_LEAD_API`, `VITE_GEO_API` | frontend | Optional endpoint overrides (default `/api/lead`, `/api/geo`) |

With neither a webhook nor Resend configured, `/api/lead` logs the lead to the server console and the thank-you
screen shows a "not delivered" setup notice — leads are never silently claimed as sent.

---

## Consultation booking form (`#contact`)

Three steps (business → budget & goal → time slot & details), progress bar, per-step validation, Enter advances on
steps 1–2, custom dropdowns, calendar popover and country picker with full keyboard support.

**Edit everything in `src/features/lead/config.ts`:** copy, business types, services, goals, the
country → currency map (`COUNTRY_CURRENCY`, others → USD), budget tiers per currency (`BUDGET_BOUNDARIES`),
lead-quality per tier, the timezone → country map, working hours, and **`AGENCY_WHATSAPP`** (your number, digits
only — the "Chat on WhatsApp now" button is hidden until it's set).

**Country detection** (no pop-ups, no location permission):
1. `GET /api/geo` reads the hosting edge header — Vercel `x-vercel-ip-country`, Cloudflare `cf-ipcountry` → `"ip"`
2. browser timezone mapped to a country → `"timezone"`
3. `navigator.language` region → `"language"`
4. otherwise Pakistan → `"default"`

Steps 2–4 run instantly as the initial value; the IP answer then replaces it unless the visitor has already changed
the country (→ `"user"`). The country sets the dial code + example number and the budget currency.

**Consultation slots:** 12:00 PM – 6:30 PM PKT in 30-min slots (calls end by 7 PM), shown in the visitor's own
timezone with its name; past slots are hidden; times are stored as `2026-10-14T15:00:00+05:00`.

**Email delivery:** every booking is emailed to `LEAD_EMAIL` (`src/features/lead/config.ts`, currently
mhamzasaqib01@gmail.com) straight from the browser via [FormSubmit](https://formsubmit.co) — free, no API key, works on
any host including plain static hosting. **One-time activation:** the first submission from the live site makes
FormSubmit send an "Activate Form" email to that inbox; click it once and every later booking is delivered. Optional:
after activating, put FormSubmit's random alias URL in `VITE_LEAD_EMAIL_ENDPOINT` to keep the address out of the page.

**Submission:** in parallel, the browser also POSTs to `/api/lead` (if deployed); the route re-validates with the same zod schema, silently drops
honeypot (`company_fax`) hits, works out currency, budget label and lead quality itself, normalises WhatsApp to
E.164, then forwards to `LEAD_WEBHOOK_URL` (and/or Resend). Meta Pixel `Lead` and GA4 `generate_lead` fire on
success (service + currency only) when those scripts are on the page.

**Hosting:** on Vercel, `/api/*.ts` deploy automatically as Functions next to the Vite build. On Cloudflare Pages
see `server-examples/geo-cloudflare.ts`. Locally, `npm run dev` / `npm run preview` serve the same handlers.

---

## Adding real content

| What | Where |
|---|---|
| Agency name, URL, email, phone, address, socials, SEO title, share image | `src/config/site.ts` (also update `public/site.webmanifest`) |
| Services (form dropdown + footer links) | `src/data/services.ts` |
| Case studies | `src/data/caseStudies.ts` — set `illustrative: false`; add `value` + `verified: true` to outcomes only for provable figures |
| Metrics band | `src/data/metrics.ts` — `verified: true` + `value` renders a CountUp number |
| Testimonials | `src/data/testimonials.ts` — real, approved reviews only; set `SHOW_SAMPLE_REVIEWS = false` before launch |
| FAQ | `src/data/faq.ts` (items marked `CONFIRM` need a business decision) |
| Hero sample dashboard | `src/components/sections/HeroVisual.tsx` (labelled "Sample data") |
| Legal text | `src/components/legal/legalContent.tsx` |

Social links render only for real `https://` URLs. Organization JSON-LD is emitted only once `site.name` and
`site.url` are real (no brackets / `example.com`).

---

## Remaining setup before launch

- [ ] Set the real canonical URL and contact details in `src/config/site.ts` and `site.webmanifest`.
- [ ] After going live, submit one test booking and click FormSubmit's "Activate Form" email (sent to mhamzasaqib01@gmail.com).
- [ ] Optional: deploy on Vercel and set `LEAD_WEBHOOK_URL` to also send leads to a CRM/Sheet.
- [ ] Set `AGENCY_WHATSAPP` in `src/features/lead/config.ts`.
- [ ] Have the Privacy Policy and Terms reviewed by a legal professional and fill in the bracketed items.
- [ ] Replace sample testimonials, illustrative case studies and FAQ `CONFIRM` answers with real content.
- [ ] Add a 1200×630 share image and set `site.ogImage`; add PNG app icons (180×180 apple-touch, 192/512 manifest) if you need them — only an SVG favicon is included.
- [ ] Run Lighthouse on the deployed URL and test on real mobile hardware.

## Known limitations

- Single-page app: content renders with JavaScript (good for Google, weaker for some crawlers/social previews). Pre-rendering (e.g. `vite-plugin-ssr`/static export) is a possible follow-up.
- Outside an edge host (e.g. plain static hosting) there's no IP header, so detection falls back to timezone → language → Pakistan.
- `libphonenumber-js` metadata is the bulk of the lazy-loaded form chunk (76 kB gzip total); it's preloaded during idle time.
- Flags are SVG files from `country-flag-icons` (emoji flags don't render on Windows).
