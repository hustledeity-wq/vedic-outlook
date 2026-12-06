# Reference values (checked by hand, do not edit)

These are the numbers the design concept used, already checked against independent sources.
New code must reproduce them; they are the answer key for the automated tests (CLAUDE.md, section 7).

| File | What it holds | Checked against |
|---|---|---|
| `golden_tithis_mangsir_16-29_2083.json` | Tithi at Kathmandu sunrise, Mangsir 16-29, 2083 BS | The owner's printed Nepali patro: 14 of 14 match |
| `sky_sunrise_kathmandu_2026-12-02_to_2027-01-04.json` | Sidereal (Lahiri) longitudes of the nine planets, tithi, nakshatra, sunrise, sunset, Rahu Kaal, BS date | pyswisseph (Moshier); tithis vs the patro |
| `panchang_extra_2026-12-02_to_2027-01-04.json` | Nitya yoga, karana, Sankranti, retrograde and combust flags at sunrise | vedicmarga.com and drik panchang for 6, 7, 12, 25, 30, 31 Dec |
| `expected_activity_windows_dec2026.json` | What the Activities tab shows for all 12 signs x 5 activities | Two separate implementations agree 60/60 |
| `check_activities.py` | The Python reference implementation of the activity rules | Run from the project folder: `python3 reference/check_activities.py` |
