"use client";

import { useEffect, useMemo, useState } from "react";
import { downloadBlob, downloadText, formatNumber as f, loadOnce } from "#shared/core";
import {
  CopyButton,
  DataTable,
  Field,
  Results,
  ShareLinkButton,
  Tabs,
  Toggle,
  useLocalState,
  useUrlState,
} from "#shared/ui";
import {
  WEEKDAY_NAMES,
  age,
  ageMilestones,
  checkAgeEligibility,
  dayNumber,
  diffYmd,
  doubleAgeDate,
  formatYmd,
  parseYmd,
  weekday,
  type Feb29Rule,
} from "../../lib/datetools/dates";
import type { hijriAge as HijriAgeFn } from "../../lib/datetools/hijri";
import { useClientTodayYmd, useIsClient, useNowMs } from "../_components/client-hooks";

const loadZones = loadOnce(() => import("../../lib/datetools/hijri"));

function buildShareCardSvg(name: string, dob: string, onDate: string, ageText: string, daysLived: string, nextBday: string): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
  <rect width="800" height="420" rx="24" fill="#121212"/>
  <rect x="0" y="0" width="800" height="10" fill="#ffa94d"/>
  <text x="48" y="68" fill="#ffa94d" font-family="system-ui, sans-serif" font-size="18" font-weight="700" letter-spacing="2">EXACT AGE MILESTONE CARD</text>
  <text x="48" y="120" fill="#f5f5f2" font-family="system-ui, sans-serif" font-size="36" font-weight="800">${esc(ageText)}</text>
  <text x="48" y="160" fill="#a3a39c" font-family="system-ui, sans-serif" font-size="18">${esc(name ? `${name} · ` : "")}Born ${esc(dob)} · As of ${esc(onDate)}</text>
  <rect x="48" y="200" width="330" height="110" rx="14" fill="#1e1e1e" stroke="#333"/>
  <text x="72" y="238" fill="#a3a39c" font-family="system-ui, sans-serif" font-size="14" font-weight="700">TOTAL DAYS LIVED</text>
  <text x="72" y="282" fill="#ffa94d" font-family="system-ui, sans-serif" font-size="32" font-weight="800">${esc(daysLived)}</text>
  <rect x="402" y="200" width="350" height="110" rx="14" fill="#1e1e1e" stroke="#333"/>
  <text x="426" y="238" fill="#a3a39c" font-family="system-ui, sans-serif" font-size="14" font-weight="700">NEXT BIRTHDAY</text>
  <text x="426" y="282" fill="#f5f5f2" font-family="system-ui, sans-serif" font-size="24" font-weight="700">${esc(nextBday)}</text>
  <text x="48" y="374" fill="#a3a39c" font-family="system-ui, sans-serif" font-size="14">Generated locally in your browser · toolvanta-dailycalc.netlify.app</text>
</svg>`;
}

export function Tool() {
  const mounted = useIsClient();
  const nowMs = useNowMs();
  const clientToday = useClientTodayYmd("2026-12-02");

  const [savedDob, setSavedDob] = useLocalState<string>("dailycalc:age:dob", "2000-01-01");
  const [savedRule, setSavedRule] = useLocalState<Feb29Rule>("dailycalc:age:feb29", "feb28");

  const [urlState, setUrlState] = useUrlState({
    b: "",
    on: "",
    rule: "",
    elig: "0",
    minY: "21",
    maxY: "30",
    maxM: "0",
    maxD: "0",
    b2: "1995-06-15",
    label: "",
  });

  const birthStr = urlState.b || savedDob;
  const onStr = urlState.on || clientToday;
  const rule: Feb29Rule = urlState.rule === "mar1" || urlState.rule === "feb28" ? urlState.rule : savedRule;
  const checkElig = urlState.elig === "1";

  const b = parseYmd(birthStr);
  const t = parseYmd(onStr);
  const ok = b && t && dayNumber(b) <= dayNumber(t);

  const [hijriMod, setHijriMod] = useState<{ HIJRI_MONTHS: string[]; hijriAge: typeof HijriAgeFn } | null>(null);
  useEffect(() => {
    let active = true;
    void loadZones().then((mod) => {
      if (active) setHijriMod({ HIJRI_MONTHS: mod.HIJRI_MONTHS, hijriAge: mod.hijriAge });
    });
    return () => {
      active = false;
    };
  }, []);

  const ageRes = useMemo(() => (ok && b && t ? age(b, t, rule) : null), [ok, b, t, rule]);
  const lunar = useMemo(() => (ok && b && t && hijriMod ? hijriMod.hijriAge(b, t) : null), [ok, b, t, hijriMod]);
  const miles = useMemo(() => (ok && b && t ? ageMilestones(b, t) : null), [ok, b, t]);

  // Live ticking hours/minutes/seconds when "on" is today (or relative to reference date midnight)
  const liveTotals = useMemo(() => {
    if (!ageRes || !b || !t) return null;
    if (mounted && nowMs > 0 && onStr === clientToday) {
      const birthUtc = Date.UTC(b.y, b.m - 1, b.d, 0, 0, 0);
      const nowLocal = new Date(nowMs);
      const nowAsLocalUtc = Date.UTC(
        nowLocal.getFullYear(),
        nowLocal.getMonth(),
        nowLocal.getDate(),
        nowLocal.getHours(),
        nowLocal.getMinutes(),
        nowLocal.getSeconds(),
      );
      const sec = Math.max(0, Math.floor((nowAsLocalUtc - birthUtc) / 1000));
      return {
        hours: Math.floor(sec / 3600),
        minutes: Math.floor(sec / 60),
        seconds: sec,
      };
    }
    return {
      hours: ageRes.totalDays * 24,
      minutes: ageRes.totalDays * 1440,
      seconds: ageRes.totalDays * 86400,
    };
  }, [ageRes, b, t, mounted, nowMs, onStr, clientToday]);

  // Eligibility check
  const minY = Math.max(0, Number(urlState.minY) || 0);
  const maxY = Math.max(0, Number(urlState.maxY) || 0);
  const maxM = Math.max(0, Number(urlState.maxM) || 0);
  const maxD = Math.max(0, Number(urlState.maxD) || 0);

  const eligibility = useMemo(() => {
    if (!checkElig || !ok || !b || !t) return null;
    return checkAgeEligibility(
      b,
      t,
      minY > 0 ? { years: minY } : null,
      maxY > 0 || maxM > 0 || maxD > 0 ? { years: maxY, months: maxM, days: maxD } : null,
      rule,
    );
  }, [checkElig, ok, b, t, minY, maxY, maxM, maxD, rule]);

  // Two-person comparison
  const b2 = parseYmd(urlState.b2);
  const compare = useMemo(() => {
    if (!b || !b2) return null;
    const diff = diffYmd(b, b2);
    const totalDays = Math.abs(dayNumber(b2) - dayNumber(b));
    const dbl = doubleAgeDate(b, b2);
    const older = dayNumber(b) < dayNumber(b2) ? "Person A" : dayNumber(b2) < dayNumber(b) ? "Person B" : "Same day";
    return { diff, totalDays, dbl, older };
  }, [b, b2]);

  // Share card SVG
  const svgCard = useMemo(() => {
    if (!ageRes || !b || !t) return "";
    return buildShareCardSvg(
      urlState.label,
      birthStr,
      onStr,
      `${ageRes.years}y ${ageRes.months}m ${ageRes.days}d`,
      f(ageRes.totalDays, 0),
      `${formatYmd(ageRes.nextBirthday)} (turning ${ageRes.nextAge})`,
    );
  }, [ageRes, b, t, urlState.label, birthStr, onStr]);

  function downloadCardPng() {
    if (!svgCard) return;
    const img = new Image();
    const svgBlob = new Blob([svgCard], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 420;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((png) => {
          if (png) downloadBlob(png, "exact-age-card.png");
          URL.revokeObjectURL(url);
        }, "image/png");
      } else {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }

  const preGregorian = b && dayNumber(b) < dayNumber({ y: 1582, m: 10, d: 15 });

  return (
    <div className="dt-stack">
      <div className="dt-bar-between">
        <div className="dt-bar">
          <ShareLinkButton />
          {ageRes && (
            <CopyButton
              text={`Age on ${onStr} (born ${birthStr}): ${ageRes.years} years, ${ageRes.months} months, ${ageRes.days} days (${f(ageRes.totalDays, 0)} days lived).`}
              label="Copy summary"
            />
          )}
        </div>
        <div className="dt-bar">
          <button
            type="button"
            className="dt-chip-btn"
            onClick={() => setUrlState({ on: clientToday })}
          >
            Today
          </button>
          <button
            type="button"
            className="dt-chip-btn"
            onClick={() => {
              const y = Number(clientToday.slice(0, 4)) + 1;
              setUrlState({ on: `${y}-01-01` });
            }}
          >
            Jan 1 Next Year
          </button>
        </div>
      </div>

      <div className="tk-fields">
        <Field label="Date of birth">
          <input
            type="date"
            value={birthStr}
            onChange={(e) => {
              setSavedDob(e.target.value);
              setUrlState({ b: e.target.value });
            }}
          />
        </Field>
        <Field label="Age on date" hint="Defaults to today">
          <input type="date" value={onStr} onChange={(e) => setUrlState({ on: e.target.value })} />
        </Field>
        <Field label="Feb 29 birthday rule (non-leap years)">
          <select
            value={rule}
            onChange={(e) => {
              const next = e.target.value as Feb29Rule;
              setSavedRule(next);
              setUrlState({ rule: next });
            }}
          >
            <option value="feb28">Count on February 28</option>
            <option value="mar1">Count on March 1</option>
          </select>
        </Field>
      </div>

      {preGregorian && (
        <p className="dt-notice">
          Note: Dates before 15 October 1582 use the proleptic Gregorian calendar rather than the historical Julian
          calendar.
        </p>
      )}

      {!b || !t ? (
        <p className="tk-error">Pick valid birth and reference dates.</p>
      ) : !ok ? (
        <p className="tk-error">Date of birth cannot be after the &ldquo;Age on&rdquo; reference date.</p>
      ) : null}

      {ageRes && (
        <Tabs
          label="Exact age sections"
          items={[
            {
              id: "age",
              label: "Age & Eligibility",
              content: (
                <div className="dt-stack">
                  <Results
                    items={[
                      {
                        label: "Exact age",
                        value: `${ageRes.years} years ${ageRes.months} months ${ageRes.days} days`,
                        main: true,
                      },
                      {
                        label: "Next birthday",
                        value: ageRes.daysToBirthday === 0 ? "Today!" : `in ${f(ageRes.daysToBirthday, 0)} days`,
                        hint: `${formatYmd(ageRes.nextBirthday)} (${WEEKDAY_NAMES[weekday(ageRes.nextBirthday)]}), turning ${ageRes.nextAge}`,
                        main: true,
                      },
                      { label: "Total days lived", value: f(ageRes.totalDays, 0) },
                      { label: "Total weeks", value: f(ageRes.totalWeeks, 0) },
                      { label: "Total months", value: f(ageRes.totalMonths, 0) },
                      { label: "Born on a", value: b ? WEEKDAY_NAMES[weekday(b)] : "-" },
                      ...(lunar
                        ? [
                            {
                              label: "Hijri (lunar) age",
                              value: `${lunar.years} y ${lunar.months} m ${lunar.days} d`,
                              hint: `Born ${lunar.birthHijri.d} ${hijriMod?.HIJRI_MONTHS[lunar.birthHijri.m - 1] ?? ""} ${lunar.birthHijri.y} AH`,
                            },
                          ]
                        : []),
                      ...(liveTotals
                        ? [
                            { label: "Total hours", value: f(liveTotals.hours, 0) },
                            { label: "Total minutes", value: f(liveTotals.minutes, 0) },
                            {
                              label: "Total seconds",
                              value: f(liveTotals.seconds, 0),
                              hint: onStr === clientToday ? "Live ticking" : undefined,
                            },
                          ]
                        : []),
                    ]}
                  />

                  {/* Job / Exam Age Eligibility Check */}
                  <section className="dt-subcard">
                    <div className="dt-bar-between" style={{ marginBottom: "10px" }}>
                      <Toggle
                        label="Check age eligibility for jobs / exams (e.g. CSS, PPSC, FPSC)"
                        checked={checkElig}
                        onChange={(v) => setUrlState({ elig: v ? "1" : "0" })}
                      />
                      {checkElig && (
                        <div className="dt-bar">
                          <button
                            type="button"
                            className="dt-chip-btn"
                            onClick={() => setUrlState({ minY: "21", maxY: "30", maxM: "0", maxD: "0" })}
                          >
                            CSS / PMS (21–30)
                          </button>
                          <button
                            type="button"
                            className="dt-chip-btn"
                            onClick={() => setUrlState({ minY: "18", maxY: "25", maxM: "0", maxD: "0" })}
                          >
                            18–25 yrs
                          </button>
                        </div>
                      )}
                    </div>

                    {checkElig && (
                      <div className="dt-stack">
                        <div className="tk-fields">
                          <Field label="Minimum age (years)">
                            <input
                              type="number"
                              min={0}
                              max={120}
                              value={minY}
                              onChange={(e) => setUrlState({ minY: e.target.value })}
                            />
                          </Field>
                          <Field label="Max age (years)">
                            <input
                              type="number"
                              min={0}
                              max={120}
                              value={maxY}
                              onChange={(e) => setUrlState({ maxY: e.target.value })}
                            />
                          </Field>
                          <Field label="Max extra months">
                            <input
                              type="number"
                              min={0}
                              max={11}
                              value={maxM}
                              onChange={(e) => setUrlState({ maxM: e.target.value })}
                            />
                          </Field>
                          <Field label="Max extra days">
                            <input
                              type="number"
                              min={0}
                              max={30}
                              value={maxD}
                              onChange={(e) => setUrlState({ maxD: e.target.value })}
                            />
                          </Field>
                        </div>
                        {eligibility && (
                          <p className={`dt-notice ${eligibility.eligible ? "is-ok" : "is-warn"}`} role="status">
                            <strong>
                              {eligibility.status === "eligible"
                                ? "Eligible:"
                                : eligibility.status === "too-young"
                                  ? "Under minimum age:"
                                  : "Over maximum age:"}
                            </strong>{" "}
                            {eligibility.status === "eligible"
                              ? maxY > 0
                                ? `Within age limit (${f(eligibility.marginDays, 0)} days remaining before upper limit).`
                                : "Meets minimum age requirement."
                              : eligibility.status === "too-young"
                                ? `Under minimum age by ${f(eligibility.marginDays, 0)} days.`
                                : `Over upper age limit by ${f(eligibility.marginDays, 0)} days.`}
                          </p>
                        )}
                      </div>
                    )}
                  </section>
                </div>
              ),
            },
            {
              id: "milestones",
              label: "Milestones & Planets",
              content: miles ? (
                <div className="dt-stack">
                  <Results
                    items={[
                      {
                        label: `Next milestone (${f(miles.nextDays, 0)} days)`,
                        value: formatYmd(miles.nextDaysDate),
                        hint: `in ${f(miles.daysUntilNextDays, 0)} days`,
                        main: true,
                      },
                      {
                        label: miles.nextSecMilestone.label,
                        value: formatYmd(miles.nextSecMilestone.date),
                        hint: `in ${f(miles.nextSecMilestone.daysLeft, 0)} days`,
                        main: true,
                      },
                      {
                        label: "Estimated heartbeats",
                        value: f(miles.heartbeatsApprox, 0),
                        hint: "Assuming ~72 bpm average",
                      },
                      {
                        label: "Estimated breaths",
                        value: f(miles.breathsApprox, 0),
                        hint: "Assuming ~16 breaths/min",
                      },
                    ]}
                  />
                  <h3>Your age on other planets</h3>
                  <DataTable
                    columns={["Planet", "Age (planetary years)"]}
                    rows={miles.planets.map((p) => [p.name, f(p.years, 2)])}
                  />
                </div>
              ) : null,
            },
            {
              id: "compare",
              label: "Compare Two People",
              content: (
                <div className="dt-stack">
                  <div className="tk-fields">
                    <Field label="Person A birth date">
                      <input
                        type="date"
                        value={birthStr}
                        onChange={(e) => {
                          setSavedDob(e.target.value);
                          setUrlState({ b: e.target.value });
                        }}
                      />
                    </Field>
                    <Field label="Person B birth date">
                      <input type="date" value={urlState.b2} onChange={(e) => setUrlState({ b2: e.target.value })} />
                    </Field>
                  </div>
                  {compare ? (
                    <Results
                      items={[
                        {
                          label: "Age difference",
                          value: `${compare.diff.years} y ${compare.diff.months} m ${compare.diff.days} d`,
                          hint: `${compare.older} is older`,
                          main: true,
                        },
                        { label: "Total days apart", value: f(compare.totalDays, 0) },
                        ...(compare.dbl
                          ? [
                              {
                                label: "Double-age date",
                                value: formatYmd(compare.dbl),
                                hint: "Date when the older person is twice the younger's age in days",
                              },
                            ]
                          : []),
                      ]}
                    />
                  ) : (
                    <p className="tk-error">Pick valid birth dates for both people.</p>
                  )}
                </div>
              ),
            },
            {
              id: "card",
              label: "Share Card",
              content: (
                <div className="dt-stack">
                  <div className="tk-fields">
                    <Field label="Optional name on card">
                      <input
                        type="text"
                        value={urlState.label}
                        placeholder="e.g. Ayesha"
                        onChange={(e) => setUrlState({ label: e.target.value })}
                      />
                    </Field>
                  </div>
                  {svgCard && (
                    <>
                      <div className="dt-bar">
                        <button
                          type="button"
                          className="tk-btn tk-btn-sm"
                          onClick={downloadCardPng}
                        >
                          Download PNG
                        </button>
                        <button
                          type="button"
                          className="tk-btn tk-btn-ghost tk-btn-sm"
                          onClick={() => downloadText(svgCard, "exact-age-card.svg", "image/svg+xml")}
                        >
                          Download SVG
                        </button>
                      </div>
                      <div className="dt-subcard" style={{ overflowX: "auto" }}>
                        <img
                          src={`data:image/svg+xml;utf8,${encodeURIComponent(svgCard)}`}
                          alt={`Exact age card showing ${ageRes.years} years ${ageRes.months} months ${ageRes.days} days`}
                          style={{ maxWidth: "100%", height: "auto", display: "block", borderRadius: "12px" }}
                        />
                      </div>
                    </>
                  )}
                </div>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
