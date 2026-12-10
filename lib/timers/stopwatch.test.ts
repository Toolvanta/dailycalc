import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EMPTY_STOPWATCH,
  countdownMs,
  elapsed,
  formatCountdown,
  formatStopwatch,
  intervalPhase,
  intervalTotal,
  lap,
  lapRows,
  lapStats,
  lapsCsv,
  nameLap,
  start,
  stop,
  toggle,
} from "./stopwatch.ts";

test("elapsed uses stamps, not ticks (fake clock)", () => {
  let s = start(EMPTY_STOPWATCH, 1_000);
  assert.equal(elapsed(s, 1_000), 0);
  // A background tab that slept for 90 s still reads 90 s on return.
  assert.equal(elapsed(s, 91_000), 90_000);
  s = stop(s, 11_000);
  assert.equal(elapsed(s, 999_999), 10_000);
  s = start(s, 20_000);
  assert.equal(elapsed(s, 25_500), 15_500);
});

test("start twice and stop twice are no-ops", () => {
  const s = start(EMPTY_STOPWATCH, 5);
  assert.equal(start(s, 50), s);
  const stopped = stop(s, 10);
  assert.equal(stop(stopped, 20), stopped);
  assert.equal(toggle(toggle(EMPTY_STOPWATCH, 0), 400).banked, 400);
});

test("laps: splits, deltas, fastest and slowest", () => {
  let s = start(EMPTY_STOPWATCH, 0);
  s = lap(s, 62_000); // lap 1: 62 s
  s = lap(s, 120_000); // lap 2: 58 s
  s = lap(s, 185_500); // lap 3: 65.5 s
  const rows = lapRows(s);
  assert.deepEqual(
    rows.map((r) => r.split),
    [62_000, 58_000, 65_500],
  );
  assert.equal(rows[0].delta, null);
  assert.equal(rows[1].delta, -4_000);
  assert.equal(rows[2].delta, 7_500);
  assert.equal(rows[1].fastest, true);
  assert.equal(rows[2].slowest, true);
  const stats = lapStats(rows)!;
  assert.equal(stats.best, 58_000);
  assert.equal(stats.worst, 65_500);
  assert.equal(stats.average, 185_500 / 3);
});

test("lap at zero or same instant is ignored; a single lap is neither fastest nor slowest", () => {
  let s = start(EMPTY_STOPWATCH, 0);
  assert.equal(lap(s, 0).laps.length, 0);
  s = lap(s, 1000);
  assert.equal(lap(s, 1000).laps.length, 1);
  const [only] = lapRows(s);
  assert.equal(only.fastest, false);
  assert.equal(only.slowest, false);
  assert.equal(lapStats([]), null);
});

test("lap names trim and clear", () => {
  let s = lap(start(EMPTY_STOPWATCH, 0), 500);
  s = nameLap(s, 0, "  Ayesha ");
  assert.equal(lapRows(s)[0].name, "Ayesha");
  s = nameLap(s, 0, " ");
  assert.equal(lapRows(s)[0].name, undefined);
});

test("format stopwatch: hundredths, tenths, hours and days", () => {
  assert.equal(formatStopwatch(0), "00:00.00");
  assert.equal(formatStopwatch(61_239), "01:01.23");
  assert.equal(formatStopwatch(61_239, "tenths"), "01:01.2");
  assert.equal(formatStopwatch(3_600_000 + 5_000), "1:00:05.00");
  assert.equal(formatStopwatch(90_061_000), "1d 01:01:01.00");
  assert.equal(formatStopwatch(-50), "00:00.00");
});

test("countdown formatting rounds up and caps at 99:59:59", () => {
  assert.equal(formatCountdown(240_000), "04:00");
  assert.equal(formatCountdown(239_001), "04:00");
  assert.equal(formatCountdown(1), "00:01");
  assert.equal(formatCountdown(0), "00:00");
  assert.equal(formatCountdown(3 * 3600_000), "3:00:00");
  assert.equal(countdownMs(120, 0, 0), (99 * 3600 + 59 * 60 + 59) * 1000);
  assert.equal(countdownMs(0, 4, 0), 240_000);
  assert.equal(countdownMs(-1, -1, 30), 30_000);
});

test("interval timer: plank 40/20 x 8", () => {
  const plan = { work: 40, rest: 20, rounds: 8 };
  assert.equal(intervalTotal(plan), (8 * 40 + 7 * 20) * 1000); // 460 s
  assert.deepEqual(intervalPhase(plan, 0), { phase: "work", round: 1, remaining: 40_000, total: 460_000 });
  assert.equal(intervalPhase(plan, 45_000).phase, "rest");
  assert.equal(intervalPhase(plan, 45_000).remaining, 15_000);
  assert.equal(intervalPhase(plan, 60_000).round, 2);
  assert.equal(intervalPhase(plan, 60_000).phase, "work");
  assert.equal(intervalPhase(plan, 459_999).phase, "work");
  assert.equal(intervalPhase(plan, 460_000).phase, "done");
});

test("interval timer with zero rest skips rest", () => {
  const plan = { work: 30, rest: 0, rounds: 3 };
  assert.equal(intervalTotal(plan), 90_000);
  for (const ms of [0, 29_999, 30_000, 75_000]) assert.equal(intervalPhase(plan, ms).phase, "work");
  assert.equal(intervalPhase(plan, 30_000).round, 2);
  assert.equal(intervalPhase(plan, 90_000).phase, "done");
  assert.equal(intervalPhase({ work: 0, rest: 5, rounds: 2 }, 0).phase, "done");
});

test("laps CSV", () => {
  let s = start(EMPTY_STOPWATCH, 0);
  s = lap(lap(s, 1_500), 2_750);
  s = nameLap(s, 1, 'Sara "fast"');
  assert.equal(
    lapsCsv(lapRows(s)),
    'Lap,Name,Lap time,Total time,Difference\n1,"",00:01.50,00:01.50,\n2,"Sara ""fast""",00:01.25,00:02.75,-00:00.25',
  );
});
