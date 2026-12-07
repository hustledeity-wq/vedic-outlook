# Vedic Outlook Dashboard: project brief

Claude Code: read this whole file at the start of every session. It is the single source of truth for this project. If anything in a chat conflicts with this file, ask the owner which one is right before acting.

## Purpose (agreed with the owner, 6 Dec 2026)

> The dashboard takes the real, current positions of the nine planets and places them in the houses counted from each of the 12 Moon signs. It shows what classical Vedic texts say those placements mean for health, relationships, wealth and career, today and over the next 30 days. Every statement links to the verse and page it comes from. Every calculation is checked against independent sources. Our own method choices are written down and shown. It's a traditional outlook, not a prediction.

- **"Zodiac sign" = Moon sign (rashi)**, not the Western sun sign. Readings are general per rashi, like a rashifal, not a personal birth chart.
- **"Validated"** means two things: (1) the numbers match independent sources (USNO, Nepali patro, Drik Panchang), and (2) each rule says what the book says. It does **not** mean the effects are proven to happen, and the app never claims that.
- **"Justified"** means every statement traces to a verse and scanned page. Choices that aren't in any book (grouping into life areas, counting and ranking, mean node) are labelled as ours.

---

## 1. How to work with the owner

- The owner is **non-technical**. Explain in plain language, and say **why before how**.
- **Plan first.** Before writing code, explain the plan in plain English and wait for an OK.
- **One small, visible step per request.** After each step, say how to check it worked in the browser, and suggest a git commit (a save point).
- **Teach as you go.** Unless asked to just do it, show the owner how to do it themselves.
- **Be honest about trade-offs and risks.** Say so when an idea is weak. Don't just agree.
- **Stay inside this scope.** Ask before adding anything not listed here.

---

## 2. What we are building (MVP)

A **desktop web dashboard** that works like a **weather app for Vedic astrology**. You pick your Moon sign (Rashi), and it shows what classical transit and timing rules say about your life areas today and over the next 30 days, plus good and bad windows for a few activities.

- **Who uses it:** only the owner, on their own computer. No logins, no hosting, no accounts.
- **Status:** proof of concept / MVP.

### The weather-app mapping

| Weather app | This app |
|---|---|
| Choose your city | Choose your **Rashi** (one of 12) |
| Today's conditions | **Today's outlook** for each life area |
| Hour by hour | **Today's timings**: sunrise, sunset, tithi, nakshatra, Rahu Kaal |
| 10-day forecast | **30-day outlook** |
| Weather warnings | **Advisories**: Ashtama Chandra days, eclipses, Sade Sati |
| "Good day for a run?" | **Activity windows** |
| Season | **Big picture**: Saturn, Jupiter, Rahu, Ketu |
| Satellite data + forecast model | **Planet positions + rulebook** |

---

## 3. Locked decisions

| Topic | Decision |
|---|---|
| Tradition | **Vedic (Jyotish)**, sidereal zodiac, **Lahiri** ayanamsa |
| Personal or general | **General by Moon sign**: a Rashi picker, with no birth data in the MVP |
| Location | **Kathmandu** (27.7172° N, 85.3240° E, UTC+05:45) for sunrise-based timings |
| Life areas | **Health, Relationships, Wealth, Career** |
| Time window | **Today + next 30 days** |
| Activities (decided 6 Dec) | **Travel** (Kalaprakasika ch. XXIX), **move into a new home** (XXVI, Grahapravesam), **buy land or property** (XXI), **start building a house** (XXV), **buy a vehicle** (XXVII, a modern reading of "buying a horse", labelled as such). Business, agreements and new jobs are dropped for now, because the book doesn't cover them. |
| Mercury in the 4th | **Favourable** (slokas 2, 6, 17). Sloka 34 calls it harmful, and the app shows a note saying so. |
| Excluded activities | Starting medical treatment (risk of delaying care) and marriage timing (needs two charts) |
| Life-area scoring | Each transit rule counts toward **the areas its own wording names** (see section 4a). It adds +1 if supportive, −1 if challenging, and 0 if a good placement is cancelled by Vedha. An area with no rules today reads "Quiet". Show the **net count** and the tally (e.g. "3 supportive · 1 challenging"). Every point is one cited rule, and all rules weigh the same. **No 0–100 scores, no percentages.** |
| Ranking areas | By **share of supportive rules, plus one neutral rule on each side**: (supportive + 1) ÷ (all rules + 2). An area can't win just by having more rules, or by resting on one rule. The label word (Supportive / Mixed / Go easy) uses the actual share: ≥ 60% / between / ≤ 40%. |
| Main chart | **North Indian kundali, straight lines**. It replaces the clock's wheel. House 1 (top centre) = the chosen Moon sign. |
| Sign names | **English + Nepali (Devanagari)** everywhere: Aries मेष · Taurus वृष · Gemini मिथुन · Cancer कर्कट · Leo सिंह · Virgo कन्या · Libra तुला · Scorpio वृश्चिक · Sagittarius धनु · Capricorn मकर · Aquarius कुम्भ · Pisces मीन. **Don't use Sanskrit/Hindi romanisations** like "Vrishabha" or "Karka". |
| Lunar calendar | A 30-day calendar shaped like a Nepali patro: **BS date (big), AD date (small), tithi at sunrise** using patro spellings (Pratipada, Ditiya, Tritiya, Chaturthi, Panchami, Sasthi, Saptami, Aastami, Nawami, Dashami, Ekadashi, Dwadashi, Trayodashi, Chaturdashi, Purnima, Aaunshi) with Devanagari on hover, and Shukla/Krishna paksha. Mark Purnima, Aaunshi, Ekadashi, Ashtama Chandra days and today. |
| Rahu/Ketu | **Mean node** (to confirm against Drik Panchang during the rulebook phase). Rahu crossed from Aquarius into Capricorn around 6 Dec 2026. Near any sign boundary, the screen should say that true-node sources may differ. |
| Grouping by duration | **Big picture:** Saturn, Jupiter, Rahu, Ketu · **This month:** Sun, Mercury, Venus, Mars · **Next few days:** Moon |
| Birth star (Tara Bala) | **Later.** The MVP uses the Rashi only. |
| AI | **No live AI in the MVP.** Rules go from books to the rulebook to the app. A possible later "ask the mentor" chat would only explain rulebook results. |

---

## 4. Sources

Rules come **only** from these books. Websites are for **cross-checking only**, never as the source of a rule.

| Purpose | Book | Edition | Status |
|---|---|---|---|
| Life areas (transits) | *Phaladeepika* by Mantreswara, **chapter 26 (Gochara)** | Tr. V. Subrahmanya Sastri. The owner has a 1937 PDF scan (image only, needs OCR). The 1950 2nd edition text is on wisdomlib.org. | Primary |
| Activity timing (muhurta) | *Kalaprakasika* by Nrisimha | Tr. N.P. Subramania Iyer (1917). The owner has the PDF (280 pp.). Its text layer has OCR errors, and its tables need rebuilding. | Primary |
| Activity timing | *Muhurta Chintamani* | Not available; the owner can't buy it. Possible later via a library. | Not used |
| House meanings (later, for personal readings) | *Brihat Parashara Hora Shastra* | Tr. R. Santhanam | Not in MVP |

Also used from *Phaladeepika*:
- **Ch. 1, slokas 10–16:** what each of the 12 houses signifies
- **Ch. 15, sloka 17:** the significator planets (karakas) of each house

**Online copies, used for source links (no full Markdown conversion needed):**
- *Phaladeepika*, 1937 scan (same as the owner's PDF, 438 pp.): Internet Archive item `in.ernet.dli.2015.406048`
- *Phaladeepika*, 1950 text: wisdomlib.org (ch. 1, 15 and 26 pages)
- *Kalaprakasika*, 1917 (marked public domain): Internet Archive item `in.ernet.dli.2015.45999`
- Convert to clean text **only the chapters rules are taken from**. Google Books API was considered and rejected: it gives catalogue data and short snippets only, needs internet, and can't supply rules.

Rules:
- Write every rule **in our own words** with its **book, chapter, verse and page**, plus a **link to the exact scanned page** (or wisdomlib verse). Don't copy long passages.
- *Kalaprakasika* is a South Indian text, and Nepali practice leans on *Muhurta Chintamani*. Show the source on screen, and note it wherever regional practice may differ.
- If the books disagree, use the primary book and record the disagreement in the rule's notes.

---

## 4a. Life-area mapping

**Decided 6 Dec: the book's wording comes first.** Each transit rule in the rulebook has a "Life areas the app uses" value, taken from the verse's own words (e.g. "loss of money" → Wealth, "illness" → Health). Only when the wording names none of the four areas (e.g. "happiness", "fear") does the house table below decide. If the house isn't in the table either, the rule counts only toward the day's overall number. **Significators no longer count toward scores.** They stay in the rulebook for reference and future personal readings.

**House table (the fallback):** a house counts toward a life area only if **both** *Phaladeepika* (ch. 1, sl. 10–16) **and** the standard modern references give it that meaning. Where texts disagree (e.g. father: 9th or 10th; lovers: 5th), the house is left out of the MVP. "Life areas" are a modern grouping, so this mapping is ours, and it is written down here so it can be checked.

| Area | Houses counted from the Moon sign | Significators of those houses (Phaladeepika 15.17) |
|---|---|---|
| Health | 1 (body), 6 (illness), 8 (obstacles, longevity) | Sun (1st), Saturn and Mars (6th), Saturn (8th) |
| Relationships | 7 (spouse, partner) | Venus |
| Wealth | 2 (wealth), 11 (gains), 12 (losses, expenses) | Jupiter (2nd, 11th), Saturn (12th) |
| Career | 10 (profession, reputation) | Jupiter, Sun, Mercury, Saturn |

- A planet counts **once per area**, even if it is both in the house and a significator.
- Its verdict (supportive or challenging) comes from the *Phaladeepika* ch. 26 transit table, including Vedha.
- Family relationships (4th mother, 9th father, 3rd/11th siblings) are **not** in the MVP. They could become a separate "Family" area later.
- Rule wording in ch. 26 that names a specific effect overrides this mapping for that rule, and is noted in the rule.

**Corrected short house meanings for the chart** (from Phaladeepika ch. 1): 1 Body · 2 Wealth · 3 Courage · 4 Home · 5 Children · 6 Illness · 7 Partner · 8 Obstacles · 9 Fortune · 10 Career · 11 Gains · 12 Losses. **Never display the word "death"** (it belongs to the 8th in the texts; show "obstacles" or "longevity").

---

## 5. Rulebook (data, not code)

The rules live in a data file (for example, `data/rules.json`) that is **separate from the code**, so the owner can read and fix a rule without programming.

Each rule has:

| Field | Example |
|---|---|
| `id` | `PD26-SAT-12` |
| `system` | `gochara` / `muhurta` / `panchang` |
| `factor` | `Saturn` (or `Tithi`, `Nakshatra`, `Weekday`) |
| `condition` | `12th house from Moon sign` |
| `effect` | `favourable` / `unfavourable` / `blocked` |
| `life_areas` | `["Wealth", "Health"]`, tagged from the rule's own wording |
| `activity` | `travel` (muhurta rules only) |
| `guidance` | One plain-language "mentor" line, e.g. "Tradition advises keeping spending tight." |
| `source` | Book, edition, chapter, verse, page |
| `source_url` | Link to the exact scanned page (Internet Archive) or wisdomlib verse |
| `notes` | Disagreements, OCR doubts |
| `status` | `draft` / `checked-against-page` |

---

## 6. Calculations

- **Engine:** reuse the clock's Moshier ephemeris (the clock's wheel drawing itself is replaced by the kundali) (`ephemeris-1.2.1.bundle.js`). It gives tropical (Western) positions. To get sidereal (Vedic) positions, **subtract the Lahiri ayanamsa** (about 24.24° in late 2026).
- **The nine grahas:** Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu (the Moon's ascending node) and Ketu (Rahu + 180°). **Mean node** (decided; rulebook row OUR-03).
- **Bikram Sambat (BS) dates:** BS month lengths change from year to year and can't be calculated with a formula. Use a maintained lookup table or library, and test it against a Nepali patro. Example: Mangsir 2083 has 29 days, Mangsir 20 = 6 Dec 2026, and Poush 1 = 16 Dec 2026.
- **Panchang:**
  - Tithi = (Moon − Sun) ÷ 12°, **taken at sunrise** (this is how a patro labels the day; one tithi can cover two sunrises, and another can be skipped)
  - Nakshatra = Moon's sidereal longitude ÷ 13°20′
  - Yoga, Karana, and the weekday (the day starts at sunrise)
  - Kathmandu sunrise and sunset, and Rahu Kaal
- **Gochara:** count the house from the chosen Rashi, then look up `data/rules.json` (rulebook v1, built from *Phaladeepika* ch. 26 and checked against the 1937 scan; the review copy is the "Vedic Outlook rulebook" Claude Sheet).
  - Favourable houses: Sun 3, 6, 10, 11 · Moon 1, 3, 6, 7, 10, 11 · Mars and Saturn 3, 6, 11 · Mercury 2, 4, 6, 8, 10, 11 · Jupiter 2, 5, 7, 9, 11 · Venus all but 6, 7, 10 · **Rahu and Ketu 3, 6, 10, 11** ("like the Sun", sloka 2).
  - **Vedha (slokas 3–8):** a favourable placement is cancelled (scores 0) if **any other** of the nine planets is in its paired house, except the exception the book names (Saturn doesn't block the Sun, Mercury doesn't block the Moon, the Sun doesn't block Saturn, the Moon doesn't block Mercury). Counting Rahu and Ketu as blockers is **our reading**. The book gives no Vedha for Rahu or Ketu themselves, so none is applied.
  - The printed scan lacks pages 284–285 (slokas 1–3); those come from the 1950 edition on wisdomlib.
  - Advisories cite the book: **26.33** (Saturn, Sun, Mars or Jupiter in the 12th, 8th or 1st) and **26.34** (Moon 8th = Ashtama Chandra). Sade Sati's 2nd-house phase is labelled common practice.
- **Muhurta (activity windows):** read the rules from `data/activity_rules.json`. It holds 35 rows from *Kalaprakasika* ch. XXI, XXV, XXVI, XXVII, XXIX and XXXIII, plus Chandra Bala from *Phaladeepika* 26. The review copy is the "Activities" tab of the rulebook Sheet. Printed page = PDF page − 30 in the owner's copy. The Internet Archive copy is a different scan (490 images), so cite the printed page.
  - **Per day, at Kathmandu sunrise:** weekday, tithi, nakshatra, nitya yoga (Sun + Moon ÷ 13°20′), karana (half-tithi; Vishti is the 7th movable one), Sankranti (the Sun changes sign before the next sunrise), and retrograde and combust flags. Combustion orbs: the book gives none, so we use the Surya Siddhanta values (Mercury 14°/12° retrograde, Venus 10°/8°, Mars 17°, Jupiter 11°, Saturn 15°).
  - **OUR-07, specific beats general** (confirmed by the owner): an activity chapter's verdict on a star, tithi or weekday stands. Ch. XXXIII's general lists decide only what that chapter leaves out. XXXIII's bad yogas, bad karanas, Chandrashtama and Sakata always apply.
  - **OUR-08, a good day** (confirmed by the owner): no "avoid" from any rule; the star is best or middling; the tithi is good; the weekday is good or neutral; the Moon is favourable for the sign (Vedha applied). Rank by star (best 2, middling 1), then weekday (good +1), then date. For travel, the dark fortnight is −1 (a caution, not a block, because ch. XXIX contradicts itself).
  - **Display:** green = clear for the sign. Amber = the book's day rules are met, but the Moon is weak for the sign. Grey = "No clear day", with the two most common blockers and their pages. Never force a "best" time. The book itself says a fully favourable day is rare (p. 152).
  - **Not used yet (recorded with reasons):** rising-sign (lagna) and navamsa rules, direction rules, birth-star rules, Soonya months, Siddha/Amrita yoga tables, and the travel number test.
  - Dec 2026 result: Mercury is combust from 7 Dec into January, which blocks travel all month (XXIX p. 139). For everyone, the day rules allow only 12, 25, 30 and 31 Dec for the other activities.

---

## 7. Validation (must pass before the UI is trusted)

1. **Astronomy vs USNO** (aa.usno.navy.mil, used as an answer key, never called live by the app):
   - New and full moon times = the exact end of Amavasya and Purnima
   - Kathmandu sunrise and sunset
   - Planet positions (convert USNO's RA/Dec to ecliptic longitude)
2. **Vedic values vs Drik Panchang** (Lahiri, set to Kathmandu): signs, nakshatra, tithi. Tolerance about 1–2 minutes on end times.
3. **Daily rule check:** our Moon verdicts for all 12 rashis must match Drik Panchang's daily **Chandrabalam** list (and its Ashtama Chandra flag).
4. **Golden examples:** a few dates worked out by hand, saved as automated tests. The first set has already passed in the concept: tithi at sunrise (Lahiri, Kathmandu) for **Mangsir 16–29, 2083 = 2–15 Dec 2026**: Nawami, Dashami, Ekadashi, Dwadashi, Trayodashi, Chaturdashi, Aaunshi, Pratipada, Pratipada, Ditiya, Tritiya, Chaturthi, Panchami, Sasthi. All 14 matched the owner's Nepali patro. Sade Sati for Aries in 2083 agrees with Hamro Patro's yearly rashifal.
5. **Activity windows (passed 6 Dec):**
   - Yoga, karana, tithi, nakshatra and BS date at sunrise on 6, 7, 12, 25, 30 and 31 Dec match independent almanacs (vedicmarga.com, reckoned for Kathmandu at sunrise; drik panchang sites for Delhi). Sunrise is within 1 minute.
   - The windows for all 12 signs × 5 activities (60 answers) were computed twice, by the app's JavaScript and by a separate Python script (`reference/check_activities.py`). They agree 60/60. Keep both as an automated test.
6. **Can't be validated:** whether a reading comes true. The app never claims to predict.

---

## 8. Design direction

- **Four tabs (owner's choice, 6 Dec), like a weather app.** Above the tabs, always visible: the title, the date and the Moon-sign picker.
  - **Today:** kundali on the left (the largest item; it must be visible on opening). On the right: today's strip (tithi, star, sunrise, sunset, Rahu Kaal), one heads-up line (Ashtama Chandra today first, then the most serious advisory), the four life-area tiles, and the book's reasons for the chosen tile. Below: the next 7 days, with a button to "30 days".
  - **30 days:** the lunar calendar, advisories and coming sign changes, and the slow planets.
  - **Activities:** the "avoid new starts" line, five activity cards, and a day-by-day list for the chosen activity (status, reasons, and the chapter and page of each rule).
  - **How it works:** how to read the chart, the method, the checks, a link to the rulebook sheet, and "how today was read".
- **Desktop first, responsive:** checked at 1440×900, where the kundali, tiles and reasons fit the first screen, and at 820px wide.
  - **Wider than 1100px:** two columns (kundali | everything else); the calendar is two-thirds of the width.
  - **1100px and narrower:** a single column, with the kundali first.
  - **700px and narrower:** the 7-day strip wraps to four columns, and the tiles stack.
  - Kundali text scales with the chart's size (the English sign line hides on very small charts), and the calendar scrolls sideways on phones.
- **Legibility (the owner's eyes decide):**
  - No faint grey. Secondary text is near-white (#cfdce3 or lighter).
  - No italics for explanations. Text is at least 14px (the 12–13px minimum applies only to the English date in calendar cells).
  - Life-area tiles have a fixed layout: a reserved row for the badge, the name, the word and number, then supportive and challenging on two lines, so tiles line up.
- **Main chart:** a **North Indian kundali** drawn in code with **straight lines** (square, both diagonals, inner diamond). It is not the clock's wheel and not a copied image.
  - House 1 at top centre = the chosen Moon sign. Houses run anticlockwise.
  - Each house shows its **sign name (Nepali, then English short form)**, planet abbreviations coloured by verdict, and its **house number + meaning** (e.g. "7 · Partner"). Bare sign numbers were dropped because the owner confused them with house numbers. Every list on screen uses the same words, e.g. "Sun in Scorpio · 7th house (Partner)".
  - The "How today was read" feed uses **plain sentences**, e.g. "Sun is in Scorpio (वृश्चिक), your 7th house (Partner): challenging", with no jargon and no half-typed lines.
  - The selected life area's houses are shaded.
  - The lines draw in on load.
- **Look:** an original **sci-fi console**: dark background, thin crisp **cyan line work**, the kundali in the centre, a **"reasoning feed"** that types out like a terminal (e.g. `Saturn · 12th from Mesha · caution · Phaladeepika 26`), segmented meters, and the 30-day outlook as a line across the bottom. Inspired by a sci-fi terminal reference, but **don't copy any film or TV show's graphics**.
- **No glow or neon blur.** The owner finds it hard to read. Keep lines and text sharp.
- **Fonts:**
  - **Fondamento** (Regular and Italic; SIL Open Font License, free to use and commit) for headings, labels and reading text.
  - A **plain monospace** (e.g. JetBrains Mono or Share Tech Mono, both OFL) for **numbers, times and the terminal feed only**, because Fondamento's old-style numerals sit unevenly.
  - **Noto Serif Devanagari** (OFL) for Nepali text. Fondamento has no Devanagari letters.
- **Colours:** cyan base, with **green = supportive**, **amber = mixed/caution**, **magenta = avoid**. Never use colour alone: always add a word and an icon.
- **Motion:** animate on load and when something changes. No constant busy motion. Include a **"calm mode"** toggle and respect the system's reduced-motion setting.
- **Every number is clickable** and opens its list of reasons, each with its source.
- **Wording:**
  - Say "traditional outlook", never "forecast" or "prediction".
  - Activity windows read "traditionally favourable", never "you should".
  - Health cautions never suggest delaying or changing medical care.
  - Wealth content is not financial advice.
- The design concept made in Claude (desktop, made-up values) is the visual reference.

---

## 9. Repo and licensing

- **Base:** the owner's fork `hustledeity-wq/vedic-outlook` (github.com/hustledeity-wq/vedic-outlook) of **`mmarquez76/AstrologyClock`** (the author's account was formerly `mtaylor76`, as the README's clone line still shows). Licensed **GPL-2.0**. Keep the licence file and credit the original author. The default branch is **master**.
- **The fork is public:** anyone can read what is saved there. Never commit personal data (birth details, addresses) or the book PDFs. The PDFs stay on the owner's computer only.
- **Repo layout so far:** `CLAUDE.md` (this brief) at the top level; `data/rules.json` (transit rules) and `data/activity_rules.json` (activity rules), the app's rulebook; `reference/` (hand-checked answer key for the tests, with its own README; don't edit). The original clock files are unchanged.
  - Fine for personal use. If the app is ever published, our code must also be shared under the GPL.
- **Fonts:** Fondamento is OFL, so it's OK to commit. The Avalors font was dropped (personal-use licence only), so don't add it.
- Never commit secrets or keys.

---

## 10. Phases

| # | Phase | Output |
|---|---|---|
| 0 | Scope | This file ✅ |
| 1 | Rulebook | ✅ v1: *Phaladeepika* ch. 26, 1 and 15 (153 rows, decisions applied 6 Dec). ✅ *Kalaprakasika* activity rules (35 rows; OUR-07 and OUR-08 confirmed by the owner 6 Dec) |
| 1c | Layout | ✅ Tabs chosen 6 Dec (Today · 30 days · Activities · How it works); the kundali is visible on opening. Details in section 8 |
| 2 | Setup | ✅ Fork opened in VS Code; the clock runs locally |
| 3 | Calculations and tests | **In progress: see `docs/phase3-plan.md` (one step per session).** Sidereal positions, panchang, gochara, muhurta, plus the validation in section 7 |
| 4 | Dashboard UI | Built from the design concept |
| 5 | Verify and polish | All checks pass, wording reviewed, calm mode works |

## 11. Out of scope for the MVP

Birth charts and personal readings · Ashtakavarga · Dasha · compatibility matching · remedies (gems, pujas) · logins or accounts · hosting · mobile layout · payments · live AI readings · medical-treatment and marriage timing.
