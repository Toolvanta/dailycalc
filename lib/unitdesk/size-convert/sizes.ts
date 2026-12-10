// Clothing, shoe and ring size tables. Brands differ, so every result is approximate.

// ---- Shoes: rows of [US, UK, EU, foot length cm] from common size charts ----

export const shoeSystems = ["US", "UK", "EU", "cm"] as const;
export type ShoeSystem = (typeof shoeSystems)[number];
type Row = [number, number, number, number];

export const shoeTables: Record<"men" | "women" | "kids", { name: string; usLabel?: string; rows: Row[] }> = {
  men: {
    name: "Men",
    rows: [
      [6, 5.5, 38.5, 24], [6.5, 6, 39, 24.4], [7, 6.5, 40, 24.8], [7.5, 7, 40.5, 25.2], [8, 7.5, 41, 25.7],
      [8.5, 8, 42, 26], [9, 8.5, 42.5, 26.5], [9.5, 9, 43, 26.8], [10, 9.5, 44, 27.3], [10.5, 10, 44.5, 27.8],
      [11, 10.5, 45, 28.3], [11.5, 11, 45.5, 28.6], [12, 11.5, 46, 29.4], [13, 12.5, 47.5, 30.2], [14, 13.5, 48.5, 31],
    ],
  },
  women: {
    name: "Women",
    rows: [
      [5, 3, 35.5, 22], [5.5, 3.5, 36, 22.4], [6, 4, 36.5, 22.9], [6.5, 4.5, 37, 23.3], [7, 5, 37.5, 23.7],
      [7.5, 5.5, 38, 24.1], [8, 6, 38.5, 24.6], [8.5, 6.5, 39, 25], [9, 7, 40, 25.4], [9.5, 7.5, 40.5, 25.9],
      [10, 8, 41, 26.2], [10.5, 8.5, 42, 26.7], [11, 9, 42.5, 27.1], [12, 10, 44, 27.9],
    ],
  },
  kids: {
    // US kids: 10–13 are "C" (little kids), then youth 1–6 "Y".
    name: "Kids",
    rows: [
      [10, 9.5, 27, 16.5], [11, 10.5, 28, 17.1], [12, 11.5, 30, 18.1], [13, 12.5, 31, 19.1], [101, 13.5, 32, 19.7],
      [102, 1.5, 33, 20.6], [103, 2.5, 34.5, 21.6], [104, 3.5, 36, 22.2], [105, 4.5, 37, 23], [106, 5.5, 38, 23.8],
    ],
  },
};

/** Kids rows store youth sizes as 101..106 so they sort after 13C. */
export function usKidsLabel(n: number): string {
  return n > 100 ? `${n - 100}Y` : `${n}C`;
}

/** Nearest row for a size in one system, and whether it was an exact match. */
export function findShoe(group: keyof typeof shoeTables, system: ShoeSystem, size: number) {
  const col = shoeSystems.indexOf(system);
  const rows = shoeTables[group].rows;
  let best = rows[0];
  for (const r of rows) if (Math.abs(r[col] - size) < Math.abs(best[col] - size)) best = r;
  return { row: best, exact: best[col] === size };
}

// ---- Clothing letter sizes ----

export const clothing = {
  women: {
    name: "Women (dresses, tops)",
    columns: ["Letter", "US", "UK", "EU", "Bust (cm)"],
    rows: [
      ["XS", "0–2", "4–6", "32–34", "78–82"],
      ["S", "4–6", "8–10", "36–38", "83–87"],
      ["M", "8–10", "12–14", "40–42", "88–94"],
      ["L", "12–14", "16–18", "44–46", "95–102"],
      ["XL", "16–18", "20–22", "48–50", "103–110"],
      ["XXL", "20–22", "24–26", "52–54", "111–118"],
    ],
  },
  men: {
    name: "Men (shirts, jackets)",
    columns: ["Letter", "US/UK chest (in)", "EU", "Chest (cm)", "Collar (in)"],
    rows: [
      ["XS", "32–34", "42–44", "81–86", "14"],
      ["S", "35–37", "46", "89–94", "14.5–15"],
      ["M", "38–40", "48–50", "97–102", "15.5–16"],
      ["L", "41–43", "52", "104–109", "16.5–17"],
      ["XL", "44–46", "54–56", "112–117", "17.5–18"],
      ["XXL", "47–49", "58", "119–124", "18.5–19"],
    ],
  },
  kids: {
    name: "Kids",
    columns: ["Age", "US", "UK", "EU (height cm)"],
    rows: [
      ["2 years", "2T", "2–3", "92"],
      ["3 years", "3T", "3–4", "98"],
      ["4 years", "4T / 4", "4–5", "104"],
      ["5 years", "5", "5–6", "110"],
      ["6 years", "6", "6–7", "116"],
      ["8 years", "8 (S)", "8–9", "128"],
      ["10 years", "10 (M)", "10–11", "140"],
      ["12 years", "12 (L)", "12–13", "152"],
      ["14 years", "14 (XL)", "13–14", "164"],
    ],
  },
};

// ---- Rings ----
// US: inner diameter = 11.63 mm + 0.8128 mm per size (0.032 in steps).
// EU (ISO 8653): inner circumference in mm.
// UK: letter A = 37.8 mm circumference, +1.25 mm per full letter (half sizes in between).
// JP: about 13 mm diameter at size 1, +1/3 mm per size (charts vary by maker).

export type RingSystem = "US" | "UK" | "EU" | "JP" | "diameter" | "circumference";
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** UK letter to a number: "N" -> 13, "N½" or "N 1/2" -> 13.5. Returns NaN if not a letter size. */
export function ukToIndex(s: string): number {
  const m = s.trim().toUpperCase().match(/^([A-Z])\s*(½|1\/2|\.5)?$/);
  if (!m) return NaN;
  return LETTERS.indexOf(m[1]) + (m[2] ? 0.5 : 0);
}

export function ukLabel(index: number): string {
  const i = Math.round(index * 2) / 2;
  if (i < 0 || i > 25) return "—";
  return LETTERS[Math.floor(i)] + (i % 1 ? "½" : "");
}

/** Any ring size to inner diameter in mm. UK takes its letter index (see ukToIndex). */
export function ringDiameter(system: RingSystem, value: number): number {
  switch (system) {
    case "US":
      return 11.63 + 0.8128 * value;
    case "EU":
    case "circumference":
      return value / Math.PI;
    case "UK":
      return (37.8 + 1.25 * value) / Math.PI;
    case "JP":
      return 13 + (value - 1) / 3;
    case "diameter":
      return value;
  }
}

export function ringSizes(diameterMm: number) {
  const circ = diameterMm * Math.PI;
  return {
    diameter: diameterMm,
    circumference: circ,
    us: Math.round(((diameterMm - 11.63) / 0.8128) * 4) / 4,
    uk: ukLabel((circ - 37.8) / 1.25),
    eu: Math.round(circ * 10) / 10,
    jp: Math.round((diameterMm - 13) * 3 + 1),
  };
}
