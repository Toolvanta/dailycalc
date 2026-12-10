import { test } from "node:test";
import assert from "node:assert/strict";
import {
  countdownState,
  eventUtc,
  formatParts,
  fromQuery,
  nextNewYear,
  progress,
  resolveEvent,
  sameDayInYear,
  sentence,
  sortEvents,
  splitMs,
  toQuery,
  workingDaysUntil,
  type CountdownEvent,
} from "./countdown.ts";

const ev = (over: Partial<CountdownEvent>): CountdownEvent => ({
  id: "x",
  name: "Test",
  date: "2027-01-01",
  time: "00:00",
  allDay: false,
  zone: "UTC",
  repeatYearly: false,
  countUp: false,
  created: Date.UTC(2026, 11, 1),
  ...over,
});

test("Karachi: event instant is UTC+5", () => {
  assert.equal(eventUtc({ y: 2027, m: 1, d: 1 }, "00:00", false, "Asia/Karachi"), Date.UTC(2026, 11, 31, 19, 0));
});

test("London across the March clock change: 1 day 23 hours, not 2 days", () => {
  // Clocks go forward at 01:00 UTC on Sunday 28 March 2027.
  const now = Date.UTC(2027, 2, 27, 0, 0); // Sat 27 Mar 00:00 GMT
  const st = countdownState(ev({ date: "2027-03-29", zone: "Europe/London" }), now)!;
  // Mon 29 Mar 00:00 BST = 28 Mar 23:00 UTC
  assert.equal(st.resolved.utcMs, Date.UTC(2027, 2, 28, 23, 0));
  assert.deepEqual(st.parts, { days: 1, hours: 23, minutes: 0, seconds: 0 });
  assert.equal(st.calendarDays, 2);
});

test("New York across the November clock change: 2 days 1 hour", () => {
  // Clocks go back on Sunday 7 November 2027 at 02:00 EDT.
  const now = Date.UTC(2027, 10, 6, 4, 0); // Sat 6 Nov 00:00 EDT
  const st = countdownState(ev({ date: "2027-11-08", zone: "America/New_York" }), now)!;
  assert.equal(st.resolved.utcMs, Date.UTC(2027, 10, 8, 5, 0)); // Mon 00:00 EST
  assert.deepEqual(st.parts, { days: 2, hours: 1, minutes: 0, seconds: 0 });
});

test("London across the October change", () => {
  const now = Date.UTC(2027, 9, 30, 23, 0); // Sun 31 Oct 00:00 BST
  const st = countdownState(ev({ date: "2027-11-01", zone: "Europe/London" }), now)!;
  assert.deepEqual(st.parts, { days: 1, hours: 1, minutes: 0, seconds: 0 });
});

test("event in the past switches to days since and says so", () => {
  const now = Date.UTC(2027, 0, 11, 12);
  const st = countdownState(ev({ name: "Quit smoking", date: "2027-01-01", allDay: true }), now)!;
  assert.equal(st.kind, "since");
  assert.equal(st.autoSince, true);
  assert.equal(st.calendarDays, -10);
  assert.equal(sentence("Quit smoking", st), "It has been 10 days since Quit smoking, on Friday 1 January 2027.");
});

test("count up mode is not flagged as automatic", () => {
  const st = countdownState(ev({ date: "2026-12-01", countUp: true }), Date.UTC(2026, 11, 2))!;
  assert.equal(st.kind, "since");
  assert.equal(st.autoSince, false);
});

test("event today shows Today and the hours left", () => {
  const now = Date.UTC(2027, 0, 24, 10, 15);
  const st = countdownState(ev({ name: "Sara's wedding", date: "2027-01-24", time: "19:00" }), now)!;
  assert.equal(st.kind, "today");
  assert.equal(sentence("Sara's wedding", st), "Sara's wedding is today, Sunday 24 January 2027. 8 hours and 45 minutes to go.");
  // All-day event later the same day is still "today"
  assert.equal(countdownState(ev({ date: "2027-01-24", allDay: true }), Date.UTC(2027, 0, 24, 20))!.kind, "today");
});

test("plain sentence for a future event", () => {
  const now = Date.UTC(2026, 11, 8, 9);
  const st = countdownState(ev({ date: "2027-01-24", allDay: true }), now)!;
  assert.equal(sentence("Your sister's wedding", st), "Your sister's wedding is in 47 days, on Sunday 24 January 2027.");
});

test("yearly events roll to the next occurrence; 29 Feb uses 28 Feb", () => {
  const now = Date.UTC(2027, 5, 1);
  const r = resolveEvent(ev({ date: "1995-08-14", allDay: true, repeatYearly: true }), now)!;
  assert.deepEqual(r.date, { y: 2027, m: 8, d: 14 });
  assert.equal(r.rolled, true);
  const later = resolveEvent(ev({ date: "1995-03-23", allDay: true, repeatYearly: true }), now)!;
  assert.deepEqual(later.date, { y: 2028, m: 3, d: 23 });
  assert.deepEqual(sameDayInYear({ y: 2024, m: 2, d: 29 }, 2027), { y: 2027, m: 2, d: 28 });
  assert.deepEqual(sameDayInYear({ y: 2024, m: 2, d: 29 }, 2028), { y: 2028, m: 2, d: 29 });
});

test("next new year, including on 1 January itself", () => {
  assert.deepEqual(nextNewYear(Date.UTC(2026, 11, 10), "Asia/Karachi"), { y: 2027, m: 1, d: 1 });
  // 31 Dec 20:00 UTC is already 1 Jan 2027 in Karachi
  assert.deepEqual(nextNewYear(Date.UTC(2026, 11, 31, 20), "Asia/Karachi"), { y: 2028, m: 1, d: 1 });
});

test("split, format and progress", () => {
  assert.deepEqual(splitMs(90_061_000), { days: 1, hours: 1, minutes: 1, seconds: 1 });
  assert.equal(formatParts(splitMs(90_061_000), "full"), "1 day, 1 hour, 1 minute, 1 second");
  assert.equal(formatParts(splitMs(2 * 86_400_000 + 7_200_000), "dh"), "2 days, 2 hours");
  assert.equal(formatParts(splitMs(0), "d"), "0 days");
  assert.equal(progress(0, 100, 25), 0.25);
  assert.equal(progress(0, 100, 500), 1);
  assert.equal(progress(100, 50, 70), 1);
});

test("working days until, with a Saturday and Sunday weekend", () => {
  const now = Date.UTC(2027, 0, 1, 9); // Friday
  const st = countdownState(ev({ date: "2027-01-08", allDay: true }), now)!;
  // Sat 2 to Fri 8: Mon to Fri = 5
  assert.equal(workingDaysUntil(now, st, "UTC", [6, 0], []), 5);
  assert.equal(workingDaysUntil(now, st, "UTC", [6, 0], ["2027-01-05"]), 4);
});

test("share link round trip keeps only typed fields", () => {
  const e = ev({ name: "Board exam", date: "2027-03-02", time: "09:00", zone: "Asia/Karachi", repeatYearly: false });
  const q = toQuery(e);
  assert.equal(q, "n=Board+exam&d=2027-03-02&t=09%3A00&z=Asia%2FKarachi");
  const back = fromQuery(q, 5)!;
  assert.equal(back.name, "Board exam");
  assert.equal(back.time, "09:00");
  assert.equal(back.allDay, false);
  assert.equal(fromQuery("d=not-a-date&z=UTC", 0), null);
  assert.equal(fromQuery("n=x&d=2027-01-01&z=UTC", 0)!.allDay, true);
});

test("sorting by next instant", () => {
  const now = Date.UTC(2027, 0, 1);
  const list = sortEvents([ev({ id: "b", date: "2027-05-01" }), ev({ id: "a", date: "2027-02-01" }), ev({ id: "bad", date: "" })], now);
  assert.deepEqual(
    list.map((e) => e.id),
    ["a", "b", "bad"],
  );
});
