/**
 * EXAMPLE — Cloudflare Pages Functions (if you host on Cloudflare instead of Vercel).
 *
 * Create two files that re-use the shared handlers:
 *
 *   functions/api/geo.ts
 *     import { handleGeo } from '../../server/leadHandlers';
 *     export const onRequestGet = ({ request }: { request: Request }) => handleGeo(request);
 *
 *   functions/api/lead.ts
 *     import { handleLead } from '../../server/leadHandlers';
 *     export const onRequestPost = ({ request }: { request: Request }) => handleLead(request);
 *
 * Cloudflare adds the `cf-ipcountry` header, which handleGeo reads.
 * Enable the `nodejs_compat` flag so `process.env.LEAD_WEBHOOK_URL` is available,
 * and set LEAD_WEBHOOK_URL in Pages → Settings → Environment variables.
 */
export {};
