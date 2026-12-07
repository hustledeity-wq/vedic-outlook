# Phase 3 plan: calculations and tests

Approved by the owner on 7 Dec 2026. **Each step is one fresh Claude session.** At the start of a session, read CLAUDE.md and this file, then do the **first unticked step only**. At the end, tick it here, suggest a commit, and give the owner the opening line for the next session.

## Progress

- [x] **Step 0:** CLAUDE.md housekeeping (phases 1c and 2 marked done). Commit `1e122db`.
- [x] **Step 1:** Planet positions and sunrise. 71 tests pass (`npm test`). See "Step 1 results" below.
- [ ] **Step 2:** Panchang and the Nepali (BS) date
- [ ] **Step 3:** Reading the rulebook, and transits (gochara)
- [ ] **Step 4:** Activity windows (muhurta)
- [ ] **Step 5:** Write the method choices into CLAUDE.md and mark Phase 3 ✅

**Opening line for a new session:**
> Read CLAUDE.md and docs/phase3-plan.md. Do the next unticked step, explain it in plain language, then stop.

## Why

The dashboard can only be trusted if its numbers are right. Phase 3 builds the part that does the work behind the screens, with no screens yet. It answers three questions:

1. Where are the nine planets at Kathmandu sunrise?
2. What is the day's panchang?
3. What do the two rulebooks in `data/` say about it?

Automated tests then check that every answer in `reference/` is reproduced. If a test fails, stop and show the owner the numbers. Never nudge the code until it happens to fit.

## The owner's decisions

1. **Activity window:** tomorrow plus 28 days (29 days in total), as in the concept and the reference.
2. **Browser check page:** add a plain, temporary page, `dev/check.html`, that lists today's computed values. Delete it in Phase 4.
3. **BS month lengths:** copy them from a maintained open-source table and write the source in the file. The owner checks them against the printed patro.

## Nothing to install

- **Node.js 24:** its built-in test runner (`node --test`) handles the tests, run with `npm test`.
- **Python 3.14:** runs `reference/check_activities.py`. It uses only the standard library.
- **The planet engine:** the clock's `ephemeris-1.2.1.bundle.js` (Moshier), used unchanged.
- **Local web server:** `python3 -m http.server`, because a browser won't let a double-clicked page read `data/*.json`.
- **One new settings file:** `package.json` (`"type": "module"`, a `test` script, no dependencies).
- **Deliberately not used:** Swiss Ephemeris (restrictive licence), Jest or Vitest, a Nepali-date library, and Vite or any other build step.

## Technical notes (found while planning, already checked)

### Planet engine

- In the browser, load it with a plain `<script>` tag before the app's modules; it then appears as `Ephemeris.default`.
- In Node, `require()` does **not** work, because `package.json` sets `"type": "module"` (found in Step 1). `src/astro.js` reads the file's text and runs it directly instead. The file itself is unchanged.
- It accepts **whole seconds only** and throws an error otherwise. `src/astro.js` rounds each moment to the nearest second.
- Months are 0-based.
- Sun: `.sun.position.apparentLongitude`.
- Mean node (Rahu): `.moon.orbit.meanAscendingNode.apparentLongitude`.
- Retrograde: `.motion.isRetrograde`, which needs `calculateMotion`.

### Sidereal longitude

- Sidereal longitude = apparent longitude − (Lahiri + nutation in longitude Δψ). The reference leaves nutation out. Without this correction, every position comes out a steady 0.0023° off.
- Lahiri (mean) = 23.857092 + (5029.0966·T + 1.11113·T²)/3600, where T = (JD − 2451545)/36525.
- This matches all 34 reference `ayan` values to 0.0001°. The reference's `ayan` is this **mean** value, without nutation (checked in Step 1), so that is the number the app reports.

### Sunrise and Rahu Kaal

- Don't use the engine's `approxRiseUT`: it runs about 2 minutes early.
- Instead, find when the Sun's top edge crosses a flat horizon, with refraction: h0 = −0.8333°.
- Location: Kathmandu, 27.7172 N, 85.3240 E, UTC+05:45. Round to the nearest minute.
- Trial result: 65 of 68 exact, the rest within 1 minute.
- Rahu Kaal = daylength ÷ 8. The segment by weekday is Mon 2, Sat 3, Fri 4, Wed 5, Thu 6, Tue 7, Sun 8.

### Panchang

| Value | How |
|---|---|
| Tithi | floor((Moon − Sun)/12) + 1, giving 1–30. 15 = Purnima, 30 = Aaunshi. |
| Nakshatra | floor(Moon/13.333), 0-based. |
| Yoga | floor((Sun + Moon)/13.333) + 1. |
| Karana | Half-tithi h, from 1 to 60. 1 = Kimstughna. From 2 to 57, cycle through Bava…Vishti using (h−2) % 7. 58 = Shakuni, 59 = Chatushpada, 60 = Naga. |
| Sankranti | The Sun changes sidereal sign before the next sunrise. |
| Combust | Distance from the Sun is under the orb: Mercury 14 (12 when retrograde), Venus 10 (8 when retrograde), Mars 17, Jupiter 11, Saturn 15. |
| Eclipses | Meeus, *Astronomical Algorithms*, ch. 54. Expected: next solar 2027-02-06, next lunar 2027-02-20. Check which date convention the reference uses. |

### Activity text

The concept's logic must be copied word for word. It is in the "Vedic Outlook desktop concept" artifact and was summarised during planning. Key points:

- **Card text:**
  - Green: `pos · Moon favourable for you. src.`
  - Amber: `pos. The day rules are met, but the Moon is weak for your sign (Phaladeepika 26.2). src.`
  - Grey: `Main blockers: … all month / on n of N days (cite); … .`
- **Ranking:** score (highest first), then date. Show up to 2 days.
- **Sankranti block:** use Sankranti, Vyatipata (yoga 17) and eclipses, following the rule data.

## Step 1 results (7 Dec 2026)

| Check | Result |
|---|---|
| Planet positions, 34 days × 9 grahas | All within 0.02°. The largest gap is the Moon at 0.015°; the rest are 0.008° or less, mostly the reference's own rounding to 2 decimals. |
| Signs | 306 of 306 exact |
| Lahiri ayanamsa | All 34 within 0.0001° |
| Sunrise and sunset | 65 of 68 exact; 11 Dec sunset, 17 Dec sunset and 22 Dec sunrise are 1 minute off |
| Rahu Kaal | 68 of 68 start and end times exact |
| Weekday | 34 of 34 |
| Retrograde flags (looked at early; tested in Step 2) | 170 of 170 match, including Saturn's station days |

Not yet checked: `dev/check.html` in a real browser (the owner's check).

## Steps

### Step 1: Planet positions and sunrise

- **`src/astro.js`:**
  - Sidereal longitudes of the nine planets: Rahu is the mean node, Ketu is Rahu + 180°.
  - Speed and the retrograde flag.
  - Works in both the browser and Node.
- **`src/sun.js`:** Kathmandu sunrise and sunset, and Rahu Kaal.
- **Tests:** all 34 days in `reference/sky_sunrise_…json`.
- **`dev/check.html`:** shows today's values, for comparing with Drik Panchang.
- **Owner check:** run `npm test`, then open `http://localhost:8000/dev/check.html`.

### Step 2: Panchang and the Nepali date

- **`src/panchang.js`:**
  - Tithi with the patro spellings, and paksha.
  - Nakshatra, yoga, karana and weekday.
  - Sankranti.
  - Retrograde and combust flags.
  - Eclipses.
- **`src/bs-calendar.js` + `data/bs_calendar.json`:**
  - Covers 2083–2084 BS, with the source written in the file.
  - Outside that range it shows "BS date not available".
- **`src/day.js`:** one record per day, in the same shape as the reference rows.
- **Tests:** `golden_tithis` 14 of 14, the rest of `sky_sunrise`, and all of `panchang_extra`.
- **Owner check:** compare the first day of each 2083 month with the printed patro.

### Step 3: Reading the rulebook, and transits

- **`src/rules.js`:**
  - Loads both rule files.
  - Reads the plain-English Vedha columns by pattern.
  - Names any row it can't read.
- **`src/gochara.js`:**
  - Houses from the chosen sign.
  - Verdicts, Vedha and its exceptions.
  - Life-area tallies from `areas_used`.
  - Ranking by (supportive + 1) ÷ (all rules + 2).
  - Labels at 60% and 40%.
  - Advisories: 26.33, 26.34, Sade Sati and Ashtama Shani.
  - The true-node boundary note.
- **Tests:**
  - **The rulebook is readable:** 108 transit rows, favourable houses equal to CLAUDE.md §6, and no rule skipped silently.
  - **Sade Sati:** Aries in 2083.
  - **A worked example:** one day worked out by hand (6 Dec 2026, one sign) that the owner confirms.

### Step 4: Activity windows

- **`src/muhurta.js`:**
  - Applies OUR-07 and OUR-08 from `activity_rules.json`.
  - Builds green, amber and grey cards, and day-by-day reasons.
- **Tests:**
  - (a) 60 of 60 cards word for word from the reference sky.
  - (b) 60 of 60 from our own calculations.
  - (c) The Python script agrees, via `tests/python_windows.py`, which loads `reference/check_activities.py` without changing it.

### Step 5: Write it down

- **Record in CLAUDE.md §6:**
  - the nutation handling
  - the sunrise definition
  - the BS table's source and range
  - the eclipse method
  - the tolerances
- **Mark Phase 3 ✅** only when every test passes.

## How close is close enough

| What | Must match the reference |
|---|---|
| Weekday, BS date, tithi + paksha, nakshatra, yoga, karana, Sankranti, retrograde and combust flags, each planet's sign | Exactly |
| Sunrise, sunset, Rahu Kaal | Within 1 minute |
| Planet positions | Within 0.02° |
| Lahiri ayanamsa | Within 0.001° |
| Distance from the Sun | Within 0.1° |
| Activity cards | Word for word, 60 of 60 |
| Next eclipses | The same dates |

## Risks

- **Saturn turns direct around 10–11 Dec.** The retrograde flag can flip on a station day. If a test fails there, show the numbers instead of adjusting the code.
- **Values close to a limit.** Mercury is 13.9° from the Sun on 7 Dec, against a 14° orb. Rahu is 0.02° inside Capricorn on 6 Dec.
- **BS month lengths.** Open-source tables have sometimes had future month lengths wrong, which is why the patro check matters.
- **What the reference covers.** It covers December 2026 only. The USNO new and full moon checks and the Drik Chandrabalam checks come later, with the owner's OK.
- **Rulebook status.** All 108 transit rows in `data/rules.json` are still marked "draft". The code uses them anyway.

## Files

**New:**

- `package.json`
- `src/astro.js`, `sun.js`, `panchang.js`, `bs-calendar.js`, `day.js`, `rules.js`, `gochara.js`, `muhurta.js`, `names.js`
- `data/bs_calendar.json`
- `tests/*.test.js` and `tests/python_windows.py`
- `dev/check.html`

**Unchanged:** `reference/` and the original clock files.
