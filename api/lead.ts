/**
 * Vercel Function: POST /api/lead
 * Vercel deploys files in /api as serverless functions alongside the Vite build.
 * Env (Vercel dashboard): LEAD_WEBHOOK_URL (and optionally RESEND_API_KEY, LEAD_TO_EMAIL, LEAD_FROM_EMAIL).
 */
import { handleLead } from '../server/leadHandlers';

export function POST(request: Request) {
  return handleLead(request);
}
