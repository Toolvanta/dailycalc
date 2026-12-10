"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CopyButton,
  DataTable,
  Field,
  PrintButton,
  ResultCard,
  ShareLinkButton,
  Tabs,
  useHistory,
  useLocalState,
  useUrlState,
} from "#shared/ui";
import {
  RACE_DISTANCES,
  arrivalTime,
  buildSplits,
  computeMultiLegAverage,
  formatPace,
  hms,
  paceSecToMps,
  parsePace,
  parseTimeInput,
  riegelPredict,
  solve,
  speedMpsToPaceSecPerKm,
  speedMpsToPaceSecPerMi,
  tripFuelLitres,
  type Solve,
} from "../../lib/unitdesk/unit-swap/sdt";
import { category, fmt, fmtPlain, unit } from "../../lib/unitdesk/unit-swap/units";

const lengths = category("length");
const speeds = category("speed");

type SpeedInputMode = "kmh" | "mph" | "mps" | "kn" | "fps" | "pace-km" | "pace-mi";

type SdtPrefs = {
  what: Solve;
  dist: string;
  dunit: string;
  speed: string;
  smode: SpeedInputMode;
  time: string;
  start: string;
};

const DEFAULT_PREFS: SdtPrefs = {
  what: "time",
  dist: "100",
  dunit: "km",
  speed: "60",
  smode: "kmh",
  time: "1:30:00",
  start: "08:30",
};

type SavedTrip = {
  summary: string;
  result: string;
};

type LegRow = { id: number; distanceKm: string; timeStr: string };

export function Tool() {
  const [urlState, setUrlState] = useUrlState({
    what: "",
    dist: "",
    dunit: "",
    speed: "",
    smode: "",
    time: "",
    start: "",
  });
  const [prefs, setPrefs] = useLocalState<SdtPrefs>("unit-swap:sdt:prefs:v1", DEFAULT_PREFS);
  const history = useHistory<SavedTrip>("unit-swap:sdt:history:v1", 12);

  const [splitUnit, setSplitUnit] = useState<"km" | "mi">("km");
  const [riegelExp, setRiegelExp] = useState("1.06");
  const [fuelEcon, setFuelEcon] = useState("6.5");
  const [fuelUnit, setFuelUnit] = useState<"l100" | "kml" | "mpg" | "mpguk">("l100");
  const [legs, setLegs] = useState<LegRow[]>([
    { id: 1, distanceKm: "60", timeStr: "1:00:00" },
    { id: 2, distanceKm: "60", timeStr: "2:00:00" },
  ]);

  const what = (urlState.what === "speed" || urlState.what === "distance" || urlState.what === "time"
    ? urlState.what
    : prefs.what) as Solve;
  const distRaw = urlState.dist || prefs.dist;
  const distUnit = lengths.units.some((u) => u.id === (urlState.dunit || prefs.dunit))
    ? urlState.dunit || prefs.dunit
    : "km";
  const speedRaw = urlState.speed || prefs.speed;
  const speedMode = (urlState.smode || prefs.smode) as SpeedInputMode;
  const timeRaw = urlState.time || prefs.time;
  const startClock = urlState.start || prefs.start;

  const update = (patch: Partial<SdtPrefs>) => {
    const next: SdtPrefs = {
      what,
      dist: distRaw,
      dunit: distUnit,
      speed: speedRaw,
      smode: speedMode,
      time: timeRaw,
      start: startClock,
      ...patch,
    };
    setPrefs(next);
    setUrlState(next);
  };

  // Parse distance (m), time (s), speed (m/s)
  const distNum = distRaw.trim() === "" ? NaN : Number(distRaw);
  const distValid = Number.isFinite(distNum) && distNum >= 0;
  const distanceM = distValid ? unit(lengths, distUnit).toBase(distNum) : NaN;

  const parsedTimeS = parseTimeInput(timeRaw);
  const timeValid = Number.isFinite(parsedTimeS) && parsedTimeS >= 0;

  const speedMps = useMemo(() => {
    if (speedMode === "pace-km") return paceSecToMps(parsePace(speedRaw), "km");
    if (speedMode === "pace-mi") return paceSecToMps(parsePace(speedRaw), "mi");
    const n = speedRaw.trim() === "" ? NaN : Number(speedRaw);
    if (!Number.isFinite(n) || n < 0) return NaN;
    return unit(speeds, speedMode).toBase(n);
  }, [speedMode, speedRaw]);

  const result = solve(what, distanceM, parsedTimeS, speedMps);
  const ok = Number.isFinite(result) && result >= 0;

  const solvedDistM = what === "distance" ? result : distanceM;
  const solvedTimeS = what === "time" ? result : parsedTimeS;
  const solvedSpeedMps = what === "speed" ? result : speedMps;

  // Derived H / M / S breakdown from active time input
  const hPart = timeValid ? Math.floor(parsedTimeS / 3600) : 0;
  const mPart = timeValid ? Math.floor((parsedTimeS % 3600) / 60) : 0;
  const sPart = timeValid ? Math.round(parsedTimeS % 60) : 0;

  const setHmsParts = (h: number, m: number, s: number) => {
    const total = Math.max(0, Math.round(h * 3600 + m * 60 + s));
    const hh = Math.floor(total / 3600);
    const mm = Math.floor((total % 3600) / 60);
    const ss = total % 60;
    update({ time: `${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}` });
  };

  const paceKmSec = Number.isFinite(solvedSpeedMps) ? speedMpsToPaceSecPerKm(solvedSpeedMps) : NaN;
  const paceMiSec = Number.isFinite(solvedSpeedMps) ? speedMpsToPaceSecPerMi(solvedSpeedMps) : NaN;
  const arrival = ok && Number.isFinite(solvedTimeS) ? arrivalTime(startClock, solvedTimeS) : null;

  const splits = ok ? buildSplits(solvedDistM, solvedSpeedMps, splitUnit, 50) : [];

  // Multi-leg trip calculation
  const multiLeg = useMemo(() => {
    const parsedLegs = legs.map((l) => {
      const km = Number(l.distanceKm);
      const t = parseTimeInput(l.timeStr);
      return { distanceM: Number.isFinite(km) && km >= 0 ? km * 1000 : NaN, timeS: t };
    });
    return computeMultiLegAverage(parsedLegs);
  }, [legs]);

  // Trip fuel calculation
  const econNum = Number(fuelEcon);
  const fuelLitres = ok ? tripFuelLitres(solvedDistM / 1000, econNum, fuelUnit) : NaN;
  const expNum = Number(riegelExp);
  const validExp = Number.isFinite(expNum) && expNum > 0.5 && expNum < 2 ? expNum : 1.06;

  const mainLabel =
    what === "time"
      ? "Travel time"
      : what === "distance"
        ? `Distance (${unit(lengths, distUnit).symbol})`
        : speedMode === "pace-km"
          ? "Pace (min/km)"
          : speedMode === "pace-mi"
            ? "Pace (min/mi)"
            : `Speed (${unit(speeds, speedMode).symbol})`;

  const mainValue = !ok
    ? "—"
    : what === "time"
      ? hms(result)
      : what === "distance"
        ? `${fmt(unit(lengths, distUnit).fromBase(result), 5)} ${unit(lengths, distUnit).symbol}`
        : speedMode === "pace-km"
          ? `${formatPace(paceKmSec)} /km`
          : speedMode === "pace-mi"
            ? `${formatPace(paceMiSec)} /mi`
            : `${fmt(unit(speeds, speedMode).fromBase(result), 5)} ${unit(speeds, speedMode).symbol}`;

  const mainCopy = !ok
    ? ""
    : what === "time"
      ? hms(result)
      : what === "distance"
        ? fmtPlain(unit(lengths, distUnit).fromBase(result), 5)
        : speedMode === "pace-km"
          ? formatPace(paceKmSec)
          : speedMode === "pace-mi"
            ? formatPace(paceMiSec)
            : fmtPlain(unit(speeds, speedMode).fromBase(result), 5);

  const unitTableRows =
    !ok || what === "time"
      ? []
      : what === "speed"
        ? [
            ...speeds.units.map((u) => [u.name, fmt(u.fromBase(result), 5)]),
            ["Running pace (min/km)", `${formatPace(paceKmSec)} /km`],
            ["Running pace (min/mi)", `${formatPace(paceMiSec)} /mi`],
          ]
        : lengths.units
            .filter((u) => ["mm", "cm", "m", "km", "in", "ft", "yd", "mi", "nmi"].includes(u.id))
            .map((u) => [u.name, fmt(u.fromBase(result), 5)]);

  return (
    <div className="us-stack">
      {/* Mode & Quick Presets */}
      <div className="us-between">
        <div className="us-chips" aria-label="Solve for">
          {(["time", "speed", "distance"] as Solve[]).map((mode) => (
            <button
              key={mode}
              type="button"
              className={what === mode ? "us-chip is-active" : "us-chip"}
              onClick={() => update({ what: mode })}
            >
              Solve for {mode}
            </button>
          ))}
        </div>
        <div className="tk-actions">
          {mainCopy && <CopyButton text={mainCopy} label="Copy result" />}
          <button
            type="button"
            className="tk-btn tk-btn-ghost tk-btn-sm"
            disabled={!ok}
            onClick={() =>
              history.add({
                summary:
                  what === "time"
                    ? `${distRaw} ${distUnit} @ ${speedRaw} ${speedMode}`
                    : what === "distance"
                      ? `${timeRaw} @ ${speedRaw} ${speedMode}`
                      : `${distRaw} ${distUnit} in ${timeRaw}`,
                result: mainValue,
              })
            }
          >
            Save to history
          </button>
          <ShareLinkButton />
        </div>
      </div>

      {/* Inputs */}
      <div className="tk-fields" style={{ margin: 0 }}>
        <Field label="Distance" hint={what === "distance" ? "Solved from speed & time" : undefined}>
          <input
            type="number"
            min={0}
            step="any"
            value={distRaw}
            disabled={what === "distance"}
            onChange={(e) => update({ dist: e.target.value })}
          />
        </Field>
        <Field label="Distance unit">
          <select value={distUnit} onChange={(e) => update({ dunit: e.target.value })}>
            {lengths.units
              .filter((u) => ["m", "km", "mi", "yd", "ft", "nmi"].includes(u.id))
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
          </select>
        </Field>
        <Field
          label={speedMode.startsWith("pace") ? "Pace (mm:ss)" : "Speed"}
          hint={
            what === "speed"
              ? "Solved from distance & time"
              : speedMode.startsWith("pace")
                ? 'Accepts "5:00" or decimal mins "5.5"'
                : undefined
          }
        >
          <input
            type={speedMode.startsWith("pace") ? "text" : "number"}
            min={0}
            step="any"
            value={speedRaw}
            disabled={what === "speed"}
            onChange={(e) => update({ speed: e.target.value })}
          />
        </Field>
        <Field label="Speed / Pace unit">
          <select
            value={speedMode}
            onChange={(e) => {
              const nextMode = e.target.value as SpeedInputMode;
              const patch: Partial<SdtPrefs> = { smode: nextMode };
              if (nextMode === "pace-km" && !speedRaw.includes(":")) patch.speed = "5:00";
              if (nextMode === "pace-mi" && !speedRaw.includes(":")) patch.speed = "8:00";
              if (!nextMode.startsWith("pace") && speedRaw.includes(":")) patch.speed = "12";
              update(patch);
            }}
          >
            {speeds.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
            <option value="pace-km">Pace — min/km (mm:ss)</option>
            <option value="pace-mi">Pace — min/mile (mm:ss)</option>
          </select>
        </Field>
      </div>

      {/* Flexible duration + H/M/S + Arrival start time */}
      <div className="us-box us-stack">
        <div className="tk-fields" style={{ margin: 0 }}>
          <Field
            label="Duration (flexible)"
            hint='Accepts "1:23:45", "83:20", "45m", "1h 30m 15s"'
          >
            <input
              type="text"
              value={timeRaw}
              disabled={what === "time"}
              onChange={(e) => update({ time: e.target.value })}
            />
          </Field>
          <Field label="Hours">
            <input
              type="number"
              min={0}
              value={what === "time" ? "" : hPart}
              disabled={what === "time"}
              onChange={(e) => setHmsParts(Number(e.target.value) || 0, mPart, sPart)}
            />
          </Field>
          <Field label="Minutes">
            <input
              type="number"
              min={0}
              value={what === "time" ? "" : mPart}
              disabled={what === "time"}
              onChange={(e) => setHmsParts(hPart, Number(e.target.value) || 0, sPart)}
            />
          </Field>
          <Field label="Seconds">
            <input
              type="number"
              min={0}
              value={what === "time" ? "" : sPart}
              disabled={what === "time"}
              onChange={(e) => setHmsParts(hPart, mPart, Number(e.target.value) || 0)}
            />
          </Field>
          <Field label="Departure clock time" hint="Computes arrival with day rollover">
            <input type="time" value={startClock} onChange={(e) => update({ start: e.target.value })} />
          </Field>
        </div>
      </div>

      {/* Quick runner/drive presets */}
      <div className="us-chips" aria-label="Quick trip & race presets">
        <button
          type="button"
          className="us-chip"
          onClick={() => update({ what: "time", dist: "100", dunit: "km", speed: "80", smode: "kmh" })}
        >
          Drive 100 km @ 80 km/h
        </button>
        <button
          type="button"
          className="us-chip"
          onClick={() => update({ what: "time", dist: "5", dunit: "km", speed: "5:00", smode: "pace-km" })}
        >
          5K @ 5:00 /km
        </button>
        <button
          type="button"
          className="us-chip"
          onClick={() => update({ what: "speed", dist: "42.195", dunit: "km", time: "3:30:00", smode: "pace-km" })}
        >
          3:30 Marathon pace
        </button>
      </div>

      {!ok && (
        <p className="tk-error" role="alert">
          Enter valid non-negative values for the two known fields (time and speed must be greater than 0 when solving
          for speed or time).
        </p>
      )}

      {/* Results cards */}
      {ok && (
        <div className="tk-results" style={{ marginTop: 0 }}>
          <ResultCard
            main
            label={mainLabel}
            value={mainValue}
            hint={what === "time" ? `${fmt(result / 3600, 4)} hours` : undefined}
            copyText={mainCopy}
          />
          <ResultCard
            label="Pace (per km / per mi)"
            value={`${formatPace(paceKmSec)} /km · ${formatPace(paceMiSec)} /mi`}
            hint={`${fmt(solvedSpeedMps * 3.6, 4)} km/h · ${fmt(unit(speeds, "mph").fromBase(solvedSpeedMps), 4)} mph`}
          />
          {arrival && (
            <ResultCard
              label={`Arrival (from ${startClock})`}
              value={arrival.formatted24}
              hint={arrival.label}
            />
          )}
        </div>
      )}

      {/* Tabs: Units, Splits, Multi-leg, Race Predictor & Fuel, History */}
      <Tabs
        label="Speed, pace and trip tools"
        items={[
          {
            id: "units",
            label: "All units",
            content: ok ? (
              what === "time" ? (
                <DataTable
                  columns={["Time unit", "Value"]}
                  rows={[
                    ["Seconds", fmt(result, 4)],
                    ["Minutes", fmt(result / 60, 4)],
                    ["Hours", fmt(result / 3600, 4)],
                    ["Days", fmt(result / 86400, 4)],
                  ]}
                  csvName="travel-time-units.csv"
                />
              ) : (
                <DataTable
                  columns={["Unit", "Value"]}
                  rows={unitTableRows}
                  csvName={`sdt-${what}-units.csv`}
                />
              )
            ) : (
              <p className="tk-muted">Enter valid inputs above to see unit conversions.</p>
            ),
          },
          {
            id: "splits",
            label: "Split table",
            content: ok ? (
              <div className="us-stack">
                <div className="us-between">
                  <div className="us-chips">
                    <button
                      type="button"
                      className={splitUnit === "km" ? "us-chip is-active" : "us-chip"}
                      onClick={() => setSplitUnit("km")}
                    >
                      Per kilometre
                    </button>
                    <button
                      type="button"
                      className={splitUnit === "mi" ? "us-chip is-active" : "us-chip"}
                      onClick={() => setSplitUnit("mi")}
                    >
                      Per mile
                    </button>
                  </div>
                  <PrintButton label="Print splits" />
                </div>
                <DataTable
                  columns={["Split", "Cumulative distance", "Elapsed time"]}
                  rows={splits.map((s) => [s.splitLabel, s.distanceLabel, s.elapsedFormatted])}
                  csvName={`splits-${splitUnit}.csv`}
                />
              </div>
            ) : (
              <p className="tk-muted">Enter valid distance and speed/time to generate split tables.</p>
            ),
          },
          {
            id: "multileg",
            label: "Multi-leg average speed",
            content: (
              <div className="us-stack">
                <p className="tk-muted">
                  Average speed across legs is total distance ÷ total time (a time-weighted harmonic mean of speeds), not
                  the simple average of each leg&apos;s speed.
                </p>
                {legs.map((leg, idx) => (
                  <div key={leg.id} className="tk-fields" style={{ margin: 0 }}>
                    <Field label={`Leg ${idx + 1} distance (km)`}>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={leg.distanceKm}
                        onChange={(e) =>
                          setLegs((prev) =>
                            prev.map((x) => (x.id === leg.id ? { ...x, distanceKm: e.target.value } : x)),
                          )
                        }
                      />
                    </Field>
                    <Field label={`Leg ${idx + 1} duration (hh:mm:ss or 45m)`}>
                      <input
                        type="text"
                        value={leg.timeStr}
                        onChange={(e) =>
                          setLegs((prev) => prev.map((x) => (x.id === leg.id ? { ...x, timeStr: e.target.value } : x)))
                        }
                      />
                    </Field>
                    {legs.length > 2 && (
                      <div style={{ display: "flex", alignItems: "flex-end" }}>
                        <button
                          type="button"
                          className="tk-btn tk-btn-ghost tk-btn-sm"
                          onClick={() => setLegs((prev) => prev.filter((x) => x.id !== leg.id))}
                        >
                          Remove leg
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                <div className="tk-actions">
                  <button
                    type="button"
                    className="tk-btn tk-btn-ghost tk-btn-sm"
                    onClick={() =>
                      setLegs((prev) => [
                        ...prev,
                        { id: (prev[prev.length - 1]?.id ?? 0) + 1, distanceKm: "30", timeStr: "0:45:00" },
                      ])
                    }
                  >
                    + Add leg
                  </button>
                </div>
                {Number.isFinite(multiLeg.avgSpeedMps) ? (
                  <div className="tk-results" style={{ marginTop: 0 }}>
                    <ResultCard
                      main
                      label="True average speed"
                      value={`${fmt(multiLeg.avgSpeedMps * 3.6, 4)} km/h`}
                      hint={`${fmt(unit(speeds, "mph").fromBase(multiLeg.avgSpeedMps), 4)} mph · ${formatPace(speedMpsToPaceSecPerKm(multiLeg.avgSpeedMps))} /km`}
                    />
                    <ResultCard label="Total distance" value={`${fmt(multiLeg.totalDistanceM / 1000, 4)} km`} />
                    <ResultCard label="Total duration" value={hms(multiLeg.totalTimeS)} />
                  </div>
                ) : (
                  <p className="tk-error">Enter valid positive distances and durations for every leg.</p>
                )}
              </div>
            ),
          },
          {
            id: "race-fuel",
            label: "Race predictor & trip fuel",
            content: ok ? (
              <div className="us-stack">
                <div className="us-box us-stack">
                  <div className="us-between">
                    <p className="us-box-title" style={{ margin: 0 }}>
                      Race predictor (Constant pace vs. Riegel fatigue exponent)
                    </p>
                    <Field label="Riegel exponent">
                      <input
                        type="number"
                        min={1}
                        max={1.3}
                        step="0.01"
                        value={riegelExp}
                        onChange={(e) => setRiegelExp(e.target.value)}
                      />
                    </Field>
                  </div>
                  <DataTable
                    columns={["Race", "At current pace", `Riegel (exp ${validExp})`]}
                    rows={RACE_DISTANCES.map((r) => [
                      r.name,
                      hms(r.meters / solvedSpeedMps),
                      hms(riegelPredict(solvedDistM, solvedTimeS, r.meters, validExp)),
                    ])}
                    csvName="race-predictions.csv"
                  />
                </div>

                <div className="us-box us-stack">
                  <p className="us-box-title" style={{ margin: 0 }}>
                    Trip fuel estimate (for {fmt(solvedDistM / 1000, 4)} km)
                  </p>
                  <div className="tk-fields" style={{ margin: 0 }}>
                    <Field label="Vehicle fuel economy">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={fuelEcon}
                        onChange={(e) => setFuelEcon(e.target.value)}
                      />
                    </Field>
                    <Field label="Economy unit">
                      <select value={fuelUnit} onChange={(e) => setFuelUnit(e.target.value as typeof fuelUnit)}>
                        <option value="l100">L/100km</option>
                        <option value="kml">km/L</option>
                        <option value="mpg">mpg (US)</option>
                        <option value="mpguk">mpg (UK)</option>
                      </select>
                    </Field>
                  </div>
                  {Number.isFinite(fuelLitres) ? (
                    <p style={{ margin: 0 }}>
                      Estimated fuel needed: <strong>{fmt(fuelLitres, 3)} litres</strong> (
                      {fmt(fuelLitres / 3.785411784, 3)} US gal) ·{" "}
                      <Link href="/unit-converter-metric-imperial/?cat=fuel&from=l100&to=mpg&v=6" className="us-table-link">
                        Open Fuel Economy Converter
                      </Link>
                    </p>
                  ) : (
                    <p className="tk-muted">Enter a positive fuel economy to estimate trip fuel.</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="tk-muted">Solve a valid trip or run above to generate race and fuel estimates.</p>
            ),
          },
          {
            id: "history",
            label: `History (${history.items.length})`,
            content:
              history.items.length === 0 ? (
                <p className="tk-muted">No saved trips yet.</p>
              ) : (
                <div className="us-stack">
                  <div className="us-between">
                    <span className="tk-muted">Saved calculations</span>
                    <button className="tk-btn tk-btn-ghost tk-btn-sm" type="button" onClick={history.clear}>
                      Clear history
                    </button>
                  </div>
                  <ul className="tk-list">
                    {history.items.map((item) => (
                      <li key={item.id} className="is-done">
                        <span className="tk-name">{item.data.summary}</span>
                        <span className="us-badge">{item.data.result}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
          },
        ]}
      />
    </div>
  );
}
