/**
 * Framework-agnostic request handlers (Web Request → Response) for:
 *   GET  /api/geo   → { country: "PK" | null }
 *   POST /api/lead  → validates, enriches and forwards a lead
 *
 * Used by Vercel functions in /api and by the Vite dev/preview middleware.
 * Relative imports only (no "@/" aliases) so serverless bundlers can follow them.
 */
import { buildLead, leadRows } from '../src/features/lead/buildLead';
import { leadRequestSchema } from '../src/features/lead/schema';
import { getEnv } from './env';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

/* ── /api/geo ─────────────────────────────────────────────────────────────── */

export function handleGeo(request: Request): Response {
  const raw = (request.headers.get('x-vercel-ip-country') ?? request.headers.get('cf-ipcountry') ?? '').toUpperCase();
  // Cloudflare uses XX (unknown) and T1 (Tor).
  const country = /^[A-Z]{2}$/.test(raw) && raw !== 'XX' && raw !== 'T1' ? raw : null;
  return json(200, { country });
}

/* ── /api/lead ────────────────────────────────────────────────────────────── */

export async function handleLead(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json(405, { ok: false, error: 'Method not allowed' });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, error: 'Invalid JSON' });
  }

  // Honeypot: pretend success, keep nothing.
  if (body && typeof body === 'object' && (body as Record<string, unknown>).company_fax) {
    return json(200, { ok: true });
  }

  // Same zod schema as the browser.
  const parsed = leadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return json(422, { ok: false, error: 'Invalid lead', issues: parsed.error.issues.map((i) => i.path.join('.')) });
  }
  const v = parsed.data;

  const lead = buildLead(v, {
    referrer: request.headers.get('referer') ?? '',
    userAgent: request.headers.get('user-agent') ?? '',
  });

  const webhook = getEnv('LEAD_WEBHOOK_URL');
  const resendKey = getEnv('RESEND_API_KEY');
  const toEmail = getEnv('LEAD_TO_EMAIL');

  if (!webhook && !(resendKey && toEmail)) {
    // No destination configured: log so nothing is silently lost in development,
    // and tell the client honestly that it wasn't delivered anywhere.
    console.log('[lead] No LEAD_WEBHOOK_URL / RESEND_API_KEY set — lead not forwarded:\n', JSON.stringify(lead, null, 2));
    return json(200, { ok: true, delivered: false });
  }

  try {
    if (webhook) {
      const res = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    }
    if (resendKey && toEmail) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: getEnv('LEAD_FROM_EMAIL') || 'Leads <onboarding@resend.dev>',
          to: toEmail,
          reply_to: lead.email,
          subject: `New consultation: ${lead.name} (${lead.businessName}) — ${lead.serviceLabel}`,
          text: leadRows(lead)
            .map(([k, val]) => `${k}: ${val}`)
            .join('\n'),
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`Resend responded ${res.status}`);
    }
    return json(200, { ok: true, delivered: true });
  } catch (err) {
    console.error('[lead] Forwarding failed:', err);
    return json(502, { ok: false, error: 'Delivery failed' });
  }
}
