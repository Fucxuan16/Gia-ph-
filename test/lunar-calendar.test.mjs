import { strict as assert } from "node:assert";
import { test } from "node:test";
import "../web/lunar-calendar.js";

const convert = globalThis.lunarDateToSolar;
const iso = (date) => date?.toISOString().slice(0, 10) ?? null;

test("converts Vietnamese lunar new year to Gregorian dates", () => {
  assert.equal(iso(convert(1, 1, 2024)), "2024-02-10");
  assert.equal(iso(convert(1, 1, 2025)), "2025-01-29");
  assert.equal(iso(convert(1, 1, 2026)), "2026-02-17");
});

test("distinguishes regular and leap lunar months", () => {
  assert.equal(iso(convert(1, 2, 2023)), "2023-02-20");
  assert.equal(iso(convert(1, 2, 2023, true)), "2023-03-22");
  assert.equal(convert(1, 2, 2024, true), null);
});

test("rejects dates outside the lunar month", () => {
  assert.equal(convert(31, 1, 2025), null);
  assert.equal(convert(1, 13, 2025), null);
});
