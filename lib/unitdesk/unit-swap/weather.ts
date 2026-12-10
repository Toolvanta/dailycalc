// NWS heat index, NWS (2001) wind chill, Magnus dew point, Canadian humidex,
// Australian BoM apparent temperature, and Stull (2011) wet-bulb temperature.

export type TempScale = "c" | "f" | "k";
export type RiskTone = "neutral" | "good" | "warn" | "danger";

export const cToF = (c: number) => (c * 9) / 5 + 32;
export const fToC = (f: number) => ((f - 32) * 5) / 9;
export const cToK = (c: number) => c + 273.15;
export const kToC = (k: number) => k - 273.15;
export const fToK = (f: number) => cToK(fToC(f));
export const kToF = (k: number) => cToF(kToC(k));
export const cToR = (c: number) => ((c + 273.15) * 9) / 5;

export function toCelsius(value: number, scale: TempScale): number {
  if (scale === "c") return value;
  if (scale === "f") return fToC(value);
  return kToC(value);
}

export function fromCelsius(c: number, scale: TempScale): number {
  if (scale === "c") return c;
  if (scale === "f") return cToF(c);
  return cToK(c);
}

export function validateTemp(value: number, scale: TempScale): string | null {
  if (!Number.isFinite(value)) return "Enter a valid temperature.";
  const c = toCelsius(value, scale);
  if (c < -273.15 - 1e-9) {
    const min = scale === "c" ? "-273.15 °C" : scale === "f" ? "-459.67 °F" : "0 K";
    return `Temperature cannot be below absolute zero (${min}).`;
  }
  return null;
}

/** NWS heat index: Rothfusz regression with the NWS low/high humidity adjustments. */
export function heatIndexF(t: number, rh: number): number {
  const simple = 0.5 * (t + 61 + (t - 68) * 1.2 + rh * 0.094);
  if ((simple + t) / 2 < 80) return simple;
  let hi =
    -42.379 +
    2.04901523 * t +
    10.14333127 * rh -
    0.22475541 * t * rh -
    0.00683783 * t * t -
    0.05481717 * rh * rh +
    0.00122874 * t * t * rh +
    0.00085282 * t * rh * rh -
    0.00000199 * t * t * rh * rh;
  if (rh < 13 && t >= 80 && t <= 112) hi -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17);
  else if (rh > 85 && t >= 80 && t <= 87) hi += ((rh - 85) / 10) * ((87 - t) / 5);
  return hi;
}

export type HeatIndexAssessment = {
  valueF: number | null;
  band: string;
  tone: RiskTone;
  outOfRange: boolean;
  note: string;
};

/** Threshold-aware NWS heat index evaluation (returns null below 80 °F / 26.7 °C). */
export function evaluateHeatIndex(tF: number, rh: number): HeatIndexAssessment {
  if (!Number.isFinite(tF) || !Number.isFinite(rh) || rh < 0 || rh > 100) {
    return { valueF: null, band: "Invalid input", tone: "neutral", outOfRange: true, note: "Humidity must be 0–100%." };
  }
  if (tF < 80) {
    return {
      valueF: null,
      band: "Below threshold",
      tone: "neutral",
      outOfRange: true,
      note: "Heat index applies from 26.7 °C (80 °F) and warmer.",
    };
  }
  const hi = heatIndexF(tF, rh);
  const outOfRange = tF > 135;
  let band = "Caution";
  let tone: RiskTone = "warn";
  if (hi >= 125) {
    band = "Extreme Danger";
    tone = "danger";
  } else if (hi >= 103) {
    band = "Danger";
    tone = "danger";
  } else if (hi >= 90) {
    band = "Extreme Caution";
    tone = "warn";
  }
  return {
    valueF: hi,
    band,
    tone,
    outOfRange,
    note: outOfRange
      ? "Exceeds standard NWS chart range (> 135 °F / 57 °C); treat as extreme hazard."
      : "NWS Rothfusz regression with low/high humidity adjustments.",
  };
}

/** NWS (2001) wind chill. Valid for T <= 50 °F and wind >= 3 mph; outside that it returns air temperature. */
export function windChillF(t: number, mph: number): number {
  if (t > 50 || mph < 3) return t;
  const v = mph ** 0.16;
  return 35.74 + 0.6215 * t - 35.75 * v + 0.4275 * t * v;
}

export type WindChillAssessment = {
  valueF: number | null;
  band: string;
  tone: RiskTone;
  outOfRange: boolean;
  note: string;
};

/** Threshold-aware NWS wind chill evaluation (returns null above 50 °F or below 3 mph). */
export function evaluateWindChill(tF: number, mph: number): WindChillAssessment {
  if (!Number.isFinite(tF) || !Number.isFinite(mph) || mph < 0) {
    return { valueF: null, band: "Invalid input", tone: "neutral", outOfRange: true, note: "Wind speed must be ≥ 0." };
  }
  if (tF > 50 || mph < 3) {
    return {
      valueF: null,
      band: "Not applicable",
      tone: "neutral",
      outOfRange: true,
      note: "Wind chill applies at ≤ 10 °C (50 °F) with wind ≥ 4.8 km/h (3 mph).",
    };
  }
  const wc = windChillF(tF, mph);
  let band = "Cold (low frostbite risk)";
  let tone: RiskTone = "good";
  if (wc <= -35) {
    band = "Frostbite in ≤ 5 min";
    tone = "danger";
  } else if (wc <= -19) {
    band = "Frostbite in ~10 min";
    tone = "danger";
  } else if (wc <= 0) {
    band = "Frostbite in ~30 min";
    tone = "warn";
  }
  return {
    valueF: wc,
    band,
    tone,
    outOfRange: tF < -50,
    note: tF < -50 ? "Below standard NWS chart range (< −50 °F); extreme exposure risk." : "NWS (2001) wind chill formula.",
  };
}

/** Dew point in °C using the Magnus-Tetens formula (Alduchov & Eskridge 1996 constants). */
export function dewPointC(tC: number, rh: number): number {
  if (!Number.isFinite(tC) || !Number.isFinite(rh) || rh <= 0 || rh > 100) return NaN;
  const a = 17.625;
  const b = 243.04;
  const gamma = Math.log(rh / 100) + (a * tC) / (b + tC);
  return (b * gamma) / (a - gamma);
}

export function dewPointBand(tdC: number): { label: string; tone: RiskTone } {
  if (!Number.isFinite(tdC)) return { label: "—", tone: "neutral" };
  if (tdC < 10) return { label: "Dry & crisp", tone: "good" };
  if (tdC < 16) return { label: "Comfortable", tone: "good" };
  if (tdC < 20) return { label: "Noticeably humid", tone: "warn" };
  if (tdC < 24) return { label: "Muggy / sticky", tone: "warn" };
  return { label: "Oppressive humidity", tone: "danger" };
}

/** Canadian Humidex (°C equivalent) from air temperature (°C) and relative humidity (%). */
export function humidexC(tC: number, rh: number): number {
  if (!Number.isFinite(tC) || !Number.isFinite(rh) || rh < 0 || rh > 100) return NaN;
  const e = 6.112 * Math.exp((17.67 * tC) / (tC + 243.5)) * (rh / 100);
  return tC + 0.5555 * (e - 10);
}

export function humidexBand(hx: number): { label: string; tone: RiskTone } {
  if (!Number.isFinite(hx)) return { label: "—", tone: "neutral" };
  if (hx < 30) return { label: "Little to no discomfort", tone: "good" };
  if (hx < 40) return { label: "Some discomfort", tone: "warn" };
  if (hx < 45) return { label: "Great discomfort — avoid exertion", tone: "danger" };
  return { label: "Dangerous — heat stroke risk", tone: "danger" };
}

/** Australian Bureau of Meteorology Apparent Temperature (°C), incorporating wind speed (m/s). */
export function apparentTempC(tC: number, rh: number, windMps: number): number {
  if (!Number.isFinite(tC) || !Number.isFinite(rh) || !Number.isFinite(windMps) || rh < 0 || rh > 100 || windMps < 0) {
    return NaN;
  }
  const e = (rh / 100) * 6.105 * Math.exp((17.27 * tC) / (237.7 + tC));
  return tC + 0.33 * e - 0.7 * windMps - 4.0;
}

/** Stull (2011) wet-bulb temperature approximation (°C). Valid for RH 5–99% at sea-level pressure. */
export function wetBulbC(tC: number, rh: number): { valueC: number; inValidRange: boolean } {
  if (!Number.isFinite(tC) || !Number.isFinite(rh) || rh < 0 || rh > 100) {
    return { valueC: NaN, inValidRange: false };
  }
  const tw =
    tC * Math.atan(0.151977 * Math.sqrt(rh + 8.313659)) +
    Math.atan(tC + rh) -
    Math.atan(rh - 1.676331) +
    0.00391838 * rh ** 1.5 * Math.atan(0.023101 * rh) -
    4.686035;
  return { valueC: tw, inValidRange: rh >= 5 && rh <= 99 && tC >= -20 && tC <= 50 };
}

/** Generates a plain-English "feels like" explanation from the current weather inputs. */
export function feelsLikeSummary(tC: number, rh: number, windKmh: number): string {
  const tF = cToF(tC);
  const mph = windKmh / 1.609344;
  const hi = evaluateHeatIndex(tF, rh);
  const wc = evaluateWindChill(tF, mph);
  const td = dewPointC(tC, rh);

  if (hi.valueF !== null) {
    const diffC = fToC(hi.valueF) - tC;
    if (diffC >= 1.5) {
      return `At ${rh}% humidity, sweat evaporates slowly, making ${Math.round(tC * 10) / 10} °C feel about ${Math.round(diffC * 10) / 10} °C hotter (${hi.band}).`;
    }
    return `Dry air keeps the heat index close to or below the air temperature (${hi.band}).`;
  }

  if (wc.valueF !== null) {
    const diffC = tC - fToC(wc.valueF);
    return `A ${Math.round(windKmh)} km/h wind strips heat from exposed skin, making it feel ${Math.round(diffC * 10) / 10} °C colder (${wc.band}).`;
  }

  if (Number.isFinite(td) && td >= 18) {
    return `Mild air temperature, though a ${Math.round(td * 10) / 10} °C dew point makes the air feel noticeably humid.`;
  }

  return "Air temperature is in a moderate range where neither NWS heat index nor wind chill thresholds apply.";
}

export const HEAT_INDEX_GRID_TEMPS_F = [80, 84, 88, 92, 96, 100, 104, 108];
export const HEAT_INDEX_GRID_RHS = [40, 50, 60, 70, 80, 90, 100];
