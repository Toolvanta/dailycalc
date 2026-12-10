export type PrecisionMode = "auto" | number;

/** Formats scientific notation without trailing zeros in the mantissa (e.g. "1.00000e-7" -> "1e-7"). */
function formatScientific(n: number, sigFigs: number): string {
  const raw = n.toExponential(Math.max(0, sigFigs - 1));
  const [mantissa, exp] = raw.split("e");
  const cleanMantissa = mantissa.replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1");
  return `${cleanMantissa}e${exp}`;
}

function roundToSigFigs(n: number, sigFigs: number): number {
  if (n === 0 || !Number.isFinite(n)) return n;
  return Number(n.toPrecision(sigFigs));
}

/** Readable number with grouping commas, without trailing zeros in scientific notation. */
export function fmt(n: number, precision: PrecisionMode = "auto"): string {
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "0";
  const a = Math.abs(n);
  if (precision === "auto") {
    if (a < 1e-6 || a >= 1e15) return formatScientific(n, 6);
    return n.toLocaleString("en-US", { maximumFractionDigits: a < 1 ? 8 : 6 });
  }
  if (a < 1e-6 || a >= 1e15) return formatScientific(n, precision);
  const rounded = roundToSigFigs(n, precision);
  return rounded.toLocaleString("en-US", { maximumSignificantDigits: precision });
}

/** Plain number without grouping commas (for copy-to-clipboard and input syncing). */
export function fmtPlain(n: number, precision: PrecisionMode = "auto"): string {
  if (!Number.isFinite(n)) return "";
  if (n === 0) return "0";
  const a = Math.abs(n);
  if (precision === "auto") {
    if (a < 1e-6 || a >= 1e15) return formatScientific(n, 6);
    const maxDecimals = a < 1 ? 8 : 6;
    const fixed = Number(n.toFixed(maxDecimals));
    return String(fixed === 0 ? 0 : fixed);
  }
  if (a < 1e-6 || a >= 1e15) return formatScientific(n, precision);
  return String(roundToSigFigs(n, precision));
}
