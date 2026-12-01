import { LEAD_EMAIL } from './config';
import { leadRows, type Lead } from './buildLead';

export type EmailResult = 'sent' | 'activation' | 'failed';

const AJAX_ENDPOINT = import.meta.env.VITE_LEAD_EMAIL_ENDPOINT || `https://formsubmit.co/ajax/${LEAD_EMAIL}`;
/** Classic (non-AJAX) FormSubmit endpoint — same address without the `/ajax` segment. */
const FORM_ENDPOINT = AJAX_ENDPOINT.replace('/ajax/', '/');

function emailFields(lead: Lead): Record<string, string> {
  const body: Record<string, string> = {
    _subject: `New consultation request: ${lead.name} (${lead.businessName}) — ${lead.serviceLabel}`,
    _template: 'table',
    _captcha: 'false',
    // FormSubmit sets Reply-To from a field named "email", so replying answers the visitor.
    email: lead.email,
  };
  for (const [label, value] of leadRows(lead)) if (label !== 'Email') body[label] = value;
  return body;
}

/** 1st try: FormSubmit's AJAX API (lets us read the result). */
async function sendAjax(body: Record<string, string>): Promise<EmailResult> {
  try {
    const res = await fetch(AJAX_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: boolean | string; message?: string };
    if (res.ok && String(data.success) === 'true') return 'sent';
    if (/activat/i.test(data.message ?? '')) return 'activation';
    console.warn('[lead] FormSubmit AJAX did not accept the request:', res.status, data.message ?? data);
    return 'failed';
  } catch (err) {
    console.warn('[lead] FormSubmit AJAX request failed:', err);
    return 'failed';
  }
}

/**
 * Fallback: a normal HTML form POST into a hidden iframe. Plain form posts aren't
 * subject to CORS and are FormSubmit's primary integration, so this still delivers
 * when the AJAX call is blocked (CORS, ad-blockers, non-JSON/Cloudflare replies…).
 * The iframe's `load` event fires once FormSubmit has answered.
 */
function sendForm(body: Record<string, string>): Promise<EmailResult> {
  return new Promise((resolve) => {
    const name = `lead-mail-${Date.now()}`;
    const iframe = document.createElement('iframe');
    iframe.name = name;
    iframe.title = 'Lead email';
    iframe.tabIndex = -1;
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden;';

    const form = document.createElement('form');
    form.method = 'POST';
    form.action = FORM_ENDPOINT;
    form.target = name;
    form.acceptCharset = 'UTF-8';
    form.style.display = 'none';
    for (const [k, v] of Object.entries(body)) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = k;
      input.value = v;
      form.appendChild(input);
    }

    let settled = false;
    const finish = (result: EmailResult) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      // Leave the iframe a moment so the request isn't cancelled mid-flight.
      window.setTimeout(() => {
        form.remove();
        iframe.remove();
      }, 1000);
      resolve(result);
    };
    const timer = window.setTimeout(() => finish('failed'), 20_000);
    iframe.addEventListener('load', () => finish('sent'));

    document.body.append(iframe, form);
    try {
      form.submit();
    } catch (err) {
      console.warn('[lead] FormSubmit form post failed:', err);
      finish('failed');
    }
  });
}

/**
 * Emails a lead to LEAD_EMAIL straight from the browser via FormSubmit (free, no
 * API key, works on any static host). Returns:
 *   'sent'       — accepted for delivery
 *   'activation' — first use from this site: FormSubmit emailed an "Activate Form"
 *                  link to LEAD_EMAIL; nothing is delivered until it's clicked
 *   'failed'     — both the AJAX call and the form-post fallback failed
 */
export async function emailLead(lead: Lead): Promise<EmailResult> {
  const body = emailFields(lead);
  const result = await sendAjax(body);
  if (result !== 'failed') return result;
  // The iframe can't tell us if the post really arrived, so first make sure
  // FormSubmit is reachable at all (a no-cors request only fails on network errors).
  if (!(await reachable())) return 'failed';
  return sendForm(body);
}

async function reachable(): Promise<boolean> {
  try {
    await fetch(new URL(FORM_ENDPOINT).origin + '/', { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(10_000) });
    return true;
  } catch (err) {
    console.warn('[lead] FormSubmit is unreachable from this browser:', err);
    return false;
  }
}
