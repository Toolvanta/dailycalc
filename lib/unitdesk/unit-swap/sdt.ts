// Speed = distance / time, in SI base units (metres, seconds, m/s), plus pace, splits, multi-leg average, arrival time, and Riegel predictions.

export type Solve = "speed" | "distance" | "time";

export function solve(what: Solve, distanceM: number, timeS: number, speedMps: number): number {
  if (what === "speed") return timeS > 0 && distanceM >= 0 ? distanceM / timeS : NaN;
  if (what === "distance") return speedMps >= 0 && timeS >= 0 ? speedMps * timeS : NaN;
  return speedMps > 0 && distanceM >= 0 ? distanceM / speedMps : NaN;
}

/** 3725 -> "1 h 2 min 5 s"; >= 24h includes days, e.g. 90061 -> "1 d 1 h 1 min 1 s". */
export function hms(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  const total = Math.round(seconds);
  const d = Math.floor(total / 86400);
  const remAfterD = total % 86400;
  const h = Math.floor(remAfterD / 3600);
  const m = Math.floor((remAfterD % 3600) / 60);
  const s = remAfterD % 60;
  return [d && `${d} d`, (d || h) && `${h} h`, (d || h || m) && `${m} min`, `${s} s`].filter(Boolean).join(" ");
}

/**
 * Parses flexible duration strings into seconds:
 * - "1:23:45" -> 5025
 * - "83:20" -> 5000 (mm:ss)
 * - "45m" / "1.5h" / "1h 30m 15s" / "2d 3h"
 * - plain number -> treated as minutes if unit missing? Wait: plain "90" -> 90 s (or reject ambiguous? Let's treat plain numeric as seconds).
 */
export function parseTimeInput(raw: string): number {
  const s = raw.trim().toLowerCase();
  if (!s) return NaN;

  // Colon format hh:mm:ss or mm:ss
  if (s.includes(":")) {
    const parts = s.split(":").map((p) => Number(p.trim()));
    if (parts.some((p) => !Number.isFinite(p) || p < 0)) return NaN;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return NaN;
  }

  // Tokenised units like "1h 30m 15s", "45m", "2d 4h"
  const tokenRegex = /(\d+(?:\.\d+)?)\s*(d|days?|h|hrs?|hours?|m|mins?|minutes?|s|secs?|seconds?)\b/g;
  let total = 0;
  let matched = false;
  let consumed = "";
  let m: RegExpExecArray | null;
  while ((m = tokenRegex.exec(s)) !== null) {
    matched = true;
    consumed += m[0];
    const val = Number(m[1]);
    const unit = m[2];
    if (unit.startsWith("d")) total += val * 86400;
    else if (unit.startsWith("h")) total += val * 3600;
    else if (unit.startsWith("m")) total += val * 60;
    else total += val;
  }
  if (matched) {
    // Ensure no leftover garbage characters
    const stripped = s.replace(tokenRegex, "").trim();
    return stripped === "" ? total : NaN;
  }
  void consumed;

  const plain = Number(s);
  return Number.isFinite(plain) && plain >= 0 ? plain : NaN;
}

const MI_M = 1609.344;

/** Converts speed (m/s) to pace in seconds per km (or NaN if speed <= 0). */
export function speedMpsToPaceSecPerKm(mps: number): number {
  return Number.isFinite(mps) && mps > 0 ? 1000 / mps : NaN;
}

/** Converts speed (m/s) to pace in seconds per mile (or NaN if speed <= 0). */
export function speedMpsToPaceSecPerMi(mps: number): number {
  return Number.isFinite(mps) && mps > 0 ? MI_M / mps : NaN;
}

/** Converts pace (seconds per km or mile) to speed in m/s. */
export function paceSecToMps(paceSec: number, unit: "km" | "mi"): number {
  if (!Number.isFinite(paceSec) || paceSec <= 0) return NaN;
  return (unit === "km" ? 1000 : MI_M) / paceSec;
}

/** Formats pace in seconds as "m:ss" (e.g. 300 -> "5:00"). */
export function formatPace(secPerUnit: number): string {
  if (!Number.isFinite(secPerUnit) || secPerUnit <= 0) return "—";
  const rounded = Math.round(secPerUnit);
  const min = Math.floor(rounded / 60);
  const sec = rounded % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

/** Parses pace like "5:00", "4:35.5", or decimal minutes "5.5" into seconds. */
export function parsePace(raw: string): number {
  const s = raw.trim();
  if (!s) return NaN;
  if (s.includes(":")) {
    const parts = s.split(":").map((p) => Number(p.trim()));
    if (parts.length !== 2 || parts.some((p) => !Number.isFinite(p) || p < 0)) return NaN;
    const total = parts[0] * 60 + parts[1];
    return total > 0 ? total : NaN;
  }
  const mins = Number(s);
  return Number.isFinite(mins) && mins > 0 ? mins * 60 : NaN;
}

export type TripLeg = { distanceM: number; timeS: number };

export function computeMultiLegAverage(legs: TripLeg[]): {
  totalDistanceM: number;
  totalTimeS: number;
  avgSpeedMps: number;
} {
  let totalDistanceM = 0;
  let totalTimeS = 0;
  for (const leg of legs) {
    if (!Number.isFinite(leg.distanceM) || !Number.isFinite(leg.timeS) || leg.distanceM < 0 || leg.timeS < 0) {
      return { totalDistanceM: NaN, totalTimeS: NaN, avgSpeedMps: NaN };
    }
    totalDistanceM += leg.distanceM;
    totalTimeS += leg.timeS;
  }
  return {
    totalDistanceM,
    totalTimeS,
    avgSpeedMps: totalTimeS > 0 ? totalDistanceM / totalTimeS : NaN,
  };
}

/** Calculates arrival clock time (24h HH:MM) and day rollover offset from start "HH:MM" + duration in seconds. */
export function arrivalTime(startHHMM: string, durationS: number): {
  formatted24: string;
  formatted12: string;
  dayOffset: number;
  label: string;
} | null {
  if (!Number.isFinite(durationS) || durationS < 0) return null;
  const m = startHHMM.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const sh = Number(m[1]);
  const sm = Number(m[2]);
  if (sh < 0 || sh > 23 || sm < 0 || sm > 59) return null;

  const startTotalMin = sh * 60 + sm;
  const endTotalMin = Math.round(startTotalMin + durationS / 60);
  const dayOffset = Math.floor(endTotalMin / 1440);
  const minInDay = ((endTotalMin % 1440) + 1440) % 1440;
  const eh = Math.floor(minInDay / 60);
  const em = minInDay % 60;

  const formatted24 = `${String(eh).padStart(2, "0")}:${String(em).padStart(2, "0")}`;
  const period = eh >= 12 ? "PM" : "AM";
  const h12 = eh % 12 === 0 ? 12 : eh % 12;
  const formatted12 = `${h12}:${String(em).padStart(2, "0")} ${period}`;
  const dayLabel = dayOffset === 0 ? "same day" : dayOffset === 1 ? "+1 day" : `+${dayOffset} days`;

  return {
    formatted24,
    formatted12,
    dayOffset,
    label: `${formatted24} (${formatted12}, ${dayLabel})`,
  };
}

export type SplitRow = {
  splitLabel: string;
  distanceLabel: string;
  elapsedSeconds: number;
  elapsedFormatted: string;
};

/** Generates a split table per km or mile at a constant speed (capped at maxRows). */
export function buildSplits(
  totalDistanceM: number,
  speedMps: number,
  splitUnit: "km" | "mi",
  maxRows = 50,
): SplitRow[] {
  if (!Number.isFinite(totalDistanceM) || !Number.isFinite(speedMps) || totalDistanceM <= 0 || speedMps <= 0) {
    return [];
  }
  const stepM = splitUnit === "km" ? 1000 : MI_M;
  const totalUnits = totalDistanceM / stepM;
  const wholeCount = Math.floor(totalUnits);
  const rows: SplitRow[] = [];
  const limit = Math.min(wholeCount, maxRows);

  for (let i = 1; i <= limit; i++) {
    const distM = i * stepM;
    const elapsed = distM / speedMps;
    rows.push({
      splitLabel: `${i} ${splitUnit}`,
      distanceLabel: `${(distM / stepM).toFixed(2)} ${splitUnit}`,
      elapsedSeconds: elapsed,
      elapsedFormatted: hms(elapsed),
    });
  }

  // Final partial split if within maxRows
  if (totalUnits > wholeCount + 1e-4 && wholeCount < maxRows) {
    const elapsed = totalDistanceM / speedMps;
    rows.push({
      splitLabel: "Finish",
      distanceLabel: `${totalUnits.toFixed(2)} ${splitUnit}`,
      elapsedSeconds: elapsed,
      elapsedFormatted: hms(elapsed),
    });
  }
  return rows;
}

/** Riegel race time prediction: T2 = T1 * (D2 / D1)^exponent (default 1.06). */
export function riegelPredict(baseDistM: number, baseTimeS: number, targetDistM: number, exponent = 1.06): number {
  if (
    !Number.isFinite(baseDistM) ||
    !Number.isFinite(baseTimeS) ||
    !Number.isFinite(targetDistM) ||
    baseDistM <= 0 ||
    baseTimeS <= 0 ||
    targetDistM <= 0
  ) {
    return NaN;
  }
  return baseTimeS * (targetDistM / baseDistM) ** exponent;
}

export const RACE_DISTANCES = [
  { id: "5k", name: "5K", meters: 5000 },
  { id: "10k", name: "10K", meters: 10000 },
  { id: "half", name: "Half Marathon", meters: 21097.5 },
  { id: "marathon", name: "Marathon", meters: 42195 },
];

/** Fuel needed in litres for a trip given distance (km) and fuel economy. */
export function tripFuelLitres(
  distanceKm: number,
  economy: number,
  economyUnit: "l100" | "kml" | "mpg" | "mpguk",
): number {
  if (!Number.isFinite(distanceKm) || !Number.isFinite(economy) || distanceKm < 0 || economy <= 0) return NaN;
  if (economyUnit === "l100") return (distanceKm * economy) / 100;
  if (economyUnit === "kml") return distanceKm / economy;
  const US_GAL_L = 3.785411784;
  const UK_GAL_L = 4.54609;
  const MI_KM = 1.609344;
  if (economyUnit === "mpg") return (distanceKm / MI_KM / economy) * US_GAL_L;
  return (distanceKm / MI_KM / economy) * UK_GAL_L;
}
