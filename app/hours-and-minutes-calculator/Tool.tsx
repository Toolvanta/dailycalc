"use client";

import { useMemo, useState } from "react";
import { formatNumber as f } from "#shared/core";
import {
  CopyButton,
  DataTable,
  Field,
  Results,
  ShareLinkButton,
  Tabs,
  Toggle,
  useHistory,
  useUrlState,
} from "#shared/ui";
import {
  WEEKDAY_NAMES,
  addDays,
  addMonths,
  addToDateTime,
  formatIsoDuration,
  formatLocalDateTime,
  formatSecondsAsHms,
  formatYmd,
  parseYmd,
  shiftDuration,
  sumDurations,
} from "../../lib/datetools/dates";
import { canonicalizeZone, formatOffset, offsetMinutes, wallTime, zonedToUtc } from "../../lib/datetools/zones";
import { useClientTodayYmd, useIsClient, useNowMs } from "../_components/client-hooks";
import { useClientZones } from "../_components/zone-hooks";

type HistoryItem = {
  summary: string;
  result: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

function formatCountdown(diffMs: number): string {
  const past = diffMs < 0;
  const secTotal = Math.floor(Math.abs(diffMs) / 1000);
  const days = Math.floor(secTotal / 86400);
  const h = Math.floor((secTotal % 86400) / 3600);
  const m = Math.floor((secTotal % 3600) / 60);
  const s = secTotal % 60;
  const base = `${days}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`;
  return past ? `${base} ago` : `in ${base}`;
}

export function Tool() {
  const mounted = useIsClient();
  const nowMs = useNowMs();
  const clientToday = useClientTodayYmd("2026-12-02");
  const { zones, localZone } = useClientZones();

  const history = useHistory<HistoryItem>("dailycalc:hours:history", 12);

  const [urlState, setUrlState] = useUrlState({
    d: "",
    t: "09:00:00",
    op: "1",
    y: "0",
    mo: "1",
    w: "0",
    dy: "0",
    h: "0",
    min: "0",
    sec: "0",
    tzMode: "0",
    fz: "",
    tz: "Europe/London",
    ts: "1:30 + 2:45 + 0:50",
    s1: "09:00",
    s2: "17:30",
    brk: "30",
  });

  const [tab, setTab] = useState("datetime");

  const startDateStr = urlState.d || clientToday;
  const startTimeStr = urlState.t || "09:00:00";
  const op: 1 | -1 = urlState.op === "-1" ? -1 : 1;

  const num = (v: string) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
  };

  const yr = num(urlState.y);
  const mo = num(urlState.mo);
  const wk = num(urlState.w);
  const dy = num(urlState.dy);
  const hr = num(urlState.h);
  const mn = num(urlState.min);
  const sc = num(urlState.sec);

  const tzAware = urlState.tzMode === "1";
  const fromZone = mounted ? canonicalizeZone(urlState.fz || localZone, zones) : urlState.fz || "UTC";
  const toZone = mounted ? canonicalizeZone(urlState.tz || "Europe/London", zones) : urlState.tz || "Europe/London";

  const calc = useMemo(() => {
    const ymd = parseYmd(startDateStr);
    const tm = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(startTimeStr);
    if (!ymd || !tm) return null;
    const hh = Number(tm[1]);
    const mm = Number(tm[2]);
    const ss = tm[3] ? Number(tm[3]) : 0;
    if (hh > 23 || mm > 59 || ss > 59) return null;

    const amount = {
      years: yr * op,
      months: mo * op,
      weeks: wk * op,
      days: dy * op,
      hours: hr * op,
      minutes: mn * op,
      seconds: sc * op,
    };

    const isoDur = `${op < 0 ? "-" : ""}${formatIsoDuration({
      years: yr,
      months: mo,
      weeks: wk,
      days: dy,
      hours: hr,
      minutes: mn,
      seconds: sc,
    })}`;

    if (tzAware) {
      // Calendar move in fromZone wall date, then elapsed hours/min/sec in UTC instant
      const movedYmd = addDays(
        addMonths(ymd, amount.years * 12 + amount.months),
        amount.weeks * 7 + amount.days,
      );
      const baseUtc = zonedToUtc(movedYmd.y, movedYmd.m, movedYmd.d, hh, mm, fromZone) + ss * 1000;
      const targetUtc = baseUtc + (amount.hours * 3600 + amount.minutes * 60 + amount.seconds) * 1000;
      const arrival = wallTime(targetUtc, toZone);
      const arrivalSec = Math.floor((targetUtc / 1000) % 60 + 60) % 60;
      const startUtc = zonedToUtc(ymd.y, ymd.m, ymd.d, hh, mm, fromZone) + ss * 1000;
      const elapsedSec = Math.round((targetUtc - startUtc) / 1000);
      const formatted = `${formatYmd(arrival)} ${pad(arrival.h)}:${pad(arrival.min)}:${pad(arrivalSec)}`;
      return {
        formatted,
        weekday: WEEKDAY_NAMES[new Date(Date.UTC(arrival.y, arrival.m - 1, arrival.d)).getUTCDay()],
        isoTimestamp: new Date(targetUtc).toISOString(),
        isoDur,
        elapsedSec,
        targetMs: targetUtc,
        zoneHint: `${toZone} (${formatOffset(offsetMinutes(targetUtc, toZone))})`,
      };
    }

    const startLocal = new Date(ymd.y, ymd.m - 1, ymd.d, hh, mm, ss);
    startLocal.setFullYear(ymd.y);
    const out = addToDateTime(startLocal, amount);
    if (Number.isNaN(out.getTime())) return null;
    const elapsedSec = Math.round((out.getTime() - startLocal.getTime()) / 1000);

    return {
      formatted: formatLocalDateTime(out),
      weekday: WEEKDAY_NAMES[out.getDay()],
      isoTimestamp: out.toISOString(),
      isoDur,
      elapsedSec,
      targetMs: out.getTime(),
      zoneHint: "Local browser time",
    };
  }, [startDateStr, startTimeStr, op, yr, mo, wk, dy, hr, mn, sc, tzAware, fromZone, toZone]);

  // Timesheet duration sum
  const timesheet = useMemo(() => sumDurations(urlState.ts), [urlState.ts]);

  // Shift duration
  const shift = useMemo(
    () => shiftDuration(urlState.s1, urlState.s2, Number(urlState.brk) || 0),
    [urlState.s1, urlState.s2, urlState.brk],
  );

  function applyQuickPreset(daysToAdd: number, monthsToAdd = 0, yearsToAdd = 0) {
    setUrlState({
      op: "1",
      y: String(yearsToAdd),
      mo: String(monthsToAdd),
      w: "0",
      dy: String(daysToAdd),
      h: "0",
      min: "0",
      sec: "0",
    });
  }

  return (
    <div className="dt-stack">
      <div className="dt-bar-between">
        <div className="dt-bar">
          <ShareLinkButton />
          {tab === "datetime" && calc && (
            <>
              <CopyButton text={calc.formatted} label="Copy result" />
              <button
                type="button"
                className="tk-btn tk-btn-ghost tk-btn-sm"
                onClick={() =>
                  history.add({
                    summary: `${startDateStr} ${startTimeStr} (${op > 0 ? "+" : "-"}${calc.isoDur})`,
                    result: `${calc.formatted} (${calc.weekday})`,
                  })
                }
              >
                Save to history
              </button>
            </>
          )}
        </div>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        label="Add and subtract time modes"
        items={[
          {
            id: "datetime",
            label: "Add / Subtract from Date",
            content: (
              <div className="dt-stack">
                <div className="dt-bar">
                  <span className="tk-muted">Quick add:</span>
                  <button type="button" className="dt-chip-btn" onClick={() => applyQuickPreset(7)}>
                    +7 days
                  </button>
                  <button type="button" className="dt-chip-btn" onClick={() => applyQuickPreset(30)}>
                    +30 days
                  </button>
                  <button type="button" className="dt-chip-btn" onClick={() => applyQuickPreset(90)}>
                    +90 days
                  </button>
                  <button type="button" className="dt-chip-btn" onClick={() => applyQuickPreset(0, 6)}>
                    +6 months
                  </button>
                  <button type="button" className="dt-chip-btn" onClick={() => applyQuickPreset(0, 0, 1)}>
                    +1 year
                  </button>
                </div>

                <div className="tk-fields">
                  <Field label="Start date">
                    <input
                      type="date"
                      value={startDateStr}
                      onChange={(e) => setUrlState({ d: e.target.value })}
                    />
                  </Field>
                  <Field label="Start time (HH:MM:SS)">
                    <input
                      type="time"
                      step={1}
                      value={startTimeStr}
                      onChange={(e) => setUrlState({ t: e.target.value })}
                    />
                  </Field>
                  <Field label="Operation">
                    <select value={urlState.op} onChange={(e) => setUrlState({ op: e.target.value })}>
                      <option value="1">Add (+)</option>
                      <option value="-1">Subtract (−)</option>
                    </select>
                  </Field>
                </div>

                <div className="tk-fields">
                  <Field label="Years">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={yr}
                      onChange={(e) => setUrlState({ y: e.target.value })}
                    />
                  </Field>
                  <Field label="Months">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={mo}
                      onChange={(e) => setUrlState({ mo: e.target.value })}
                    />
                  </Field>
                  <Field label="Weeks">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={wk}
                      onChange={(e) => setUrlState({ w: e.target.value })}
                    />
                  </Field>
                  <Field label="Days">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={dy}
                      onChange={(e) => setUrlState({ dy: e.target.value })}
                    />
                  </Field>
                  <Field label="Hours">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={hr}
                      onChange={(e) => setUrlState({ h: e.target.value })}
                    />
                  </Field>
                  <Field label="Minutes">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={mn}
                      onChange={(e) => setUrlState({ min: e.target.value })}
                    />
                  </Field>
                  <Field label="Seconds">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={sc}
                      onChange={(e) => setUrlState({ sec: e.target.value })}
                    />
                  </Field>
                </div>

                <Toggle
                  label="Time-zone aware mode (e.g., flight from Karachi to London)"
                  checked={tzAware}
                  onChange={(on) => setUrlState({ tzMode: on ? "1" : "0" })}
                />

                {tzAware && (
                  <div className="tk-fields">
                    <Field label="Departure / Start time zone">
                      <select value={fromZone} onChange={(e) => setUrlState({ fz: e.target.value })}>
                        {(zones.length ? zones : [fromZone]).map((z) => (
                          <option key={z} value={z}>
                            {z}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Arrival / Result time zone">
                      <select value={toZone} onChange={(e) => setUrlState({ tz: e.target.value })}>
                        {(zones.length ? zones : [toZone]).map((z) => (
                          <option key={z} value={z}>
                            {z}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                )}

                {calc ? (
                  <Results
                    items={[
                      { label: "Result date & time", value: calc.formatted, hint: calc.zoneHint, main: true },
                      { label: "Weekday", value: calc.weekday },
                      {
                        label: "Live countdown",
                        value: mounted && nowMs > 0 ? formatCountdown(calc.targetMs - nowMs) : "—",
                        hint: "Relative to current moment",
                      },
                      { label: "ISO 8601 duration", value: calc.isoDur },
                      { label: "ISO 8601 UTC timestamp", value: calc.isoTimestamp },
                      {
                        label: "Total elapsed",
                        value: `${f(calc.elapsedSec / 3600, 2)} hours`,
                        hint: `${f(calc.elapsedSec, 0)} seconds`,
                      },
                    ]}
                  />
                ) : (
                  <p className="tk-error">Enter a valid start date and time (HH:MM or HH:MM:SS).</p>
                )}
              </div>
            ),
          },
          {
            id: "timesheet",
            label: "Sum Durations (Timesheet)",
            content: (
              <div className="dt-stack">
                <Field
                  label="Durations to add or subtract"
                  hint="Supports 1:30 + 2:45 - 0:15, HH:MM:SS, 1h 30m, 2.5h, or one entry per line"
                >
                  <textarea
                    className="dt-textarea"
                    rows={4}
                    value={urlState.ts}
                    onChange={(e) => setUrlState({ ts: e.target.value })}
                  />
                </Field>
                {timesheet.invalidTokens.length > 0 && (
                  <p className="tk-error">Could not parse: {timesheet.invalidTokens.join(", ")}</p>
                )}
                <Results
                  items={[
                    { label: "Total duration", value: timesheet.formattedHms, main: true },
                    { label: "Decimal hours", value: `${f(timesheet.decimalHours, 4)} h`, main: true },
                    { label: "Total minutes", value: f(timesheet.totalSeconds / 60, 2) },
                    { label: "Total seconds", value: f(timesheet.totalSeconds, 0) },
                    { label: "ISO 8601 duration", value: timesheet.isoDuration },
                  ]}
                />
                {timesheet.items.length > 0 && (
                  <DataTable
                    columns={["Entry", "Formatted (HH:MM:SS)", "Decimal hours", "Seconds"]}
                    rows={timesheet.items.map((it) => [
                      it.token,
                      formatSecondsAsHms(it.seconds),
                      f(it.seconds / 3600, 4),
                      it.seconds,
                    ])}
                    csvName="timesheet-durations.csv"
                  />
                )}
              </div>
            ),
          },
          {
            id: "shift",
            label: "Time Between Two Clock Times",
            content: (
              <div className="dt-stack">
                <div className="tk-fields">
                  <Field label="Start time">
                    <input
                      type="time"
                      step={1}
                      value={urlState.s1}
                      onChange={(e) => setUrlState({ s1: e.target.value })}
                    />
                  </Field>
                  <Field label="End time">
                    <input
                      type="time"
                      step={1}
                      value={urlState.s2}
                      onChange={(e) => setUrlState({ s2: e.target.value })}
                    />
                  </Field>
                  <Field label="Break deduction (minutes)">
                    <input
                      type="number"
                      min={0}
                      max={720}
                      step={5}
                      value={urlState.brk}
                      onChange={(e) => setUrlState({ brk: e.target.value })}
                    />
                  </Field>
                </div>
                {shift ? (
                  <>
                    {shift.overnight && (
                      <p className="dt-notice">
                        <strong>Overnight shift detected:</strong> End time is earlier than start time, so it is counted
                        on the following day (+24h).
                      </p>
                    )}
                    <Results
                      items={[
                        { label: "Net shift duration", value: shift.formattedNet, main: true },
                        { label: "Decimal hours (net)", value: `${f(shift.decimalHours, 4)} h`, main: true },
                        { label: "Gross duration", value: shift.formattedGross },
                        { label: "Break deducted", value: `${Math.round(shift.breakSeconds / 60)} min` },
                      ]}
                    />
                  </>
                ) : (
                  <p className="tk-error">Enter valid start and end clock times.</p>
                )}
              </div>
            ),
          },
        ]}
      />

      {/* History panel */}
      {history.items.length > 0 && (
        <section>
          <div className="dt-bar-between" style={{ marginBottom: "8px" }}>
            <h3>Recent calculations</h3>
            <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={history.clear}>
              Clear history
            </button>
          </div>
          <ul className="tk-list">
            {history.items.map((item) => (
              <li key={item.id} className="is-done">
                <span className="tk-name">
                  {item.data.summary} → <strong>{item.data.result}</strong>
                </span>
                <CopyButton text={item.data.result} />
                <button
                  type="button"
                  className="tk-btn tk-btn-ghost tk-btn-sm"
                  onClick={() => history.remove(item.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
