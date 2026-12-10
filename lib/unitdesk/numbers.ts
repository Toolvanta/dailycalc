// Lakh/crore (South Asian) and million/billion (international) number formats and words.

export const scales = [
  { id: "one", name: "Ones", value: 1 },
  { id: "thousand", name: "Thousand", value: 1e3 },
  { id: "lakh", name: "Lakh", value: 1e5 },
  { id: "million", name: "Million", value: 1e6 },
  { id: "crore", name: "Crore", value: 1e7 },
  { id: "arab", name: "Arab (100 crore)", value: 1e9 },
  { id: "billion", name: "Billion", value: 1e9 },
  { id: "kharab", name: "Kharab (100 arab)", value: 1e11 },
  { id: "trillion", name: "Trillion", value: 1e12 },
];

/** Biggest whole number we can format exactly. */
export const MAX = Number.MAX_SAFE_INTEGER;

function split(n: number, decimals: number) {
  const [int, frac] = Math.abs(n).toFixed(decimals).split(".");
  const dec = frac && /[1-9]/.test(frac) ? "." + frac.replace(/0+$/, "") : "";
  return { sign: n < 0 ? "-" : "", int, dec };
}

/** 123456789 -> "12,34,56,789" */
export function formatIndian(n: number, decimals = 2): string {
  const { sign, int, dec } = split(n, decimals);
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ",");
  return sign + (rest ? `${rest},${last3}` : last3) + dec;
}

/** 123456789 -> "123,456,789" */
export function formatInternational(n: number, decimals = 2): string {
  const { sign, int, dec } = split(n, decimals);
  return sign + int.replace(/\B(?=(\d{3})+$)/g, ",") + dec;
}

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function below1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const tens = r < 20 ? ONES[r] : TENS[Math.floor(r / 10)] + (r % 10 ? "-" + ONES[r % 10] : "");
  return [h ? `${ONES[h]} hundred` : "", tens].filter(Boolean).join(" ");
}

function words(n: number, units: [number, string][]): string {
  const parts: string[] = [];
  for (const [size, name] of units) {
    if (n >= size) {
      const count = Math.floor(n / size);
      parts.push(`${count >= 1000 ? words(count, units) : below1000(count)} ${name}`);
      n -= count * size;
    }
  }
  if (n > 0) parts.push(below1000(n));
  return parts.join(" ");
}

/** Whole-number part in words, South Asian style: "twelve crore thirty-four lakh ..." */
export function indianWords(n: number): string {
  const i = Math.trunc(Math.abs(n));
  if (i === 0) return "zero";
  return (n < 0 ? "minus " : "") + words(i, [[1e11, "kharab"], [1e9, "arab"], [1e7, "crore"], [1e5, "lakh"], [1e3, "thousand"]]);
}

/** Whole-number part in words, international style: "one hundred twenty-three million ..." */
export function internationalWords(n: number): string {
  const i = Math.trunc(Math.abs(n));
  if (i === 0) return "zero";
  return (n < 0 ? "minus " : "") + words(i, [[1e12, "trillion"], [1e9, "billion"], [1e6, "million"], [1e3, "thousand"]]);
}

/** 123456789 -> "12.35 crore" (largest unit that fits). */
export function shortIndian(n: number): string {
  return short(n, [[1e11, "kharab"], [1e9, "arab"], [1e7, "crore"], [1e5, "lakh"], [1e3, "thousand"]]);
}

/** 123456789 -> "123.46 million" */
export function shortInternational(n: number): string {
  return short(n, [[1e12, "trillion"], [1e9, "billion"], [1e6, "million"], [1e3, "thousand"]]);
}

function short(n: number, units: [number, string][]): string {
  const a = Math.abs(n);
  const hit = units.find(([size]) => a >= size);
  if (!hit) return formatInternational(n);
  return `${(n / hit[0]).toLocaleString("en-US", { maximumFractionDigits: 2 })} ${hit[1]}`;
}
