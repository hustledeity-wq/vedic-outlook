// Shared helpers for the tests. The answer key lives in reference/ (never edited).
import { readFileSync } from "node:fs";

export function loadReference(name) {
  return JSON.parse(readFileSync(new URL(`../reference/${name}`, import.meta.url), "utf8"));
}

export const SKY = "sky_sunrise_kathmandu_2026-12-02_to_2027-01-04.json";

// "06:38" -> minutes after midnight
export function minutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
