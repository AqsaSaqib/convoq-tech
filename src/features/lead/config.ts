/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  LEAD FORM CONFIG — every piece of copy, option, country and budget tier.
 *  Edit here; the UI, validation and the /api/lead server route all read it.
 *
 *  Keep this file free of React and of "@/…" path aliases: it is also imported
 *  by the serverless functions in /api.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Your details ─────────────────────────────────────────────────────────── */

/**
 * Your WhatsApp number in international format, digits only (e.g. "923001234567").
 * Used for the "Chat on WhatsApp now" button. Empty = the button is hidden.
 */
export const AGENCY_WHATSAPP = '';

/**
 * Every booking is emailed to this address (via FormSubmit — see emailLead.ts).
 * The first submission from a new website triggers a one-time "Activate Form"
 * email to this inbox; click it once and delivery starts.
 */
export const LEAD_EMAIL = 'mhamzasaqib01@gmail.com';

/* ── Copy ─────────────────────────────────────────────────────────────────── */

export const copy = {
  eyebrow: 'Free consultation',
  title: 'Let’s Talk About Your Growth.',
  subtitle: 'Answer three quick questions and pick a time — we’ll come back with a clear plan for your next stage of growth.',
  duration: 'About 1 minute',
  nextHint: 'Choose one option in each group to continue.',
  next: 'Next',
  back: 'Back',
  submit: 'Book My Consultation',
  sending: 'Sending…',
  error: 'Something went wrong and your request wasn’t sent. Please try again, or message us on WhatsApp.',
  privacy: 'By booking, you agree we can contact you about this request. We never share your details.',
  steps: [
    { title: 'Tell us about your business' },
    { title: 'Your budget and main goal' },
    {
      title: 'Select your time slot for consultation',
      subtitle: 'We’ll confirm your call on WhatsApp and email.',
    },
  ],
  fields: {
    businessType: 'What type of business do you run?',
    consultantType: 'What kind of consulting do you do?',
    consultantTypePlaceholder: 'e.g. Business, finance, HR consulting',
    coachType: 'What kind of coaching do you offer?',
    coachTypePlaceholder: 'e.g. Fitness, life, career coaching',
    ecommerceType: 'What type of e-commerce business do you run?',
    ecommerceTypePlaceholder: 'e.g. Clothing, skincare, electronics',
    otherBusiness: 'Describe your business',
    otherBusinessPlaceholder: 'e.g. Real estate agency',
    service: 'Which service are you interested in?',
    servicePlaceholder: 'Select a service',
    budget: 'Monthly ad budget',
    goal: 'What’s your main goal?',
    date: 'Call date',
    datePlaceholder: 'Select a date',
    time: 'Call time',
    timePlaceholder: 'Select a time',
    name: 'Your name',
    businessName: 'Business name',
    email: 'Email',
    whatsapp: 'WhatsApp number',
    website: 'Website',
    optional: '(optional)',
  },
  thankYou: {
    title: (firstName: string) => `Thanks, ${firstName}. Your request is in.`,
    body: 'We’ll confirm your consultation on WhatsApp and email shortly.',
    whatsapp: 'Chat on WhatsApp now',
    whatsappMessage: (name: string, business: string, service: string) =>
      `Hi! I’m ${name} from ${business}. I just booked a consultation about ${service}.`,
  },
  trust: ['Your details stay private', 'No obligation, no spam', 'Takes about a minute'],
} as const;

/* ── Options ──────────────────────────────────────────────────────────────── */

/** `icon` keys are mapped to Lucide icons in the UI (keeps this file React-free). */
export const businessTypes = [
  { id: 'consultant', label: 'Consultant', icon: 'briefcase' },
  { id: 'coach', label: 'Coach', icon: 'graduation-cap' },
  { id: 'ecommerce', label: 'E-commerce', icon: 'shopping-bag' },
  { id: 'other', label: 'Other', icon: 'ellipsis' },
] as const;

/**
 * Service ids reuse the site's service slugs where they exist, so the footer's
 * "?service=…" links preselect the matching option.
 */
export const services = [
  { id: 'performance-marketing', label: 'Performance Marketing' },
  { id: 'meta-ads', label: 'Meta Ads' },
  { id: 'google-ads', label: 'Google Ads' },
  { id: 'lead-generation', label: 'Lead Generation' },
  { id: 'e-commerce', label: 'E-commerce' },
] as const;

export const goals = [
  { id: 'lead-generation', label: 'Lead Generation', icon: 'users' },
  { id: 'sales', label: 'Sales', icon: 'cart' },
  { id: 'appointments', label: 'Book Appointments / Consultation', icon: 'calendar-check' },
  { id: 'whatsapp-ads', label: 'WhatsApp Ads', icon: 'message' },
] as const;

/* ── Countries & currencies ───────────────────────────────────────────────── */

/** Used when IP, timezone and language detection all fail. */
export const DEFAULT_COUNTRY = 'PK';

export const currencies = ['PKR', 'AED', 'SAR', 'GBP', 'USD'] as const;
export type Currency = (typeof currencies)[number];

/** Country → budget currency. Any country not listed uses DEFAULT_CURRENCY. Add rows freely. */
export const COUNTRY_CURRENCY: Record<string, Currency> = {
  PK: 'PKR',
  AE: 'AED',
  SA: 'SAR',
  GB: 'GBP',
  US: 'USD',
};
export const DEFAULT_CURRENCY: Currency = 'USD';

export function currencyFor(country: string): Currency {
  return COUNTRY_CURRENCY[country.toUpperCase()] ?? DEFAULT_CURRENCY;
}

/** Budget tier boundaries per currency: tier_1 < b0 ≤ tier_2 < b1 ≤ tier_3 < b2 ≤ tier_4. */
export const BUDGET_BOUNDARIES: Record<Currency, [number, number, number]> = {
  PKR: [100_000, 300_000, 1_000_000],
  AED: [2_000, 5_000, 15_000],
  SAR: [2_000, 5_000, 15_000],
  GBP: [500, 1_500, 4_000],
  USD: [500, 1_500, 5_000],
};

export const budgetTierIds = ['tier_1', 'tier_2', 'tier_3', 'tier_4', 'unsure'] as const;
export type BudgetTierId = (typeof budgetTierIds)[number];

/** Internal lead-quality tag per tier — never shown to visitors; computed on the server. */
export const TIER_QUALITY: Record<BudgetTierId, 'low' | 'medium' | 'high'> = {
  tier_1: 'low',
  tier_2: 'medium',
  tier_3: 'high',
  tier_4: 'high',
  unsure: 'low',
};

const compactOver = 1_000_000;
function money(n: number, currency: Currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
    ...(n >= compactOver ? { notation: 'compact' as const } : {}),
  }).format(n);
}
function plain(n: number) {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
    ...(n >= compactOver ? { notation: 'compact' as const } : {}),
  }).format(n);
}

/** e.g. PKR → "Under PKR 100,000", "PKR 100,000 – 300,000", "PKR 300,000 – 1M", "PKR 1M+", "Not sure yet". */
export function budgetLabel(tier: BudgetTierId, currency: Currency): string {
  const [a, b, c] = BUDGET_BOUNDARIES[currency];
  switch (tier) {
    case 'tier_1':
      return `Under ${money(a, currency)}`;
    case 'tier_2':
      return `${money(a, currency)} – ${plain(b)}`;
    case 'tier_3':
      return `${money(b, currency)} – ${plain(c)}`;
    case 'tier_4':
      return `${money(c, currency)}+`;
    case 'unsure':
      return 'Not sure yet';
  }
}

/**
 * Browser timezone → country, used when the IP header isn't available.
 * Add zones as needed (IANA names).
 */
export const TIMEZONE_COUNTRY: Record<string, string> = {
  'Asia/Karachi': 'PK',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Asia/Qatar': 'QA',
  'Asia/Kuwait': 'KW',
  'Asia/Bahrain': 'BH',
  'Asia/Muscat': 'OM',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Dhaka': 'BD',
  'Asia/Colombo': 'LK',
  'Asia/Kathmandu': 'NP',
  'Asia/Kabul': 'AF',
  'Asia/Tehran': 'IR',
  'Asia/Baghdad': 'IQ',
  'Asia/Amman': 'JO',
  'Asia/Beirut': 'LB',
  'Asia/Jerusalem': 'IL',
  'Africa/Cairo': 'EG',
  'Europe/Istanbul': 'TR',
  'Asia/Singapore': 'SG',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Jakarta': 'ID',
  'Asia/Manila': 'PH',
  'Asia/Bangkok': 'TH',
  'Asia/Hong_Kong': 'HK',
  'Asia/Shanghai': 'CN',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU',
  'Pacific/Auckland': 'NZ',
  'Europe/London': 'GB',
  'Europe/Dublin': 'IE',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'Europe/Zurich': 'CH',
  'Europe/Vienna': 'AT',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Helsinki': 'FI',
  'Europe/Warsaw': 'PL',
  'Europe/Lisbon': 'PT',
  'Europe/Athens': 'GR',
  'Europe/Moscow': 'RU',
  'Africa/Johannesburg': 'ZA',
  'Africa/Lagos': 'NG',
  'Africa/Nairobi': 'KE',
  'Africa/Casablanca': 'MA',
  'America/New_York': 'US',
  'America/Detroit': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Phoenix': 'US',
  'America/Los_Angeles': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
  'America/Mexico_City': 'MX',
  'America/Sao_Paulo': 'BR',
  'America/Argentina/Buenos_Aires': 'AR',
  'America/Bogota': 'CO',
  'America/Lima': 'PE',
  'America/Santiago': 'CL',
};

/* ── Consultation hours ───────────────────────────────────────────────────── */

/** Working hours in Pakistan time. PKT is UTC+5 all year (no daylight saving). */
export const HOURS = {
  timeZone: 'Asia/Karachi',
  abbreviation: 'PKT',
  utcOffset: '+05:00',
  offsetMinutes: 300,
  /** First and last slot start (24h, PKT). 30-minute slots: 12:00 … 18:30. */
  firstSlot: '12:00',
  lastSlot: '18:30',
  slotMinutes: 30,
} as const;
