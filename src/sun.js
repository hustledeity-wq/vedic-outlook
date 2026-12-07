// Kathmandu sunrise, sunset and Rahu Kaal.
//
// Sunrise/sunset = the moment the Sun's top edge touches a flat horizon,
// allowing for refraction: the Sun's centre is 0.8333 deg below the horizon.
// (The engine's own approxRiseUT runs about 2 minutes early, so we don't use it.)
// Times are rounded to the nearest minute only when displayed.

import { LOCATION, runEngine } from "./astro.js";
import { WEEKDAYS } from "./names.js";

const H0 = -0.8333; // degrees
const MINUTE = 60000;
const RAD = Math.PI / 180;

// Rahu Kaal: daylight split into 8 parts. Which part (1-8) by weekday (0 = Sunday).
const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];

// "2026-12-02" -> the Date of local midnight in Kathmandu.
export function localMidnight(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) - LOCATION.utcOffsetMinutes * MINUTE);
}

// Today's date in Kathmandu as "YYYY-MM-DD".
export function localDateString(date = new Date()) {
  return new Date(date.getTime() + LOCATION.utcOffsetMinutes * MINUTE).toISOString().slice(0, 10);
}

// Weekday of a local date, 0 = Sunday.
export function weekdayIndex(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

// Kathmandu clock time "HH:MM", rounded to the nearest minute.
export function formatTime(date) {
  const rounded = new Date(Math.round(date.getTime() / MINUTE) * MINUTE);
  return new Date(rounded.getTime() + LOCATION.utcOffsetMinutes * MINUTE).toISOString().slice(11, 16);
}

// Geometric altitude of the Sun's centre, in degrees.
export function sunAltitude(date) {
  const p = runEngine(date, ["sun"]).sun.position;
  const ra = p.apparent.dRA; // radians
  const dec = p.apparent.dDec; // radians
  const lst = p.altaz.dLocalApparentSiderialTime; // radians
  const lat = LOCATION.lat * RAD;
  const h = lst - ra;
  return Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(h)) / RAD;
}

// Find when the altitude crosses H0 between two times (bisection, to 1 second).
function crossing(start, end) {
  let a = start.getTime();
  let b = end.getTime();
  let fa = sunAltitude(new Date(a)) - H0;
  const fb = sunAltitude(new Date(b)) - H0;
  if (fa * fb > 0) throw new Error(`No sunrise/sunset between ${start.toISOString()} and ${end.toISOString()}`);
  while (b - a > 1000) {
    const mid = (a + b) / 2;
    const fm = sunAltitude(new Date(mid)) - H0;
    if (fa * fm <= 0) {
      b = mid;
    } else {
      a = mid;
      fa = fm;
    }
  }
  return new Date(Math.round((a + b) / 2));
}

// Sunrise on a local date: searched between 04:00 and 09:00 Kathmandu time.
export function sunrise(dateStr) {
  const mid = localMidnight(dateStr).getTime();
  return crossing(new Date(mid + 4 * 60 * MINUTE), new Date(mid + 9 * 60 * MINUTE));
}

// Sunset on a local date: searched between 15:00 and 20:00 Kathmandu time.
export function sunset(dateStr) {
  const mid = localMidnight(dateStr).getTime();
  return crossing(new Date(mid + 15 * 60 * MINUTE), new Date(mid + 20 * 60 * MINUTE));
}

// Rahu Kaal on a local date: { start, end } as Dates.
export function rahuKaal(dateStr, rise = sunrise(dateStr), set = sunset(dateStr)) {
  const part = (set.getTime() - rise.getTime()) / 8;
  const n = RAHU_PART[weekdayIndex(dateStr)];
  const start = new Date(rise.getTime() + (n - 1) * part);
  return { start, end: new Date(start.getTime() + part) };
}

// Everything for one local date, with display strings.
export function dayTimings(dateStr) {
  const rise = sunrise(dateStr);
  const set = sunset(dateStr);
  const rk = rahuKaal(dateStr, rise, set);
  return {
    date: dateStr,
    dow: WEEKDAYS[weekdayIndex(dateStr)],
    sunrise: rise,
    sunset: set,
    rahuKaal: rk,
    text: {
      sunrise: formatTime(rise),
      sunset: formatTime(set),
      rahukaal: `${formatTime(rk.start)}–${formatTime(rk.end)}`,
    },
  };
}
