// Stopwatch, countdown and interval timer maths. Pure functions over clock stamps.
// Elapsed time is always "now minus start minus paused time", never a count of ticks,
// so a throttled background tab still reads the true time when it wakes up.

export type StopwatchState = {
  /** Clock stamp (ms) of the current run, or null when stopped. */
  runningSince: number | null;
  /** Milliseconds accumulated by earlier runs (before the last Stop). */
  banked: number;
  /** Elapsed time (ms) at each lap press, ascending. */
  laps: number[];
  /** Optional names for laps, by index. */
  lapNames: Record<number, string>;
};

export const EMPTY_STOPWATCH: StopwatchState = { runningSince: null, banked: 0, laps: [], lapNames: {} };

export function elapsed(s: StopwatchState, now: number): number {
  const live = s.runningSince === null ? 0 : Math.max(0, now - s.runningSince);
  return s.banked + live;
}

export function start(s: StopwatchState, now: number): StopwatchState {
  if (s.runningSince !== null) return s;
  return { ...s, runningSince: now };
}

export function stop(s: StopwatchState, now: number): StopwatchState {
  if (s.runningSince === null) return s;
  return { ...s, banked: elapsed(s, now), runningSince: null };
}

export function toggle(s: StopwatchState, now: number): StopwatchState {
  return s.runningSince === null ? start(s, now) : stop(s, now);
}

export function lap(s: StopwatchState, now: number): StopwatchState {
  const t = elapsed(s, now);
  if (t <= 0) return s;
  const last = s.laps[s.laps.length - 1] ?? 0;
  if (t <= last) return s;
  return { ...s, laps: [...s.laps, t] };
}

export function nameLap(s: StopwatchState, index: number, name: string): StopwatchState {
  const lapNames = { ...s.lapNames };
  const clean = name.trim().slice(0, 40);
  if (clean) lapNames[index] = clean;
  else delete lapNames[index];
  return { ...s, lapNames };
}

export type LapRow = {
  n: number;
  /** Length of this lap in ms. */
  split: number;
  /** Total elapsed at the end of this lap in ms. */
  total: number;
  /** split minus the previous lap's split (null for lap 1). */
  delta: number | null;
  fastest: boolean;
  slowest: boolean;
  name?: string;
};

export function lapRows(s: StopwatchState): LapRow[] {
  const splits = s.laps.map((t, i) => t - (i === 0 ? 0 : s.laps[i - 1]));
  const many = splits.length >= 2;
  const min = Math.min(...splits);
  const max = Math.max(...splits);
  return splits.map((split, i) => ({
    n: i + 1,
    split,
    total: s.laps[i],
    delta: i === 0 ? null : split - splits[i - 1],
    fastest: many && split === min,
    slowest: many && split === max && max !== min,
    name: s.lapNames[i],
  }));
}

export function lapStats(rows: LapRow[]) {
  if (!rows.length) return null;
  const splits = rows.map((r) => r.split);
  return {
    count: rows.length,
    average: splits.reduce((a, b) => a + b, 0) / splits.length,
    best: Math.min(...splits),
    worst: Math.max(...splits),
  };
}

export type Precision = "hundredths" | "tenths";

/**
 * Formats ms as MM:SS.hh, H:MM:SS.hh once past an hour, and "Nd HH:MM:SS.hh" past 24 hours.
 * Digits are truncated (a stopwatch never shows time that has not passed yet).
 */
export function formatStopwatch(ms: number, precision: Precision = "hundredths"): string {
  const safe = Math.max(0, Math.floor(ms));
  const frac = precision === "tenths" ? Math.floor((safe % 1000) / 100).toString() : Math.floor((safe % 1000) / 10).toString().padStart(2, "0");
  const totalSec = Math.floor(safe / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const sec = totalSec % 60;
  const mmss = `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}.${frac}`;
  if (d > 0) return `${d}d ${String(h).padStart(2, "0")}:${mmss}`;
  if (h > 0) return `${h}:${mmss}`;
  return mmss;
}

/** Countdown remaining time, rounded up to whole seconds so 0:00 shows only when finished. */
export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const mmss = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}

export const MAX_COUNTDOWN_MS = (99 * 3600 + 59 * 60 + 59) * 1000;

export function countdownMs(h: number, m: number, s: number): number {
  const total = (Math.max(0, h) * 3600 + Math.max(0, m) * 60 + Math.max(0, s)) * 1000;
  return Math.min(total, MAX_COUNTDOWN_MS);
}

export type IntervalPlan = { work: number; rest: number; rounds: number };

export type IntervalPhase = {
  phase: "work" | "rest" | "done";
  round: number;
  /** ms left in the current phase (0 when done). */
  remaining: number;
  /** total planned length in ms. */
  total: number;
};

/** Total length of an interval plan in ms. The last round has no rest after it. */
export function intervalTotal(plan: IntervalPlan): number {
  const rounds = Math.max(1, Math.min(99, Math.floor(plan.rounds)));
  const work = Math.max(0, plan.work) * 1000;
  const rest = Math.max(0, plan.rest) * 1000;
  return rounds * work + (rounds - 1) * rest;
}

/** Where an interval session stands after `ms` of running time. Rest of 0 skips rest phases. */
export function intervalPhase(plan: IntervalPlan, ms: number): IntervalPhase {
  const rounds = Math.max(1, Math.min(99, Math.floor(plan.rounds)));
  const work = Math.max(0, plan.work) * 1000;
  const rest = Math.max(0, plan.rest) * 1000;
  const total = intervalTotal(plan);
  if (work <= 0 || ms >= total) return { phase: "done", round: rounds, remaining: 0, total };
  const cycle = work + rest;
  const t = Math.max(0, ms);
  const round = Math.min(rounds, Math.floor(t / cycle) + 1);
  const into = t - (round - 1) * cycle;
  if (into < work) return { phase: "work", round, remaining: work - into, total };
  return { phase: "rest", round, remaining: cycle - into, total };
}

export function lapsCsv(rows: LapRow[], precision: Precision = "hundredths"): string {
  const lines = [["Lap", "Name", "Lap time", "Total time", "Difference"].join(",")];
  for (const r of rows) {
    const delta = r.delta === null ? "" : `${r.delta < 0 ? "-" : "+"}${formatStopwatch(Math.abs(r.delta), precision)}`;
    const name = (r.name ?? "").replace(/"/g, '""');
    lines.push([r.n, `"${name}"`, formatStopwatch(r.split, precision), formatStopwatch(r.total, precision), delta].join(","));
  }
  return lines.join("\n");
}
