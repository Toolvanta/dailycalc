import { test } from "node:test";
import assert from "node:assert/strict";
import { allocate, computeTip, computeUneven, parseAmount, settle, splitEvenly, type TipInput } from "./tip.ts";

const base: TipInput = {
  bill: 4500,
  tipMode: "percent",
  tipPercent: 10,
  tipFixed: 0,
  taxPercent: 0,
  tipOnPreTax: false,
  people: 4,
  rounding: "none",
};

test("default example: Rs 4,500, 10%, 4 people", () => {
  const r = computeTip(base);
  assert.equal(r.tip, 45_000); // 450.00 in paisa
  assert.equal(r.total, 495_000);
  assert.deepEqual(r.shares, [123_750, 123_750, 123_750, 123_750]); // 1,237.50 each
  assert.equal(r.leftover, 0);
});

test("shares add back exactly; leftover paisa goes to the first person", () => {
  const r = computeTip({ ...base, bill: 100, tipPercent: 0, people: 3 });
  assert.deepEqual(r.shares, [3_334, 3_333, 3_333]);
  assert.equal(r.leftover, 1);
  assert.equal(r.shares.reduce((a, b) => a + b, 0), r.total);
});

test("tip on pre-tax amount", () => {
  // 1,150 including 15% tax: pre-tax 1,000, tip 10% of 1,000 = 100
  const r = computeTip({ ...base, bill: 1150, taxPercent: 15, tipOnPreTax: true, people: 1 });
  assert.equal(r.preTax, 100_000);
  assert.equal(r.tax, 15_000);
  assert.equal(r.tip, 10_000);
  const after = computeTip({ ...base, bill: 1150, taxPercent: 15, tipOnPreTax: false, people: 1 });
  assert.equal(after.tip, 11_500);
});

test("London coffee: GBP 12.40 with 12.5% service", () => {
  const r = computeTip({ ...base, bill: 12.4, tipPercent: 12.5, people: 1 });
  assert.equal(r.tip, 155); // 1.55
  assert.equal(r.total, 1_395); // 13.95
});

test("Dubai taxi: AED 47 rounded up to the nearest 10", () => {
  const r = computeTip({ ...base, bill: 47, tipPercent: 0, people: 1, rounding: "total10" });
  assert.equal(r.roundedTotal, 5_000);
  assert.equal(r.roundingExtra, 300);
});

test("round to 50 and 100, and round each share up", () => {
  assert.equal(computeTip({ ...base, rounding: "total50" }).roundedTotal, 495_000);
  assert.equal(computeTip({ ...base, rounding: "total100" }).roundedTotal, 500_000);
  const r = computeTip({ ...base, rounding: "shareUp" });
  assert.deepEqual(r.roundedShares, [123_800, 123_800, 123_800, 123_800]);
  assert.equal(r.roundingExtra, 200);
});

test("fixed tip, zero bill, negatives and limits", () => {
  assert.equal(computeTip({ ...base, tipMode: "fixed", tipFixed: 300 }).tip, 30_000);
  const zero = computeTip({ ...base, bill: 0 });
  assert.equal(zero.total, 0);
  assert.equal(zero.roundedTotal, 0);
  assert.equal(computeTip({ ...base, bill: -50 }).bill, 0);
  assert.equal(computeTip({ ...base, people: 0 }).shares.length, 1);
  assert.equal(computeTip({ ...base, people: 500 }).shares.length, 50);
  assert.equal(computeTip({ ...base, bill: 1e12 }).bill, 1_000_000_000);
  assert.equal(computeTip({ ...base, tipPercent: 250, people: 1 }).tip, 450_000);
});

test("allocate uses largest remainder and sums exactly", () => {
  assert.deepEqual(allocate(100, [1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(allocate(10, [3, 1]), [8, 2]); // 7.5 and 2.5: tie goes to the first
  assert.deepEqual(allocate(5, [0, 0]), [3, 2]);
  assert.deepEqual(allocate(0, []), []);
  assert.deepEqual(splitEvenly(7, 2), { shares: [4, 3], leftover: 1 });
});

test("uneven split: shared starter, tax and tip pro rata", () => {
  const r = computeUneven({
    diners: [
      { name: "Ali", ordered: 1200 },
      { name: "Sara", ordered: 800 },
    ],
    shared: 400,
    taxPercent: 0,
    tipPercent: 10,
    tipOnPreTax: true,
  });
  // food: Ali 1,400, Sara 1,000; tip 240 split 140 / 100
  assert.deepEqual(
    r.rows.map((x) => x.total),
    [154_000, 110_000],
  );
  assert.equal(r.total, 264_000);
  assert.equal(r.rows.reduce((a, b) => a + b.total, 0), r.total);
  assert.deepEqual(settle(r.rows, 1), [{ from: "Ali", to: "Sara", amount: 154_000 }]);
  assert.deepEqual(computeUneven({ diners: [], shared: 0, taxPercent: 0, tipPercent: 0, tipOnPreTax: false }).rows, []);
});

test("parse amounts in local styles", () => {
  assert.equal(parseAmount("4,500"), 4500);
  assert.equal(parseAmount("4.500,50"), 4500.5);
  assert.equal(parseAmount("4 500,50"), 4500.5);
  assert.equal(parseAmount("1,234,567.89"), 1234567.89);
  assert.equal(parseAmount("12,4"), 12.4);
  assert.equal(parseAmount("12.40"), 12.4);
  assert.equal(parseAmount("1.234", true), 1234);
  assert.equal(parseAmount("1,234", true), 1.234);
  assert.equal(parseAmount("Rs 8,600"), 8600);
  assert.equal(parseAmount("۴۵۰۰"), 4500);
  assert.equal(parseAmount("٤٥٠٠٫٥"), 4500.5);
  assert.ok(Number.isNaN(parseAmount("")));
  assert.ok(Number.isNaN(parseAmount("abc")));
});
