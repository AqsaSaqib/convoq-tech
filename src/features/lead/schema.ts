import { z } from 'zod';
import { budgetTierIds, businessTypes, goals, services } from './config';
import { exampleNumber, toE164 } from './phone';
import { isValidSlotTime, slotInstant } from './time';

/**
 * ONE schema, used by the form (per step) and by the /api/lead route (whole).
 * Relative imports only — this file is bundled into the serverless function.
 */
const ids = <T extends readonly { id: string }[]>(list: T) => list.map((x) => x.id) as [T[number]['id'], ...T[number]['id'][]];

const choose = (message: string) => ({ errorMap: () => ({ message }) });

export const baseShape = {
  // Step 1
  businessType: z.enum(ids(businessTypes), choose('Please choose your type of business.')),
  consultantType: z.string().trim().max(120, 'Please keep this under 120 characters.').optional(),
  coachType: z.string().trim().max(120, 'Please keep this under 120 characters.').optional(),
  ecommerceType: z.string().trim().max(120, 'Please keep this under 120 characters.').optional(),
  otherBusiness: z.string().trim().max(120, 'Please keep this under 120 characters.').optional(),
  service: z.enum(ids(services), choose('Please choose a service.')),
  // Step 2
  budgetTier: z.enum(budgetTierIds, choose('Please choose a budget range.')),
  goal: z.enum(ids(goals), choose('Please choose your main goal.')),
  // Step 3
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Please choose a date for your call.'),
  time: z.string().refine(isValidSlotTime, 'Please choose a time for your call.'),
  name: z.string().trim().min(2, 'Please enter your name.').max(80, 'Please keep this under 80 characters.'),
  businessName: z.string().trim().min(2, 'Please enter your business name.').max(120, 'Please keep this under 120 characters.'),
  email: z.string().trim().min(1, 'Please enter your email.').email('Please enter a valid email, like name@company.com.'),
  country: z.string().regex(/^[A-Z]{2}$/, 'Please choose your country.'),
  whatsapp: z.string().trim().min(1, 'Please enter your WhatsApp number.'),
  website: z
    .string()
    .trim()
    .max(200)
    .refine((v) => !v || /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(v), 'Please enter a valid website, like yourbusiness.com.')
    .optional(),
  /** Honeypot — real people never see or fill it. */
  company_fax: z.string().optional(),
};

const base = z.object(baseShape);
type Values = z.infer<typeof base>;

/** Cross-field rules. Each only fires when its fields are part of the schema being checked. */
function refine(data: Partial<Values>, ctx: z.RefinementCtx) {
  if ('businessType' in data) {
    if (data.businessType === 'consultant' && !data.consultantType?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['consultantType'], message: 'Please tell us what kind of consulting you do.' });
    }
    if (data.businessType === 'coach' && !data.coachType?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['coachType'], message: 'Please tell us what kind of coaching you offer.' });
    }
    if (data.businessType === 'ecommerce' && !data.ecommerceType?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['ecommerceType'], message: 'Please tell us what you sell.' });
    }
    if (data.businessType === 'other' && !data.otherBusiness?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['otherBusiness'], message: 'Please describe your business.' });
    }
  }
  if (data.date && data.time && isValidSlotTime(data.time) && slotInstant(data.date, data.time) <= Date.now()) {
    ctx.addIssue({ code: 'custom', path: ['time'], message: 'That time has already passed. Please pick a later slot.' });
  }
  if (data.whatsapp && data.country && !toE164(data.whatsapp, data.country)) {
    const eg = exampleNumber(data.country);
    ctx.addIssue({
      code: 'custom',
      path: ['whatsapp'],
      message: `Please check your WhatsApp number${eg ? ` (e.g. ${eg})` : ''}.`,
    });
  }
}

export const STEP_FIELDS = [
  ['businessType', 'consultantType', 'coachType', 'ecommerceType', 'otherBusiness', 'service'],
  ['budgetTier', 'goal'],
  ['date', 'time', 'name', 'businessName', 'email', 'country', 'whatsapp', 'website', 'company_fax'],
] as const satisfies readonly (readonly (keyof Values)[])[];

const pick = (keys: readonly (keyof Values)[]) =>
  base.pick(Object.fromEntries(keys.map((k) => [k, true])) as { [K in keyof Values]?: true });

/** Per-step schemas — each step validates only its own fields. */
export const stepSchemas = STEP_FIELDS.map((keys) => pick(keys).superRefine(refine));

/** Whole form. */
export const leadSchema = base.superRefine(refine);
export type LeadValues = z.infer<typeof base>;

/** What the browser POSTs: form values + context the server can't know. */
export const leadRequestSchema = base
  .extend({
    countryDetectedBy: z.enum(['ip', 'timezone', 'language', 'default', 'user']),
    visitorTimezone: z.string().max(64),
    source: z.string().max(200).optional(),
    referrer: z.string().max(500).optional(),
  })
  .superRefine(refine);
export type LeadRequest = z.infer<typeof leadRequestSchema>;
