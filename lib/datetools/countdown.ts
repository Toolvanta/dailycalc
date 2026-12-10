// Event countdown maths. The target is an instant in UTC worked out from the wall-clock
// date and time in the chosen zone, so daylight saving changes between now and the
// event are handled by the zone rules, not by adding 24 hours per day.

import { WEEKDAY_NAMES, addDays, weekday, dayNumber, daysInMonth, diffYmd, formatYmd, parseYmd, workingDays, type Ymd } from "./dates.ts";
import { wallTime, zonedToUtc } from "./zones.ts";

export type CountStyle = "full" | "dh" | "d";

export type CountdownEvent = {
  id: string;
  name: string;
  /** YYYY-MM-DD in the event's zone. */
  date: string;
  /** HH:MM, ignored when allDay. */
  time: string;
  allDay: boolean;
  zone: string;
  repeatYearly: boolean;
  /** Count up ("days since") instead of down. */
  countUp: boolean;
  /** Islamic dates depend on moon sighting: always shown as estimated. */
  estimated?: boolean;
  /** When the countdown was created (UTC ms), for the progress bar. */
  created: number;
};

export const MAX_EVENTS = 12;
export const MAX_NAME = 60;

export function parseClock(time: string): { h: number; min: number } | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h <= 23 && min <= 59 ? { h, min } : null;
}

/** UTC instant of a wall-clock date and time in a zone. */
export function eventUtc(date: Ymd, time: string, allDay: boolean, zone: string): number {
  const c = allDay ? { h: 0, min: 0 } : (parseClock(time) ?? { h: 0, min: 0 });
  return zonedToUtc(date.y, date.m, date.d, c.h, c.min, zone);
}

/** The same month and day in another year; 29 February falls back to 28 February in common years. */
export function sameDayInYear(date: Ymd, y: number): Ymd {
  return { y, m: date.m, d: Math.min(date.d, daysInMonth(y, date.m)) };
}

/**
 * Next 1 January (in the zone) after `nowMs`. On 1 January itself it is the following year,
 * so the default countdown always has something to count down to.
 */
export function nextNewYear(nowMs: number, zone: string): Ymd {
  const w = wallTime(nowMs, zone);
  return { y: w.y + 1, m: 1, d: 1 };
}

export type Resolved = {
  /** The Gregorian date actually counted to (after a yearly roll). */
  date: Ymd;
  utcMs: number;
  /** True when a yearly event was moved to its next occurrence. */
  rolled: boolean;
};

/** Resolves the target instant; yearly events roll to the next occurrence that is not over. */
export function resolveEvent(ev: Pick<CountdownEvent, "date" | "time" | "allDay" | "zone" | "repeatYearly">, nowMs: number): Resolved | null {
  const date = parseYmd(ev.date);
  if (!date) return null;
  const utc = eventUtc(date, ev.time, ev.allDay, ev.zone);
  if (!ev.repeatYearly) return { date, utcMs: utc, rolled: false };
  const today = wallTime(nowMs, ev.zone);
  for (let y = Math.max(date.y, today.y); y <= today.y + 1; y++) {
    const d = sameDayInYear(date, y);
    const ms = eventUtc(d, ev.time, ev.allDay, ev.zone);
    // An all-day event still counts as "today" until the day is over.
    const over = ev.allDay ? dayNumber(d) < dayNumber({ y: today.y, m: today.m, d: today.d }) : ms <= nowMs;
    if (!over) return { date: d, utcMs: ms, rolled: y !== date.y };
  }
  return { date, utcMs: utc, rolled: false };
}

export type Parts = { days: number; hours: number; minutes: number; seconds: number };

export function splitMs(ms: number): Parts {
  const total = Math.floor(Math.abs(ms) / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export type CountdownState = {
  kind: "until" | "since" | "today";
  /** Positive milliseconds to (until) or from (since) the event. */
  ms: number;
  parts: Parts;
  /** Whole calendar days between today and the event day, in the event zone. */
  calendarDays: number;
  /** Calendar difference in months and days, for long countdowns. */
  calendar: { years: number; months: number; days: number };
  /** The event was in the past and the tool switched to counting up by itself. */
  autoSince: boolean;
  resolved: Resolved;
};

export function countdownState(ev: CountdownEvent, nowMs: number): CountdownState | null {
  const resolved = resolveEvent(ev, nowMs);
  if (!resolved) return null;
  const today = wallTime(nowMs, ev.zone);
  const todayYmd = { y: today.y, m: today.m, d: today.d };
  const calendarDays = dayNumber(resolved.date) - dayNumber(todayYmd);
  const diff = resolved.utcMs - nowMs;
  const calendar = diffYmd(todayYmd, resolved.date);
  let kind: CountdownState["kind"];
  let autoSince = false;
  if (calendarDays === 0 && (ev.allDay || diff > 0) && !ev.countUp) kind = "today";
  else if (ev.countUp || diff <= 0) {
    kind = "since";
    autoSince = !ev.countUp;
  } else kind = "until";
  const ms = Math.abs(diff);
  return { kind, ms, parts: splitMs(ms), calendarDays, calendar, autoSince, resolved };
}

/** Progress from creation to the event, 0 to 1. */
export function progress(createdMs: number, targetMs: number, nowMs: number): number {
  if (targetMs <= createdMs) return 1;
  return Math.min(1, Math.max(0, (nowMs - createdMs) / (targetMs - createdMs)));
}

export function formatParts(p: Parts, style: CountStyle): string {
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  if (style === "d") return plural(p.days, "day");
  if (style === "dh") return `${plural(p.days, "day")}, ${plural(p.hours, "hour")}`;
  return `${plural(p.days, "day")}, ${plural(p.hours, "hour")}, ${plural(p.minutes, "minute")}, ${plural(p.seconds, "second")}`;
}

export function longDate(d: Ymd): string {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${WEEKDAY_NAMES[weekday(d)]} ${d.d} ${months[d.m - 1]} ${d.y}`;
}

/** Plain sentence, e.g. "Sara's wedding is in 47 days, on Saturday 24 January 2027." */
export function sentence(name: string, st: CountdownState): string {
  const n = name.trim() || "Your event";
  const when = longDate(st.resolved.date);
  if (st.kind === "today") {
    const h = st.parts.hours + st.parts.days * 24;
    return `${n} is today, ${when}.${h > 0 || st.parts.minutes > 0 ? ` ${h} hour${h === 1 ? "" : "s"} and ${st.parts.minutes} minute${st.parts.minutes === 1 ? "" : "s"} to go.` : ""}`;
  }
  const days = Math.abs(st.calendarDays);
  if (st.kind === "since") {
    if (days === 0) return `${n} was earlier today, ${when}.`;
    return `It has been ${days} day${days === 1 ? "" : "s"} since ${n}, on ${when}.`;
  }
  return `${n} is in ${days} day${days === 1 ? "" : "s"}, on ${when}.`;
}

/** Working days from tomorrow up to and including the event day. */
export function workingDaysUntil(nowMs: number, st: CountdownState, zone: string, weekend: readonly number[], holidays: string[]): number {
  const w = wallTime(nowMs, zone);
  const today = { y: w.y, m: w.m, d: w.d };
  if (dayNumber(st.resolved.date) <= dayNumber(today)) return 0;
  return workingDays(addDays(today, 1), st.resolved.date, weekend, holidays, { includeEnd: true }).work;
}

/** Share link query: only what the user typed (name, date, time, zone and flags). */
export function toQuery(ev: CountdownEvent): string {
  const q = new URLSearchParams({ n: ev.name, d: ev.date });
  if (!ev.allDay) q.set("t", ev.time);
  q.set("z", ev.zone);
  if (ev.repeatYearly) q.set("y", "1");
  if (ev.countUp) q.set("up", "1");
  if (ev.estimated) q.set("est", "1");
  return q.toString();
}

export function fromQuery(search: string, nowMs: number): CountdownEvent | null {
  const q = new URLSearchParams(search);
  const date = q.get("d");
  const zone = q.get("z");
  if (!date || !parseYmd(date) || !zone) return null;
  const t = q.get("t");
  return {
    id: `shared-${date}`,
    name: (q.get("n") ?? "").slice(0, MAX_NAME),
    date,
    time: t && parseClock(t) ? t : "00:00",
    allDay: !t,
    zone,
    repeatYearly: q.get("y") === "1",
    countUp: q.get("up") === "1",
    estimated: q.get("est") === "1",
    created: nowMs,
  };
}

/** Events sorted by their next instant (soonest first); undated events last. */
export function sortEvents(events: CountdownEvent[], nowMs: number): CountdownEvent[] {
  const key = (e: CountdownEvent) => resolveEvent(e, nowMs)?.utcMs ?? Number.POSITIVE_INFINITY;
  return [...events].sort((a, b) => key(a) - key(b));
}

export { formatYmd };
