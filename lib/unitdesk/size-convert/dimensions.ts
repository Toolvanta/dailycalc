// Tyre, paper and screen size maths. Lengths in millimetres unless named otherwise.

// ---- Tyres: "205/55 R16" = width 205 mm, sidewall 55% of width, 16 inch rim ----

export type Tyre = { width: number; aspect: number; rim: number };

/** Parses "205/55 R16", "205/55R16", "205/55 ZR16 91V", "235/45-17". Returns null when it can't. */
export function parseTyre(s: string): Tyre | null {
  const m = s.match(/(\d{3})\s*\/\s*(\d{2,3})\s*[A-Z]*\s*-?\s*(\d{2}(?:\.\d)?)/i);
  if (!m) return null;
  const t = { width: Number(m[1]), aspect: Number(m[2]), rim: Number(m[3]) };
  return t.width > 0 && t.aspect > 0 && t.rim > 0 ? t : null;
}

export function tyreDims(t: Tyre) {
  const sidewall = (t.width * t.aspect) / 100;
  const diameter = 2 * sidewall + t.rim * 25.4;
  const circumference = Math.PI * diameter;
  return { width: t.width, sidewall, diameter, circumference, revsPerKm: 1e6 / circumference };
}

/** Compares a new tyre with the original: diameter change and the real speed when the speedometer shows `shown`. */
export function compareTyres(original: Tyre, replacement: Tyre, shown = 100) {
  const ratio = tyreDims(replacement).diameter / tyreDims(original).diameter;
  return { diffPercent: (ratio - 1) * 100, actualSpeed: shown * ratio };
}

// ---- Paper (mm, portrait width × height) ----

const iso = (prefix: string, sizes: [number, number][]) => sizes.map(([w, h], i) => ({ name: `${prefix}${i}`, w, h }));

export const paperSizes = [
  ...iso("A", [[841, 1189], [594, 841], [420, 594], [297, 420], [210, 297], [148, 210], [105, 148], [74, 105], [52, 74], [37, 52], [26, 37]]),
  ...iso("B", [[1000, 1414], [707, 1000], [500, 707], [353, 500], [250, 353], [176, 250], [125, 176], [88, 125], [62, 88], [44, 62], [31, 44]]),
  ...iso("C", [[917, 1297], [648, 917], [458, 648], [324, 458], [229, 324], [162, 229], [114, 162], [81, 114], [57, 81], [40, 57], [28, 40]]),
  { name: "US Letter", w: 215.9, h: 279.4 },
  { name: "US Legal", w: 215.9, h: 355.6 },
  { name: "Tabloid / Ledger", w: 279.4, h: 431.8 },
  { name: "Executive", w: 184.15, h: 266.7 },
];

/** Pixels for a length in mm at a given DPI (rounded to whole pixels). */
export const mmToPx = (mm: number, dpi: number) => Math.round((mm / 25.4) * dpi);

// ---- Screens ----

/** Width and height of a screen from its diagonal and aspect ratio (same unit as the diagonal). */
export function screenSize(diagonal: number, rw: number, rh: number) {
  const k = diagonal / Math.hypot(rw, rh);
  return { width: rw * k, height: rh * k, area: rw * rh * k * k };
}

/** Pixels per inch from a resolution and the diagonal in inches. */
export function ppi(pxW: number, pxH: number, diagonalIn: number): number {
  return Math.hypot(pxW, pxH) / diagonalIn;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) [a, b] = [b, a % b];
  return a;
}

/** 1920×1080 -> [16, 9] */
export function simplifyRatio(w: number, h: number): [number, number] {
  const g = gcd(w, h) || 1;
  return [Math.round(w) / g, Math.round(h) / g];
}

/** New height (or width) that keeps the ratio when one side changes. */
export const keepRatio = (w: number, h: number, newW: number) => (newW * h) / w;
