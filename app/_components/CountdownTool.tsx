"use client";

import { useEffect, useRef, useState } from "react";
import { downloadText, safeStorage } from "#shared/core";
import { useLocalState } from "#shared/ui";
import {
  MAX_EVENTS,
  MAX_NAME,
  countdownState,
  formatParts,
  formatYmd,
  fromQuery,
  longDate,
  nextNewYear,
  progress,
  resolveEvent,
  sentence,
  sortEvents,
  toQuery,
  workingDaysUntil,
  type CountStyle,
  type CountdownEvent,
} from "../../lib/datetools/countdown";
import { parseYmd, type Ymd } from "../../lib/datetools/dates";
import { buildIcsEvent, wallTime } from "../../lib/datetools/zones";
import { SunBand } from "./SunBand";
import { clock, useFrameNow } from "./timing";

type Saved = { events: CountdownEvent[]; activeId: string; style: CountStyle; workingOnly: boolean };

const KEY = "dailycalc:countdown:events";
const EMPTY: Saved = { events: [], activeId: "", style: "full", workingOnly: false };

const localZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
};

function zoneList(current: string): string[] {
  let list: string[] = [];
  try {
    list = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? [];
  } catch {
    list = [];
  }
  return Array.from(new Set([current, "UTC", "Asia/Karachi", "Asia/Dubai", "Asia/Riyadh", "Europe/London", "America/New_York", ...list]));
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function makeEvent(name: string, date: Ymd, zone: string, extra: Partial<CountdownEvent> = {}): CountdownEvent {
  return { id: newId(), name, date: formatYmd(date), time: "00:00", allDay: true, zone, repeatYearly: false, countUp: false, created: clock(), ...extra };
}

type HijriModule = typeof import("../../lib/datetools/hijri");
const loadHijri = () => import("../../lib/datetools/hijri");

export function CountdownTool() {
  const [saved, setSaved] = useLocalState<Saved>(KEY, EMPTY);
  const [draft, setDraft] = useState<CountdownEvent | null>(null);
  const [editing, setEditing] = useState(false);
  const [zone, setZone] = useState("UTC");
  const [shared, setShared] = useState<CountdownEvent | null>(null);
  const [msg, setMsg] = useState("");
  const [announce, setAnnounce] = useState("");
  const [undo, setUndo] = useState<{ ev: CountdownEvent; timer: number } | null>(null);
  const [hijriInput, setHijriInput] = useState({ d: "1", m: "10", y: "" });
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    const z = localZone();
    setZone(z);
    const fromLink = window.location.search ? fromQuery(window.location.search, clock()) : null;
    if (fromLink) setShared(fromLink);
  }, []);

  const now = useFrameNow(true, 200);
  const nowMs = now || 0;
  const events = nowMs ? sortEvents(saved.events, nowMs) : saved.events;
  const fallback: CountdownEvent | null = nowMs
    ? { ...makeEvent("New Year", nextNewYear(nowMs, zone), zone), id: "default", created: nowMs }
    : null;
  const active: CountdownEvent | null =
    draft ?? shared ?? saved.events.find((e) => e.id === saved.activeId) ?? events[0] ?? fallback;
  const st = active && nowMs ? countdownState(active, nowMs) : null;

  // Polite announcement once per minute (the ticking digits themselves are aria-live="off").
  const minuteKey = st ? `${st.kind}-${st.parts.days}-${st.parts.hours}-${st.parts.minutes}` : "";
  useEffect(() => {
    if (st && active) setAnnounce(sentence(active.name, st));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minuteKey]);

  const persist = (patch: Partial<Saved>) => setSaved((p) => ({ ...EMPTY, ...p, ...patch }));

  const startEdit = (base?: CountdownEvent) => {
    setDraft({ ...(base ?? active ?? makeEvent("New Year", { y: 2027, m: 1, d: 1 }, zone)), id: base?.id ?? active?.id ?? newId() });
    setEditing(true);
  };

  const saveDraft = () => {
    if (!draft) return;
    const exists = saved.events.some((e) => e.id === draft.id);
    if (!exists && saved.events.length >= MAX_EVENTS) {
      setMsg(`You can save up to ${MAX_EVENTS} countdowns. Delete one first.`);
      return;
    }
    const clean = { ...draft, name: draft.name.slice(0, MAX_NAME) };
    persist({ events: exists ? saved.events.map((e) => (e.id === clean.id ? clean : e)) : [...saved.events, clean], activeId: clean.id });
    setShared(null);
    setDraft(null);
    setEditing(false);
    setMsg("Saved in this browser.");
  };

  const remove = (ev: CountdownEvent) => {
    persist({ events: saved.events.filter((e) => e.id !== ev.id), activeId: saved.activeId === ev.id ? "" : saved.activeId });
    if (undo) window.clearTimeout(undo.timer);
    const timer = window.setTimeout(() => setUndo(null), 6000);
    setUndo({ ev, timer });
  };

  const presetIslamic = async (label: string, hm: number, hd: number) => {
    const h: HijriModule = await loadHijri();
    const adj = Number(safeStorage.get("dailycalc:hijri:adjust") ?? "0") || 0;
    const today = wallTime(clock(), zone);
    const hy = h.toHijriDetailed({ y: today.y, m: today.m, d: today.d }, { adjustDays: adj }).hijri.y;
    for (const y of [hy, hy + 1]) {
      const g = h.fromHijriDetailed({ y, m: hm, d: hd }, { adjustDays: adj });
      if (g && formatYmd(g.date) >= formatYmd({ y: today.y, m: today.m, d: today.d })) {
        setDraft(makeEvent(`${label} (estimated)`, g.date, zone, { estimated: true }));
        setEditing(true);
        setMsg("Islamic dates depend on moon sighting. This date is an estimate from the Umm al-Qura calendar" + (adj ? ` with your saved ${adj > 0 ? "+" : ""}${adj} day adjustment.` : "."));
        return;
      }
    }
  };

  const fixedPreset = (name: string, m: number, d: number) => {
    const t = wallTime(clock(), zone);
    const thisYear = { y: t.y, m, d };
    const passed = m < t.m || (m === t.m && d < t.d);
    setDraft(makeEvent(name, passed ? { y: t.y + 1, m, d } : thisYear, zone, { repeatYearly: true }));
    setEditing(true);
    setMsg("");
  };

  const fromHijriDate = async () => {
    const h: HijriModule = await loadHijri();
    const adj = Number(safeStorage.get("dailycalc:hijri:adjust") ?? "0") || 0;
    const g = h.fromHijriDetailed({ y: Number(hijriInput.y), m: Number(hijriInput.m), d: Number(hijriInput.d) }, { adjustDays: adj });
    if (!g) {
      setMsg("That Hijri date could not be converted. Check the day, month and year.");
      return;
    }
    setDraft((d) => ({ ...(d ?? makeEvent("Event", g.date, zone)), date: formatYmd(g.date), estimated: true }));
    setMsg(`Converted to ${longDate(g.date)} (estimated, depends on moon sighting).`);
  };

  const weekend = (() => {
    try {
      return JSON.parse(safeStorage.get("dailycalc:days:weekend") ?? "[6,0]") as number[];
    } catch {
      return [6, 0];
    }
  })();
  const holidays = (() => {
    try {
      const raw = JSON.parse(safeStorage.get("dailycalc:days:holidays") ?? '""') as unknown;
      return String(raw)
        .split(/[\s,]+/)
        .filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x));
    } catch {
      return [];
    }
  })();

  const resolved = active && nowMs ? resolveEvent(active, nowMs) : null;
  const pct = active && resolved && nowMs ? progress(active.created, resolved.utcMs, nowMs) : 0;
  const working = st && active && saved.workingOnly && st.kind === "until" ? workingDaysUntil(nowMs, st, active.zone, weekend, holidays) : null;
  const text = st && active ? `${sentence(active.name, st)} ${st.kind === "today" ? "" : formatParts(st.parts, saved.style)}`.trim() : "";

  const shareLink = () => {
    if (!active) return;
    const url = `${window.location.origin}${window.location.pathname}?${toQuery(active)}`;
    void navigator.clipboard?.writeText(url);
    setMsg("Link copied. It holds the event name, date, time and time zone you typed.");
  };

  const ics = () => {
    if (!active || !resolved) return;
    const body = buildIcsEvent({
      title: active.name || "Countdown",
      startUtcMs: resolved.utcMs,
      durationMinutes: active.allDay ? 24 * 60 : 60,
      description: active.estimated ? "Estimated date, depends on moon sighting." : "",
      nowMs: clock(),
    });
    downloadText(body, "countdown.ics", "text/calendar");
  };

  const card = async (size: "square" | "story") => {
    if (!st || !active) return;
    const { downloadCountdownCard } = await import("./countdown-card");
    const big = st.kind === "today" ? "Today" : String(Math.abs(st.calendarDays));
    await downloadCountdownCard(
      {
        name: active.name || "Countdown",
        big,
        unit: st.kind === "today" ? "" : st.kind === "since" ? "days since" : Math.abs(st.calendarDays) === 1 ? "day to go" : "days to go",
        line: longDate(st.resolved.date),
        estimated: Boolean(active.estimated),
      },
      size,
    );
  };

  const big = st
    ? saved.style === "d"
      ? [{ v: st.parts.days, u: "days" }]
      : saved.style === "dh"
        ? [
            { v: st.parts.days, u: "days" },
            { v: st.parts.hours, u: "hours" },
          ]
        : [
            { v: st.parts.days, u: "days" },
            { v: st.parts.hours, u: "hours" },
            { v: st.parts.minutes, u: "min" },
            { v: st.parts.seconds, u: "sec" },
          ]
    : [];

  const zones = editing ? zoneList(zone) : [];

  return (
    <div className="cd">
      <section className="dc-result cd-face" aria-label="Countdown">
        <SunBand lit={Math.ceil(pct * 5)} />
        {st && active ? (
          <>
            <p className="cd-name">
              {active.name || "Your event"}
              {active.estimated && <span className="cd-est"> estimated, depends on moon sighting</span>}
            </p>
            {st.kind === "today" ? (
              <p className="cd-today">Today</p>
            ) : (
              <p className="cd-digits" aria-live="off">
                {big.map((b) => (
                  <span key={b.u} className="cd-unit">
                    <bdi className="cd-num">{st.kind === "since" && b.u === "days" ? b.v : String(b.v).padStart(b.u === "days" ? 1 : 2, "0")}</bdi>
                    <small>{b.u}</small>
                  </span>
                ))}
              </p>
            )}
            <p className="dc-working">{sentence(active.name, st)}</p>
            {st.autoSince && <p className="dc-note">This date has passed, so the counter now shows the time since it.</p>}
            {resolved?.rolled && <p className="tk-muted">Repeats every year, so this counts to the next one.</p>}
            {working !== null && (
              <p className="tk-muted">
                {working} working day{working === 1 ? "" : "s"} left, using the weekend and holidays saved in Days between dates.
              </p>
            )}
            <div className="cd-progress" role="progressbar" aria-label="Time passed since the countdown was made" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct * 100)}>
              <span style={{ inlineSize: `${pct * 100}%` }} />
            </div>
            <div className="tk-actions dc-noprint">
              <button type="button" className="tk-btn tk-btn-sm" onClick={() => startEdit()}>
                Change event
              </button>
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => void navigator.clipboard?.writeText(text)}>
                Copy text
              </button>
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={shareLink}>
                Share link
              </button>
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={ics}>
                Add to calendar (.ics)
              </button>
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => void card("square")}>
                Card 1080 x 1080
              </button>
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => void card("story")}>
                Story 1080 x 1920
              </button>
              <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => window.print()}>
                Print
              </button>
            </div>
          </>
        ) : (
          <p className="cd-skeleton">Loading the countdown in your time zone.</p>
        )}
        <p className="tk-sr-only" aria-live="polite">
          {announce}
        </p>
        {msg && (
          <p className="tk-muted" role="status">
            {msg}
          </p>
        )}
      </section>

      <div className="dc-chips dc-noprint" aria-label="Presets">
        <button type="button" className="dc-chip" onClick={() => nowMs && (setDraft(makeEvent("New Year", nextNewYear(nowMs, zone), zone)), setEditing(true))}>
          New Year
        </button>
        <button type="button" className="dc-chip" onClick={() => void presetIslamic("Ramadan start", 9, 1)}>
          Ramadan start
        </button>
        <button type="button" className="dc-chip" onClick={() => void presetIslamic("Eid ul Fitr", 10, 1)}>
          Eid ul Fitr
        </button>
        <button type="button" className="dc-chip" onClick={() => void presetIslamic("Eid ul Adha", 12, 10)}>
          Eid ul Adha
        </button>
        <button type="button" className="dc-chip" onClick={() => fixedPreset("Independence Day", 8, 14)}>
          14 August
        </button>
        <button type="button" className="dc-chip" onClick={() => fixedPreset("Pakistan Day", 3, 23)}>
          23 March
        </button>
        <button type="button" className="dc-chip" onClick={() => (startEdit(makeEvent("My birthday", { y: 2027, m: 1, d: 1 }, zone, { repeatYearly: true })), setMsg("Pick your birthday; it repeats every year."))}>
          My birthday
        </button>
        <button type="button" className="dc-chip" onClick={() => (startEdit(makeEvent("Exam day", { y: 2027, m: 3, d: 1 }, zone, { allDay: false, time: "09:00" })), setMsg("Type your exam date and start time."))}>
          Exam day
        </button>
        <button type="button" className="dc-chip" onClick={() => (startEdit(makeEvent("Wedding", { y: 2027, m: 1, d: 24 }, zone, { allDay: false, time: "19:00" })), setMsg(""))}>
          Wedding
        </button>
      </div>

      {editing && draft && (
        <form
          className="dc-card cd-edit"
          onSubmit={(e) => {
            e.preventDefault();
            saveDraft();
          }}
        >
          <h2 className="dc-card-title">Event</h2>
          <div className="dc-grid">
            <label className="tk-field">
              <span className="tk-field-label">Event name</span>
              <input maxLength={MAX_NAME} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </label>
            <label className="tk-field">
              <span className="tk-field-label">Date</span>
              <input type="date" required value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value, estimated: false })} />
              {!parseYmd(draft.date) && <span className="dc-error">Pick a date.</span>}
            </label>
            <label className="tk-field">
              <span className="tk-field-label">Time</span>
              <input type="time" value={draft.time} disabled={draft.allDay} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
            </label>
            <label className="tk-field">
              <span className="tk-field-label">Time zone</span>
              <select value={draft.zone} onChange={(e) => setDraft({ ...draft, zone: e.target.value })}>
                {zones.map((z) => (
                  <option key={z} value={z}>
                    {z.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="dc-check">
            <input type="checkbox" checked={draft.allDay} onChange={(e) => setDraft({ ...draft, allDay: e.target.checked })} /> All day
          </label>
          <label className="dc-check">
            <input type="checkbox" checked={draft.repeatYearly} onChange={(e) => setDraft({ ...draft, repeatYearly: e.target.checked })} /> Repeat
            every year (birthdays, anniversaries)
          </label>
          <label className="dc-check">
            <input type="checkbox" checked={draft.countUp} onChange={(e) => setDraft({ ...draft, countUp: e.target.checked })} /> Count up: days
            since this date
          </label>
          <fieldset className="dc-inline">
            <legend>Or pick a Hijri date</legend>
            <label className="tk-field">
              <span className="tk-field-label">Day</span>
              <input inputMode="numeric" value={hijriInput.d} onChange={(e) => setHijriInput({ ...hijriInput, d: e.target.value })} />
            </label>
            <label className="tk-field">
              <span className="tk-field-label">Month (1 to 12)</span>
              <input inputMode="numeric" value={hijriInput.m} onChange={(e) => setHijriInput({ ...hijriInput, m: e.target.value })} />
            </label>
            <label className="tk-field">
              <span className="tk-field-label">Year (AH)</span>
              <input inputMode="numeric" placeholder="e.g. 1448" value={hijriInput.y} onChange={(e) => setHijriInput({ ...hijriInput, y: e.target.value })} />
            </label>
            <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm cd-hijri-btn" onClick={() => void fromHijriDate()}>
              Convert
            </button>
          </fieldset>
          <div className="tk-actions">
            <button type="submit" className="tk-btn" disabled={!parseYmd(draft.date)}>
              Save countdown
            </button>
            <button
              type="button"
              className="tk-btn tk-btn-ghost"
              onClick={() => {
                setDraft(null);
                setEditing(false);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <details className="dc-card dc-options dc-noprint">
        <summary>More options</summary>
        <div className="dc-options-body">
          <label className="tk-field">
            <span className="tk-field-label">Count style</span>
            <select value={saved.style} onChange={(e) => persist({ style: e.target.value as CountStyle })}>
              <option value="full">Days, hours, minutes and seconds</option>
              <option value="dh">Days and hours</option>
              <option value="d">Days only</option>
            </select>
          </label>
          <label className="dc-check">
            <input type="checkbox" checked={saved.workingOnly} onChange={(e) => persist({ workingOnly: e.target.checked })} /> Also show working
            days left (weekend and holidays from Days between dates)
          </label>
        </div>
      </details>

      <div className="dc-card dc-noprint">
        <h2 className="dc-card-title">Saved countdowns ({saved.events.length} of {MAX_EVENTS})</h2>
        {events.length ? (
          <ul className="cd-list">
            {events.map((e) => {
              const s = nowMs ? countdownState(e, nowMs) : null;
              return (
                <li key={e.id} className={active?.id === e.id ? "is-active" : undefined}>
                  <button
                    type="button"
                    className="cd-pick"
                    onClick={() => {
                      setShared(null);
                      setDraft(null);
                      setEditing(false);
                      persist({ activeId: e.id });
                    }}
                  >
                    <strong>{e.name || "Untitled"}</strong>
                    <span>
                      {s ? (s.kind === "today" ? "Today" : s.kind === "since" ? `${Math.abs(s.calendarDays)} days since` : `${s.calendarDays} days to go`) : ""}
                      {e.estimated ? ", estimated" : ""}
                    </span>
                  </button>
                  <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => startEdit(e)}>
                    Edit
                  </button>
                  <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" aria-label={`Delete ${e.name}`} onClick={() => remove(e)}>
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="tk-muted">No saved countdowns yet. Press Change event, then Save countdown to keep one here.</p>
        )}
        {shared && (
          <p className="tk-muted">
            You opened a shared countdown.{" "}
            <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => startEdit({ ...shared, id: newId(), created: clock() })}>
              Save a copy
            </button>
          </p>
        )}
        {saved.events.length > 0 && (
          <button
            type="button"
            className="tk-btn tk-btn-ghost tk-btn-sm"
            onClick={() => {
              safeStorage.remove(KEY);
              setSaved(EMPTY);
            }}
          >
            Clear saved countdowns
          </button>
        )}
        <p className="tk-muted">Saved countdowns stay in this browser ({KEY}). Nothing is sent anywhere.</p>
      </div>

      {undo && (
        <div className="cd-snack" role="status">
          Deleted {undo.ev.name || "countdown"}.
          <button
            type="button"
            className="tk-btn tk-btn-sm"
            onClick={() => {
              window.clearTimeout(undo.timer);
              persist({ events: [...saved.events, undo.ev] });
              setUndo(null);
            }}
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}
