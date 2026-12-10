import { test } from "node:test";
import assert from "node:assert/strict";
import { convertUnits, goldUnits, goldValue, landUnits, lengthUnits, maundUnits, STANDARD_MAUND_KG, tolaMashaRatti } from "./local.ts";
import { formatIndian, formatInternational, indianWords, internationalWords, shortIndian, shortInternational } from "./numbers.ts";

const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test("land area", () => {
  const l225 = landUnits(225);
  const l272 = landUnits(272.25);
  near(convertUnits(l225, 1, "kanal", "marla"), 20);
  near(convertUnits(l225, 1, "marla", "sqft"), 225);
  near(convertUnits(l272, 1, "kanal", "sqft"), 5445);
  near(convertUnits(l272, 1, "acre", "kanal"), 8); // traditional: 1 acre = 8 kanal with the 272.25 marla
  near(convertUnits(l225, 1, "acre", "marla"), 193.6);
  near(convertUnits(l225, 1, "sqyd", "sqft"), 9);
  near(convertUnits(l225, 1, "acre", "sqm"), 4046.8564224, 1e-7);
  near(convertUnits(l225, 1, "murabba", "acre"), 25);
  near(convertUnits(l225, 1, "ha", "sqm"), 10000, 1e-9);
});

test("gold weight", () => {
  near(convertUnits(goldUnits, 1, "tola", "g"), 11.6638038);
  near(convertUnits(goldUnits, 1, "tola", "masha"), 12);
  near(convertUnits(goldUnits, 1, "masha", "ratti"), 8);
  near(convertUnits(goldUnits, 10, "g", "tola"), 0.857353, 1e-6);
  assert.deepEqual(tolaMashaRatti(11.6638038 * 2.5), { tola: 2, masha: 6, ratti: 0 });
  assert.deepEqual(tolaMashaRatti(11.6638038 / 12 + 11.6638038 / 96), { tola: 0, masha: 1, ratti: 1 });
  near(goldValue(11.6638038, 250000, "tola"), 250000, 1e-6);
  near(goldValue(11.6638038, 200000, "10g"), 233276.076, 1e-6);
});

test("maund and seer", () => {
  const std = maundUnits(STANDARD_MAUND_KG);
  near(convertUnits(std, 1, "maund", "seer"), 40);
  near(convertUnits(std, 1, "seer", "kg"), 0.933105);
  near(convertUnits(std, 1, "seer", "chhatank"), 16);
  near(convertUnits(maundUnits(40), 25, "maund", "t"), 1);
});

test("gaz and hath", () => {
  near(convertUnits(lengthUnits, 1, "gaz", "ft"), 3);
  near(convertUnits(lengthUnits, 1, "hath", "in"), 18);
  near(convertUnits(lengthUnits, 2, "hath", "gaz"), 1);
  near(convertUnits(lengthUnits, 1, "gaz", "m"), 0.9144);
});

test("lakh/crore and million/billion", () => {
  assert.equal(formatIndian(123456789), "12,34,56,789");
  assert.equal(formatIndian(100000), "1,00,000");
  assert.equal(formatIndian(999), "999");
  assert.equal(formatIndian(-1234567.5), "-12,34,567.5");
  assert.equal(formatInternational(123456789), "123,456,789");
  assert.equal(shortIndian(1e7), "1 crore");
  assert.equal(shortIndian(123456789), "12.35 crore");
  assert.equal(shortInternational(1e7), "10 million");
  assert.equal(shortInternational(2.5e9), "2.5 billion");
  assert.equal(indianWords(123456789), "twelve crore thirty-four lakh fifty-six thousand seven hundred eighty-nine");
  assert.equal(internationalWords(123456789), "one hundred twenty-three million four hundred fifty-six thousand seven hundred eighty-nine");
  assert.equal(indianWords(0), "zero");
  assert.equal(indianWords(1e9), "one arab");
  assert.equal(indianWords(3e14), "three thousand kharab");
  assert.equal(internationalWords(1001), "one thousand one");
});
