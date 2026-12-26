import {
  computePrayers,
  d2r,
  fmtMin,
  fmtSec,
  n360,
  r2d,
} from "./app-utils.js";

function assert(condition: unknown, message = "Assertion failed") {
  if (!condition) throw new Error(message);
}

function assertEquals(actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

Deno.test("degree and radian helpers round trip", () => {
  assert(Math.abs(r2d(d2r(90)) - 90) < 1e-10);
  assert(Math.abs(d2r(180) - Math.PI) < 1e-10);
});

Deno.test("n360 normalizes angles outside one revolution", () => {
  assertEquals(n360(-90), 270);
  assertEquals(n360(450), 90);
  assertEquals(n360(720), 0);
});

Deno.test("fmtMin wraps and formats minutes", () => {
  assertEquals(fmtMin(0), "00:00");
  assertEquals(fmtMin(1505), "01:05");
  assertEquals(fmtMin(-65), "22:55");
});

Deno.test("fmtSec formats elapsed seconds", () => {
  assertEquals(fmtSec(3661), "01:01:01");
  assertEquals(fmtSec(-5), "00:00:00");
});

Deno.test("computePrayers returns all six prayer times in ascending shape", () => {
  const prayers = computePrayers(
    new Date("2026-06-21T12:00:00Z"),
    21.4225,
    39.8262,
    "umm",
    3,
  );

  assertEquals(
    prayers.map((prayer) => prayer.id),
    ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"],
  );
  for (const prayer of prayers) {
    assert(prayer.m >= 0 && prayer.m < 1440);
  }
});
