"use client";

import { useMemo, useState } from "react";
import { formatNumber as f } from "#shared/core";
import {
  CopyButton,
  Field,
  Results,
  ShareLinkButton,
  Tabs,
  Toggle,
  useLocalState,
  useUrlState,
} from "#shared/ui";
import {
  WEEKENDS,
  WEEKDAY_NAMES,
  WEEKDAY_SHORT,
  addDays,
  addWorkingDays,
  businessMinutesBetween,
  dayNumber,
  diffYmd,
  formatYmd,
  fromDayNumber,
  parseClockSeconds,
  parseYmd,
  weekdayFromDayNumber,
  workingDays,
} from "../../lib/datetools/dates";
import type { HolidayCountry } from "../../lib/datetools/holidays";
import { useClientTodayYmd } from "../_components/client-hooks";

export function Tool() {
  const clientToday = useClientTodayYmd("2026-12-02");

  const [savedWeekend, setSavedWeekend] = useLocalState<number[]>("dailycalc:days:weekend", [...WEEKENDS["sat-sun"]]);
  const [savedHalfDays, setSavedHalfDays] = useLocalState<number[]>("dailycalc:days:halfdays", []);
  const [savedHolidays, setSavedHolidays] = useLocalState<string>("dailycalc:days:holidays", "");

  const [urlState, setUrlState] = useUrlState({
    s: "",
    e: "",
    inc: "1",
    n: "10",
    dir: "fwd",
    st: "09:00",
    et: "17:00",
    ws: "09:00",
    we: "17:00",
  });

  const [presetNotice, setPresetNotice] = useState<string>("");

  const startStr = urlState.s || clientToday;
  const endDefault = useMemo(() => {
    const p = parseYmd(clientToday);
    return p ? formatYmd(addDays(p, 30)) : "2027-01-01";
  }, [clientToday]);
  const endStr = urlState.e || endDefault;
  const includeEnd = urlState.inc !== "0";

  const a = parseYmd(startStr);
  const b = parseYmd(endStr);

  const holidayTokens = useMemo(
    () =>
      savedHolidays
        .split(/[\s,;]+/)
        .map((t) => t.trim())
        .filter(Boolean),
    [savedHolidays],
  );
  const badHolidays = useMemo(() => holidayTokens.filter((h) => !parseYmd(h)), [holidayTokens]);
  const validHolidaySet = useMemo(() => {
    const set = new Set<number>();
    for (const h of holidayTokens) {
      const p = parseYmd(h);
      if (p) set.add(dayNumber(p));
    }
    return set;
  }, [holidayTokens]);

  function toggleWeekendDay(wd: number) {
    setSavedWeekend((prev) => (prev.includes(wd) ? prev.filter((x) => x !== wd) : [...prev, wd].sort()));
    setSavedHalfDays((prev) => prev.filter((x) => x !== wd));
  }

  function toggleHalfDay(wd: number) {
    if (savedWeekend.includes(wd)) return;
    setSavedHalfDays((prev) => (prev.includes(wd) ? prev.filter((x) => x !== wd) : [...prev, wd].sort()));
  }

  async function loadPreset(country: HolidayCountry) {
    const baseYear = a?.y ?? 2026;
    const { getHolidayPreset } = await import("../../lib/datetools/holidays");
    const entries = getHolidayPreset(country, [baseYear, baseYear + 1]);
    const existing = new Set(holidayTokens.filter((t) => parseYmd(t)));
    for (const entry of entries) existing.add(entry.date);
    const merged = Array.from(existing).sort().join("\n");
    setSavedHolidays(merged);
    if (country === "pk") {
      setPresetNotice(
        `Loaded Pakistan public holidays for ${baseYear}–${baseYear + 1}. Note: Islamic holidays (Eid, Ashura, Milad) are estimated via Umm al-Qura and may vary ±1 day with moon sighting.`,
      );
    } else if (country === "uk") {
      setPresetNotice(`Loaded UK (England & Wales) bank holidays for ${baseYear}–${baseYear + 1}.`);
    } else {
      setPresetNotice(`Loaded US Federal holidays for ${baseYear}–${baseYear + 1}.`);
    }
  }

  // Range calculation
  const calc = useMemo(() => {
    if (!a || !b) return null;
    const d = diffYmd(a, b);
    const w = workingDays(a, b, savedWeekend, holidayTokens, {
      includeEnd,
      halfDays: savedHalfDays,
    });
    const hours = w.calendarDays * 24;
    const minutes = hours * 60;
    const seconds = minutes * 60;
    const sentence = `From ${startStr} to ${endStr} (${includeEnd ? "inclusive" : "end excluded"}): ${w.calendarDays} calendar days (${d.years} years, ${d.months} months, ${d.days} days) and ${w.work} working days.`;

    // Business hours
    const stSec = parseClockSeconds(urlState.st);
    const etSec = parseClockSeconds(urlState.et);
    const wsSec = parseClockSeconds(urlState.ws);
    const weSec = parseClockSeconds(urlState.we);
    const biz =
      stSec !== null && etSec !== null && wsSec !== null && weSec !== null
        ? businessMinutesBetween(
            a,
            Math.floor(stSec / 60),
            b,
            Math.floor(etSec / 60),
            savedWeekend,
            holidayTokens,
            Math.floor(wsSec / 60),
            Math.floor(weSec / 60),
          )
        : null;

    return { d, w, hours, minutes, seconds, sentence, biz };
  }, [a, b, savedWeekend, savedHalfDays, holidayTokens, includeEnd, startStr, endStr, urlState.st, urlState.et, urlState.ws, urlState.we]);

  // Heat-map cells (when range <= 180 calendar days)
  const heatmap = useMemo(() => {
    if (!a || !b || !calc || calc.w.calendarDays === 0 || calc.w.calendarDays > 180) return null;
    let low = dayNumber(a);
    let high = dayNumber(b);
    if (low > high) [low, high] = [high, low];
    if (!includeEnd) high -= 1;
    const weekendSet = new Set(savedWeekend);
    const halfSet = new Set(savedHalfDays);
    const startWd = weekdayFromDayNumber(low);
    const cells: { dayNum: number; label: string; kind: "work" | "half" | "weekend" | "holiday" }[] = [];
    for (let n = low; n <= high; n++) {
      const wd = weekdayFromDayNumber(n);
      const ymd = fromDayNumber(n);
      const kind = weekendSet.has(wd)
        ? "weekend"
        : validHolidaySet.has(n)
          ? "holiday"
          : halfSet.has(wd)
            ? "half"
            : "work";
      cells.push({
        dayNum: n,
        label: `${formatYmd(ymd)} (${WEEKDAY_SHORT[wd]})`,
        kind,
      });
    }
    return { startWd, cells };
  }, [a, b, calc, includeEnd, savedWeekend, savedHalfDays, validHolidaySet]);

  // Deadline / Add N working days
  const nDays = Math.max(0, Math.min(50000, Math.trunc(Number(urlState.n) || 0)));
  const signedDelta = urlState.dir === "back" ? -nDays : nDays;
  const deadline = useMemo(() => {
    if (!a) return null;
    return addWorkingDays(a, signedDelta, savedWeekend, holidayTokens);
  }, [a, signedDelta, savedWeekend, holidayTokens]);

  return (
    <div className="dt-stack">
      <div className="dt-bar-between">
        <div className="dt-bar">
          <ShareLinkButton />
          {calc && <CopyButton text={calc.sentence} label="Copy summary" />}
        </div>
        <Toggle
          label="Include end date"
          checked={includeEnd}
          onChange={(checked) => setUrlState({ inc: checked ? "1" : "0" })}
          hint={includeEnd ? "Both start and end dates are counted" : "End date is excluded (elapsed days)"}
        />
      </div>

      {/* Shared Weekend & Holiday Configuration */}
      <section className="dt-subcard">
        <div className="dt-bar-between" style={{ marginBottom: "10px" }}>
          <strong>Weekend &amp; Half-Day Rules</strong>
          <div className="dt-bar">
            <button type="button" className="dt-chip-btn" onClick={() => setSavedWeekend([...WEEKENDS["sat-sun"]])}>
              Sat + Sun
            </button>
            <button type="button" className="dt-chip-btn" onClick={() => setSavedWeekend([...WEEKENDS["fri-sat"]])}>
              Fri + Sat (Gulf)
            </button>
            <button type="button" className="dt-chip-btn" onClick={() => setSavedWeekend([...WEEKENDS.fri])}>
              Fri only
            </button>
            <button type="button" className="dt-chip-btn" onClick={() => setSavedWeekend([...WEEKENDS.sun])}>
              Sun only
            </button>
            <button type="button" className="dt-chip-btn" onClick={() => setSavedWeekend([])}>
              None
            </button>
          </div>
        </div>
        <div className="dt-check-group" role="group" aria-label="Weekend days">
          {WEEKDAY_SHORT.map((name, wd) => {
            const isWk = savedWeekend.includes(wd);
            const isHalf = savedHalfDays.includes(wd);
            return (
              <div key={name} className="dt-bar" style={{ gap: "4px" }}>
                <label className="dt-check-pill">
                  <input type="checkbox" checked={isWk} onChange={() => toggleWeekendDay(wd)} />
                  <span>{name} off</span>
                </label>
                {!isWk && (
                  <button
                    type="button"
                    className={`dt-chip-btn ${isHalf ? "is-active" : ""}`}
                    onClick={() => toggleHalfDay(wd)}
                    title={`Mark ${WEEKDAY_NAMES[wd]} as a 0.5 working day`}
                  >
                    ½
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Public Holiday Presets & Editable List */}
      <div className="dt-stack">
        <div className="dt-bar">
          <span className="tk-muted">Load holidays:</span>
          <button type="button" className="dt-chip-btn" onClick={() => loadPreset("pk")}>
            Pakistan Holidays
          </button>
          <button type="button" className="dt-chip-btn" onClick={() => loadPreset("uk")}>
            UK Bank Holidays
          </button>
          <button type="button" className="dt-chip-btn" onClick={() => loadPreset("us")}>
            US Federal Holidays
          </button>
          {savedHolidays && (
            <button
              type="button"
              className="dt-chip-btn"
              onClick={() => {
                setSavedHolidays("");
                setPresetNotice("");
              }}
            >
              Clear holidays
            </button>
          )}
        </div>
        {presetNotice && <p className="dt-notice">{presetNotice}</p>}
        <Field label="Public holidays (YYYY-MM-DD)" hint="One per line or comma-separated; editable">
          <textarea
            className="dt-textarea"
            rows={3}
            value={savedHolidays}
            placeholder="2026-08-14&#10;2026-12-25"
            onChange={(e) => setSavedHolidays(e.target.value)}
          />
        </Field>
        {badHolidays.length > 0 && <p className="tk-error">Ignored (not YYYY-MM-DD): {badHolidays.join(", ")}</p>}
      </div>

      <Tabs
        label="Working days modes"
        items={[
          {
            id: "range",
            label: "Date Difference & Working Days",
            content: (
              <div className="dt-stack">
                <div className="tk-fields">
                  <Field label="Start date">
                    <input type="date" value={startStr} onChange={(e) => setUrlState({ s: e.target.value })} />
                  </Field>
                  <Field label="End date">
                    <input type="date" value={endStr} onChange={(e) => setUrlState({ e: e.target.value })} />
                  </Field>
                </div>

                {calc?.w.swapped && (
                  <p className="dt-notice" role="status">
                    Start date is after end date — dates were swapped to show the positive difference.
                  </p>
                )}

                {calc ? (
                  <>
                    <p className="dt-notice is-ok">{calc.sentence}</p>
                    <Results
                      items={[
                        { label: "Working days", value: f(calc.w.work, 1), main: true },
                        {
                          label: "Calendar difference",
                          value: `${calc.d.years} y ${calc.d.months} m ${calc.d.days} d`,
                          main: true,
                        },
                        { label: "Total days", value: f(calc.w.calendarDays, 0) },
                        {
                          label: "Weeks + days",
                          value: `${f(Math.floor(calc.w.calendarDays / 7), 0)} wks ${calc.w.calendarDays % 7} d`,
                        },
                        { label: "Weekend days", value: f(calc.w.weekendDays, 0) },
                        { label: "Holidays on workdays", value: f(calc.w.holidayDays, 1) },
                        { label: "Total hours", value: f(calc.hours, 0) },
                        { label: "Total minutes", value: f(calc.minutes, 0) },
                        { label: "Total seconds", value: f(calc.seconds, 0) },
                      ]}
                    />

                    {/* Business Hours Calculator */}
                    <section>
                      <h3>Business hours in this range</h3>
                      <div className="tk-fields">
                        <Field label="Start time">
                          <input type="time" value={urlState.st} onChange={(e) => setUrlState({ st: e.target.value })} />
                        </Field>
                        <Field label="End time">
                          <input type="time" value={urlState.et} onChange={(e) => setUrlState({ et: e.target.value })} />
                        </Field>
                        <Field label="Workday opens">
                          <input type="time" value={urlState.ws} onChange={(e) => setUrlState({ ws: e.target.value })} />
                        </Field>
                        <Field label="Workday closes">
                          <input type="time" value={urlState.we} onChange={(e) => setUrlState({ we: e.target.value })} />
                        </Field>
                      </div>
                      {calc.biz && (
                        <Results
                          items={[
                            {
                              label: "Business hours",
                              value: `${Math.floor(calc.biz.minutes / 60)} h ${calc.biz.minutes % 60} min`,
                              hint: `${f(calc.biz.minutes / 60, 2)} decimal hours`,
                              main: true,
                            },
                            { label: "Business minutes", value: f(calc.biz.minutes, 0) },
                          ]}
                        />
                      )}
                    </section>

                    {/* Calendar Heat-Map Preview */}
                    {heatmap ? (
                      <section>
                        <h3>Range calendar preview ({calc.w.calendarDays} days)</h3>
                        <p className="tk-muted">
                          Green = working day, amber = half-day, grey = weekend, red = holiday on a workday.
                        </p>
                        <div className="dt-cal-grid">
                          {WEEKDAY_SHORT.map((wd) => (
                            <div key={wd} className="dt-cal-head">
                              {wd}
                            </div>
                          ))}
                          {Array.from({ length: heatmap.startWd }, (_, i) => (
                            <div key={`pad-${i}`} aria-hidden="true" />
                          ))}
                          {heatmap.cells.map((c) => {
                            const cls =
                              c.kind === "weekend"
                                ? "is-weekend"
                                : c.kind === "holiday"
                                  ? "is-holiday"
                                  : c.kind === "half"
                                    ? "is-today"
                                    : "is-work";
                            return (
                              <div key={c.dayNum} className={`dt-cal-day ${cls}`} title={c.label}>
                                <strong>{c.label.slice(5, 10)}</strong>
                                <span style={{ fontSize: "11px" }}>
                                  {c.kind === "work" ? "Work" : c.kind === "half" ? "0.5d" : c.kind === "holiday" ? "Hol" : "Off"}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    ) : (
                      <p className="tk-muted">
                        Calendar visual preview is shown for ranges up to 180 days (this range is{" "}
                        {f(calc.w.calendarDays, 0)} days, computed in O(1) time).
                      </p>
                    )}
                  </>
                ) : (
                  <p className="tk-error">Pick valid start and end dates.</p>
                )}
              </div>
            ),
          },
          {
            id: "deadline",
            label: "Add / Subtract Working Days",
            content: (
              <div className="dt-stack">
                <div className="tk-fields">
                  <Field label="Start date">
                    <input type="date" value={startStr} onChange={(e) => setUrlState({ s: e.target.value })} />
                  </Field>
                  <Field label="Direction">
                    <select value={urlState.dir} onChange={(e) => setUrlState({ dir: e.target.value })}>
                      <option value="fwd">Add working days (forward)</option>
                      <option value="back">Subtract working days (backward)</option>
                    </select>
                  </Field>
                  <Field label="Working days" hint="0 to 50,000">
                    <input
                      type="number"
                      min={0}
                      max={50000}
                      step={1}
                      value={nDays}
                      onChange={(e) => setUrlState({ n: e.target.value })}
                    />
                  </Field>
                </div>
                {deadline ? (
                  <Results
                    items={[
                      {
                        label: "Target date",
                        value: `${formatYmd(deadline.date)} (${WEEKDAY_NAMES[weekdayFromDayNumber(dayNumber(deadline.date))]})`,
                        main: true,
                      },
                      { label: "Calendar days elapsed", value: f(deadline.calendarDays, 0) },
                      { label: "Weekend days skipped", value: f(deadline.skippedWeekends, 0) },
                      { label: "Holidays skipped", value: f(deadline.skippedHolidays, 0) },
                    ]}
                  />
                ) : (
                  <p className="tk-error">
                    Cannot compute a deadline when all 7 days of the week are marked as weekends.
                  </p>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
