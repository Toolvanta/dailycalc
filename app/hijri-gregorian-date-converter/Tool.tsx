"use client";

import { useMemo, useState } from "react";
import { downloadText, toCsv } from "#shared/core";
import {
  CopyButton,
  DataTable,
  Field,
  PrintButton,
  Results,
  ShareLinkButton,
  Tabs,
  useLocalState,
  useUrlState,
} from "#shared/ui";
import { WEEKDAY_NAMES, WEEKDAY_SHORT, formatYmd, parseYmd, weekday } from "../../lib/datetools/dates";
import {
  HIJRI_MONTHS,
  HIJRI_MONTHS_AR,
  HIJRI_MONTHS_UR,
  fromHijriDetailed,
  hijriAge,
  hijriMonthGrid,
  islamicEventsForYear,
  toHijriDetailed,
  type HijriCalendarId,
} from "../../lib/datetools/hijri";
import { useClientTodayYmd, useIsClient } from "../_components/client-hooks";

type MonthLang = "en" | "ar" | "ur";

function getMonthNames(lang: MonthLang): string[] {
  if (lang === "ar") return HIJRI_MONTHS_AR;
  if (lang === "ur") return HIJRI_MONTHS_UR;
  return HIJRI_MONTHS;
}

export function Tool() {
  const mounted = useIsClient();
  const clientToday = useClientTodayYmd("2026-12-02");

  const [savedCal, setSavedCal] = useLocalState<HijriCalendarId>("dailycalc:hijri:calendar", "islamic-umalqura");
  const [savedAdj, setSavedAdj] = useLocalState<number>("dailycalc:hijri:adjust", 0);
  const [savedLang, setSavedLang] = useLocalState<MonthLang>("dailycalc:hijri:lang", "en");

  const [urlState, setUrlState] = useUrlState({
    g: "",
    hy: "",
    hm: "",
    hd: "",
    cal: "",
    adj: "",
    lang: "",
    dob: "",
  });

  const [batchInput, setBatchInput] = useState("2026-02-18\n2026-03-20\n2026-05-27\n2026-08-14");

  const cal: HijriCalendarId =
    urlState.cal === "islamic-civil" || urlState.cal === "islamic-umalqura" ? urlState.cal : savedCal;
  const adjustDays = urlState.adj !== "" ? Math.max(-2, Math.min(2, Number(urlState.adj) || 0)) : savedAdj;
  const lang: MonthLang =
    urlState.lang === "ar" || urlState.lang === "ur" || urlState.lang === "en" ? urlState.lang : savedLang;

  const opts = useMemo(() => ({ calendar: cal, adjustDays }), [cal, adjustDays]);
  const monthNames = getMonthNames(lang);

  // Today in Hijri banner
  const todayYmdObj = parseYmd(clientToday);
  const todayHijri = useMemo(
    () => (todayYmdObj ? toHijriDetailed(todayYmdObj, opts) : null),
    [todayYmdObj, opts],
  );

  // Gregorian -> Hijri
  const activeGreg = urlState.g || clientToday;
  const gParsed = parseYmd(activeGreg);
  const gConv = useMemo(() => (gParsed ? toHijriDetailed(gParsed, opts) : null), [gParsed, opts]);

  // Hijri -> Gregorian
  const defaultHy = todayHijri?.hijri.y ?? 1448;
  const defaultHm = todayHijri?.hijri.m ?? 6;
  const hyVal = urlState.hy !== "" ? Number(urlState.hy) : defaultHy;
  const hmVal = urlState.hm !== "" ? Number(urlState.hm) : defaultHm;
  const hdVal = urlState.hd !== "" ? Number(urlState.hd) : 1;

  const hValid = Number.isInteger(hyVal) && hyVal >= 1 && Number.isInteger(hmVal) && hmVal >= 1 && hmVal <= 12 && Number.isInteger(hdVal) && hdVal >= 1 && hdVal <= 30;
  const hConv = useMemo(
    () => (hValid ? fromHijriDetailed({ y: hyVal, m: hmVal, d: hdVal }, opts) : null),
    [hValid, hyVal, hmVal, hdVal, opts],
  );

  // Month calendar grid for selected Hijri month & year
  const monthCells = useMemo(
    () => (Number.isInteger(hyVal) && hyVal >= 1 ? hijriMonthGrid(hyVal, hmVal, opts) : []),
    [hyVal, hmVal, opts],
  );

  // Islamic events for selected Hijri year
  const events = useMemo(
    () => (Number.isInteger(hyVal) && hyVal >= 1 ? islamicEventsForYear(hyVal, opts) : []),
    [hyVal, opts],
  );

  // Hijri age
  const ageDob = urlState.dob || "2000-01-01";
  const ageDobParsed = parseYmd(ageDob);
  const lunarAge = useMemo(
    () => (ageDobParsed && todayYmdObj ? hijriAge(ageDobParsed, todayYmdObj, opts) : null),
    [ageDobParsed, todayYmdObj, opts],
  );

  // Batch conversion
  const batchRows = useMemo(() => {
    const lines = batchInput
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 100);
    return lines.map((line) => {
      const p = parseYmd(line);
      if (!p) return [line, "Invalid date (use YYYY-MM-DD)", "—"];
      const res = toHijriDetailed(p, opts);
      const mName = monthNames[res.hijri.m - 1] ?? HIJRI_MONTHS[res.hijri.m - 1];
      return [line, `${res.hijri.d} ${mName} ${res.hijri.y} AH`, WEEKDAY_NAMES[weekday(p)]];
    });
  }, [batchInput, opts, monthNames]);

  const fallbackWarning = gConv?.fallbackReason || hConv?.fallbackReason || todayHijri?.fallbackReason;

  function setCalendarChoice(next: HijriCalendarId) {
    setSavedCal(next);
    setUrlState({ cal: next });
  }
  function setAdjustment(next: number) {
    setSavedAdj(next);
    setUrlState({ adj: String(next) });
  }
  function setLanguage(next: MonthLang) {
    setSavedLang(next);
    setUrlState({ lang: next });
  }

  return (
    <div className="dt-stack">
      {/* Today in Hijri Headline */}
      <div className="dt-notice is-ok">
        <div className="dt-bar-between">
          <div>
            <strong>{mounted ? "Today in Hijri:" : "Hijri Reference Date:"}</strong>{" "}
            {todayHijri ? (
              <span style={{ fontSize: "1.1rem", fontWeight: 800 }}>
                {todayHijri.hijri.d} {monthNames[todayHijri.hijri.m - 1]} {todayHijri.hijri.y} AH
              </span>
            ) : (
              "—"
            )}
            {todayYmdObj && (
              <span className="tk-muted" style={{ marginLeft: "8px" }}>
                ({WEEKDAY_NAMES[weekday(todayYmdObj)]}, {clientToday})
              </span>
            )}
          </div>
          <div className="dt-bar">
            {todayHijri && (
              <CopyButton
                text={`${todayHijri.hijri.d} ${monthNames[todayHijri.hijri.m - 1]} ${todayHijri.hijri.y} AH`}
                label="Copy today"
              />
            )}
            <ShareLinkButton />
            <PrintButton />
          </div>
        </div>
      </div>

      {/* Global calendar / sighting / language controls */}
      <div className="tk-fields">
        <Field label="Calendar calculation">
          <select value={cal} onChange={(e) => setCalendarChoice(e.target.value as HijriCalendarId)}>
            <option value="islamic-umalqura">Umm al-Qura (Saudi official)</option>
            <option value="islamic-civil">Tabular / Civil Islamic</option>
          </select>
        </Field>
        <Field
          label="Moon-sighting adjustment"
          hint="Pakistan (Ruet-e-Hilal) often differs by ±1 day from Umm al-Qura"
        >
          <select value={adjustDays} onChange={(e) => setAdjustment(Number(e.target.value))}>
            <option value={-2}>−2 days (2 days after Umm al-Qura)</option>
            <option value={-1}>−1 day (Pakistan / South Asia common)</option>
            <option value={0}>0 days (Umm al-Qura standard)</option>
            <option value={1}>+1 day (1 day earlier)</option>
            <option value={2}>+2 days (2 days earlier)</option>
          </select>
        </Field>
        <Field label="Month names">
          <select value={lang} onChange={(e) => setLanguage(e.target.value as MonthLang)}>
            <option value="en">English (Muharram, Ramadan…)</option>
            <option value="ar">Arabic (محرم، رمضان…)</option>
            <option value="ur">Urdu (محرم الحرام، رمضان المبارک…)</option>
          </select>
        </Field>
      </div>

      {fallbackWarning && (
        <p className="dt-notice is-warn" role="status">
          <strong>Calendar notice:</strong> {fallbackWarning}
        </p>
      )}

      <Tabs
        label="Hijri converter modes"
        items={[
          {
            id: "convert",
            label: "Date Converter",
            content: (
              <div className="dt-stack">
                <section>
                  <h2>Gregorian to Hijri</h2>
                  <div className="tk-fields">
                    <Field label="Gregorian date">
                      <input
                        type="date"
                        value={activeGreg}
                        onChange={(e) => setUrlState({ g: e.target.value })}
                      />
                    </Field>
                  </div>
                  {gParsed && gConv ? (
                    <Results
                      items={[
                        {
                          label: "Hijri date",
                          value: `${gConv.hijri.d} ${monthNames[gConv.hijri.m - 1]} ${gConv.hijri.y} AH`,
                          hint: gConv.calendarUsed === "islamic-civil" ? "Tabular civil calendar" : "Umm al-Qura",
                          main: true,
                        },
                        { label: "Numeric (D/M/Y)", value: `${gConv.hijri.d}/${gConv.hijri.m}/${gConv.hijri.y}` },
                        { label: "Weekday", value: WEEKDAY_NAMES[weekday(gParsed)] },
                        { label: "English month", value: HIJRI_MONTHS[gConv.hijri.m - 1] ?? "" },
                      ]}
                    />
                  ) : (
                    <p className="tk-error">Enter a valid Gregorian date.</p>
                  )}
                </section>

                <section>
                  <h2>Hijri to Gregorian</h2>
                  <div className="tk-fields">
                    <Field label="Day">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        step={1}
                        value={Number.isFinite(hdVal) ? hdVal : ""}
                        onChange={(e) => setUrlState({ hd: e.target.value })}
                      />
                    </Field>
                    <Field label="Month">
                      <select value={hmVal} onChange={(e) => setUrlState({ hm: e.target.value })}>
                        {monthNames.map((name, i) => (
                          <option key={HIJRI_MONTHS[i]} value={i + 1}>
                            {i + 1}. {name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Year" unit="AH">
                      <input
                        type="number"
                        min={1}
                        max={2500}
                        step={1}
                        value={Number.isFinite(hyVal) ? hyVal : ""}
                        onChange={(e) => setUrlState({ hy: e.target.value })}
                      />
                    </Field>
                  </div>
                  {hConv ? (
                    <Results
                      items={[
                        {
                          label: "Gregorian date",
                          value: formatYmd(hConv.date),
                          hint: hConv.calendarUsed === "islamic-civil" ? "Tabular civil calendar" : "Umm al-Qura",
                          main: true,
                        },
                        { label: "Weekday", value: WEEKDAY_NAMES[weekday(hConv.date)] },
                      ]}
                    />
                  ) : (
                    <p className="tk-error">
                      That Hijri date does not exist (this lunar month may have 29 days) or the year is invalid.
                    </p>
                  )}
                </section>
              </div>
            ),
          },
          {
            id: "month",
            label: "Hijri Month Calendar",
            content: (
              <div className="dt-stack">
                <div className="tk-fields">
                  <Field label="Hijri Month">
                    <select value={hmVal} onChange={(e) => setUrlState({ hm: e.target.value })}>
                      {monthNames.map((name, i) => (
                        <option key={HIJRI_MONTHS[i]} value={i + 1}>
                          {i + 1}. {name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Hijri Year" unit="AH">
                    <input
                      type="number"
                      min={1}
                      max={2500}
                      step={1}
                      value={Number.isFinite(hyVal) ? hyVal : ""}
                      onChange={(e) => setUrlState({ hy: e.target.value })}
                    />
                  </Field>
                </div>

                {monthCells.length > 0 ? (
                  <>
                    <div className="dt-bar-between">
                      <h3>
                        {monthNames[hmVal - 1]} {hyVal} AH ({monthCells.length} days)
                      </h3>
                      <button
                        type="button"
                        className="tk-btn tk-btn-ghost tk-btn-sm"
                        onClick={() =>
                          downloadText(
                            toCsv([
                              ["Hijri Day", "Hijri Month", "Hijri Year", "Gregorian Date", "Weekday"],
                              ...monthCells.map((c) => [
                                c.hijriDay,
                                monthNames[hmVal - 1],
                                hyVal,
                                formatYmd(c.gregorian),
                                WEEKDAY_NAMES[c.weekday],
                              ]),
                            ]),
                            `hijri-${hyVal}-${hmVal}.csv`,
                            "text/csv",
                          )
                        }
                      >
                        Download Month CSV
                      </button>
                    </div>
                    <div className="dt-cal-grid" role="grid" aria-label={`${monthNames[hmVal - 1]} ${hyVal} AH`}>
                      {WEEKDAY_SHORT.map((wd) => (
                        <div key={wd} className="dt-cal-head">
                          {wd}
                        </div>
                      ))}
                      {Array.from({ length: monthCells[0].weekday }, (_, i) => (
                        <div key={`pad-${i}`} aria-hidden="true" />
                      ))}
                      {monthCells.map((c) => {
                        const gregStr = formatYmd(c.gregorian);
                        const isToday = gregStr === clientToday;
                        return (
                          <div key={c.hijriDay} className={`dt-cal-day ${isToday ? "is-today" : ""}`}>
                            <strong>{c.hijriDay}</strong>
                            <span className="tk-muted" style={{ fontSize: "11px" }}>
                              {gregStr.slice(5)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <p className="tk-error">Could not build month grid for this Hijri year.</p>
                )}
              </div>
            ),
          },
          {
            id: "events",
            label: "Islamic Events & Hijri Age",
            content: (
              <div className="dt-stack">
                <section>
                  <div className="dt-bar-between">
                    <h2>Estimated Islamic Events for {hyVal} AH</h2>
                    <Field label="Year (AH)">
                      <input
                        type="number"
                        min={1}
                        max={2500}
                        step={1}
                        value={Number.isFinite(hyVal) ? hyVal : ""}
                        onChange={(e) => setUrlState({ hy: e.target.value })}
                      />
                    </Field>
                  </div>
                  <p className="tk-muted">
                    All dates below are estimated using {cal === "islamic-civil" ? "Tabular Civil" : "Umm al-Qura"}
                    {adjustDays ? ` with a ${adjustDays > 0 ? `+${adjustDays}` : adjustDays} day offset` : ""} —{" "}
                    <strong>subject to local moon sighting</strong>.
                  </p>
                  <DataTable
                    columns={["Event", "Hijri Date", "Estimated Gregorian Date", "Weekday"]}
                    rows={events.map((ev) => [
                      ev.name,
                      `${ev.hijri.d} ${monthNames[ev.hijri.m - 1]} ${ev.hijri.y} AH`,
                      formatYmd(ev.gregorian),
                      WEEKDAY_NAMES[weekday(ev.gregorian)],
                    ])}
                    csvName={`islamic-events-${hyVal}.csv`}
                  />
                </section>

                <section>
                  <h2>Your Age in Hijri (Lunar) Years</h2>
                  <div className="tk-fields">
                    <Field label="Date of birth (Gregorian)">
                      <input
                        type="date"
                        value={ageDob}
                        onChange={(e) => setUrlState({ dob: e.target.value })}
                      />
                    </Field>
                  </div>
                  {lunarAge ? (
                    <Results
                      items={[
                        {
                          label: "Hijri age",
                          value: `${lunarAge.years} years ${lunarAge.months} months ${lunarAge.days} days`,
                          main: true,
                        },
                        {
                          label: "Hijri birth date",
                          value: `${lunarAge.birthHijri.d} ${monthNames[lunarAge.birthHijri.m - 1]} ${lunarAge.birthHijri.y} AH`,
                        },
                      ]}
                    />
                  ) : (
                    <p className="tk-error">Pick a valid birth date on or before today.</p>
                  )}
                </section>
              </div>
            ),
          },
          {
            id: "batch",
            label: "Batch Convert (CSV)",
            content: (
              <div className="dt-stack">
                <Field label="Gregorian dates (YYYY-MM-DD, one per line)" hint="Up to 100 dates">
                  <textarea
                    className="dt-textarea"
                    rows={5}
                    value={batchInput}
                    onChange={(e) => setBatchInput(e.target.value)}
                  />
                </Field>
                <DataTable
                  columns={["Gregorian", "Hijri Date", "Weekday"]}
                  rows={batchRows}
                  csvName="hijri-batch-conversion.csv"
                />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
