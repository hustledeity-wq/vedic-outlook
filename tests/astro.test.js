// Step 1: sidereal positions of the nine grahas at Kathmandu sunrise,
// checked against all 34 days in the reference (CLAUDE.md section 7).
// Tolerances (docs/phase3-plan.md): position 0.02 deg, ayanamsa 0.001 deg, sign exact.
import { test } from "node:test";
import assert from "node:assert/strict";
import { siderealPositions, angleDiff, GRAHAS } from "../src/astro.js";
import { sunrise } from "../src/sun.js";
import { loadReference, SKY } from "./helpers.js";

const sky = loadReference(SKY);

test("reference has 34 days", () => {
  assert.equal(sky.length, 34);
});

for (const day of sky) {
  test(`positions at sunrise, ${day.date}`, (t) => {
    const p = siderealPositions(sunrise(day.date));

    const ayanGap = Math.abs(p.ayanamsa - day.ayan);
    assert.ok(ayanGap <= 0.001, `ayanamsa ${p.ayanamsa.toFixed(4)} vs reference ${day.ayan} (gap ${ayanGap.toFixed(4)})`);

    for (const name of GRAHAS) {
      const ours = p.planets[name];
      const ref = day.lon[name];
      const gap = Math.abs(angleDiff(ours.lon, ref));
      assert.ok(gap <= 0.02, `${name}: ${ours.lon.toFixed(3)} vs reference ${ref} (gap ${gap.toFixed(3)} deg)`);
      assert.equal(ours.sign, Math.floor(ref / 30), `${name}: sign differs (ours ${ours.lon.toFixed(3)}, reference ${ref})`);
    }
    t.diagnostic(GRAHAS.map((n) => `${n} ${p.planets[n].lon.toFixed(2)}`).join(" · "));
  });
}

test("Ketu is always opposite Rahu, and Rahu moves backwards", () => {
  const p = siderealPositions(sunrise("2026-12-06"));
  assert.ok(Math.abs(angleDiff(p.planets.Ketu.lon, p.planets.Rahu.lon + 180)) < 1e-9);
  assert.equal(p.planets.Rahu.retro, true);
  assert.equal(p.planets.Ketu.retro, true);
  assert.equal(p.planets.Sun.retro, false);
  assert.equal(p.planets.Moon.retro, false);
});
