// Step 1: Kathmandu sunrise, sunset, Rahu Kaal and weekday, checked against
// all 34 days in the reference. Tolerance: 1 minute (docs/phase3-plan.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import { dayTimings } from "../src/sun.js";
import { loadReference, SKY, minutes } from "./helpers.js";

const sky = loadReference(SKY);
let exact = 0;
let checked = 0;

function close(label, ours, ref) {
  const gap = Math.abs(minutes(ours) - minutes(ref));
  assert.ok(gap <= 1, `${label}: ours ${ours}, reference ${ref} (${gap} min apart)`);
  checked++;
  if (gap === 0) exact++;
}

for (const day of sky) {
  test(`timings, ${day.date}`, () => {
    const d = dayTimings(day.date);
    assert.equal(d.dow, day.dow, "weekday");
    close("sunrise", d.text.sunrise, day.sunrise);
    close("sunset", d.text.sunset, day.sunset);
    const [rs, re] = d.text.rahukaal.split("–");
    const [fs, fe] = day.rahukaal.split("–");
    close("Rahu Kaal start", rs, fs);
    close("Rahu Kaal end", re, fe);
  });
}

test("summary: how many times match to the minute", (t) => {
  t.diagnostic(`${exact} of ${checked} times match exactly; the rest are within 1 minute`);
  assert.equal(checked, sky.length * 4);
});
