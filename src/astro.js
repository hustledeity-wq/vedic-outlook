// Sidereal (Vedic, Lahiri) positions of the nine grahas.
//
// The clock's Moshier engine (ephemeris-1.2.1.bundle.js, used unchanged) gives
// tropical apparent longitudes. To make them sidereal we subtract:
//   sidereal = apparent tropical - (mean Lahiri ayanamsa + nutation in longitude)
// The engine's apparent longitudes already include nutation, so the nutation
// has to come off as well, or every position ends up about 0.002 deg off.
// The ayanamsa we report is the mean Lahiri value, as in reference/ (the `ayan` column).
//
// Works in the browser (load the engine with a plain <script> tag first) and
// in Node (the engine file is read and run directly; see loadEngine below).

export const LOCATION = {
  name: "Kathmandu",
  lat: 27.7172,
  lon: 85.324,
  utcOffsetMinutes: 345, // UTC+05:45
};

export const GRAHAS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];

// Engine keys for the seven visible grahas.
const ENGINE_KEY = {
  Sun: "sun",
  Moon: "moon",
  Mars: "mars",
  Mercury: "mercury",
  Jupiter: "jupiter",
  Venus: "venus",
  Saturn: "saturn",
};

const Engine = await loadEngine();

async function loadEngine() {
  if (globalThis.Ephemeris && globalThis.Ephemeris.default) return globalThis.Ephemeris.default;
  // Node. package.json says "type": "module", so require() would treat the old
  // engine file as a module and it would fail. Instead, read its text and run
  // it with its own module/exports objects, as an old-style file expects.
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../ephemeris-1.2.1.bundle.js", import.meta.url), "utf8");
  const mod = { exports: {} };
  new Function("module", "exports", src).call(globalThis, mod, mod.exports);
  return mod.exports.default;
}

export function norm360(x) {
  return ((x % 360) + 360) % 360;
}

// Shortest signed difference a - b in degrees, in (-180, 180].
export function angleDiff(a, b) {
  let d = norm360(a - b);
  return d > 180 ? d - 360 : d;
}

export function julianDay(date) {
  return date.getTime() / 86400000 + 2440587.5;
}

function centuries(date) {
  return (julianDay(date) - 2451545.0) / 36525;
}

// Mean Lahiri ayanamsa in degrees (the number we report).
export function ayanamsa(date) {
  const T = centuries(date);
  return 23.857092 + (5029.0966 * T + 1.11113 * T * T) / 3600;
}

// Nutation in longitude (delta psi) in degrees.
// Meeus, Astronomical Algorithms, ch. 22, the short form (good to 0.5").
export function nutationLongitude(date) {
  const T = centuries(date);
  const rad = Math.PI / 180;
  const L = (280.4665 + 36000.7698 * T) * rad;
  const Lm = (218.3165 + 481267.8813 * T) * rad;
  const om = (125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000) * rad;
  const arcsec = -17.2 * Math.sin(om) - 1.32 * Math.sin(2 * L) - 0.23 * Math.sin(2 * Lm) + 0.21 * Math.sin(2 * om);
  return arcsec / 3600;
}

// What is actually subtracted from the engine's apparent longitudes.
export function siderealOffset(date) {
  return ayanamsa(date) + nutationLongitude(date);
}

// Run the engine for one moment. `keys` are engine body names.
// The engine accepts whole seconds only, so the moment is rounded to the nearest second.
export function runEngine(date, keys, calculateMotion = false) {
  const t = new Date(Math.round(date.getTime() / 1000) * 1000);
  return new Engine({
    year: t.getUTCFullYear(),
    month: t.getUTCMonth(), // the engine counts months from 0
    day: t.getUTCDate(),
    hours: t.getUTCHours(),
    minutes: t.getUTCMinutes(),
    seconds: t.getUTCSeconds(),
    latitude: LOCATION.lat,
    longitude: LOCATION.lon,
    key: keys,
    calculateMotion,
  });
}

// Tropical apparent longitudes of all nine grahas (Rahu = mean node).
function tropicalLongitudes(date, calculateMotion = false) {
  const e = runEngine(date, Object.values(ENGINE_KEY), calculateMotion);
  const out = {};
  for (const [name, key] of Object.entries(ENGINE_KEY)) out[name] = e[key].position.apparentLongitude;
  out.Rahu = norm360(e.moon.orbit.meanAscendingNode.apparentLongitude);
  out.Ketu = norm360(out.Rahu + 180);
  return { e, out };
}

// Sidereal positions of the nine grahas at one moment.
// Returns { date, ayanamsa, nutation, planets: { Sun: { lon, sign, degInSign, speed, retro }, ... } }
//   lon: sidereal longitude, 0-360 deg
//   sign: 0 = Aries ... 11 = Pisces
//   speed: deg per day (negative = moving backwards)
//   retro: true when retrograde
export function siderealPositions(date) {
  const offset = siderealOffset(date);
  const { e, out: now } = tropicalLongitudes(date, true);

  // Speed for the Sun, Moon and the nodes: change over one hour either side.
  const hour = 3600000;
  const before = tropicalLongitudes(new Date(date.getTime() - hour)).out;
  const after = tropicalLongitudes(new Date(date.getTime() + hour)).out;

  const planets = {};
  for (const name of GRAHAS) {
    const lon = norm360(now[name] - offset);
    let speed;
    let retro;
    if (["Mars", "Mercury", "Jupiter", "Venus", "Saturn"].includes(name)) {
      // The engine's own motion check (it compares positions one second apart).
      const m = e[ENGINE_KEY[name]].motion;
      speed = m.oneSecondMotionAmount * 86400;
      retro = Boolean(m.isRetrograde);
    } else {
      speed = angleDiff(after[name], before[name]) / 2 * 24;
      retro = speed < 0;
    }
    planets[name] = {
      lon,
      sign: Math.floor(lon / 30),
      degInSign: lon % 30,
      speed,
      retro,
    };
  }
  return { date, ayanamsa: ayanamsa(date), nutation: nutationLongitude(date), planets };
}
