// Tip and bill split maths in integer minor units (paisa, cents, fils) so shares
// always add back exactly to the total.
//   tip = base x rate, total = bill + tip, share = total / people (largest remainder).

export type Rounding = "none" | "total10" | "total50" | "total100" | "shareUp";

export type TipInput = {
  /** Bill as printed, in major units (tax or service charge already included). */
  bill: number;
  /** "percent" uses tipPercent; "fixed" uses tipFixed (major units). */
  tipMode: "percent" | "fixed";
  tipPercent: number;
  tipFixed: number;
  /** Tax or service charge already on the bill, in percent. */
  taxPercent: number;
  /** Work the tip out on the amount before tax or service charge. */
  tipOnPreTax: boolean;
  people: number;
  rounding: Rounding;
  /** Minor units per major unit (100 for most currencies, 1 for yen). */
  minor?: number;
};

export type TipResult = {
  /** All amounts in minor units. */
  bill: number;
  preTax: number;
  tax: number;
  tipBase: number;
  tip: number;
  total: number;
  /** Total after rounding (equals total when rounding is "none"). */
  roundedTotal: number;
  /** Extra created by rounding. */
  roundingExtra: number;
  /** Exact share of each person, before rounding, length = people. */
  shares: number[];
  /** Share of each person after rounding. */
  roundedShares: number[];
  /** Minor units that did not divide evenly and went to the first person. */
  leftover: number;
  effectiveTipPercent: number;
};

export const MAX_BILL = 10_000_000;
export const MAX_PEOPLE = 50;

/**
 * Splits `total` minor units into `n` shares that add back exactly to the total.
 * The remainder goes to the first person, as the tool explains to the user.
 */
export function splitEvenly(total: number, n: number): { shares: number[]; leftover: number } {
  const people = Math.max(1, Math.floor(n));
  const base = Math.floor(total / people);
  const leftover = total - base * people;
  const shares = Array.from({ length: people }, (_, i) => base + (i === 0 ? leftover : 0));
  return { shares, leftover };
}

/**
 * Largest remainder allocation: splits `total` in proportion to `weights` so the parts
 * are whole minor units and sum exactly to `total`. Ties go to the earlier person.
 */
export function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + Math.max(0, b), 0);
  if (!weights.length) return [];
  if (sum <= 0) return splitEvenly(total, weights.length).shares;
  const exact = weights.map((w) => (Math.max(0, w) / sum) * total);
  const parts = exact.map(Math.floor);
  let left = total - parts.reduce((a, b) => a + b, 0);
  const order = exact.map((e, i) => ({ i, r: e - Math.floor(e) })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--) parts[order[k].i]++;
  return parts;
}

const roundUpTo = (v: number, step: number) => Math.ceil(v / step) * step;

export function toMinor(major: number, minor = 100): number {
  return Math.round(major * minor);
}

export function computeTip(input: TipInput): TipResult {
  const minor = input.minor ?? 100;
  const people = Math.min(MAX_PEOPLE, Math.max(1, Math.floor(input.people) || 1));
  const bill = toMinor(Math.min(MAX_BILL, Math.max(0, input.bill)), minor);
  const taxRate = Math.max(0, input.taxPercent) / 100;
  const preTax = Math.round(bill / (1 + taxRate));
  const tax = bill - preTax;
  const tipBase = input.tipOnPreTax ? preTax : bill;
  const tip =
    input.tipMode === "fixed"
      ? toMinor(Math.max(0, input.tipFixed), minor)
      : Math.round(tipBase * (Math.min(100, Math.max(0, input.tipPercent)) / 100));
  const total = bill + tip;

  const even = splitEvenly(total, people);
  let roundedTotal = total;
  let roundedShares = even.shares;
  const step = { total10: 10, total50: 50, total100: 100 }[input.rounding as "total10"];
  if (step && total > 0) {
    roundedTotal = roundUpTo(total, step * minor);
    roundedShares = splitEvenly(roundedTotal, people).shares;
  } else if (input.rounding === "shareUp" && total > 0) {
    roundedShares = even.shares.map((s) => roundUpTo(s, minor));
    roundedTotal = roundedShares.reduce((a, b) => a + b, 0);
  }

  return {
    bill,
    preTax,
    tax,
    tipBase,
    tip,
    total,
    roundedTotal,
    roundingExtra: roundedTotal - total,
    shares: even.shares,
    roundedShares,
    leftover: even.leftover,
    effectiveTipPercent: bill > 0 ? (tip / bill) * 100 : 0,
  };
}

export type Diner = { name: string; /** What this person ordered, major units, before tax. */ ordered: number };

export type UnevenInput = {
  diners: Diner[];
  /** Items shared by everyone, split equally, major units, before tax. */
  shared: number;
  taxPercent: number;
  tipPercent: number;
  /** Tip on the amount before tax (true) or after. */
  tipOnPreTax: boolean;
  minor?: number;
};

export type UnevenRow = { name: string; food: number; tax: number; tip: number; total: number };

/**
 * Uneven split: shared items split equally, then tax and tip allocated pro rata to each
 * person's food, all with largest-remainder rounding so the rows add up to the bill.
 */
export function computeUneven(input: UnevenInput): { rows: UnevenRow[]; food: number; tax: number; tip: number; total: number } {
  const minor = input.minor ?? 100;
  const n = input.diners.length;
  if (!n) return { rows: [], food: 0, tax: 0, tip: 0, total: 0 };
  const sharedParts = splitEvenly(toMinor(Math.max(0, input.shared), minor), n).shares;
  const food = input.diners.map((d, i) => toMinor(Math.max(0, d.ordered), minor) + sharedParts[i]);
  const foodTotal = food.reduce((a, b) => a + b, 0);
  const taxTotal = Math.round(foodTotal * (Math.max(0, input.taxPercent) / 100));
  const tipBase = input.tipOnPreTax ? foodTotal : foodTotal + taxTotal;
  const tipTotal = Math.round(tipBase * (Math.min(100, Math.max(0, input.tipPercent)) / 100));
  const taxes = allocate(taxTotal, food);
  const tips = allocate(tipTotal, food);
  const rows = input.diners.map((d, i) => ({
    name: d.name.trim() || `Person ${i + 1}`,
    food: food[i],
    tax: taxes[i],
    tip: tips[i],
    total: food[i] + taxes[i] + tips[i],
  }));
  return { rows, food: foodTotal, tax: taxTotal, tip: tipTotal, total: foodTotal + taxTotal + tipTotal };
}

/** "Who paid" settlement: everyone else owes the payer their own share. */
export function settle(rows: { name: string; total: number }[], payerIndex: number): { from: string; to: string; amount: number }[] {
  const payer = rows[payerIndex];
  if (!payer) return [];
  return rows.filter((_, i) => i !== payerIndex && rows[i].total > 0).map((r) => ({ from: r.name, to: payer.name, amount: r.total }));
}

const URDU_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const DEVANAGARI_DIGITS = "०१२३४५६७८९";

/** Replaces Urdu, Arabic-Indic and Devanagari digits and separators with ASCII. */
export function normaliseDigits(raw: string): string {
  let out = "";
  for (const ch of raw) {
    const i = Math.max(URDU_DIGITS.indexOf(ch), ARABIC_DIGITS.indexOf(ch), DEVANAGARI_DIGITS.indexOf(ch));
    if (i >= 0) out += String(i);
    else if (ch === "٫") out += ".";
    else if (ch === "٬" || ch === "،") out += ",";
    else out += ch;
  }
  return out;
}

/**
 * Parses a typed amount in the user's style: "4,500", "4500.5", "4.500,50", "4 500,50",
 * "12,4" (decimal comma), Urdu or Arabic digits. `decimalComma` says what a lone
 * separator means when it is ambiguous ("1.234" or "1,234"). Returns NaN when not a number.
 */
export function parseAmount(raw: string, decimalComma = false): number {
  let s = normaliseDigits(raw).trim().replace(/[\s  ']/g, "").replace(/^[^\d.,-]+|[^\d.,]+$/g, "");
  if (!s || s === "-") return NaN;
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  if (lastDot >= 0 && lastComma >= 0) {
    const dec = lastDot > lastComma ? "." : ",";
    const group = dec === "." ? "," : ".";
    s = s.split(group).join("").replace(dec, ".");
  } else if (lastComma >= 0 || lastDot >= 0) {
    const sep = lastComma >= 0 ? "," : ".";
    const parts = s.split(sep);
    const tail = parts[parts.length - 1];
    // "4,500" or "1.234.567": groups of exactly three digits after a separator are thousands.
    const looksGrouped = parts.length > 2 || (tail.length === 3 && (sep === "," ? !decimalComma : decimalComma));
    s = looksGrouped ? parts.join("") : parts.join(".");
  }
  if (!/^-?\d*\.?\d+$/.test(s) && !/^-?\d+\.$/.test(s)) return NaN;
  return Number(s);
}
