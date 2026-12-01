import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Controller, useForm, type FieldErrors, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowLeft, ArrowRight, Clock, LoaderCircle, MessageCircle, TriangleAlert } from 'lucide-react';
import { countryName } from '@/lib/countries';
import { cn } from '@/lib/cn';
import { openLegal } from '@/lib/legal';
import { useSelectedService } from '@/lib/serviceSelection';
import { usePrefersReducedMotion, useSmoothScroll } from '@/motion';
import { trackLead } from '../analytics';
import { AGENCY_WHATSAPP, budgetLabel, budgetTierIds, businessTypes, copy, currencyFor, goals, services } from '../config';
import { detectIpCountry, guessCountry, type DetectedBy } from '../detect';
import { exampleNumber, toE164 } from '../phone';
import { buildLead } from '../buildLead';
import { emailLead } from '../emailLead';
import { STEP_FIELDS, leadSchema, stepSchemas, type LeadRequest, type LeadValues } from '../schema';
import { hasSlotsLeft, slotLabelLocal, slotsFor, timeZoneLongName, todayPKT, visitorTimeZone } from '../time';
import { CountryPicker } from './CountryPicker';
import { DatePicker } from './DatePicker';
import { ChoiceGroup, FieldError, FieldLabel, TextField, errId, inputBase, inputState } from './primitives';
import { SelectMenu } from './SelectMenu';

type Status = 'idle' | 'sending' | 'error' | 'done';
const LEAD_API = import.meta.env.VITE_LEAD_API ?? '/api/lead';
const TOTAL_STEPS = 3;

const empty: LeadValues = {
  businessType: undefined as unknown as LeadValues['businessType'],
  consultantType: '',
  coachType: '',
  ecommerceType: '',
  otherBusiness: '',
  service: undefined as unknown as LeadValues['service'],
  budgetTier: undefined as unknown as LeadValues['budgetTier'],
  goal: undefined as unknown as LeadValues['goal'],
  date: '',
  time: '',
  name: '',
  businessName: '',
  email: '',
  country: 'PK',
  whatsapp: '',
  website: '',
  company_fax: '',
};

export default function LeadForm() {
  const reduced = usePrefersReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const tz = useMemo(visitorTimeZone, []);
  const tzName = useMemo(() => timeZoneLongName(tz), [tz]);
  const initial = useMemo(guessCountry, []);
  const preselected = useSelectedService();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const stepRef = useRef(0);
  stepRef.current = step;
  const [status, setStatus] = useState<Status>('idle');
  /** null = delivered; 'activation' = email service still waiting for its one-time activation. */
  const [notice, setNotice] = useState<'activation' | null>(null);
  const [detectedBy, setDetectedBy] = useState<DetectedBy>(initial.by);
  const countryTouched = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const busy = useRef(false);
  const [now, setNow] = useState(() => Date.now());

  /** Each step validates only its own fields. */
  const resolver = useCallback<Resolver<LeadValues>>(
    (values, ctx, options) => zodResolver(stepSchemas[stepRef.current] as never)(values, ctx, options as never) as never,
    [],
  );

  const { control, register, handleSubmit, watch, setValue, setFocus, trigger, formState, getValues, reset } = useForm<LeadValues>({
    resolver,
    mode: 'onTouched',
    shouldFocusError: false,
    defaultValues: {
      ...empty,
      country: initial.country,
      service: (services.find((s) => s.id === preselected)?.id ?? undefined) as LeadValues['service'],
    },
  });
  const { errors } = formState;
  const values = watch();
  const currency = currencyFor(values.country || initial.country);

  // Upgrade the instant guess with the authoritative IP country (unless the visitor changed it).
  useEffect(() => {
    let alive = true;
    detectIpCountry().then((res) => {
      if (!alive || !res || countryTouched.current) return;
      setValue('country', res.country);
      setDetectedBy('ip');
    });
    return () => {
      alive = false;
    };
  }, [setValue]);

  // A service picked from elsewhere on the page (footer links) preselects here.
  useEffect(() => {
    const match = services.find((s) => s.id === preselected);
    if (match) setValue('service', match.id, { shouldValidate: formState.touchedFields.service });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselected]);

  // Keep "now" fresh so passed slots disappear without a reload.
  useEffect(() => {
    if (step !== 2) return;
    const t = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(t);
  }, [step]);

  const stepValid = useMemo(() => stepSchemas[step].safeParse(values).success, [step, values]);

  /* ── Navigation ─────────────────────────────────────────────────────────── */

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (cardRef.current) scrollTo(cardRef.current);
  }, [step, scrollTo]);

  const focusFirstError = (errs: FieldErrors<LeadValues>) => {
    const first = STEP_FIELDS[stepRef.current].find((k) => errs[k]);
    if (first) setFocus(first);
  };

  const goNext = async () => {
    const ok = await trigger(STEP_FIELDS[step] as unknown as (keyof LeadValues)[]);
    if (!ok) {
      focusFirstError(formState.errors);
      return;
    }
    setDirection(1);
    setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
  };
  const goBack = () => {
    setDirection(-1);
    setStep((s) => Math.max(0, s - 1));
  };

  /** Enter on steps 1–2 advances instead of submitting. */
  const onFormKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== 'Enter' || e.defaultPrevented || step === TOTAL_STEPS - 1) return;
    const t = e.target as HTMLElement;
    if (t.tagName === 'TEXTAREA' || t.tagName === 'BUTTON') return;
    e.preventDefault();
    if (stepValid) goNext();
  };

  /* ── Submit ─────────────────────────────────────────────────────────────── */

  /**
   * The resolver only returns the current step's fields, so the payload is built
   * from ALL form values, re-checked against the full schema before sending.
   */
  const submit = async () => {
    const all = getValues();
    const full = leadSchema.safeParse(all);
    if (!full.success) {
      // Something from an earlier step is missing/invalid: go back there.
      const bad = full.error.issues[0]?.path[0] as keyof LeadValues | undefined;
      const target = STEP_FIELDS.findIndex((f) => (f as readonly string[]).includes(bad as string));
      if (target >= 0 && target !== stepRef.current) {
        setDirection(-1);
        setStep(target);
      }
      return;
    }
    const v = all;
    const request: LeadRequest = {
      ...v,
      consultantType: v.businessType === 'consultant' ? v.consultantType : undefined,
      coachType: v.businessType === 'coach' ? v.coachType : undefined,
      ecommerceType: v.businessType === 'ecommerce' ? v.ecommerceType : undefined,
      otherBusiness: v.businessType === 'other' ? v.otherBusiness : undefined,
      countryDetectedBy: detectedBy,
      visitorTimezone: tz,
      source: `${location.origin}${location.pathname}`,
      referrer: document.referrer || undefined,
    };
    // Honeypot filled → a bot: show the normal thank-you, send nothing.
    if (v.company_fax) {
      setNotice(null);
      setStatus('done');
      return;
    }
    setStatus('sending');

    // 1) Email to LEAD_EMAIL (works on any host).  2) /api/lead (webhook / Resend on Vercel;
    //    absent on plain static hosting — that's fine). Delivered if either one succeeds.
    const lead = buildLead(request, { referrer: document.referrer, userAgent: navigator.userAgent });
    const [email, api] = await Promise.all([
      emailLead(lead),
      fetch(LEAD_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request) })
        .then(async (res) => {
          const data = (await res.json().catch(() => ({}))) as { ok?: boolean; delivered?: boolean };
          return res.ok && data.ok && data.delivered !== false;
        })
        .catch(() => false),
    ]);

    if (email === 'sent' || api) {
      setNotice(null);
    } else if (email === 'activation') {
      setNotice('activation');
    } else {
      setStatus('error');
      return;
    }
    trackLead(v.service, currency);
    setStatus('done');
  };

  /** Duplicate-submit lock engages on press, before async validation runs. */
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    try {
      await handleSubmit(submit, focusFirstError)(e);
    } finally {
      busy.current = false;
    }
  };

  /* ── Step 3 helpers ─────────────────────────────────────────────────────── */

  const today = todayPKT(now);
  const minDate = useMemo(() => {
    if (hasSlotsLeft(today, now)) return today;
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  }, [today, now]);
  const slots = useMemo(() => (values.date ? slotsFor(values.date, tz, now) : []), [values.date, tz, now]);

  // A previously chosen time that has passed (or belongs to another day's list) is cleared.
  useEffect(() => {
    if (values.time && values.date && !slots.some((s) => s.value === values.time)) setValue('time', '');
  }, [slots, values.time, values.date, setValue]);

  const changeCountry = (code: string) => {
    countryTouched.current = true;
    setDetectedBy('user');
    setValue('country', code, { shouldDirty: true });
    if (getValues('whatsapp')) trigger('whatsapp');
  };

  /* ── Thank-you ──────────────────────────────────────────────────────────── */

  if (status === 'done') {
    const firstName = values.name.trim().split(/\s+/)[0] || 'there';
    const serviceLabel = services.find((s) => s.id === values.service)?.label ?? '';
    const wa = AGENCY_WHATSAPP
      ? `https://wa.me/${AGENCY_WHATSAPP}?text=${encodeURIComponent(copy.thankYou.whatsappMessage(values.name.trim(), values.businessName.trim(), serviceLabel))}`
      : '';
    return (
      <ThankYou
        title={copy.thankYou.title(firstName)}
        slot={values.date && values.time ? slotLabelLocal(values.date, values.time, tz) : ''}
        whatsappHref={wa}
        notice={notice}
        onReset={() => {
          reset({ ...empty, country: getValues('country') });
          setStep(0);
          setStatus('idle');
        }}
      />
    );
  }

  /* ── Render ─────────────────────────────────────────────────────────────── */

  const slide = {
    enter: (dir: number) => ({ opacity: 0, x: reduced ? 0 : dir * 48 }),
    center: { opacity: 1, x: 0 },
    exit: (dir: number) => ({ opacity: 0, x: reduced ? 0 : dir * -48 }),
  };
  const err = (k: keyof LeadValues) => errors[k]?.message as string | undefined;
  const isLast = step === TOTAL_STEPS - 1;

  return (
    <div ref={cardRef} className="scroll-mt-[calc(var(--header-h)+1rem)]">
      {/* Progress */}
      <div className="mb-7">
        <div className="flex items-center justify-between text-[0.8125rem] font-medium text-body">
          <span aria-live="polite">
            Step {step + 1} of {TOTAL_STEPS}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-3.5 text-primary" />
            {copy.duration}
          </span>
        </div>
        <div
          className="mt-2.5 h-1 overflow-hidden rounded-full bg-soft"
          role="progressbar"
          aria-label="Form progress"
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-valuenow={step + 1}
        >
          <m.div
            className="h-full w-full origin-left rounded-full bg-primary"
            initial={false}
            animate={{ scaleX: (step + 1) / TOTAL_STEPS }}
            transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <form noValidate onSubmit={onSubmit} onKeyDown={onFormKeyDown}>
        {/* Honeypot — off-screen, hidden from assistive tech and the tab order */}
        <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
          <label htmlFor="lead-company_fax">Company fax</label>
          <input id="lead-company_fax" type="text" tabIndex={-1} autoComplete="off" {...register('company_fax')} />
        </div>

        <div className="relative overflow-x-clip">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <m.div
              key={step}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduced ? 0.15 : 0.32, ease: [0.22, 1, 0.36, 1] }}
              onAnimationComplete={(def) => {
                if (def === 'center' && !firstRender.current) headingRef.current?.focus({ preventScroll: true });
              }}
            >
              <h3 ref={headingRef} tabIndex={-1} className="text-xl font-bold tracking-tight text-dark outline-none sm:text-2xl">
                {copy.steps[step].title}
              </h3>
              {'subtitle' in copy.steps[step] && (
                <p className="mt-1.5 text-[0.9375rem] text-body">{(copy.steps[step] as { subtitle: string }).subtitle}</p>
              )}

              <div className="mt-6 space-y-6">
                {step === 0 && (
                  <>
                    <Controller
                      control={control}
                      name="businessType"
                      render={({ field }) => (
                        <ChoiceGroup
                          name="businessType"
                          legend={copy.fields.businessType}
                          options={businessTypes}
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          firstRef={field.ref}
                          error={err('businessType')}
                          gridClassName="grid grid-cols-2 gap-3 sm:grid-cols-4"
                        />
                      )}
                    />
                    <AnimatePresence initial={false} mode="wait">
                      {values.businessType === 'consultant' && (
                        <Reveal key="consultant">
                          <TextField
                            label={copy.fields.consultantType}
                            placeholder={copy.fields.consultantTypePlaceholder}
                            error={err('consultantType')}
                            aria-required="true"
                            {...register('consultantType')}
                          />
                        </Reveal>
                      )}
                      {values.businessType === 'coach' && (
                        <Reveal key="coach">
                          <TextField
                            label={copy.fields.coachType}
                            placeholder={copy.fields.coachTypePlaceholder}
                            error={err('coachType')}
                            aria-required="true"
                            {...register('coachType')}
                          />
                        </Reveal>
                      )}
                      {values.businessType === 'ecommerce' && (
                        <Reveal key="eco">
                          <TextField
                            label={copy.fields.ecommerceType}
                            placeholder={copy.fields.ecommerceTypePlaceholder}
                            error={err('ecommerceType')}
                            aria-required="true"
                            {...register('ecommerceType')}
                          />
                        </Reveal>
                      )}
                      {values.businessType === 'other' && (
                        <Reveal key="other">
                          <TextField
                            label={copy.fields.otherBusiness}
                            placeholder={copy.fields.otherBusinessPlaceholder}
                            error={err('otherBusiness')}
                            aria-required="true"
                            {...register('otherBusiness')}
                          />
                        </Reveal>
                      )}
                    </AnimatePresence>
                    <div>
                      <FieldLabel id="lead-service-label">{copy.fields.service}</FieldLabel>
                      <Controller
                        control={control}
                        name="service"
                        render={({ field }) => (
                          <SelectMenu
                            ref={field.ref}
                            name="service"
                            labelledBy="lead-service-label"
                            value={field.value}
                            options={services.map((s) => ({ value: s.id, label: s.label }))}
                            placeholder={copy.fields.servicePlaceholder}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            error={err('service')}
                          />
                        )}
                      />
                      <FieldError name="service" message={err('service')} />
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <Controller
                      control={control}
                      name="budgetTier"
                      render={({ field }) => (
                        <ChoiceGroup
                          name="budgetTier"
                          legend={`${copy.fields.budget} (${currency})`}
                          options={budgetTierIds.map((id) => ({ id, label: budgetLabel(id, currency) }))}
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          firstRef={field.ref}
                          error={err('budgetTier')}
                          gridClassName="grid gap-3 sm:grid-cols-2"
                          wide={['unsure']}
                        />
                      )}
                    />
                    <p className="-mt-3 text-[0.8125rem] text-body">
                      Shown in {currency} for {countryName(values.country)} — you can change your country in the last step.
                    </p>
                    <Controller
                      control={control}
                      name="goal"
                      render={({ field }) => (
                        <ChoiceGroup
                          name="goal"
                          legend={copy.fields.goal}
                          options={goals}
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          firstRef={field.ref}
                          error={err('goal')}
                          gridClassName="grid grid-cols-2 gap-3"
                        />
                      )}
                    />
                  </>
                )}

                {step === 2 && (
                  <>
                    <p className="-mt-3 rounded-xl bg-soft/60 px-4 py-3 text-[0.8125rem] text-body">
                      Times shown in your local time ({tzName}).
                    </p>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <FieldLabel id="lead-date-label">{copy.fields.date}</FieldLabel>
                        <Controller
                          control={control}
                          name="date"
                          render={({ field }) => (
                            <DatePicker
                              ref={field.ref}
                              name="date"
                              labelledBy="lead-date-label"
                              value={field.value}
                              min={minDate}
                              today={today}
                              onChange={(d) => {
                                field.onChange(d);
                                trigger('date');
                              }}
                              onBlur={field.onBlur}
                              error={err('date')}
                            />
                          )}
                        />
                        <FieldError name="date" message={err('date')} />
                      </div>
                      <div>
                        <FieldLabel id="lead-time-label">{copy.fields.time}</FieldLabel>
                        <Controller
                          control={control}
                          name="time"
                          render={({ field }) => (
                            <SelectMenu
                              ref={field.ref}
                              name="time"
                              labelledBy="lead-time-label"
                              value={field.value}
                              options={slots.map((s) => ({ value: s.value, label: s.label }))}
                              placeholder={values.date ? copy.fields.timePlaceholder : 'Select a date first'}
                              onChange={(t) => {
                                field.onChange(t);
                                trigger('time');
                              }}
                              onBlur={field.onBlur}
                              error={err('time')}
                              disabled={!values.date}
                              emptyText="No more slots on this day — please pick another date."
                            />
                          )}
                        />
                        <FieldError name="time" message={err('time')} />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <TextField label={copy.fields.name} autoComplete="name" error={err('name')} aria-required="true" {...register('name')} />
                      <TextField
                        label={copy.fields.businessName}
                        autoComplete="organization"
                        error={err('businessName')}
                        aria-required="true"
                        {...register('businessName')}
                      />
                    </div>
                    <TextField
                      label={copy.fields.email}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      error={err('email')}
                      aria-required="true"
                      {...register('email')}
                    />

                    <div>
                      <FieldLabel htmlFor="lead-whatsapp">{copy.fields.whatsapp}</FieldLabel>
                      <div className="flex gap-2">
                        <CountryPicker value={values.country} onChange={changeCountry} />
                        <input
                          id="lead-whatsapp"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          aria-required="true"
                          placeholder={exampleNumber(values.country)}
                          aria-invalid={err('whatsapp') ? true : undefined}
                          aria-describedby={err('whatsapp') ? errId('whatsapp') : undefined}
                          className={cn(inputBase, inputState(!!err('whatsapp')), 'min-w-0 flex-1')}
                          {...register('whatsapp', {
                            onBlur: (e) => {
                              // A pasted international number for another country switches the selector.
                              const parsed = toE164(e.target.value, getValues('country'));
                              if (parsed?.country && parsed.country !== getValues('country')) changeCountry(parsed.country);
                            },
                          })}
                        />
                      </div>
                      <FieldError name="whatsapp" message={err('whatsapp')} />
                    </div>

                    <TextField
                      label={copy.fields.website}
                      optional={copy.fields.optional}
                      type="url"
                      inputMode="url"
                      autoComplete="url"
                      placeholder="yourbusiness.com"
                      error={err('website')}
                      {...register('website')}
                    />
                  </>
                )}
              </div>
            </m.div>
          </AnimatePresence>
        </div>

        {/* Error banner */}
        <AnimatePresence initial={false}>
          {status === 'error' && (
            <m.div
              role="alert"
              className="mt-6 flex items-start gap-3 rounded-2xl border border-danger/30 bg-danger-50 p-4 text-sm text-dark"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
              <p>
                {copy.error}
                {AGENCY_WHATSAPP && (
                  <>
                    {' '}
                    <a className="font-semibold text-primary underline underline-offset-2" href={`https://wa.me/${AGENCY_WHATSAPP}`} target="_blank" rel="noopener noreferrer">
                      Message us on WhatsApp
                    </a>
                  </>
                )}
              </p>
            </m.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div className="mt-8 flex items-center justify-between gap-4">
          {step > 0 ? (
            <button type="button" onClick={goBack} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-[0.9375rem] font-semibold text-body transition-colors hover:text-dark focus-visible:outline-2 focus-visible:outline-primary">
              <ArrowLeft aria-hidden="true" className="size-4" />
              {copy.back}
            </button>
          ) : (
            <span />
          )}
          {isLast ? (
            <PillButton type="submit" disabled={status === 'sending'} busy={status === 'sending'}>
              {status === 'sending' ? copy.sending : copy.submit}
            </PillButton>
          ) : (
            <PillButton type="button" onClick={goNext} disabled={!stepValid} aria-describedby="lead-next-hint">
              {copy.next}
            </PillButton>
          )}
        </div>
        {/* Hint keeps its space when hidden so the layout doesn't jump */}
        <p
          id="lead-next-hint"
          className={cn('mt-3 text-right text-[0.8125rem] text-body transition-opacity', !isLast && !stepValid ? 'opacity-100' : 'invisible opacity-0')}
        >
          {copy.nextHint}
        </p>
        {isLast && (
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-body">
            {copy.privacy}{' '}
            <button type="button" onClick={() => openLegal('privacy')} aria-haspopup="dialog" className="font-semibold text-primary underline underline-offset-2">
              Privacy Policy
            </button>
          </p>
        )}
      </form>
    </div>
  );
}

function Reveal({ children }: { children: ReactNode }) {
  return (
    <m.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.2 }}>
      {children}
    </m.div>
  );
}

function PillButton({
  children,
  busy,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return (
    <button
      {...rest}
      aria-busy={busy || undefined}
      className={cn(
        'group inline-flex h-[52px] min-w-36 items-center justify-center gap-2 rounded-full bg-primary px-7 text-[0.9375rem] font-semibold text-white shadow-cta transition-[background-color,box-shadow,opacity] duration-200',
        'hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none',
        className,
      )}
    >
      {busy && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
      {children}
      {!busy && <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-disabled:translate-x-0" />}
    </button>
  );
}

function ThankYou({
  title,
  slot,
  whatsappHref,
  notice,
  onReset,
}: {
  title: string;
  slot: string;
  whatsappHref: string;
  notice: 'activation' | null;
  onReset: () => void;
}) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  const draw = (delay: number) => ({
    initial: { pathLength: reduced ? 1 : 0 },
    animate: { pathLength: 1 },
    transition: reduced ? { duration: 0 } : { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
  });
  return (
    <m.div className="py-6 text-center" initial={{ opacity: 0, scale: reduced ? 1 : 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
      <svg viewBox="0 0 64 64" aria-hidden="true" className="mx-auto size-20">
        <circle cx="32" cy="32" r="30" fill="var(--color-primary-50)" />
        <m.circle cx="32" cy="32" r="28" fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" style={{ rotate: -90, originX: 0.5, originY: 0.5 }} {...draw(0.05)} />
        <m.path d="M20 33.5l8 8L45 24" fill="none" stroke="var(--color-primary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" {...draw(0.5)} />
      </svg>
      <h3 ref={ref} tabIndex={-1} className="mt-6 text-2xl font-bold tracking-tight text-dark outline-none">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-body">{copy.thankYou.body}</p>
      {slot && <p className="mx-auto mt-4 inline-flex rounded-full bg-soft px-4 py-2 text-sm font-medium text-dark">Requested: {slot}</p>}
      {notice === 'activation' && (
        <p className="mx-auto mt-4 max-w-md rounded-xl border border-border bg-soft/50 px-4 py-3 text-left text-[0.8125rem] text-body">
          <strong className="text-dark">One-time setup:</strong> email delivery isn’t activated yet, so this request wasn’t
          delivered. The site owner needs to click “Activate Form” in the email FormSubmit just sent.
        </p>
      )}
      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[52px] items-center gap-2 rounded-full bg-primary px-7 text-[0.9375rem] font-semibold text-white shadow-cta transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            {copy.thankYou.whatsapp}
          </a>
        )}
        <button type="button" onClick={onReset} className="min-h-11 rounded-lg px-3 text-[0.9375rem] font-semibold text-body hover:text-dark">
          Book another call
        </button>
      </div>
      <p className="sr-only" role="status">
        {title} Your consultation request was submitted{slot ? ` for ${slot}` : ''}.
      </p>
    </m.div>
  );
}
