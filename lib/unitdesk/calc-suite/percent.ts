// Every common percentage question. NaN means "not defined" (e.g. dividing by zero).

/** X% of Y */
export const percentOf = (x: number, y: number) => (x / 100) * y;

/** X is what % of Y */
export const whatPercent = (x: number, y: number) => (y === 0 ? NaN : (x / y) * 100);

/** % change from A to B (negative = decrease). Uses |A| in denominator for negative bases. */
export const percentChange = (from: number, to: number) => (from === 0 ? NaN : ((to - from) / Math.abs(from)) * 100);

/** Y increased by X% */
export const increaseBy = (y: number, x: number) => y * (1 + x / 100);

/** Y decreased by X% */
export const decreaseBy = (y: number, x: number) => y * (1 - x / 100);

/** Reverse percentage: the original value before an X% increase (or decrease) gave `final`. */
export function reversePercent(final: number, x: number, dir: "increase" | "decrease"): number {
  const factor = dir === "increase" ? 1 + x / 100 : 1 - x / 100;
  return factor === 0 ? NaN : final / factor;
}

/** % difference between two values (relative to their average). */
export const percentDifference = (a: number, b: number) =>
  a + b === 0 ? NaN : (Math.abs(a - b) / Math.abs((a + b) / 2)) * 100;

/** Percentage points vs relative percentage change between two percentages. */
export function percentagePoints(fromPct: number, toPct: number): {
  points: number;
  relativeChange: number;
} {
  return {
    points: toPct - fromPct,
    relativeChange: fromPct === 0 ? NaN : ((toPct - fromPct) / Math.abs(fromPct)) * 100,
  };
}

/** Successive discounts applied sequentially on original price. */
export function successiveDiscounts(
  price: number,
  discounts: number[],
): {
  finalPrice: number;
  totalSaved: number;
  effectivePercent: number;
  steps: { discount: number; saved: number; after: number }[];
} {
  let current = price;
  const steps: { discount: number; saved: number; after: number }[] = [];
  for (const d of discounts) {
    if (!Number.isFinite(d)) continue;
    const saved = current * (d / 100);
    current -= saved;
    steps.push({ discount: d, saved, after: current });
  }
  const totalSaved = price - current;
  const effectivePercent = price === 0 ? NaN : (totalSaved / price) * 100;
  return { finalPrice: current, totalSaved, effectivePercent, steps };
}

/** Profit margin (profit / selling price) vs markup (profit / cost). */
export function marginAndMarkup(
  cost: number,
  sellingPrice: number,
): {
  profit: number;
  marginPct: number;
  markupPct: number;
} {
  const profit = sellingPrice - cost;
  return {
    profit,
    marginPct: sellingPrice === 0 ? NaN : (profit / sellingPrice) * 100,
    markupPct: cost === 0 ? NaN : (profit / cost) * 100,
  };
}

/** Share of total for a list of labeled values. */
export function shareOfTotal(items: { label: string; value: number }[]): {
  total: number;
  rows: { label: string; value: number; sharePct: number }[];
} {
  const total = items.reduce((acc, item) => acc + item.value, 0);
  const rows = items.map((item) => ({
    label: item.label,
    value: item.value,
    sharePct: total === 0 ? NaN : (item.value / total) * 100,
  }));
  return { total, rows };
}

/** Grade percentage and standard letter grade. */
export function gradePercent(obtained: number, total: number): { percent: number; letter: string } {
  if (total <= 0) return { percent: NaN, letter: "—" };
  const percent = (obtained / total) * 100;
  let letter = "F";
  if (percent >= 90) letter = "A+";
  else if (percent >= 85) letter = "A";
  else if (percent >= 80) letter = "A−";
  else if (percent >= 75) letter = "B+";
  else if (percent >= 70) letter = "B";
  else if (percent >= 65) letter = "C+";
  else if (percent >= 60) letter = "C";
  else if (percent >= 50) letter = "D";
  return { percent, letter };
}

/** Converts a decimal to a reduced fraction string via continued fractions (max denominator 1000). */
export function decimalToFraction(value: number, maxDen = 1000): string {
  if (!Number.isFinite(value)) return "—";
  if (Number.isInteger(value)) return `${value}/1`;
  const sign = value < 0 ? "-" : "";
  const x = Math.abs(value);
  let h1 = 1;
  let h0 = 0;
  let k1 = 0;
  let k0 = 1;
  let b = x;
  for (let i = 0; i < 24; i++) {
    const a = Math.floor(b);
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;
    if (k2 > maxDen) break;
    h0 = h1;
    h1 = h2;
    k0 = k1;
    k1 = k2;
    if (Math.abs(x - h1 / k1) < 1e-9) break;
    const rem = b - a;
    if (rem < 1e-12) break;
    b = 1 / rem;
  }
  return `${sign}${h1}/${k1}`;
}
