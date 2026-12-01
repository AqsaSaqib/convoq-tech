/**
 * Vercel Function: GET /api/geo → { "country": "PK" }
 * Reads Vercel's x-vercel-ip-country header (or Cloudflare's cf-ipcountry when proxied).
 */
import { handleGeo } from '../server/leadHandlers';

export function GET(request: Request) {
  return handleGeo(request);
}
