import { test } from "node:test";
import assert from "node:assert/strict";
import {
  categories,
  convert,
  convertColumn,
  describeConversion,
  fmt,
  fmtPlain,
  formatMixedLength,
  formatMixedMass,
  parseFlexibleNumber,
  parseMixedLength,
  parseMixedMass,
  searchUnits,
  validateCategoryValue,
} from "./units.ts";
import { getCommonConversions } from "./pairs.ts";
import {
  apparentTempC,
  dewPointC,
  evaluateHeatIndex,
  evaluateWindChill,
  heatIndexF,
  humidexC,
  validateTemp,
  wetBulbC,
  windChillF,
} from "./weather.ts";
import {
  formatKitchenFraction,
  ingredients,
  parseKitchenAmount,
  parseRecipeLines,
  volumeToWeight,
  weightToVolume,
} from "./cooking.ts";
import {
  PAN_PRESETS,
  getDepthGuidance,
  panArea,
  panScale,
  panVolume,
  roundEggsHelper,
  validatePan,
} from "./pans.ts";
import {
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
} from "./sdt.ts";

const near = (a: number, b: number, tol = 1e-9) =>
  assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (diff ${Math.abs(a - b)})`);

const nearRel = (a: number, b: number, rel = 1e-12) => {
  const denom = Math.max(1, Math.abs(a), Math.abs(b));
  assert.ok(Math.abs(a - b) / denom <= rel, `${a} != ${b} (rel ${Math.abs(a - b) / denom})`);
};

test("exact length, mass, volume and area factors", () => {
  near(convert("length", 1, "mi", "km"), 1.609344);
  near(convert("length", 1, "in", "cm"), 2.54);
  near(convert("length", 1, "ft", "m"), 0.3048);
  near(convert("length", 1, "fur", "yd"), 220);
  near(convert("length", 1, "in", "mil"), 1000);
  near(convert("mass", 1, "lb", "kg"), 0.45359237);
  near(convert("mass", 1, "st", "lb"), 14);
  near(convert("mass", 1, "ct", "mg"), 200);
  near(convert("mass", 1, "ozt", "gr"), 480);
  near(convert("volume", 1, "gal", "l"), 3.785411784);
  near(convert("volume", 1, "ukgal", "l"), 4.54609);
  near(convert("volume", 1, "ukcup", "ml"), 284.130625);
  near(convert("volume", 1, "bbl", "gal"), 42);
  near(convert("volume", 1, "cup", "tbsp"), 16);
  near(convert("area", 1, "ac", "m2"), 4046.8564224, 1e-7);
  near(convert("area", 1, "ha", "ac"), 2.4710538146716536);
});

test("new categories: force, torque, density, flow, frequency, pressure & time additions", () => {
  near(convert("force", 1, "kgf", "n"), 9.80665);
  near(convert("force", 1, "kn", "n"), 1000);
  near(convert("force", 1, "lbf", "n"), 4.4482216152605);
  near(convert("torque", 1, "kgfm", "nm"), 9.80665);
  near(convert("torque", 1, "lbfft", "lbfin"), 12);
  near(convert("density", 1, "gcm3", "kgm3"), 1000);
  near(convert("flow", 1, "ls", "lmin"), 60);
  near(convert("flow", 1, "m3h", "lmin"), 1000 / 60);
  near(convert("frequency", 1, "khz", "hz"), 1000);
  near(convert("frequency", 60, "rpm", "hz"), 1);
  near(convert("pressure", 1, "kgfcm2", "pa"), 98066.5);
  near(convert("pressure", 1, "mmh2o", "pa"), 9.80665);
  near(convert("time", 1, "mo", "d"), 30.436875);
  near(convert("time", 1, "cen", "dec"), 10);
});

test("temperature and every unit round-trips within 1e-12 relative", () => {
  near(convert("temperature", 100, "c", "f"), 212);
  near(convert("temperature", -40, "f", "c"), -40);
  near(convert("temperature", 0, "c", "k"), 273.15);
  near(convert("temperature", 0, "k", "r"), 0);
  near(convert("temperature", 32, "f", "r"), 491.67);

  assert.equal(categories.length, 18);
  for (const c of categories) {
    for (const u of c.units) {
      nearRel(u.fromBase(u.toBase(7.5)), 7.5, 1e-12);
      nearRel(convert(c.id, convert(c.id, 12.345, c.units[0].id, u.id), u.id, c.units[0].id), 12.345, 1e-12);
    }
  }
});

test("fuel economy, formatting, flexible parsing, validation and search", () => {
  near(convert("fuel", 10, "l100", "kml"), 10);
  near(convert("fuel", 5, "l100", "mpg"), 47.0429, 1e-4);
  near(convert("fuel", 30, "mpg", "l100"), 7.8405, 1e-4);
  near(convert("fuel", 30, "mpguk", "mpg"), 24.9802, 1e-4);

  // fmt strips trailing zeros in scientific notation
  assert.equal(fmt(1e-7), "1e-7");
  assert.equal(fmt(1.25e-7), "1.25e-7");
  assert.equal(fmt(0), "0");
  assert.equal(fmtPlain(1234.5, 4), "1235");
  assert.equal(fmtPlain(1e-7), "1e-7");

  // flexible number parsing
  near(parseFlexibleNumber("1,234.5"), 1234.5);
  near(parseFlexibleNumber("1 234,5"), 1234.5);
  near(parseFlexibleNumber("12,5"), 12.5);
  near(parseFlexibleNumber("1e-9"), 1e-9);
  assert.ok(Number.isNaN(parseFlexibleNumber("abc")));

  // absolute zero and fuel validation
  assert.ok(validateCategoryValue("temperature", "c", -274) !== null);
  assert.ok(validateCategoryValue("temperature", "f", -460) !== null);
  assert.ok(validateCategoryValue("temperature", "k", -0.1) !== null);
  assert.equal(validateCategoryValue("temperature", "k", 0), null);
  assert.ok(validateCategoryValue("fuel", "mpg", 0) !== null);
  assert.ok(validateCategoryValue("length", "m", -1) !== null);
  assert.equal(validateCategoryValue("angle", "deg", -45), null);

  // alias search
  const ftHits = searchUnits("pies");
  assert.equal(ftHits[0]?.unitId, "ft");
  const psiHits = searchUnits("psi");
  assert.equal(psiHits[0]?.unitId, "psi");

  // mixed-unit parsers
  near(parseMixedLength(`5'11"`), (5 * 12 + 11) * 0.0254);
  near(parseMixedLength("5 ft 11 in"), (5 * 12 + 11) * 0.0254);
  assert.ok(formatMixedLength(1.8034).includes("5 ft 11"));
  near(parseMixedMass("11st 4lb"), (11 * 14 + 4) * 0.45359237);
  assert.ok(formatMixedMass(71.667).includes("11 st"));

  // batch column & pairs & explanation
  const batch = convertColumn("1\n2.5\n-1", "length", "in", "cm", 4);
  assert.equal(batch[0].formatted, "2.54");
  assert.equal(batch[1].formatted, "6.35");
  assert.ok(batch[2].error !== null);
  assert.ok(describeConversion("length", "in", "cm").forward.includes("2.54"));
  assert.ok(getCommonConversions().length >= 10);
});

test("weather: NWS heat index, thresholds, wind chill, dew point, humidex, wet-bulb", () => {
  near(heatIndexF(90, 70), 106, 0.5);
  near(heatIndexF(100, 50), 118, 0.5);
  near(heatIndexF(70, 50), 69.4, 0.5);
  near(windChillF(0, 15), -19, 0.5);
  near(windChillF(30, 10), 21, 0.5);
  assert.equal(windChillF(60, 20), 60);

  // Threshold-aware new API
  const below = evaluateHeatIndex(75, 60);
  assert.equal(below.valueF, null);
  assert.equal(below.outOfRange, true);

  const high = evaluateHeatIndex(105, 70);
  assert.ok(high.valueF !== null && high.valueF > 125);
  assert.equal(high.band, "Extreme Danger");

  const extreme = evaluateHeatIndex(140, 40);
  assert.equal(extreme.outOfRange, true);

  const noWc = evaluateWindChill(55, 15);
  assert.equal(noWc.valueF, null);
  const lowWind = evaluateWindChill(20, 2);
  assert.equal(lowWind.valueF, null);

  // Dew point NOAA check: 30 °C, 60% RH -> ~21.4 °C
  near(dewPointC(30, 60), 21.37, 0.2);
  near(dewPointC(20, 50), 9.26, 0.2);

  // Humidex & Apparent temp
  near(humidexC(30, 60), 38.55, 0.5);
  near(apparentTempC(25, 50, 2), 24.81, 0.05);

  // Stull (2011) wet-bulb reference: 20 °C / 50% -> ~13.7 °C
  const wb = wetBulbC(20, 50);
  near(wb.valueC, 13.7, 0.15);
  assert.equal(wb.inValidRange, true);

  // Absolute zero validation
  assert.ok(validateTemp(-274, "c") !== null);
  assert.ok(validateTemp(-1, "k") !== null);
  assert.equal(validateTemp(0, "k"), null);
});

test("cooking: 60 ingredients, cup/tbsp standards, fractions, toggles & recipe parser", () => {
  assert.ok(ingredients.length >= 55);
  near(volumeToWeight(1, "cup", "flour", "g"), 125);
  near(volumeToWeight(1, "mcup", "water", "g"), 250, 0.1);
  near(weightToVolume(200, "g", "sugar", "cup"), 1);

  // Every ingredient round-trips cleanly
  for (const ing of ingredients) {
    const g = volumeToWeight(1.5, "cup", ing.id, "g", "metric", "metric");
    const back = weightToVolume(g, "g", ing.id, "cup", "metric", "metric");
    nearRel(back, 1.5, 1e-12);
  }

  // Cup standard switch changes grams proportionally
  const usG = volumeToWeight(1, "cup", "sugar", "g", "us");
  const metricG = volumeToWeight(1, "cup", "sugar", "g", "metric");
  nearRel(metricG / usG, 250 / ((3.785411784 * 1000) / 16), 1e-9);

  // Unknown ingredient returns NaN (does not fall back to water)
  assert.ok(Number.isNaN(volumeToWeight(1, "cup", "unknown-ingredient", "g")));

  // Scooped flour vs spooned, loose brown sugar vs packed
  near(volumeToWeight(1, "cup", "flour", "g", "us", "us", { flourMethod: "scooped" }), 140);
  near(volumeToWeight(1, "cup", "brown-sugar", "g", "us", "us", { brownSugarMode: "loose" }), 145);

  // Fraction parser & formatter
  near(parseKitchenAmount("1 1/2"), 1.5);
  near(parseKitchenAmount("⅓"), 1 / 3);
  near(parseKitchenAmount("2¾"), 2.75);
  assert.ok(Number.isNaN(parseKitchenAmount("1/0")));
  assert.equal(formatKitchenFraction(0.333), "⅓");
  assert.equal(formatKitchenFraction(1.5), "1 ½");
  assert.equal(formatKitchenFraction(0.04, "tsp"), "< ⅛ tsp");

  // Recipe parser
  const parsed = parseRecipeLines("2 cups flour\n1/2 cup sugar\n1 unknown mystery", 1.5);
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].status, "ok");
  near(parsed[0].grams ?? 0, 3 * 125);
  assert.equal(parsed[1].status, "ok");
  near(parsed[1].grams ?? 0, 0.75 * 200);
  assert.equal(parsed[2].status, "unmatched");
});

test("baking pans: shapes, depth-aware volume, mixed units, presets & egg rounding", () => {
  near(panScale({ shape: "square", a: 8 }, { shape: "rectangle", a: 9, b: 13 }), 117 / 64);
  near(panScale({ shape: "round", a: 8 }, { shape: "round", a: 9 }), 81 / 64);

  // Bundt area & validation
  near(panArea({ shape: "bundt", a: 10, b: 4 }), Math.PI * (25 - 4));
  assert.ok(validatePan({ shape: "bundt", a: 8, b: 8 }) !== null);

  // Sloped loaf area & depth-aware volume scaling
  near(panArea({ shape: "loaf", a: 9, b: 5, bottomA: 7, bottomB: 3 }), (45 + 21) / 2);
  near(
    panScale(
      { shape: "square", a: 8, depth: 2, unit: "in" },
      { shape: "square", a: 8, depth: 3, unit: "in" },
      true,
    ),
    1.5,
  );
  near(
    panVolume({ shape: "round", a: 10, depth: 2 }),
    Math.PI * 25 * 2,
  );

  // Mixed units: 8 in square vs 20.32 cm square -> scale 1
  near(
    panScale({ shape: "square", a: 8, unit: "in" }, { shape: "square", a: 20.32, unit: "cm" }),
    1,
    1e-9,
  );

  // Presets sanity: 9x13 = 117 sq in
  const p9x13 = PAN_PRESETS.find((p) => p.id === "9x13-in");
  assert.ok(p9x13 && Math.abs(panArea(p9x13.pan) - 117) < 1e-6);

  // Egg rounding & depth guidance
  assert.ok(roundEggsHelper(1.5).includes("yolk"));
  assert.equal(getDepthGuidance({ shape: "round", a: 8, depth: 2 }, { shape: "round", a: 8, depth: 3 }, true).level, "deeper");
});

test("speed, distance, time, pace, multi-leg average, arrival & Riegel", () => {
  near(solve("speed", 100000, 3600, NaN), 100000 / 3600);
  near(solve("distance", NaN, 7200, 10), 72000);
  near(solve("time", 1000, NaN, 4), 250);
  assert.ok(Number.isNaN(solve("speed", 10, 0, NaN)));
  assert.equal(hms(3725), "1 h 2 min 5 s");
  assert.equal(hms(5), "5 s");
  assert.equal(hms(90061), "1 d 1 h 1 min 1 s");

  // Flexible time parser
  assert.equal(parseTimeInput("1:23:45"), 5025);
  assert.equal(parseTimeInput("83:20"), 5000);
  assert.equal(parseTimeInput("45m"), 2700);
  assert.equal(parseTimeInput("1h 30m 15s"), 5415);

  // Pace <-> speed
  const mps12kmh = 12000 / 3600;
  near(speedMpsToPaceSecPerKm(mps12kmh), 300); // 5:00 /km
  assert.equal(formatPace(300), "5:00");
  assert.equal(parsePace("4:35"), 275);
  near(paceSecToMps(300, "km"), mps12kmh);
  near(speedMpsToPaceSecPerMi(1609.344 / 480), 480); // 8:00 /mi

  // Multi-leg harmonic mean: 60 km @ 60 km/h (1 h) + 60 km @ 30 km/h (2 h) = 120 km / 3 h = 40 km/h
  const multi = computeMultiLegAverage([
    { distanceM: 60000, timeS: 3600 },
    { distanceM: 60000, timeS: 7200 },
  ]);
  near(multi.avgSpeedMps * 3.6, 40);

  // Arrival time with day rollover: 22:30 + 3 hours = 01:30 (+1 day)
  const arr = arrivalTime("22:30", 3 * 3600);
  assert.ok(arr);
  assert.equal(arr.formatted24, "01:30");
  assert.equal(arr.dayOffset, 1);

  // Splits & Riegel & trip fuel
  const splits = buildSplits(5500, 1000 / 300, "km");
  assert.equal(splits.length, 6);
  assert.equal(splits[0].splitLabel, "1 km");
  near(riegelPredict(5000, 1200, 10000), 1200 * 2 ** 1.06);
  near(tripFuelLitres(200, 6.5, "l100"), 13);
});
