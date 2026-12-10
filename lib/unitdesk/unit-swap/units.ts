// Unit tables. Each unit converts to its category's base unit and back.
// Linear units use exact SI factors (inch = 0.0254 m, lb = 0.45359237 kg, US gal = 3.785411784 L, UK gal = 4.54609 L).

import { fmt, fmtPlain, type PrecisionMode } from "./format.ts";
export { fmt, fmtPlain, type PrecisionMode };

export type Unit = {
  id: string;
  name: string;
  symbol: string;
  aliases: string[];
  factor?: number;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
};

export type Category = {
  id: string;
  name: string;
  allowNegative?: boolean;
  units: Unit[];
};

const lin = (
  id: string,
  name: string,
  symbol: string,
  factor: number,
  aliases: string[] = [],
): Unit => ({
  id,
  name,
  symbol,
  aliases,
  factor,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

const IN = 0.0254;
const FT = 12 * IN; // 0.3048
const YD = 3 * FT; // 0.9144
const MI = 1760 * YD; // 1609.344 m
const LB = 0.45359237;
const GRAIN = 0.00006479891; // exact international grain in kg
const US_GAL = 3.785411784; // litres
const UK_GAL = 4.54609; // litres
const KCAL = 4184; // thermochemical kilocalorie, J
const BTU = 1055.05585262; // International Table BTU, J
const G0 = 9.80665; // standard gravity, m/s^2
const JULIAN_YEAR_S = 365.25 * 86400;

export const categories: Category[] = [
  {
    id: "length",
    name: "Length",
    units: [
      lin("nm", "Nanometre (nm)", "nm", 1e-9, ["nanometer", "nanometres", "nanometers"]),
      lin("um", "Micrometre (µm)", "µm", 1e-6, ["micrometer", "micron", "microns", "um"]),
      lin("mm", "Millimetre (mm)", "mm", 0.001, ["millimeter", "millimetres", "millimeters"]),
      lin("cm", "Centimetre (cm)", "cm", 0.01, ["centimeter", "centimetres", "centimeters"]),
      lin("m", "Metre (m)", "m", 1, ["meter", "metres", "meters", "metro"]),
      lin("km", "Kilometre (km)", "km", 1000, ["kilometer", "kilometres", "kilometers", "klick"]),
      lin("mil", "Mil / thou", "mil", 0.0000254, ["thou", "thousandth"]),
      lin("in", "Inch (in)", "in", IN, ["inch", "inches", "pulgada", "pulgadas", "\""]),
      lin("ft", "Foot (ft)", "ft", FT, ["foot", "feet", "pie", "pies", "'"]),
      lin("yd", "Yard (yd)", "yd", YD, ["yard", "yards", "yarda"]),
      lin("fur", "Furlong (fur)", "fur", 220 * YD, ["furlong", "furlongs"]),
      lin("mi", "Mile (mi)", "mi", MI, ["mile", "miles", "milla"]),
      lin("nmi", "Nautical mile (nmi)", "nmi", 1852, ["nautical", "nm", "knot mile"]),
      lin("au", "Astronomical unit (AU)", "AU", 149597870700, ["astronomical unit"]),
      lin("ly", "Light-year (ly)", "ly", 9460730472580800, ["light year", "lightyear"]),
    ],
  },
  {
    id: "mass",
    name: "Mass & Weight",
    units: [
      lin("mg", "Milligram (mg)", "mg", 1e-6, ["milligram", "milligrams"]),
      lin("gr", "Grain (gr)", "gr", GRAIN, ["grain", "grains"]),
      lin("ct", "Carat (ct)", "ct", 0.0002, ["carat", "carats", "karat"]),
      lin("g", "Gram (g)", "g", 0.001, ["gram", "grams", "gramo", "gramos"]),
      lin("oz", "Ounce (oz)", "oz", LB / 16, ["ounce", "ounces", "onza"]),
      lin("ozt", "Troy ounce (ozt)", "ozt", 480 * GRAIN, ["troy ounce", "troy oz", "precious metal"]),
      lin("lb", "Pound (lb)", "lb", LB, ["pound", "pounds", "lbs", "libra"]),
      lin("kg", "Kilogram (kg)", "kg", 1, ["kilogram", "kilograms", "kilo", "kilos"]),
      lin("st", "Stone (st)", "st", 14 * LB, ["stone", "stones"]),
      lin("t", "Metric tonne (t)", "t", 1000, ["tonne", "tonnes", "metric ton"]),
      lin("ton-us", "US short ton", "short ton", 2000 * LB, ["short ton", "us ton"]),
      lin("ton-uk", "UK long ton", "long ton", 2240 * LB, ["long ton", "uk ton", "imperial ton"]),
    ],
  },
  {
    id: "temperature",
    name: "Temperature",
    allowNegative: true,
    units: [
      {
        id: "c",
        name: "Celsius (°C)",
        symbol: "°C",
        aliases: ["celsius", "centigrade", "deg c", "c"],
        toBase: (v) => v,
        fromBase: (v) => v,
      },
      {
        id: "f",
        name: "Fahrenheit (°F)",
        symbol: "°F",
        aliases: ["fahrenheit", "deg f", "f"],
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (v) => (v * 9) / 5 + 32,
      },
      {
        id: "k",
        name: "Kelvin (K)",
        symbol: "K",
        aliases: ["kelvin", "k"],
        toBase: (v) => v - 273.15,
        fromBase: (v) => v + 273.15,
      },
      {
        id: "r",
        name: "Rankine (°R)",
        symbol: "°R",
        aliases: ["rankine", "deg r"],
        toBase: (v) => (v * 5) / 9 - 273.15,
        fromBase: (v) => ((v + 273.15) * 9) / 5,
      },
    ],
  },
  {
    id: "area",
    name: "Area",
    units: [
      lin("mm2", "Square millimetre (mm²)", "mm²", 1e-6, ["sq mm", "square millimeter"]),
      lin("cm2", "Square centimetre (cm²)", "cm²", 1e-4, ["sq cm", "square centimeter"]),
      lin("m2", "Square metre (m²)", "m²", 1, ["sq m", "sqm", "square meter"]),
      lin("ha", "Hectare (ha)", "ha", 1e4, ["hectare", "hectares"]),
      lin("km2", "Square kilometre (km²)", "km²", 1e6, ["sq km", "square kilometer"]),
      lin("in2", "Square inch (in²)", "in²", IN * IN, ["sq in", "square inch"]),
      lin("ft2", "Square foot (ft²)", "ft²", FT * FT, ["sq ft", "sqft", "square feet"]),
      lin("yd2", "Square yard (yd²)", "yd²", YD * YD, ["sq yd", "square yard"]),
      lin("ac", "Acre (ac)", "ac", 4840 * YD * YD, ["acre", "acres"]),
      lin("mi2", "Square mile (mi²)", "mi²", MI * MI, ["sq mi", "square mile"]),
    ],
  },
  {
    id: "volume",
    name: "Volume",
    units: [
      lin("ml", "Millilitre (ml)", "ml", 0.001, ["milliliter", "cc", "cm3"]),
      lin("l", "Litre (L)", "L", 1, ["liter", "liters", "litres"]),
      lin("m3", "Cubic metre (m³)", "m³", 1000, ["cubic meter", "cbm"]),
      lin("tsp", "US teaspoon (tsp)", "tsp", US_GAL / 768, ["teaspoon", "teaspoons"]),
      lin("tbsp", "US tablespoon (tbsp)", "tbsp", US_GAL / 256, ["tablespoon", "tablespoons"]),
      lin("uktbsp", "UK tablespoon (15 ml)", "UK tbsp", 0.015, ["uk tablespoon", "metric tablespoon"]),
      lin("floz", "US fluid ounce (fl oz)", "fl oz", US_GAL / 128, ["fluid ounce", "floz", "us fl oz"]),
      lin("cup", "US cup", "US cup", US_GAL / 16, ["cup", "cups", "us cup"]),
      lin("ukcup", "UK imperial cup (284.13 ml)", "UK cup", UK_GAL / 16, ["uk cup", "imperial cup"]),
      lin("pt", "US pint (pt)", "US pt", US_GAL / 8, ["pint", "us pint"]),
      lin("qt", "US quart (qt)", "US qt", US_GAL / 4, ["quart", "us quart"]),
      lin("gal", "US gallon (gal)", "US gal", US_GAL, ["gallon", "us gallon", "gallons"]),
      lin("ukfloz", "UK fluid ounce", "UK fl oz", UK_GAL / 160, ["imperial fl oz", "uk fl oz"]),
      lin("ukpt", "UK pint", "UK pt", UK_GAL / 8, ["imperial pint", "uk pint"]),
      lin("ukgal", "UK gallon", "UK gal", UK_GAL, ["imperial gallon", "uk gallon"]),
      lin("bbl", "Oil barrel (bbl, 42 US gal)", "bbl", 42 * US_GAL, ["barrel", "oil barrel", "bbl"]),
      lin("in3", "Cubic inch (in³)", "in³", IN ** 3 * 1000, ["cubic inch", "cu in"]),
      lin("ft3", "Cubic foot (ft³)", "ft³", FT ** 3 * 1000, ["cubic foot", "cu ft", "cubic feet"]),
    ],
  },
  {
    id: "speed",
    name: "Speed",
    units: [
      lin("mps", "Metre per second (m/s)", "m/s", 1, ["meter per second", "m/s"]),
      lin("kmh", "Kilometre per hour (km/h)", "km/h", 1000 / 3600, ["kph", "km/h", "kmph"]),
      lin("mph", "Mile per hour (mph)", "mph", MI / 3600, ["miles per hour", "mph"]),
      lin("fps", "Foot per second (ft/s)", "ft/s", FT, ["feet per second", "fps"]),
      lin("kn", "Knot (kn)", "kn", 1852 / 3600, ["knot", "knots", "kt"]),
    ],
  },
  {
    id: "time",
    name: "Time",
    units: [
      lin("ms", "Millisecond (ms)", "ms", 0.001, ["millisecond", "milliseconds"]),
      lin("s", "Second (s)", "s", 1, ["second", "seconds", "sec"]),
      lin("min", "Minute (min)", "min", 60, ["minute", "minutes", "mins"]),
      lin("h", "Hour (h)", "h", 3600, ["hour", "hours", "hr", "hrs"]),
      lin("d", "Day (d)", "d", 86400, ["day", "days"]),
      lin("wk", "Week (wk)", "wk", 604800, ["week", "weeks"]),
      lin("mo", "Month (avg 30.44 d)", "mo", 30.436875 * 86400, ["month", "months"]),
      lin("yr", "Year (365.25 d)", "yr", JULIAN_YEAR_S, ["year", "years"]),
      lin("dec", "Decade", "decade", 10 * JULIAN_YEAR_S, ["decade", "decades"]),
      lin("cen", "Century", "century", 100 * JULIAN_YEAR_S, ["century", "centuries"]),
    ],
  },
  {
    id: "pressure",
    name: "Pressure",
    units: [
      lin("pa", "Pascal (Pa)", "Pa", 1, ["pascal", "pascals"]),
      lin("kpa", "Kilopascal (kPa)", "kPa", 1000, ["kilopascal"]),
      lin("bar", "Bar", "bar", 1e5, ["bars"]),
      lin("mbar", "Millibar / hPa", "mbar", 100, ["millibar", "hectopascal", "hpa"]),
      lin("atm", "Atmosphere (atm)", "atm", 101325, ["atmosphere", "standard atmosphere"]),
      lin("psi", "Pound per sq inch (psi)", "psi", (LB * G0) / (IN * IN), ["psi", "lb/in2"]),
      lin("mmhg", "mmHg (torr)", "mmHg", 101325 / 760, ["torr", "millimeter of mercury"]),
      lin("inhg", "Inch of mercury (inHg)", "inHg", 3386.389, ["inch of mercury"]),
      lin("kgfcm2", "kgf/cm² (technical atm)", "kgf/cm²", 98066.5, ["kg/cm2", "at", "kilogram force per sq cm"]),
      lin("mmh2o", "mmH₂O (millimetre of water)", "mmH₂O", G0, ["mm water", "mmwc"]),
    ],
  },
  {
    id: "energy",
    name: "Energy",
    units: [
      lin("j", "Joule (J)", "J", 1, ["joule", "joules"]),
      lin("kj", "Kilojoule (kJ)", "kJ", 1000, ["kilojoule", "kilojoules"]),
      lin("cal", "Calorie (cal)", "cal", KCAL / 1000, ["calorie", "calories"]),
      lin("kcal", "Kilocalorie (kcal / Cal)", "kcal", KCAL, ["kilocalorie", "food calorie"]),
      lin("wh", "Watt-hour (Wh)", "Wh", 3600, ["watt hour", "watt-hour"]),
      lin("kwh", "Kilowatt-hour (kWh)", "kWh", 3.6e6, ["kilowatt hour", "kilowatt-hour"]),
      lin("btu", "BTU (IT)", "BTU", BTU, ["british thermal unit"]),
      lin("ev", "Electronvolt (eV)", "eV", 1.602176634e-19, ["electron volt", "ev"]),
    ],
  },
  {
    id: "power",
    name: "Power",
    units: [
      lin("w", "Watt (W)", "W", 1, ["watt", "watts"]),
      lin("kw", "Kilowatt (kW)", "kW", 1000, ["kilowatt", "kilowatts"]),
      lin("mw", "Megawatt (MW)", "MW", 1e6, ["megawatt", "megawatts"]),
      lin("hp", "Horsepower (mechanical hp)", "hp", 745.69987158227022, ["horsepower", "bhp"]),
      lin("ps", "Metric horsepower (PS)", "PS", 735.49875, ["metric horsepower", "cv", "ps"]),
      lin("btuh", "BTU per hour (BTU/h)", "BTU/h", BTU / 3600, ["btu/hr", "btuh"]),
    ],
  },
  {
    id: "data",
    name: "Data & Storage",
    units: [
      lin("bit", "Bit (b)", "bit", 1 / 8, ["bit", "bits"]),
      lin("B", "Byte (B)", "B", 1, ["byte", "bytes"]),
      lin("kB", "Kilobyte (kB, 1000)", "kB", 1e3, ["kilobyte", "kb"]),
      lin("MB", "Megabyte (MB, 1000²)", "MB", 1e6, ["megabyte", "mb"]),
      lin("GB", "Gigabyte (GB, 1000³)", "GB", 1e9, ["gigabyte", "gb"]),
      lin("TB", "Terabyte (TB, 1000⁴)", "TB", 1e12, ["terabyte", "tb"]),
      lin("KiB", "Kibibyte (KiB, 1024)", "KiB", 1024, ["kibibyte", "kib"]),
      lin("MiB", "Mebibyte (MiB, 1024²)", "MiB", 1024 ** 2, ["mebibyte", "mib"]),
      lin("GiB", "Gibibyte (GiB, 1024³)", "GiB", 1024 ** 3, ["gibibyte", "gib"]),
      lin("TiB", "Tebibyte (TiB, 1024⁴)", "TiB", 1024 ** 4, ["tebibyte", "tib"]),
    ],
  },
  {
    id: "angle",
    name: "Angle",
    allowNegative: true,
    units: [
      lin("deg", "Degree (°)", "°", 1, ["degree", "degrees", "deg"]),
      lin("rad", "Radian (rad)", "rad", 180 / Math.PI, ["radian", "radians"]),
      lin("grad", "Gradian (gon)", "gon", 0.9, ["gradian", "gradians", "gon"]),
      lin("arcmin", "Arcminute (′)", "′", 1 / 60, ["arcminute", "minute of arc"]),
      lin("arcsec", "Arcsecond (″)", "″", 1 / 3600, ["arcsecond", "second of arc"]),
      lin("turn", "Turn (revolution)", "turn", 360, ["turn", "revolution", "rev", "circle"]),
    ],
  },
  {
    // Base: km per litre. L/100km is the inverse, so it can't be a simple factor.
    id: "fuel",
    name: "Fuel Economy",
    units: [
      lin("kml", "Kilometre per litre (km/L)", "km/L", 1, ["km per litre", "km/l"]),
      {
        id: "l100",
        name: "Litres per 100 km (L/100km)",
        symbol: "L/100km",
        aliases: ["liters per 100km", "l/100km", "l100km"],
        toBase: (v) => 100 / v,
        fromBase: (v) => 100 / v,
      },
      lin("mpg", "Miles per US gallon (mpg US)", "mpg (US)", MI / 1000 / US_GAL, ["mpg", "us mpg", "miles per gallon"]),
      lin("mpguk", "Miles per UK gallon (mpg UK)", "mpg (UK)", MI / 1000 / UK_GAL, ["uk mpg", "imperial mpg"]),
    ],
  },
  {
    id: "force",
    name: "Force",
    units: [
      lin("n", "Newton (N)", "N", 1, ["newton", "newtons"]),
      lin("kn", "Kilonewton (kN)", "kN", 1000, ["kilonewton", "kilonewtons"]),
      lin("lbf", "Pound-force (lbf)", "lbf", LB * G0, ["pound force", "pound-force", "lbs force"]),
      lin("kgf", "Kilogram-force (kgf)", "kgf", G0, ["kilogram force", "kilopond", "kp"]),
      lin("dyn", "Dyne (dyn)", "dyn", 1e-5, ["dyne", "dynes"]),
    ],
  },
  {
    id: "torque",
    name: "Torque",
    units: [
      lin("nm", "Newton-metre (N·m)", "N·m", 1, ["newton meter", "newton metre", "n-m"]),
      lin("lbfft", "Pound-foot (lbf·ft)", "lbf·ft", LB * G0 * FT, ["foot pound", "ft-lb", "ft lb", "pound foot"]),
      lin("lbfin", "Pound-inch (lbf·in)", "lbf·in", LB * G0 * IN, ["inch pound", "in-lb", "pound inch"]),
      lin("kgfm", "Kilogram-force metre (kgf·m)", "kgf·m", G0, ["kg-m", "kilogram meter"]),
    ],
  },
  {
    id: "density",
    name: "Density",
    units: [
      lin("kgm3", "Kilogram per m³ (kg/m³)", "kg/m³", 1, ["kg per cubic meter"]),
      lin("gcm3", "Gram per cm³ (g/cm³)", "g/cm³", 1000, ["g/cc", "g/ml", "specific gravity"]),
      lin("lbft3", "Pound per ft³ (lb/ft³)", "lb/ft³", LB / FT ** 3, ["pcf", "lb per cubic foot"]),
      lin("lbgal", "Pound per US gallon (lb/gal)", "lb/gal", LB / (US_GAL * 0.001), ["ppg", "lb per gallon"]),
    ],
  },
  {
    id: "flow",
    name: "Flow Rate",
    units: [
      lin("ls", "Litre per second (L/s)", "L/s", 1, ["lps", "liters per second"]),
      lin("lmin", "Litre per minute (L/min)", "L/min", 1 / 60, ["lpm", "liters per minute"]),
      lin("m3h", "Cubic metre per hour (m³/h)", "m³/h", 1000 / 3600, ["cmh", "cubic meters per hour"]),
      lin("usgpm", "US gallons per minute (gpm)", "US gpm", US_GAL / 60, ["gpm", "us gpm"]),
      lin("ukgpm", "UK gallons per minute (UK gpm)", "UK gpm", UK_GAL / 60, ["uk gpm", "imperial gpm"]),
      lin("cfm", "Cubic feet per minute (cfm)", "cfm", (FT ** 3 * 1000) / 60, ["ft3/min", "cubic feet per minute"]),
    ],
  },
  {
    id: "frequency",
    name: "Frequency",
    units: [
      lin("hz", "Hertz (Hz)", "Hz", 1, ["hertz", "cycles per second"]),
      lin("khz", "Kilohertz (kHz)", "kHz", 1e3, ["kilohertz"]),
      lin("mhz", "Megahertz (MHz)", "MHz", 1e6, ["megahertz"]),
      lin("ghz", "Gigahertz (GHz)", "GHz", 1e9, ["gigahertz"]),
      lin("rpm", "Revolutions per minute (rpm)", "rpm", 1 / 60, ["rpm", "rev/min"]),
    ],
  },
];

export function category(id: string): Category {
  return categories.find((c) => c.id === id) ?? categories[0];
}

export function unit(cat: Category, id: string): Unit {
  return cat.units.find((u) => u.id === id) ?? cat.units[0];
}

/** Converts a value between two units of one category. */
export function convert(catId: string, value: number, from: string, to: string): number {
  const cat = category(catId);
  return unit(cat, to).fromBase(unit(cat, from).toBase(value));
}

/**
 * Parses flexible numeric strings:
 * - "1,234.5" -> 1234.5
 * - "1 234,5" -> 1234.5
 * - "12,5" -> 12.5 (single comma with no dot is treated as decimal comma)
 * - "1,234,567" -> 1234567 (multiple commas as thousands separators)
 * - "1e-9" -> 1e-9
 */
export function parseFlexibleNumber(raw: string): number {
  const trimmed = raw.trim().replace(/\u00a0/g, " ");
  if (!trimmed) return NaN;
  const noSpaces = trimmed.replace(/\s+/g, "");
  const commaCount = (noSpaces.match(/,/g) ?? []).length;
  const dotCount = (noSpaces.match(/\./g) ?? []).length;

  let normalized = noSpaces;
  if (commaCount === 1 && dotCount === 0) {
    // Wait: if someone types "1,000" (3 digits after comma) vs "12,5" or "1,25"?
    // Per spec: "detect decimal comma when only one comma and no dot" -> treat single comma without dot as decimal comma,
    // UNLESS there are spaces? Wait: "1 234,5" has noSpaces = "1234,5" -> single comma, no dot -> 1234.5!
    // What about "1,234" vs "1,5"? Spec explicitly says: "accept `1,234.5`, `1 234,5` (detect decimal comma when only one comma and no dot)".
    normalized = noSpaces.replace(",", ".");
  } else if (commaCount >= 1) {
    // Multiple commas, or comma + dot (e.g. "1,234.5"): strip commas as thousands separators
    normalized = noSpaces.replace(/,/g, "");
  }

  const num = Number(normalized);
  return Number.isFinite(num) ? num : NaN;
}

const ABS_ZERO_C = -273.15;

export function validateCategoryValue(catId: string, unitId: string, value: number): string | null {
  if (!Number.isFinite(value)) return "Enter a valid number.";
  if (catId === "temperature") {
    const c = convert("temperature", value, unitId, "c");
    if (c < ABS_ZERO_C - 1e-9) {
      const limits: Record<string, string> = {
        c: "-273.15 °C",
        f: "-459.67 °F",
        k: "0 K",
        r: "0 °R",
      };
      return `Temperature cannot be below absolute zero (${limits[unitId] ?? "-273.15 °C"}).`;
    }
    return null;
  }
  if (catId === "fuel" && value <= 0) {
    return "Fuel economy must be greater than 0.";
  }
  const cat = category(catId);
  if (!cat.allowNegative && value < 0) {
    return `${cat.name} values cannot be negative.`;
  }
  return null;
}

export type UnitSearchHit = {
  categoryId: string;
  categoryName: string;
  unitId: string;
  unitName: string;
  symbol: string;
  score: number;
};

/** Searches all units across every category by id, symbol, name, and aliases. */
export function searchUnits(query: string, limit = 10): UnitSearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: UnitSearchHit[] = [];

  for (const cat of categories) {
    for (const u of cat.units) {
      const id = u.id.toLowerCase();
      const sym = u.symbol.toLowerCase();
      const name = u.name.toLowerCase();
      const aliases = u.aliases.map((a) => a.toLowerCase());

      let score = 0;
      if (id === q || sym === q) score = 100;
      else if (aliases.some((a) => a === q)) score = 90;
      else if (id.startsWith(q) || sym.startsWith(q)) score = 75;
      else if (aliases.some((a) => a.startsWith(q))) score = 65;
      else if (name.includes(q) || aliases.some((a) => a.includes(q))) score = 45;

      if (score > 0) {
        hits.push({
          categoryId: cat.id,
          categoryName: cat.name,
          unitId: u.id,
          unitName: u.name,
          symbol: u.symbol,
          score,
        });
      }
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.unitName.localeCompare(b.unitName)).slice(0, limit);
}

/** Suggests a natural counterpart unit when jumping to a unit from search. */
export function defaultTargetFor(catId: string, fromId: string): string {
  const pairs: Record<string, string> = {
    mm: "in",
    cm: "in",
    m: "ft",
    km: "mi",
    in: "cm",
    ft: "m",
    yd: "m",
    mi: "km",
    nmi: "km",
    g: "oz",
    kg: "lb",
    oz: "g",
    lb: "kg",
    st: "kg",
    c: "f",
    f: "c",
    k: "c",
    r: "k",
    ml: "floz",
    l: "gal",
    cup: "ml",
    gal: "l",
    ukgal: "l",
    kmh: "mph",
    mph: "kmh",
    mps: "kmh",
    kn: "kmh",
    bar: "psi",
    psi: "bar",
    atm: "kpa",
    kwh: "kcal",
    kcal: "kj",
    kw: "hp",
    hp: "kw",
    GB: "GiB",
    GiB: "GB",
    deg: "rad",
    rad: "deg",
    kml: "l100",
    l100: "mpg",
    mpg: "l100",
    n: "lbf",
    lbf: "n",
    nm: "lbfft",
    lbfft: "nm",
    hz: "rpm",
    rpm: "hz",
  };
  const cat = category(catId);
  const candidate = pairs[fromId];
  if (candidate && candidate !== fromId && cat.units.some((u) => u.id === candidate)) {
    return candidate;
  }
  const fallback = cat.units.find((u) => u.id !== fromId);
  return fallback ? fallback.id : fromId;
}

export type ConversionExplanation = {
  forward: string;
  inverse: string;
  formula: string;
};

/** Explains the exact factor or formula between two units. */
export function describeConversion(catId: string, fromId: string, toId: string): ConversionExplanation {
  const cat = category(catId);
  const uFrom = unit(cat, fromId);
  const uTo = unit(cat, toId);

  if (fromId === toId) {
    return {
      forward: `1 ${uFrom.symbol} = 1 ${uTo.symbol}`,
      inverse: `1 ${uTo.symbol} = 1 ${uFrom.symbol}`,
      formula: "Identity (same unit)",
    };
  }

  if (catId === "temperature") {
    const formulas: Record<string, string> = {
      "c->f": "°F = (°C × 9/5) + 32",
      "f->c": "°C = (°F − 32) × 5/9",
      "c->k": "K = °C + 273.15",
      "k->c": "°C = K − 273.15",
      "f->k": "K = (°F − 32) × 5/9 + 273.15",
      "k->f": "°F = (K − 273.15) × 9/5 + 32",
      "c->r": "°R = (°C + 273.15) × 9/5",
      "r->c": "°C = (°R × 5/9) − 273.15",
      "f->r": "°R = °F + 459.67",
      "r->f": "°F = °R − 459.67",
      "k->r": "°R = K × 9/5",
      "r->k": "K = °R × 5/9",
    };
    return {
      forward: `0 ${uFrom.symbol} = ${fmt(convert("temperature", 0, fromId, toId), 6)} ${uTo.symbol}`,
      inverse: `0 ${uTo.symbol} = ${fmt(convert("temperature", 0, toId, fromId), 6)} ${uFrom.symbol}`,
      formula: formulas[`${fromId}->${toId}`] ?? "Convert via Celsius",
    };
  }

  if (catId === "fuel") {
    const isInverse = fromId === "l100" || toId === "l100";
    if (isInverse) {
      const k = convert("fuel", 1, fromId, toId);
      return {
        forward: `1 ${uFrom.symbol} → ${fmt(k, 6)} ${uTo.symbol}`,
        inverse: `1 ${uTo.symbol} → ${fmt(convert("fuel", 1, toId, fromId), 6)} ${uFrom.symbol}`,
        formula: `Inverse relation: ${uTo.symbol} = ${fmt(k, 6)} ÷ ${uFrom.symbol}`,
      };
    }
  }

  const fwdFactor =
    uFrom.factor !== undefined && uTo.factor !== undefined
      ? uFrom.factor / uTo.factor
      : convert(catId, 1, fromId, toId);
  const invFactor =
    uFrom.factor !== undefined && uTo.factor !== undefined
      ? uTo.factor / uFrom.factor
      : convert(catId, 1, toId, fromId);

  return {
    forward: `1 ${uFrom.symbol} = ${fmt(fwdFactor, 6)} ${uTo.symbol}`,
    inverse: `1 ${uTo.symbol} = ${fmt(invFactor, 6)} ${uFrom.symbol}`,
    formula: `Multiply ${uFrom.symbol} by ${fmt(fwdFactor, 6)}`,
  };
}

/** Parses mixed length like `5'11"`, `5 ft 11 in`, `5 ft 11.5 in`, or plain feet/inches. Returns total metres or NaN. */
export function parseMixedLength(raw: string): number {
  const s = raw.trim().toLowerCase();
  if (!s) return NaN;

  // Pattern 1: 5'11" or 5' 11.5" or 5'
  const primeMatch = s.match(/^(\d+(?:\.\d+)?)\s*'\s*(?:(\d+(?:\.\d+)?)\s*"?)?$/);
  if (primeMatch) {
    const feet = Number(primeMatch[1]);
    const inches = primeMatch[2] ? Number(primeMatch[2]) : 0;
    return (feet * 12 + inches) * IN;
  }

  // Pattern 2: "5 ft 11 in" / "5 feet 11 inches" / "1 yd 2 ft 3 in"
  const unitRegex = /(\d+(?:\.\d+)?)\s*(yd|yards?|ft|feet|foot|in|inch(?:es)?|m|metres?|meters?|cm|mm)\b/g;
  let totalM = 0;
  let matched = false;
  let match: RegExpExecArray | null;
  while ((match = unitRegex.exec(s)) !== null) {
    matched = true;
    const val = Number(match[1]);
    const u = match[2];
    if (u.startsWith("yd") || u.startsWith("yard")) totalM += val * YD;
    else if (u === "ft" || u.startsWith("foot") || u.startsWith("feet")) totalM += val * FT;
    else if (u.startsWith("in")) totalM += val * IN;
    else if (u === "cm") totalM += val * 0.01;
    else if (u === "mm") totalM += val * 0.001;
    else totalM += val;
  }
  return matched ? totalM : NaN;
}

export function formatMixedLength(metres: number): string {
  if (!Number.isFinite(metres) || metres < 0) return "—";
  const totalInches = metres / IN;
  let feet = Math.floor(totalInches / 12);
  let inches = totalInches - feet * 12;
  if (inches >= 11.995) {
    feet += 1;
    inches = 0;
  }
  return `${feet} ft ${fmt(inches, 4)} in (${feet}'${fmt(Math.round(inches * 10) / 10, 4)}")`;
}

/** Parses mixed mass like `11 st 4 lb`, `11st 4lb`, `2 lb 8 oz`. Returns total kg or NaN. */
export function parseMixedMass(raw: string): number {
  const s = raw.trim().toLowerCase();
  if (!s) return NaN;
  const unitRegex = /(\d+(?:\.\d+)?)\s*(st|stones?|lb|lbs|pounds?|oz|ounces?|kg|kilograms?|g|grams?)\b/g;
  let totalKg = 0;
  let matched = false;
  let match: RegExpExecArray | null;
  while ((match = unitRegex.exec(s)) !== null) {
    matched = true;
    const val = Number(match[1]);
    const u = match[2];
    if (u.startsWith("st")) totalKg += val * 14 * LB;
    else if (u.startsWith("lb") || u.startsWith("pound")) totalKg += val * LB;
    else if (u.startsWith("oz") || u.startsWith("ounce")) totalKg += (val * LB) / 16;
    else if (u === "kg" || u.startsWith("kilo")) totalKg += val;
    else totalKg += val * 0.001;
  }
  return matched ? totalKg : NaN;
}

export function formatMixedMass(kg: number): string {
  if (!Number.isFinite(kg) || kg < 0) return "—";
  const totalLb = kg / LB;
  let stones = Math.floor(totalLb / 14);
  let lb = totalLb - stones * 14;
  if (lb >= 13.995) {
    stones += 1;
    lb = 0;
  }
  const wholeLb = Math.floor(totalLb);
  const oz = (totalLb - wholeLb) * 16;
  return `${stones} st ${fmt(lb, 4)} lb · or ${wholeLb} lb ${fmt(oz, 4)} oz`;
}

export type BatchRow = {
  raw: string;
  input: number | null;
  output: number | null;
  formatted: string;
  error: string | null;
};

/** Converts a multi-line column of numbers in one category. */
export function convertColumn(
  rawText: string,
  catId: string,
  fromId: string,
  toId: string,
  precision: PrecisionMode = "auto",
): BatchRow[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((raw) => {
    const val = parseFlexibleNumber(raw);
    if (!Number.isFinite(val)) {
      return { raw, input: null, output: null, formatted: "—", error: "Invalid number" };
    }
    const err = validateCategoryValue(catId, fromId, val);
    if (err) {
      return { raw, input: val, output: null, formatted: "—", error: err };
    }
    const out = convert(catId, val, fromId, toId);
    return { raw, input: val, output: out, formatted: fmt(out, precision), error: null };
  });
}
