type Fbq = (cmd: 'track', event: string, params?: Record<string, unknown>) => void;
type Gtag = (cmd: 'event', event: string, params?: Record<string, unknown>) => void;

/**
 * Fires Meta Pixel "Lead" and GA4 "generate_lead" if those scripts are on the page.
 * Only non-personal data: the service and the currency.
 */
export function trackLead(service: string, currency: string) {
  const w = window as unknown as { fbq?: Fbq; gtag?: Gtag };
  try {
    w.fbq?.('track', 'Lead', { content_name: service, currency });
  } catch {
    /* pixel blocked or misconfigured */
  }
  try {
    w.gtag?.('event', 'generate_lead', { service, currency });
  } catch {
    /* gtag blocked or misconfigured */
  }
}
