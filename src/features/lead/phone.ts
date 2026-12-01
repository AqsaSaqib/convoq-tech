import { getCountries, getCountryCallingCode, getExampleNumber, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js';
import examples from 'libphonenumber-js/mobile/examples';

const supported = new Set<string>(getCountries());

export function isPhoneCountry(code: string): code is CountryCode {
  return supported.has(code);
}

/** "+92" */
export function dialCode(country: string): string {
  return isPhoneCountry(country) ? `+${getCountryCallingCode(country)}` : '';
}

/** A realistic mobile example in national format, e.g. PK → "0301 2345678". */
export function exampleNumber(country: string): string {
  if (!isPhoneCountry(country)) return '';
  return getExampleNumber(country, examples)?.formatNational() ?? '';
}

/**
 * Accepts spaces, dashes, brackets, a leading 0, a "00" prefix or a pasted
 * full international number. Returns E.164 (e.g. "+971501234567") or null.
 */
export function toE164(raw: string, country: string): { e164: string; country?: string } | null {
  const cleaned = raw.trim().replace(/^00/, '+');
  if (!cleaned) return null;
  const parsed = parsePhoneNumberFromString(cleaned, isPhoneCountry(country) ? country : undefined);
  if (!parsed || !parsed.isValid()) return null;
  return { e164: parsed.number, country: parsed.country };
}
