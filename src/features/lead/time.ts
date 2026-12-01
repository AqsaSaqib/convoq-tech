import { HOURS } from './config';

/**
 * Consultation dates are Pakistan (PKT, UTC+5, no DST) business dates.
 * A slot is a PKT wall-clock time on that date; instants are derived exactly.
 */
const OFFSET_MS = HOURS.offsetMinutes * 60_000;

const pad = (n: number) => String(n).padStart(2, '0');

/** "YYYY-MM-DD" of `now` in Pakistan. */
export function todayPKT(now = Date.now()): string {
  const d = new Date(now + OFFSET_MS);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** UTC epoch ms of a PKT date + "HH:mm". */
export function slotInstant(date: string, time: string): number {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  return Date.UTC(y, m - 1, d, hh, mm) - OFFSET_MS;
}

/** Every slot start ("HH:mm", PKT) inside working hours. */
export function allSlotTimes(): string[] {
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const out: string[] = [];
  for (let m = toMin(HOURS.firstSlot); m <= toMin(HOURS.lastSlot); m += HOURS.slotMinutes) {
    out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  }
  return out;
}

export function isValidSlotTime(time: string) {
  return allSlotTimes().includes(time);
}

/** The visitor's IANA timezone, falling back to PKT. */
export function visitorTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || HOURS.timeZone;
  } catch {
    return HOURS.timeZone;
  }
}

/** Long timezone name, e.g. "Gulf Standard Time". */
export function timeZoneLongName(timeZone: string, at = Date.now()): string {
  try {
    return (
      new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'long' })
        .formatToParts(at)
        .find((p) => p.type === 'timeZoneName')?.value ?? timeZone
    );
  } catch {
    return timeZone;
  }
}

function parts(at: number, timeZone: string, opts: Intl.DateTimeFormatOptions) {
  return Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone, ...opts }).formatToParts(at).map((p) => [p.type, p.value]),
  ) as Record<string, string>;
}

/** "Thu, 15 Oct 2026" for a "YYYY-MM-DD" calendar date. */
export function formatCalendarDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const p = parts(Date.UTC(y, m - 1, d, 12), 'UTC', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  return `${p.weekday}, ${p.day} ${p.month} ${p.year}`;
}

/** "3:00 PM" in `timeZone`. */
export function formatClock(at: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).format(at);
}

/** "YYYY-MM-DD" of an instant in `timeZone`. */
function dateIn(at: number, timeZone: string): string {
  const p = parts(at, timeZone, { year: 'numeric', month: '2-digit', day: '2-digit' });
  return `${p.year}-${p.month}-${p.day}`;
}

export type Slot = { value: string; instant: number; label: string };

/**
 * Slots for a PKT date, shown in the visitor's timezone. Past slots are removed.
 * When the local day differs from the chosen date the label says so, e.g. "12:30 AM (Fri)".
 */
export function slotsFor(date: string, timeZone: string, now = Date.now()): Slot[] {
  return allSlotTimes()
    .map((value) => {
      const instant = slotInstant(date, value);
      let label = formatClock(instant, timeZone);
      if (dateIn(instant, timeZone) !== date) {
        label += ` (${parts(instant, timeZone, { weekday: 'short' }).weekday})`;
      }
      return { value, instant, label };
    })
    .filter((s) => s.instant > now);
}

/** "2026-10-14T15:00:00+05:00" */
export function isoPKT(date: string, time: string): string {
  return `${date}T${time}:00${HOURS.utcOffset}`;
}

/** "Wed, 14 Oct 2026 at 3:00 PM PKT" */
export function slotLabelPKT(date: string, time: string): string {
  return `${formatCalendarDate(date)} at ${formatClock(slotInstant(date, time), HOURS.timeZone)} ${HOURS.abbreviation}`;
}

/** "Wed, 14 Oct 2026 at 2:00 PM (Gulf Standard Time)" in the visitor's zone. */
export function slotLabelLocal(date: string, time: string, timeZone: string): string {
  const at = slotInstant(date, time);
  const p = parts(at, timeZone, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  // Long names ("Gulf Standard Time") — short ones are only "GMT+4" outside the US.
  return `${p.weekday}, ${p.day} ${p.month} ${p.year} at ${formatClock(at, timeZone)} (${timeZoneLongName(timeZone, at)})`;
}

/** True if a PKT date still has at least one bookable slot. */
export function hasSlotsLeft(date: string, now = Date.now()): boolean {
  return slotInstant(date, HOURS.lastSlot) > now;
}
