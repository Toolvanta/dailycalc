import { convert, fmt } from "./units.ts";

export type PopularPair = {
  id: string;
  label: string;
  catId: string;
  from: string;
  to: string;
  sample: number;
};

export const POPULAR_PAIRS: PopularPair[] = [
  { id: "cm-to-in", label: "cm → in", catId: "length", from: "cm", to: "in", sample: 10 },
  { id: "in-to-cm", label: "in → cm", catId: "length", from: "in", to: "cm", sample: 12 },
  { id: "m-to-ft", label: "m → ft", catId: "length", from: "m", to: "ft", sample: 1 },
  { id: "km-to-mi", label: "km → mi", catId: "length", from: "km", to: "mi", sample: 10 },
  { id: "kg-to-lb", label: "kg → lb", catId: "mass", from: "kg", to: "lb", sample: 70 },
  { id: "lb-to-kg", label: "lb → kg", catId: "mass", from: "lb", to: "kg", sample: 150 },
  { id: "c-to-f", label: "°C → °F", catId: "temperature", from: "c", to: "f", sample: 25 },
  { id: "f-to-c", label: "°F → °C", catId: "temperature", from: "f", to: "c", sample: 72 },
  { id: "kmh-to-mph", label: "km/h → mph", catId: "speed", from: "kmh", to: "mph", sample: 100 },
  { id: "l-to-gal", label: "L → US gal", catId: "volume", from: "l", to: "gal", sample: 10 },
  { id: "m2-to-ft2", label: "m² → ft²", catId: "area", from: "m2", to: "ft2", sample: 100 },
  { id: "l100-to-mpg", label: "L/100km → mpg", catId: "fuel", from: "l100", to: "mpg", sample: 6 },
];

export type QuickReferenceRow = {
  pair: string;
  catId: string;
  from: string;
  to: string;
  sampleValue: number;
  converted: string;
  href: string;
};

/** Pre-rendered common conversions table rows (evaluated at build time for SEO). */
export function getCommonConversions(): QuickReferenceRow[] {
  const examples: Array<{ pair: string; catId: string; from: string; to: string; v: number }> = [
    { pair: "1 inch to cm", catId: "length", from: "in", to: "cm", v: 1 },
    { pair: "100 cm to inches", catId: "length", from: "cm", to: "in", v: 100 },
    { pair: "1 mile to km", catId: "length", from: "mi", to: "km", v: 1 },
    { pair: "10 kg to pounds", catId: "mass", from: "kg", to: "lb", v: 10 },
    { pair: "100 lb to kg", catId: "mass", from: "lb", to: "kg", v: 100 },
    { pair: "100 °C to °F", catId: "temperature", from: "c", to: "f", v: 100 },
    { pair: "72 °F to °C", catId: "temperature", from: "f", to: "c", v: 72 },
    { pair: "100 km/h to mph", catId: "speed", from: "kmh", to: "mph", v: 100 },
    { pair: "1 US gallon to litres", catId: "volume", from: "gal", to: "l", v: 1 },
    { pair: "1 UK gallon to litres", catId: "volume", from: "ukgal", to: "l", v: 1 },
    { pair: "100 m² to sq ft", catId: "area", from: "m2", to: "ft2", v: 100 },
    { pair: "1 bar to psi", catId: "pressure", from: "bar", to: "psi", v: 1 },
    { pair: "100 kW to hp", catId: "power", from: "kw", to: "hp", v: 100 },
    { pair: "1 GiB to MB", catId: "data", from: "GiB", to: "MB", v: 1 },
    { pair: "6 L/100km to mpg (US)", catId: "fuel", from: "l100", to: "mpg", v: 6 },
  ];

  return examples.map((e) => ({
    pair: e.pair,
    catId: e.catId,
    from: e.from,
    to: e.to,
    sampleValue: e.v,
    converted: fmt(convert(e.catId, e.v, e.from, e.to)),
    href: `/unit-converter-metric-imperial/?cat=${encodeURIComponent(e.catId)}&from=${encodeURIComponent(e.from)}&to=${encodeURIComponent(e.to)}&v=${encodeURIComponent(String(e.v))}`,
  }));
}
