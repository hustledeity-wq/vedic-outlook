# Independent reference implementation of the activity windows (Python), to compare with the app's JavaScript.
# Run from the project folder:  python3 reference/check_activities.py
import json, sys, collections
RULES = json.load(open('data/activity_rules.json'))['rules']
SKY = json.load(open('reference/sky_sunrise_kathmandu_2026-12-02_to_2027-01-04.json'))[4:34]
EXTRA = json.load(open('reference/panchang_extra_2026-12-02_to_2027-01-04.json'))['days'][4:34]
NAK = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishtha','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati']
SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces']
YOGA = ['Vishkambha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shula','Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyana','Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti']
ACTS = ['Travel','Move into a new home','Start building a house','Buy land or property','Buy a vehicle']
MOON_VEDHA = {7: 2, 1: 5, 6: 12, 11: 8, 10: 4, 3: 9}
def rule(act, kind):
    return [r for r in RULES if r['activity'] == act and r['kind'] == kind and r['status'].startswith('used')]
GEN = {r['kind']: r for r in RULES if r['activity'] == 'All activities' and r['status'].startswith('used')}
def factor(act, kind, val):
    rs = rule(act, kind)
    if rs:
        r = rs[0]
        if val in r['good']: return 'good'
        if val in r['middling']: return 'mid'
        if val in r['neutral']: return 'neutral'
        if val in r['avoid']: return 'avoid'
        if r['unlisted'] in ('avoid', 'good'): return r['unlisted']
    g = GEN[kind]
    if val in g['avoid']: return 'avoid'
    return 'neutral'
def day(act, d, rashi):
    s, x = SKY[d], EXTRA[d]
    lon = s['lon']; sign = {p: int(v // 30) for p, v in lon.items()}
    house = {p: (sign[p] - rashi) % 12 + 1 for p in sign}
    wd = s['dow']; t = s['tithi']; nk = NAK[s['nak']]
    out = {'nak': factor(act, 'nak', nk), 'tithi': factor(act, 'tithi', t), 'day': factor(act, 'day', wd)}
    av = [k for k, v in out.items() if v == 'avoid']
    for r in rule(act, 'sun_sign'):
        if SIGNS[sign['Sun']] in r['avoid']: av.append('sun_sign')
    for r in rule(act, 'retro_combust'):
        if any(x['planets'][p]['retro'] or x['planets'][p]['combust'] for p in r['avoid']): av.append('retro_combust')
    for r in rule(act, 'combust'):
        if any(x['planets'][p]['combust'] for p in r['avoid']): av.append('combust')
    for r in rule(act, 'sankranti'):
        if x['sankranti'] or x['yoga'] == 17: av.append('sankranti')
    for r in rule(act, 'paksha_gate'):
        if t in r['avoid']: av.append('paksha_gate')
    for r in rule(act, 'karana'):
        if x['karana'] in r['avoid']: av.append('karana_act')
    caution = any(t > 15 for r in rule(act, 'paksha'))
    if house['Moon'] == 8: av.append('chandrashtama')
    if YOGA[x['yoga'] - 1] in GEN['yoga']['avoid']: av.append('yoga')
    if x['karana'] in GEN['karana']['avoid']: av.append('karana')
    if (sign['Moon'] - sign['Jupiter']) % 12 + 1 in (6, 8, 12): av.append('sakata')
    h = house['Moon']; cb = h in (1, 3, 6, 7, 10, 11)
    if cb and h in MOON_VEDHA:
        blk = MOON_VEDHA[h]
        if any(house[p] == blk for p in house if p not in ('Moon', 'Mercury')): cb = False
    good = not av and out['nak'] in ('good', 'mid') and out['tithi'] == 'good' and out['day'] in ('good', 'neutral') and cb
    score = (2 if out['nak'] == 'good' else 1) + (1 if out['day'] == 'good' else 0) - (1 if caution else 0)
    return good, score, av, cb, out
if __name__ == '__main__':
    for rashi in range(12):
        line = []
        for a in ACTS:
            g = [(d, sc) for d in range(1, 30) for ok, sc, *_ in [day(a, d, rashi)] if ok]
            g.sort(key=lambda z: (-z[1], z[0]))
            line.append(a.split()[0] + ':' + (','.join(SKY[d]['date'][5:] for d, _ in g[:3]) or 'none'))
        print(SIGNS[rashi][:3], ' | '.join(line))
    # what blocks travel and the others, across the window (sign-independent part)
    for a in ACTS:
        c = collections.Counter()
        for d in range(1, 30):
            c.update(set(day(a, d, 0)[2]) - {'chandrashtama'})
        print(a, dict(c.most_common()))
