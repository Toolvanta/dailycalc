import { test } from "node:test";
import assert from "node:assert/strict";
import { findShoe, ringDiameter, ringSizes, shoeTables, ukToIndex, usKidsLabel } from "./sizes.ts";
import { compareTyres, keepRatio, mmToPx, paperSizes, parseTyre, ppi, screenSize, simplifyRatio, tyreDims } from "./dimensions.ts";

const near = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test("shoe lookup", () => {
  const m = findShoe("men", "US", 9);
  assert.deepEqual(m.row, [9, 8.5, 42.5, 26.5]);
  assert.equal(m.exact, true);
  const w = findShoe("women", "EU", 38.2);
  assert.equal(w.row[0], 7.5);
  assert.equal(w.exact, false);
  assert.equal(usKidsLabel(102), "2Y");
  assert.equal(usKidsLabel(12), "12C");
  for (const t of Object.values(shoeTables))
    for (let i = 1; i < t.rows.length; i++) assert.ok(t.rows[i][3] > t.rows[i - 1][3], "cm must increase");
});

test("ring sizes", () => {
  near(ringDiameter("US", 7), 17.3196);
  const s = ringSizes(ringDiameter("US", 7));
  assert.equal(s.us, 7);
  near(s.circumference, 54.41, 0.01);
  assert.equal(s.eu, 54.4);
  assert.equal(s.uk, "N½");
  assert.equal(s.jp, 14);
  assert.equal(ukToIndex("N"), 13);
  assert.equal(ukToIndex("n 1/2"), 13.5);
  assert.ok(Number.isNaN(ukToIndex("AA")));
  assert.equal(ringSizes(ringDiameter("UK", ukToIndex("N"))).uk, "N");
});

test("tyre size", () => {
  const t = parseTyre("205/55 R16 91V")!;
  assert.deepEqual(t, { width: 205, aspect: 55, rim: 16 });
  const d = tyreDims(t);
  near(d.sidewall, 112.75);
  near(d.diameter, 631.9);
  near(d.circumference, 1985.18, 0.01);
  near(d.revsPerKm, 503.73, 0.01);
  assert.deepEqual(parseTyre("235/45-17"), { width: 235, aspect: 45, rim: 17 });
  assert.equal(parseTyre("hello"), null);
  const c = compareTyres(t, parseTyre("225/45 R17")!);
  near(c.diffPercent, ((2 * 101.25 + 431.8) / 631.9 - 1) * 100);
  near(c.actualSpeed, 100 * (634.3 / 631.9));
});

test("paper sizes", () => {
  const a4 = paperSizes.find((p) => p.name === "A4")!;
  assert.deepEqual([a4.w, a4.h], [210, 297]);
  assert.equal(mmToPx(a4.w, 300), 2480);
  assert.equal(mmToPx(a4.h, 300), 3508);
  assert.equal(paperSizes.find((p) => p.name === "B5")!.w, 176);
  assert.equal(mmToPx(279.4, 96), 1056); // Letter height at 96 dpi
});

test("screen size and aspect ratio", () => {
  const s = screenSize(55, 16, 9);
  near(s.width, 47.9367, 1e-4);
  near(s.height, 26.9644, 1e-4);
  near(ppi(1920, 1080, 24), 91.79, 0.01);
  assert.deepEqual(simplifyRatio(1920, 1080), [16, 9]);
  assert.deepEqual(simplifyRatio(2560, 1080), [64, 27]);
  near(keepRatio(1920, 1080, 1280), 720);
});
