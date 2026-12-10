"use client";

import { useEffect, useRef, useState } from "react";
import { downloadText, safeStorage } from "#shared/core";
import { useLocalState } from "#shared/ui";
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
  type IntervalPlan,
  type Precision,
  type StopwatchState,
} from "../../lib/timers/stopwatch";
import { SunBand } from "../_components/SunBand";
import { beep, clock, useFrameNow, useWakeLock } from "../_components/timing";
import "./stopwatch.css";

type Mode = "stopwatch" | "countdown" | "interval";

type Saved = {
  mode: Mode;
  precision: Precision;
  sound: boolean;
  awake: boolean;
  split: boolean;
  a: StopwatchState;
  b: StopwatchState;
  cd: StopwatchState;
  cdH: number;
  cdM: number;
  cdS: number;
  iv: StopwatchState;
  plan: IntervalPlan;
};

const STORAGE_KEY = "dailycalc:stopwatch:state";

const DEFAULTS: Saved = {
  mode: "stopwatch",
  precision: "hundredths",
  sound: true,
  awake: false,
  split: false,
  a: EMPTY_STOPWATCH,
  b: EMPTY_STOPWATCH,
  cd: EMPTY_STOPWATCH,
  cdH: 0,
  cdM: 4,
  cdS: 0,
  iv: EMPTY_STOPWATCH,
  plan: { work: 40, rest: 20, rounds: 8 },
};

const PRESETS: { label: string; apply: (s: Saved) => Saved }[] = [
  { label: "1 km run laps", apply: (s) => ({ ...s, mode: "stopwatch", a: EMPTY_STOPWATCH }) },
  { label: "Plank 40 s / 20 s x 8", apply: (s) => ({ ...s, mode: "interval", iv: EMPTY_STOPWATCH, plan: { work: 40, rest: 20, rounds: 8 } }) },
  { label: "Exam practice 3 hours", apply: (s) => ({ ...s, mode: "countdown", cd: EMPTY_STOPWATCH, cdH: 3, cdM: 0, cdS: 0 }) },
  { label: "Tea brewing 4 minutes", apply: (s) => ({ ...s, mode: "countdown", cd: EMPTY_STOPWATCH, cdH: 0, cdM: 4, cdS: 0 }) },
];

const clampInt = (v: string, min: number, max: number) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};

export function Tool() {
  const [saved, setSaved] = useLocalState<Saved>(STORAGE_KEY, DEFAULTS);
  const s: Saved = { ...DEFAULTS, ...saved };
  const update = (patch: Partial<Saved> | ((prev: Saved) => Saved)) =>
    setSaved((prev) => {
      const base = { ...DEFAULTS, ...prev };
      return typeof patch === "function" ? patch(base) : { ...base, ...patch };
    });

  const running =
    s.a.runningSince !== null || s.b.runningSince !== null || s.cd.runningSince !== null || s.iv.runningSince !== null;
  const now = useFrameNow(running);
  const wakeSupported = useWakeLock(s.awake && running);
  const [announce, setAnnounce] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const t = now || clock();
  const aMs = now ? elapsed(s.a, t) : s.a.banked;
  const bMs = now ? elapsed(s.b, t) : s.b.banked;
  const cdDur = countdownMs(s.cdH, s.cdM, s.cdS);
  const cdLeft = Math.max(0, cdDur - (now ? elapsed(s.cd, t) : s.cd.banked));
  const ivMs = now ? elapsed(s.iv, t) : s.iv.banked;
  const ivPhase = intervalPhase(s.plan, ivMs);

  // Countdown finished: stop, beep, announce.
  const cdDone = s.cd.runningSince !== null && cdLeft <= 0;
  useEffect(() => {
    if (!cdDone) return;
    update((p) => ({ ...p, cd: { ...EMPTY_STOPWATCH, banked: cdDur } }));
    if (s.sound) beep(3);
    setAnnounce("Countdown finished.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cdDone]);

  // Interval phase changes: short tone, polite announcement.
  const phaseKey = `${ivPhase.phase}-${ivPhase.round}`;
  const lastPhase = useRef(phaseKey);
  useEffect(() => {
    if (s.iv.runningSince === null) {
      lastPhase.current = phaseKey;
      return;
    }
    if (lastPhase.current === phaseKey) return;
    lastPhase.current = phaseKey;
    if (ivPhase.phase === "done") {
      update((p) => ({ ...p, iv: { ...EMPTY_STOPWATCH, banked: intervalTotal(p.plan) } }));
      if (s.sound) beep(3);
      setAnnounce("Interval session finished.");
    } else {
      if (s.sound) beep(1, ivPhase.phase === "work" ? 880 : 520);
      setAnnounce(`Round ${ivPhase.round}: ${ivPhase.phase}.`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseKey]);

  const act = {
    toggleA: () => update((p) => ({ ...p, a: p.a.runningSince === null ? start(p.a, clock()) : stop(p.a, clock()) })),
    lapA: () =>
      update((p) => {
        const next = lap(p.a, clock());
        if (next !== p.a) {
          const rows = lapRows(next);
          const last = rows[rows.length - 1];
          setAnnounce(`Lap ${last.n}: ${formatStopwatch(last.split, p.precision)}`);
        }
        return { ...p, a: next };
      }),
    resetA: () => update((p) => ({ ...p, a: EMPTY_STOPWATCH })),
    toggleCd: () =>
      update((p) => {
        if (p.cd.runningSince !== null) return { ...p, cd: stop(p.cd, clock()) };
        const left = countdownMs(p.cdH, p.cdM, p.cdS) - p.cd.banked;
        return left > 0 ? { ...p, cd: start(p.cd, clock()) } : { ...p, cd: start(EMPTY_STOPWATCH, clock()) };
      }),
    resetCd: () => update((p) => ({ ...p, cd: EMPTY_STOPWATCH })),
    toggleIv: () =>
      update((p) => {
        if (p.iv.runningSince !== null) return { ...p, iv: stop(p.iv, clock()) };
        const done = p.iv.banked >= intervalTotal(p.plan);
        return { ...p, iv: start(done ? EMPTY_STOPWATCH : p.iv, clock()) };
      }),
    resetIv: () => update((p) => ({ ...p, iv: EMPTY_STOPWATCH })),
  };

  // Keyboard: Space start/stop, L lap, R reset (ignored while typing in a field).
  const actRef = useRef(act);
  actRef.current = act;
  const modeRef = useRef(s.mode);
  modeRef.current = s.mode;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const a = actRef.current;
      const mode = modeRef.current;
      const key = e.key.toLowerCase();
      if (key === " " || key === "spacebar") {
        if (el?.tagName === "BUTTON") return; // the focused button already handles Space
        e.preventDefault();
        if (mode === "stopwatch") a.toggleA();
        else if (mode === "countdown") a.toggleCd();
        else a.toggleIv();
      } else if (key === "l" && mode === "stopwatch") a.lapA();
      else if (key === "r") {
        if (mode === "stopwatch") a.resetA();
        else if (mode === "countdown") a.resetCd();
        else a.resetIv();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen?.().catch(() => undefined);
  };

  const rows = lapRows(s.a);
  const stats = lapStats(rows);
  const lapText = rows
    .map((r) => `Lap ${r.n}${r.name ? ` (${r.name})` : ""}: ${formatStopwatch(r.split, s.precision)}, total ${formatStopwatch(r.total, s.precision)}`)
    .join("\n");

  // Five rays light up as a progress hint: seconds within the minute for the stopwatch,
  // share of the timer done for countdown and interval modes.
  const lit =
    s.mode === "stopwatch"
      ? Math.floor(((aMs / 1000) % 60) / 12) + (aMs > 0 ? 1 : 0)
      : s.mode === "countdown"
        ? Math.ceil(((cdDur - cdLeft) / Math.max(1, cdDur)) * 5)
        : Math.ceil((Math.min(ivMs, ivPhase.total) / Math.max(1, ivPhase.total)) * 5);

  const modes: { id: Mode; label: string }[] = [
    { id: "stopwatch", label: "Stopwatch" },
    { id: "countdown", label: "Countdown timer" },
    { id: "interval", label: "Interval timer" },
  ];

  return (
    <div ref={rootRef} className={fullscreen ? "sw is-fullscreen" : "sw"}>
      <div role="tablist" aria-label="Timer mode" className="dc-seg">
        {modes.map((m, i) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            id={`sw-tab-${m.id}`}
            aria-selected={s.mode === m.id}
            tabIndex={s.mode === m.id ? 0 : -1}
            className={s.mode === m.id ? "dc-seg-btn is-active" : "dc-seg-btn"}
            onClick={() => update({ mode: m.id })}
            onKeyDown={(e) => {
              const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!dir) return;
              const next = modes[(i + dir + modes.length) % modes.length];
              update({ mode: next.id });
              document.getElementById(`sw-tab-${next.id}`)?.focus();
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      <p className="tk-sr-only" aria-live="polite">
        {announce}
      </p>

      {s.mode === "stopwatch" && (
        <div role="tabpanel" aria-labelledby="sw-tab-stopwatch">
          <div className={s.split ? "sw-pair" : undefined}>
            <section className="dc-result sw-face" aria-label={s.split ? "Stopwatch A" : "Stopwatch"}>
              <SunBand lit={Math.min(5, lit)} />
              {s.split && <p className="sw-face-label">A</p>}
              <p className="sw-time" aria-live="off">
                <bdi>{formatStopwatch(aMs, s.precision)}</bdi>
              </p>
              <div className="sw-controls">
                <button type="button" className="tk-btn sw-big" onClick={act.toggleA}>
                  {s.a.runningSince === null ? (aMs > 0 ? "Resume" : "Start") : "Stop"}
                </button>
                <button type="button" className="tk-btn tk-btn-ghost sw-big" onClick={act.lapA} disabled={s.a.runningSince === null}>
                  Lap
                </button>
                <button type="button" className="tk-btn tk-btn-ghost sw-big" onClick={act.resetA} disabled={aMs === 0 && !rows.length}>
                  Reset
                </button>
              </div>
            </section>
            {s.split && (
              <section className="dc-result sw-face" aria-label="Stopwatch B">
                <SunBand lit={0} />
                <p className="sw-face-label">B</p>
                <p className="sw-time" aria-live="off">
                  <bdi>{formatStopwatch(bMs, s.precision)}</bdi>
                </p>
                <div className="sw-controls">
                  <button
                    type="button"
                    className="tk-btn sw-big"
                    onClick={() => update((p) => ({ ...p, b: p.b.runningSince === null ? start(p.b, clock()) : stop(p.b, clock()) }))}
                  >
                    {s.b.runningSince === null ? (bMs > 0 ? "Resume" : "Start") : "Stop"}
                  </button>
                  <button type="button" className="tk-btn tk-btn-ghost sw-big" onClick={() => update({ b: EMPTY_STOPWATCH })}>
                    Reset
                  </button>
                </div>
                <p className="tk-muted">
                  Difference A minus B: <bdi>{aMs >= bMs ? "+" : "-"}{formatStopwatch(Math.abs(aMs - bMs), s.precision)}</bdi>
                </p>
              </section>
            )}
          </div>
          <p className="tk-muted sw-keys">
            Keys: <kbd>Space</kbd> start or stop, <kbd>L</kbd> lap, <kbd>R</kbd> reset.
          </p>

          {rows.length > 0 ? (
            <div className="dc-card">
              <h2 className="dc-card-title">Laps</h2>
              {stats && (
                <ul className="dc-stats">
                  <li>
                    <span>Average lap</span>
                    <strong>{formatStopwatch(stats.average, s.precision)}</strong>
                  </li>
                  <li>
                    <span>Best lap</span>
                    <strong>{formatStopwatch(stats.best, s.precision)}</strong>
                  </li>
                  <li>
                    <span>Worst lap</span>
                    <strong>{formatStopwatch(stats.worst, s.precision)}</strong>
                  </li>
                </ul>
              )}
              <div className="tk-table-wrap">
                <table className="tk-table sw-laps">
                  <thead>
                    <tr>
                      <th scope="col">Lap</th>
                      <th scope="col">Name</th>
                      <th scope="col">Lap time</th>
                      <th scope="col">Total</th>
                      <th scope="col">Difference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...rows].reverse().map((r) => (
                      <tr key={`${r.n}-${r.total}`} className={r.fastest ? "is-best" : r.slowest ? "is-worst" : undefined}>
                        <th scope="row">
                          {r.n}
                          {r.fastest && (
                            <span className="sw-tag">
                              <span aria-hidden="true">▲</span> fastest
                            </span>
                          )}
                          {r.slowest && (
                            <span className="sw-tag">
                              <span aria-hidden="true">▼</span> slowest
                            </span>
                          )}
                        </th>
                        <td>
                          <input
                            className="sw-name"
                            aria-label={`Name for lap ${r.n}`}
                            placeholder="Add name"
                            maxLength={40}
                            defaultValue={r.name ?? ""}
                            onBlur={(e) => update((p) => ({ ...p, a: nameLap(p.a, r.n - 1, e.target.value) }))}
                          />
                        </td>
                        <td>
                          <bdi>{formatStopwatch(r.split, s.precision)}</bdi>
                        </td>
                        <td>
                          <bdi>{formatStopwatch(r.total, s.precision)}</bdi>
                        </td>
                        <td>
                          <bdi>
                            {r.delta === null ? "" : `${r.delta < 0 ? "-" : "+"}${formatStopwatch(Math.abs(r.delta), s.precision)}`}
                          </bdi>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="tk-actions">
                <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => void navigator.clipboard?.writeText(lapText)}>
                  Copy laps
                </button>
                <button
                  type="button"
                  className="tk-btn tk-btn-ghost tk-btn-sm"
                  onClick={() => downloadText(lapsCsv(rows, s.precision), "stopwatch-laps.csv", "text/csv")}
                >
                  Download CSV
                </button>
                <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => window.print()}>
                  Print
                </button>
              </div>
            </div>
          ) : (
            <p className="tk-muted">Press Lap (or L) while the stopwatch runs to record laps. Tap a lap name to label it.</p>
          )}
        </div>
      )}

      {s.mode === "countdown" && (
        <div role="tabpanel" aria-labelledby="sw-tab-countdown">
          <section className="dc-result sw-face" aria-label="Countdown timer">
            <SunBand lit={Math.min(5, lit)} />
            <p className="sw-time" aria-live="off">
              <bdi>{formatCountdown(cdLeft)}</bdi>
            </p>
            {cdLeft === 0 && cdDur > 0 && <p className="sw-done">Time is up.</p>}
            <div className="sw-controls">
              <button type="button" className="tk-btn sw-big" onClick={act.toggleCd} disabled={cdDur === 0}>
                {s.cd.runningSince === null ? (s.cd.banked > 0 && cdLeft > 0 ? "Resume" : "Start") : "Pause"}
              </button>
              <button type="button" className="tk-btn tk-btn-ghost sw-big" onClick={act.resetCd}>
                Reset
              </button>
            </div>
          </section>
          <fieldset className="dc-inline" disabled={s.cd.runningSince !== null}>
            <legend>Set the timer (up to 99:59:59)</legend>
            {(
              [
                ["cdH", "Hours", 99],
                ["cdM", "Minutes", 59],
                ["cdS", "Seconds", 59],
              ] as const
            ).map(([key, label, max]) => (
              <label key={key} className="tk-field">
                <span className="tk-field-label">{label}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={max}
                  value={s[key]}
                  onChange={(e) => update({ [key]: clampInt(e.target.value, 0, max), cd: EMPTY_STOPWATCH } as Partial<Saved>)}
                />
              </label>
            ))}
          </fieldset>
        </div>
      )}

      {s.mode === "interval" && (
        <div role="tabpanel" aria-labelledby="sw-tab-interval">
          <section className="dc-result sw-face" aria-label="Interval timer">
            <SunBand lit={Math.min(5, lit)} />
            <p className={`sw-phase is-${ivPhase.phase}`}>
              {ivPhase.phase === "done"
                ? "Done"
                : `${ivPhase.phase === "work" ? "Work" : "Rest"}, round ${ivPhase.round} of ${s.plan.rounds}`}
            </p>
            <p className="sw-time" aria-live="off">
              <bdi>{formatCountdown(ivPhase.remaining)}</bdi>
            </p>
            <p className="tk-muted">
              Session {formatCountdown(Math.max(0, ivPhase.total - ivMs))} left of {formatCountdown(ivPhase.total)}
            </p>
            <div className="sw-controls">
              <button type="button" className="tk-btn sw-big" onClick={act.toggleIv}>
                {s.iv.runningSince === null ? (s.iv.banked > 0 && ivPhase.phase !== "done" ? "Resume" : "Start") : "Pause"}
              </button>
              <button type="button" className="tk-btn tk-btn-ghost sw-big" onClick={act.resetIv}>
                Reset
              </button>
            </div>
          </section>
          <fieldset className="dc-inline" disabled={s.iv.runningSince !== null}>
            <legend>Plan</legend>
            {(
              [
                ["work", "Work (seconds)", 1, 3600],
                ["rest", "Rest (seconds)", 0, 3600],
                ["rounds", "Rounds", 1, 99],
              ] as const
            ).map(([key, label, min, max]) => (
              <label key={key} className="tk-field">
                <span className="tk-field-label">{label}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={min}
                  max={max}
                  value={s.plan[key]}
                  onChange={(e) => update((p) => ({ ...p, iv: EMPTY_STOPWATCH, plan: { ...p.plan, [key]: clampInt(e.target.value, min, max) } }))}
                />
              </label>
            ))}
          </fieldset>
          {s.plan.rest === 0 && <p className="tk-muted">Rest is 0, so rounds run back to back.</p>}
        </div>
      )}

      <div className="dc-chips" aria-label="Presets">
        {PRESETS.map((p) => (
          <button key={p.label} type="button" className="dc-chip" onClick={() => update((prev) => p.apply(prev))}>
            {p.label}
          </button>
        ))}
      </div>

      <details className="dc-card dc-options">
        <summary>More options</summary>
        <div className="dc-options-body">
          <label className="tk-field">
            <span className="tk-field-label">Precision</span>
            <select value={s.precision} onChange={(e) => update({ precision: e.target.value as Precision })}>
              <option value="hundredths">Hundredths (00:00.00)</option>
              <option value="tenths">Tenths (00:00.0)</option>
            </select>
          </label>
          <label className="dc-check">
            <input type="checkbox" checked={s.sound} onChange={(e) => update({ sound: e.target.checked })} /> Sound when a timer
            finishes
          </label>
          <label className="dc-check">
            <input type="checkbox" checked={s.awake} onChange={(e) => update({ awake: e.target.checked })} /> Keep screen awake
            while running
            {s.awake && !wakeSupported && <small className="tk-muted"> (not supported in this browser)</small>}
          </label>
          <label className="dc-check">
            <input type="checkbox" checked={s.split} onChange={(e) => update({ split: e.target.checked })} /> Two stopwatches side
            by side
          </label>
          <div className="tk-actions">
            <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={toggleFullscreen}>
              {fullscreen ? "Exit full screen" : "Full screen"}
            </button>
            <button
              type="button"
              className="tk-btn tk-btn-ghost tk-btn-sm"
              onClick={() => {
                safeStorage.remove(STORAGE_KEY);
                setSaved(DEFAULTS);
              }}
            >
              Clear saved data
            </button>
          </div>
          <p className="tk-muted">
            The running state and laps are saved in this browser only ({STORAGE_KEY}) so a reload does not lose your session.
          </p>
        </div>
      </details>
    </div>
  );
}
