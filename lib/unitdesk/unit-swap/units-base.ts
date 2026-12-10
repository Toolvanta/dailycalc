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

export const lin = (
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

export const IN = 0.0254;
export const FT = 12 * IN; // 0.3048
export const YD = 3 * FT; // 0.9144
export const MI = 1760 * YD; // 1609.344 m
export const LB = 0.45359237;
export const GRAIN = 0.00006479891; // exact international grain in kg
export const US_GAL = 3.785411784; // litres
export const UK_GAL = 4.54609; // litres
export const KCAL = 4184; // thermochemical kilocalorie, J
export const BTU = 1055.05585262; // International Table BTU, J
export const G0 = 9.80665; // standard gravity, m/s^2
export const JULIAN_YEAR_S = 365.25 * 86400;

export const LENGTH: Category = {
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
  };

export const SPEED: Category = {
    id: "speed",
    name: "Speed",
    units: [
      lin("mps", "Metre per second (m/s)", "m/s", 1, ["meter per second", "m/s"]),
      lin("kmh", "Kilometre per hour (km/h)", "km/h", 1000 / 3600, ["kph", "km/h", "kmph"]),
      lin("mph", "Mile per hour (mph)", "mph", MI / 3600, ["miles per hour", "mph"]),
      lin("fps", "Foot per second (ft/s)", "ft/s", FT, ["feet per second", "fps"]),
      lin("kn", "Knot (kn)", "kn", 1852 / 3600, ["knot", "knots", "kt"]),
    ],
  };

export function unit(cat: Category, id: string): Unit {
  return cat.units.find((u) => u.id === id) ?? cat.units[0];
}
