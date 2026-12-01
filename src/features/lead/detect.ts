import { DEFAULT_COUNTRY, TIMEZONE_COUNTRY } from './config';
import { isPhoneCountry } from './phone';

export type DetectedBy = 'ip' | 'timezone' | 'language' | 'default' | 'user';
export type Detection = { country: string; by: DetectedBy };

const CACHE_KEY = 'lead-geo-ip';
const GEO_URL = import.meta.env.VITE_GEO_API ?? '/api/geo';
const IP_TIMEOUT_MS = 2500;

const valid = (c: unknown): c is string => typeof c === 'string' && /^[A-Z]{2}$/.test(c) && isPhoneCountry(c);

/**
 * Instant, offline guess (used as the form's initial value — no flicker, no prompts):
 * browser timezone → browser language region → default (Pakistan).
 */
export function guessCountry(): Detection {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const fromTz = TIMEZONE_COUNTRY[tz];
    if (valid(fromTz)) return { country: fromTz, by: 'timezone' };
  } catch {
    /* Intl unavailable */
  }
  try {
    for (const lang of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const region = new Intl.Locale(lang).region?.toUpperCase();
      if (valid(region)) return { country: region, by: 'language' };
    }
  } catch {
    /* Intl.Locale unavailable */
  }
  return { country: DEFAULT_COUNTRY, by: 'default' };
}

/**
 * Authoritative IP country from the hosting edge (Vercel x-vercel-ip-country /
 * Cloudflare cf-ipcountry) via /api/geo. Resolves null on any failure. Cached per session.
 */
export async function detectIpCountry(): Promise<Detection | null> {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached !== null) return valid(cached) ? { country: cached, by: 'ip' } : null;
  } catch {
    /* storage blocked */
  }
  try {
    const res = await fetch(GEO_URL, { signal: AbortSignal.timeout(IP_TIMEOUT_MS), credentials: 'omit' });
    const data = res.ok ? ((await res.json()) as { country?: unknown }) : null;
    const country = valid(data?.country) ? data.country : null;
    try {
      sessionStorage.setItem(CACHE_KEY, country ?? '');
    } catch {
      /* ignore */
    }
    return country ? { country, by: 'ip' } : null;
  } catch {
    return null; // offline, blocked, timeout, no /api/geo on this host
  }
}
