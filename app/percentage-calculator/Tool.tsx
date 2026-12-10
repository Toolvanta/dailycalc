"use client";

import { useMemo, useState } from "react";
import { formatNumber as fmt, valid } from "#shared/core";
import { CopyButton, DataTable, Field, ShareLinkButton, useUrlState } from "#shared/ui";
import {
  decimalToFraction,
  decreaseBy,
  gradePercent,
  increaseBy,
  marginAndMarkup,
  percentagePoints,
  percentChange,
  percentDifference,
  percentOf,
  reversePercent,
  shareOfTotal,
  successiveDiscounts,
  whatPercent,
} from "../../lib/unitdesk/calc-suite/percent";

const n = (s: string) => (s.trim() === "" ? NaN : Number(s));

export function Tool() {
  const [url, setUrl] = useUrlState({
    p1x: "15",
    p1y: "200",
    p2x: "30",
    p2y: "200",
    c1: "80",
    c2: "100",
    idv: "200",
    idp: "18",
    iddir: "inc",
    rvf: "220",
    rvp: "10",
    rvdir: "increase",
    da: "90",
    db: "110",
    pp1: "10",
    pp2: "15",
    sp: "1000",
    sd1: "20",
    sd2: "10",
    sd3: "0",
    mc: "100",
    ms: "150",
    go: "425",
    gt: "500",
  });

  const [shareText, setShareText] = useState("Rent: 45000\nGroceries: 22000\nUtilities: 8000\nSavings: 25000");
  const [convVal, setConvVal] = useState("25");
  const [convKind, setConvKind] = useState<"percent" | "decimal">("percent");

  const setField = (k: keyof typeof url, value: string) => setUrl({ [k]: value });

  // 1. X% of Y
  const p1x = n(url.p1x);
  const p1y = n(url.p1y);
  const p1 = valid(p1x, p1y) ? percentOf(p1x, p1y) : NaN;

  // 2. X is what % of Y
  const p2x = n(url.p2x);
  const p2y = n(url.p2y);
  const p2 = valid(p2x, p2y) ? whatPercent(p2x, p2y) : NaN;

  // 3. % change
  const c1 = n(url.c1);
  const c2 = n(url.c2);
  const ch = valid(c1, c2) ? percentChange(c1, c2) : NaN;

  // 4. Increase/decrease
  const idv = n(url.idv);
  const idp = n(url.idp);
  const idOut = valid(idv, idp)
    ? url.iddir === "dec"
      ? decreaseBy(idv, idp)
      : increaseBy(idv, idp)
    : NaN;

  // 5. Reverse %
  const rvf = n(url.rvf);
  const rvp = n(url.rvp);
  const rvDir = url.rvdir === "decrease" ? "decrease" : "increase";
  const rvOut = valid(rvf, rvp) ? reversePercent(rvf, rvp, rvDir) : NaN;

  // 6. % difference
  const da = n(url.da);
  const db = n(url.db);
  const diffOut = valid(da, db) ? percentDifference(da, db) : NaN;

  // 7. Percentage points
  const pp1 = n(url.pp1);
  const pp2 = n(url.pp2);
  const ppOut = valid(pp1, pp2) ? percentagePoints(pp1, pp2) : null;

  // 8. Successive discounts
  const sp = n(url.sp);
  const sd1 = n(url.sd1);
  const sd2 = n(url.sd2);
  const sd3 = n(url.sd3);
  const discOut = valid(sp, sd1, sd2)
    ? successiveDiscounts(sp, [sd1, sd2, ...(Number.isFinite(sd3) && sd3 !== 0 ? [sd3] : [])])
    : null;

  // 9. Margin vs Markup
  const mc = n(url.mc);
  const ms = n(url.ms);
  const mmOut = valid(mc, ms) ? marginAndMarkup(mc, ms) : null;

  // 10. Grade %
  const go = n(url.go);
  const gt = n(url.gt);
  const gradeOut = valid(go, gt) ? gradePercent(go, gt) : null;

  // 11. Share of total
  const shareOut = useMemo(() => {
    const lines = shareText
      .split(/[\n,]+/)
      .map((l) => l.trim())
      .filter(Boolean);
    const items: { label: string; value: number }[] = [];
    lines.forEach((line, idx) => {
      const m = /^(.+?):\s*([+-]?\d*\.?\d+)$/.exec(line);
      if (m) {
        items.push({ label: m[1].trim(), value: Number(m[2]) });
      } else {
        const val = Number(line);
        if (Number.isFinite(val)) items.push({ label: `Item ${idx + 1}`, value: val });
      }
    });
    return shareOfTotal(items);
  }, [shareText]);

  // 12. Converter
  const convNum = n(convVal);
  const convDecimal = Number.isFinite(convNum) ? (convKind === "percent" ? convNum / 100 : convNum) : NaN;
  const convPercent = Number.isFinite(convDecimal) ? convDecimal * 100 : NaN;

  return (
    <div className="cs-stack">
      <div className="cs-between">
        <span className="tk-muted">Every percentage calculator visible at once — formulas and working shown live.</span>
        <ShareLinkButton />
      </div>

      <div className="cs-pct-grid">
        {/* 1. X% of Y */}
        <section className="cs-pct-card" aria-labelledby="pct-1">
          <div className="cs-between">
            <h2 id="pct-1">1. X% of Y</h2>
            {Number.isFinite(p1) && <CopyButton text={fmt(p1, 6)} />}
          </div>
          <div className="cs-sentence">
            <span>What is</span>
            <input
              aria-label="X percent"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.p1x}
              onChange={(e) => setField("p1x", e.target.value)}
            />
            <span>% of</span>
            <input
              aria-label="Y value"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.p1y}
              onChange={(e) => setField("p1y", e.target.value)}
            />
            <span>?</span>
          </div>
          <div className="cs-big-answer" aria-live="polite">
            {Number.isFinite(p1) ? `= ${fmt(p1, 6)}` : "Enter valid numbers"}
          </div>
          <div className="cs-pct-bar" aria-hidden="true">
            <div
              className="cs-pct-bar-fill"
              style={{ width: `${Number.isFinite(p1x) ? Math.max(0, Math.min(100, p1x)) : 0}%` }}
            />
          </div>
          <div className="cs-formula-line">
            Formula: (X ÷ 100) × Y · Working: ({url.p1x} ÷ 100) × {url.p1y} = {Number.isFinite(p1) ? fmt(p1, 6) : "—"}
          </div>
        </section>

        {/* 2. X is what % of Y */}
        <section className="cs-pct-card" aria-labelledby="pct-2">
          <div className="cs-between">
            <h2 id="pct-2">2. X is what % of Y?</h2>
            {Number.isFinite(p2) && <CopyButton text={`${fmt(p2, 6)}%`} />}
          </div>
          <div className="cs-sentence">
            <input
              aria-label="Part X"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.p2x}
              onChange={(e) => setField("p2x", e.target.value)}
            />
            <span>is what % of</span>
            <input
              aria-label="Whole Y"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.p2y}
              onChange={(e) => setField("p2y", e.target.value)}
            />
            <span>?</span>
          </div>
          <div className="cs-big-answer" aria-live="polite">
            {Number.isFinite(p2) ? `= ${fmt(p2, 6)}%` : p2y === 0 ? "Undefined (Y cannot be 0)" : "Enter valid numbers"}
          </div>
          <div className="cs-pct-bar" aria-hidden="true">
            <div
              className="cs-pct-bar-fill"
              style={{ width: `${Number.isFinite(p2) ? Math.max(0, Math.min(100, p2)) : 0}%` }}
            />
          </div>
          <div className="cs-formula-line">
            Formula: (X ÷ Y) × 100 · Working: ({url.p2x} ÷ {url.p2y}) × 100 = {Number.isFinite(p2) ? `${fmt(p2, 6)}%` : "—"}
          </div>
        </section>

        {/* 3. Percentage change */}
        <section className="cs-pct-card" aria-labelledby="pct-3">
          <div className="cs-between">
            <h2 id="pct-3">3. Percentage Change</h2>
            {Number.isFinite(ch) && <CopyButton text={`${ch >= 0 ? "+" : ""}${fmt(ch, 6)}%`} />}
          </div>
          <div className="cs-sentence">
            <span>From</span>
            <input
              aria-label="From value"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.c1}
              onChange={(e) => setField("c1", e.target.value)}
            />
            <span>to</span>
            <input
              aria-label="To value"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.c2}
              onChange={(e) => setField("c2", e.target.value)}
            />
          </div>
          <div className="cs-big-answer" aria-live="polite">
            {Number.isFinite(ch)
              ? `${ch >= 0 ? "+" : ""}${fmt(ch, 6)}% (${ch >= 0 ? "increase" : "decrease"} of ${fmt(Math.abs(c2 - c1), 6)})`
              : c1 === 0
                ? "Undefined (cannot compare to 0)"
                : "Enter valid numbers"}
          </div>
          <div className="cs-formula-line">
            Formula: ((To − From) ÷ |From|) × 100 · Working: ({url.c2} − {url.c1}) ÷ |{url.c1}| × 100
          </div>
        </section>

        {/* 4. Increase / Decrease by X% */}
        <section className="cs-pct-card" aria-labelledby="pct-4">
          <div className="cs-between">
            <h2 id="pct-4">4. Increase or Decrease by %</h2>
            {Number.isFinite(idOut) && <CopyButton text={fmt(idOut, 6)} />}
          </div>
          <div className="cs-sentence">
            <input
              aria-label="Starting value"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.idv}
              onChange={(e) => setField("idv", e.target.value)}
            />
            <select
              aria-label="Increase or decrease"
              className="cs-fn-select"
              value={url.iddir}
              onChange={(e) => setField("iddir", e.target.value)}
            >
              <option value="inc">increased by</option>
              <option value="dec">decreased by</option>
            </select>
            <input
              aria-label="Percentage change"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.idp}
              onChange={(e) => setField("idp", e.target.value)}
            />
            <span>%</span>
          </div>
          <div className="cs-big-answer" aria-live="polite">
            {Number.isFinite(idOut)
              ? `= ${fmt(idOut, 6)} (Δ = ${fmt(Math.abs(idOut - idv), 6)})`
              : "Enter valid numbers"}
          </div>
          <div className="cs-formula-line">
            Formula: Y × (1 {url.iddir === "dec" ? "−" : "+"} X ÷ 100) · Working: {url.idv} × (1 {url.iddir === "dec" ? "−" : "+"}{" "}
            {url.idp} ÷ 100)
          </div>
        </section>

        {/* 5. Reverse percentage */}
        <section className="cs-pct-card" aria-labelledby="pct-5">
          <div className="cs-between">
            <h2 id="pct-5">5. Reverse Percentage (Original Value)</h2>
            {Number.isFinite(rvOut) && <CopyButton text={fmt(rvOut, 6)} />}
          </div>
          <div className="cs-sentence">
            <input
              aria-label="Final value"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.rvf}
              onChange={(e) => setField("rvf", e.target.value)}
            />
            <span>is after</span>
            <input
              aria-label="Percentage rate"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.rvp}
              onChange={(e) => setField("rvp", e.target.value)}
            />
            <span>%</span>
            <select
              aria-label="Reverse direction"
              className="cs-fn-select"
              value={rvDir}
              onChange={(e) => setField("rvdir", e.target.value)}
            >
              <option value="increase">increase</option>
              <option value="decrease">decrease</option>
            </select>
          </div>
          <div className="cs-big-answer" aria-live="polite">
            {Number.isFinite(rvOut)
              ? `Original = ${fmt(rvOut, 6)}`
              : rvDir === "decrease" && rvp === 100
                ? "Undefined (100% decrease gives 0)"
                : "Undefined for these numbers"}
          </div>
          <div className="cs-formula-line">
            Formula: Final ÷ (1 {rvDir === "decrease" ? "−" : "+"} X ÷ 100) · Working: {url.rvf} ÷ (1{" "}
            {rvDir === "decrease" ? "−" : "+"} {url.rvp} ÷ 100)
          </div>
        </section>

        {/* 6. Percentage difference */}
        <section className="cs-pct-card" aria-labelledby="pct-6">
          <div className="cs-between">
            <h2 id="pct-6">6. Percentage Difference</h2>
            {Number.isFinite(diffOut) && <CopyButton text={`${fmt(diffOut, 6)}%`} />}
          </div>
          <div className="cs-sentence">
            <span>Between</span>
            <input
              aria-label="Value A"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.da}
              onChange={(e) => setField("da", e.target.value)}
            />
            <span>and</span>
            <input
              aria-label="Value B"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.db}
              onChange={(e) => setField("db", e.target.value)}
            />
          </div>
          <div className="cs-big-answer" aria-live="polite">
            {Number.isFinite(diffOut) ? `= ${fmt(diffOut, 6)}%` : "Undefined when average is 0"}
          </div>
          <div className="cs-formula-line">
            Formula: |A − B| ÷ |(A + B) ÷ 2| × 100 · Order does not matter.
          </div>
        </section>

        {/* 7. Percentage points vs Percent change */}
        <section className="cs-pct-card" aria-labelledby="pct-7">
          <div className="cs-between">
            <h2 id="pct-7">7. Percentage Points vs. Relative %</h2>
            {ppOut && <CopyButton text={`${ppOut.points >= 0 ? "+" : ""}${fmt(ppOut.points, 4)} pp`} />}
          </div>
          <div className="cs-sentence">
            <span>Rate shifts from</span>
            <input
              aria-label="Initial percentage"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.pp1}
              onChange={(e) => setField("pp1", e.target.value)}
            />
            <span>% to</span>
            <input
              aria-label="New percentage"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.pp2}
              onChange={(e) => setField("pp2", e.target.value)}
            />
            <span>%</span>
          </div>
          <div className="cs-big-answer" aria-live="polite">
            {ppOut
              ? `${ppOut.points >= 0 ? "+" : ""}${fmt(ppOut.points, 4)} pp (${
                  Number.isFinite(ppOut.relativeChange)
                    ? `${ppOut.relativeChange >= 0 ? "+" : ""}${fmt(ppOut.relativeChange, 4)}% relative`
                    : "relative % undefined"
                })`
              : "Enter valid percentages"}
          </div>
          <div className="cs-formula-line">
            Points = p₂ − p₁ · Relative change = (p₂ − p₁) ÷ |p₁| × 100
          </div>
        </section>

        {/* 8. Successive discounts */}
        <section className="cs-pct-card" aria-labelledby="pct-8">
          <div className="cs-between">
            <h2 id="pct-8">8. Successive Discounts</h2>
            {discOut && <CopyButton text={fmt(discOut.finalPrice, 4)} />}
          </div>
          <div className="cs-sentence">
            <span>Price</span>
            <input
              aria-label="Original price"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.sp}
              onChange={(e) => setField("sp", e.target.value)}
            />
            <span>off</span>
            <input
              aria-label="First discount percent"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.sd1}
              onChange={(e) => setField("sd1", e.target.value)}
            />
            <span>% +</span>
            <input
              aria-label="Second discount percent"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.sd2}
              onChange={(e) => setField("sd2", e.target.value)}
            />
            <span>% +</span>
            <input
              aria-label="Third optional discount percent"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.sd3}
              onChange={(e) => setField("sd3", e.target.value)}
            />
            <span>%</span>
          </div>
          <div className="cs-big-answer" aria-live="polite">
            {discOut
              ? `Final = ${fmt(discOut.finalPrice, 4)} (Effective ${fmt(discOut.effectivePercent, 4)}% off)`
              : "Enter price and discounts"}
          </div>
          <div className="cs-formula-line">
            {discOut
              ? `Total saved: ${fmt(discOut.totalSaved, 4)} · Step prices: ${discOut.steps.map((s) => fmt(s.after, 2)).join(" → ")}`
              : "Sequential discounts multiply: P × (1 − d₁) × (1 − d₂)"}
          </div>
        </section>

        {/* 9. Margin vs Markup */}
        <section className="cs-pct-card" aria-labelledby="pct-9">
          <div className="cs-between">
            <h2 id="pct-9">9. Profit Margin vs. Markup</h2>
            {mmOut && Number.isFinite(mmOut.marginPct) && <CopyButton text={`${fmt(mmOut.marginPct, 4)}%`} />}
          </div>
          <div className="cs-sentence">
            <span>Cost</span>
            <input
              aria-label="Cost price"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.mc}
              onChange={(e) => setField("mc", e.target.value)}
            />
            <span>Price</span>
            <input
              aria-label="Selling price"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.ms}
              onChange={(e) => setField("ms", e.target.value)}
            />
          </div>
          <div className="cs-big-answer" aria-live="polite">
            {mmOut
              ? `Margin: ${fmt(mmOut.marginPct, 4)}% · Markup: ${fmt(mmOut.markupPct, 4)}%`
              : "Enter cost and selling price"}
          </div>
          <div className="cs-formula-line">
            {mmOut
              ? `Profit = ${fmt(mmOut.profit, 4)} · Margin = Profit ÷ Price · Markup = Profit ÷ Cost`
              : "Margin divides profit by revenue; markup divides profit by cost."}
          </div>
        </section>

        {/* 10. Grade percentage */}
        <section className="cs-pct-card" aria-labelledby="pct-10">
          <div className="cs-between">
            <h2 id="pct-10">10. Grade &amp; Marks Percentage</h2>
            {gradeOut && Number.isFinite(gradeOut.percent) && <CopyButton text={`${fmt(gradeOut.percent, 2)}%`} />}
          </div>
          <div className="cs-sentence">
            <input
              aria-label="Marks obtained"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.go}
              onChange={(e) => setField("go", e.target.value)}
            />
            <span>marks out of</span>
            <input
              aria-label="Total marks"
              type="number"
              step="any"
              className="cs-inline-input"
              value={url.gt}
              onChange={(e) => setField("gt", e.target.value)}
            />
          </div>
          <div className="cs-big-answer" aria-live="polite">
            {gradeOut && Number.isFinite(gradeOut.percent)
              ? `${fmt(gradeOut.percent, 2)}% (Grade ${gradeOut.letter})`
              : "Total marks must be > 0"}
          </div>
          <div className="cs-formula-line">
            Formula: (Obtained ÷ Total) × 100 · Working: ({url.go} ÷ {url.gt}) × 100
          </div>
        </section>
      </div>

      {/* Converter Row */}
      <section className="cs-panel">
        <h3>Fraction ↔ Decimal ↔ Percent Quick Converter</h3>
        <div className="cs-sentence">
          <input
            aria-label="Value to convert"
            type="number"
            step="any"
            className="cs-inline-input"
            value={convVal}
            onChange={(e) => setConvVal(e.target.value)}
          />
          <select
            aria-label="Input type"
            className="cs-fn-select"
            value={convKind}
            onChange={(e) => setConvKind(e.target.value as "percent" | "decimal")}
          >
            <option value="percent">Percent (%)</option>
            <option value="decimal">Decimal</option>
          </select>
          <span className="cs-mono">
            {Number.isFinite(convDecimal)
              ? `= ${fmt(convPercent, 6)}% = ${fmt(convDecimal, 8)} = ${decimalToFraction(convDecimal)}`
              : "Enter a number"}
          </span>
        </div>
      </section>

      {/* Share of total breakdown */}
      <section className="cs-panel cs-stack">
        <h3>11. Percentage of Total (Share Breakdown)</h3>
        <Field
          label="Values (one per line or comma-separated, optional Label: Value)"
          hint="Example: Rent: 45000, Groceries: 22000, Utilities: 8000"
        >
          <textarea rows={4} value={shareText} onChange={(e) => setShareText(e.target.value)} />
        </Field>
        {shareOut.rows.length > 0 && (
          <DataTable
            columns={["Item", "Value", "Share (%)"]}
            rows={[
              ...shareOut.rows.map((r) => [r.label, fmt(r.value, 4), `${fmt(r.sharePct, 2)}%`]),
              ["Total", fmt(shareOut.total, 4), "100%"],
            ]}
            csvName="percentage-shares.csv"
          />
        )}
      </section>
    </div>
  );
}
