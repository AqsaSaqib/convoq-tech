import { BUDGET_BOUNDARIES, TIER_QUALITY, budgetLabel, businessTypes, currencyFor, goals, services } from './config';
import { toE164 } from './phone';
import type { LeadRequest } from './schema';
import { isoPKT, slotLabelLocal, slotLabelPKT } from './time';

/**
 * Turns validated form values into the lead record that gets emailed / forwarded.
 * Shared by the browser (email) and the /api/lead route, so both send identical data.
 * Relative imports only — this file is also bundled into the serverless function.
 */
const labelOf = <T extends readonly { id: string; label: string }[]>(list: T, id: string) =>
  list.find((x) => x.id === id)?.label ?? id;

export function buildLead(v: LeadRequest, ctx: { referrer?: string; userAgent?: string } = {}) {
  const currency = currencyFor(v.country); // derived from the country, never trusted from input
  const phone = toE164(v.whatsapp, v.country);
  const tz = /^[A-Za-z_]+(\/[A-Za-z0-9_+-]+)*$/.test(v.visitorTimezone) ? v.visitorTimezone : 'UTC';
  let slotLocal: string;
  try {
    slotLocal = slotLabelLocal(v.date, v.time, tz);
  } catch {
    slotLocal = slotLabelLocal(v.date, v.time, 'UTC');
  }

  return {
    name: v.name,
    businessName: v.businessName,
    email: v.email,
    whatsapp: phone?.e164 ?? v.whatsapp,
    website: v.website || undefined,
    businessType: v.businessType,
    businessTypeLabel: labelOf(businessTypes, v.businessType),
    ...(v.businessType === 'consultant' ? { consultantType: v.consultantType } : {}),
    ...(v.businessType === 'coach' ? { coachType: v.coachType } : {}),
    ...(v.businessType === 'ecommerce' ? { ecommerceType: v.ecommerceType } : {}),
    ...(v.businessType === 'other' ? { otherBusiness: v.otherBusiness } : {}),
    service: v.service,
    serviceLabel: labelOf(services, v.service),
    goal: v.goal,
    goalLabel: labelOf(goals, v.goal),
    country: v.country,
    countryDetectedBy: v.countryDetectedBy,
    currency,
    budgetTier: v.budgetTier,
    budgetLabel: budgetLabel(v.budgetTier, currency),
    budgetBoundaries: BUDGET_BOUNDARIES[currency],
    leadQuality: TIER_QUALITY[v.budgetTier],
    consultationAt: isoPKT(v.date, v.time),
    consultationSlotPKT: slotLabelPKT(v.date, v.time),
    consultationSlotLocal: slotLocal,
    visitorTimezone: tz,
    source: v.source || 'website',
    submittedAt: new Date().toISOString(),
    referrer: v.referrer || ctx.referrer || '',
    userAgent: ctx.userAgent ?? '',
  };
}

export type Lead = ReturnType<typeof buildLead>;

/** Human-readable rows for email (order = order in the email). */
export function leadRows(lead: Lead): [string, string][] {
  const rows: [string, string | undefined][] = [
    ['Name', lead.name],
    ['Business', lead.businessName],
    ['Email', lead.email],
    ['WhatsApp', lead.whatsapp],
    ['Website', lead.website],
    ['Business type', lead.businessTypeLabel],
    ['Consulting type', 'consultantType' in lead ? lead.consultantType : undefined],
    ['Coaching type', 'coachType' in lead ? lead.coachType : undefined],
    ['E-commerce type', 'ecommerceType' in lead ? lead.ecommerceType : undefined],
    ['Business description', 'otherBusiness' in lead ? lead.otherBusiness : undefined],
    ['Service', lead.serviceLabel],
    ['Main goal', lead.goalLabel],
    ['Monthly ad budget', lead.budgetLabel],
    ['Lead quality', lead.leadQuality],
    ['Consultation (PKT)', lead.consultationSlotPKT],
    ['Consultation (their time)', lead.consultationSlotLocal],
    ['Consultation (ISO)', lead.consultationAt],
    ['Country', `${lead.country} (detected by ${lead.countryDetectedBy})`],
    ['Currency', lead.currency],
    ['Visitor timezone', lead.visitorTimezone],
    ['Page', lead.source],
    ['Referrer', lead.referrer],
    ['Submitted at (UTC)', lead.submittedAt],
  ];
  return rows.filter((r): r is [string, string] => !!r[1]);
}
