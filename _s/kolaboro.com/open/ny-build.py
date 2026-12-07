#!/usr/bin/env python3
"""p55 (6 Dec 2026): New York City new residential buildings from the Department of Buildings job filings
(NYC Open Data, DOB Job Application Filings, dataset ic3t-wcy2; job type NB, document 01, 3 or more proposed homes).
One record per building (BIN, else BBL), latest filing kept. Owner names are copied only for companies, never people.
Output: data/ny/000..127.json, data/ny/index.json, data/ny/b/<borough>.json, data/ny/search.json. Usage: build_ny.py <site dir> <nb.jsonl>"""
import json, os, re, sys, glob, gzip, math, collections, datetime, statistics

SITE = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pub/_s/kolaboro.com'
RAW = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/nyc/nb.jsonl'
OUT = os.path.join(SITE, 'data/ny'); NB = 128
TODAY = datetime.date(2026, 12, 6)
SRC = 'https://data.cityofnewyork.us/Housing-Development/DOB-Job-Application-Filings/ic3t-wcy2'


def fnv(t):
    h = 0x811c9dc5
    for c in t.encode(): h = ((h ^ c) * 0x01000193) & 0xffffffff
    return h


def slugify(s): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', str(s).lower())).strip('-')[:80]


def tc(s):
    s = re.sub(r'\s+', ' ', str(s or '').strip()); out = []
    for w in s.split(' '):
        lw = w.lower()
        if re.fullmatch(r'\d+(st|nd|rd|th)?', lw) or re.fullmatch(r'\d+-\d+', lw): out.append(lw); continue
        if lw in ('llc', 'llc.', 'l.l.c.', 'lp', 'l.p.', 'inc', 'inc.', 'corp', 'corp.', 'nyc', 'ny', 'hdfc', 'ii', 'iii', 'iv'): out.append({'l.l.c.': 'LLC', 'llc.': 'LLC', 'l.p.': 'LP', 'inc.': 'Inc.', 'corp.': 'Corp.'}.get(lw, lw.upper() if lw not in ('inc', 'corp') else lw.capitalize())); continue
        out.append(lw[:1].upper() + lw[1:])
    return ' '.join(out)


def d1(s):
    for f in ('%m/%d/%Y', '%Y-%m-%dT%H:%M:%S.%f'):
        try: return datetime.datetime.strptime((s or '').strip(), f).date()
        except Exception: pass
    return None


def fi(v):
    try: return int(float(str(v).replace(',', '')))
    except Exception: return None


BOR = {'MANHATTAN': 'Manhattan', 'BROOKLYN': 'Brooklyn', 'QUEENS': 'Queens', 'BRONX': 'Bronx', 'STATEN ISLAND': 'Staten Island'}
BCODE = {'Manhattan': 1, 'Bronx': 2, 'Brooklyn': 3, 'Queens': 4, 'Staten Island': 5}
rows = []
for l in open(RAW):
    r = json.loads(l)
    u = fi(r.get('proposed_dwelling_units'))
    if not u or u < 3 or r.get('withdrawal_flag') not in (None, '0', 0): continue
    if r.get('job_status') in ('9',) : continue
    rows.append(r)
# p56: DOB NOW filings (jobs filed from 2020 on the new system), mapped to the same fields
NOWMAP = {'LOC Issued': 'SIGNED OFF', 'CO Issued': 'CO ISSUED', 'Approved': 'PLAN EXAM - APPROVED', 'Permit Entire': 'PERMIT ISSUED - ENTIRE JOB/WORK', 'Permit Issued': 'PERMIT ISSUED - ENTIRE JOB/WORK'}
NOW = os.path.join(os.path.dirname(RAW), 'dobnow.jsonl')
if os.path.exists(NOW):
    for l in open(NOW):
        q = json.loads(l)
        u = fi(q.get('proposed_dwelling_units'))
        if not u or u < 3 or 'Withdrawn' in (q.get('filing_status') or ''): continue
        stt = NOWMAP.get(q.get('filing_status'), 'IN REVIEW')
        rows.append({'job__': (q.get('job_filing_number') or '').split('-')[0], 'borough': (q.get('borough') or '').upper(), 'house__': q.get('house_no'), 'street_name': q.get('street_name'),
                     'block': q.get('block'), 'lot': q.get('lot'), 'bin__': q.get('bin'), 'bbl': q.get('bbl'), 'job_status_descrp': stt, 'pre__filing_date': q.get('filing_date'),
                     'approved': q.get('approved_date'), 'fully_permitted': q.get('first_permit_date'), 'signoff_date': q.get('current_status_date') if stt in ('SIGNED OFF', 'CO ISSUED') else None,
                     'proposed_no_of_stories': q.get('proposed_no_of_stories'), 'proposed_height': q.get('proposed_height'), 'proposed_dwelling_units': q.get('proposed_dwelling_units'),
                     'owner_s_business_name': q.get('owner_s_business_name'), 'owner_type': q.get('owner_type'), 'gis_latitude': q.get('latitude'), 'gis_longitude': q.get('longitude'),
                     'gis_nta_name': q.get('nta'), 'total_construction_floor_area': q.get('total_construction_floor_area'), '_now': True})
best = {}
for r in rows:
    k = (r.get('bin__') or '').strip()
    if not k or k.endswith('000000') or k in ('1000000', '2000000', '3000000', '4000000', '5000000'): k = 'bbl' + (r.get('bbl') or (r.get('borough', '') + r.get('block', '') + r.get('lot', '')))
    d = d1(r.get('pre__filing_date')) or datetime.date(1900, 1, 1)
    if k not in best or d > best[k][0]: best[k] = (d, r)

taken = set()
np_ = os.path.join(SITE, 'data/named.json')
try: taken |= {p['s'] for p in json.load(open(np_) if os.path.exists(np_) else gzip.open(np_ + '.gz'))['projects']}
except Exception as e: print('named not read', e)
for d in ('rg', 'fl'):
    for f in glob.glob(os.path.join(SITE, 'data', d, '[0-9][0-9][0-9].json')): taken |= set(json.load(open(f))['d'])
KEEP = {}
for f in glob.glob(os.path.join(OUT, '[0-9][0-9][0-9].json')):
    for s, r in json.load(open(f))['d'].items(): KEEP[r['bk']] = s
taken |= set(KEEP.values())

recs = {}
for k, (fdte, r) in sorted(best.items(), key=lambda x: x[0]):
    bor = BOR.get((r.get('borough') or '').upper());
    if not bor: continue
    house = (r.get('house__') or '').strip(); street = tc(r.get('street_name'))
    name = (house + ' ' + street).strip() + ', ' + bor
    if k in KEEP: s = KEEP[k]
    else:
        base = slugify(house + ' ' + street + ' ' + bor + ' ny'); s = base; n = 2
        while s in taken: s = '%s-%d' % (base, n); n += 1
    taken.add(s)
    dates = {kk: d1(r.get(src)) for kk, src in (('filed', 'pre__filing_date'), ('appr', 'approved'), ('perm', 'fully_permitted'), ('done', 'signoff_date'))}
    biz = tc(r.get('owner_s_business_name')) if (r.get('owner_s_business_name') or '').strip() not in ('', 'N/A', 'NA', 'NONE', '.') else None
    if biz and re.fullmatch(r'[A-Za-z]+\s+[A-Za-z]+', biz) and not re.search(r'(LLC|Inc|Corp|LP|Associates|Development|Realty|Group|Holdings|Partners|Trust|HDFC|Company|Co\b)', biz, re.I): biz = None   # looks like a person's name
    try: la, ln = float(r.get('gis_latitude')), float(r.get('gis_longitude'))
    except Exception: la = ln = None
    rec = {'bk': k, 'job': r.get('job__'), 'n': name, 'house': house or None, 'street': street, 'bor': bor, 'nta': r.get('gis_nta_name'), 'block': (r.get('block') or '').lstrip('0') or None,
           'lot': (r.get('lot') or '').lstrip('0') or None, 'bin': (r.get('bin__') or '').strip() or None, 'u': fi(r.get('proposed_dwelling_units')), 'fl': fi(r.get('proposed_no_of_stories')),
           'ht': fi(r.get('proposed_height')), 'area': fi(r.get('total_construction_floor_area')), 'occ': r.get('proposed_occupancy'), 'zone': r.get('zoning_dist1'),
           'st': r.get('job_status_descrp'), 'own': biz, 'ot': (r.get('owner_type') or '').title() or None, 'np': r.get('non_profit') == 'Y' or None,
           'lm': r.get('landmarked') == 'Y' or None, 'now': r.get('_now') or None, 'le': r.get('little_e') == 'Y' or None, 'rd': TODAY.isoformat()}
    for kk, v in dates.items():
        if v and v.year > 1950: rec[kk] = v.isoformat()
    if la and ln and 40.4 < la < 41 and -74.3 < ln < -73.6: rec['ge'] = [round(la, 5), round(ln, 5)]
    if rec.get('perm') and rec.get('done'): rec['pm2d'] = round((datetime.date.fromisoformat(rec['done']) - datetime.date.fromisoformat(rec['perm'])).days / 30.44)
    if rec.get('filed') and rec.get('perm'): rec['f2p'] = round((datetime.date.fromisoformat(rec['perm']) - datetime.date.fromisoformat(rec['filed'])).days / 30.44)
    recs[s] = {kk: v for kk, v in rec.items() if v not in (None, '', [])}

# nearby new buildings within 500 m
G = collections.defaultdict(list)
for s, r in recs.items():
    if r.get('ge'): G[(int(r['ge'][0] * 200), int(r['ge'][1] * 200))].append(s)
def km(a, b):
    q = math.pi / 180; x = math.sin((b[0] - a[0]) * q / 2) ** 2 + math.cos(a[0] * q) * math.cos(b[0] * q) * math.sin((b[1] - a[1]) * q / 2) ** 2
    return 12742 * math.asin(math.sqrt(x))
for s, r in recs.items():
    if not r.get('ge'): continue
    gi, gj = int(r['ge'][0] * 200), int(r['ge'][1] * 200); c = []
    for di in (-1, 0, 1):
        for dj in (-1, 0, 1):
            for t in G.get((gi + di, gj + dj), []):
                if t != s:
                    d = km(r['ge'], recs[t]['ge'])
                    if d <= 0.5: c.append((d, t))
    c.sort()
    if c: r['nb'] = [[t, recs[t]['n'], int(d * 1000), recs[t].get('u'), recs[t].get('st'), (recs[t].get('done') or '')[:4]] for d, t in c[:6]]

os.makedirs(os.path.join(OUT, 'b'), exist_ok=True)
Bk = collections.defaultdict(dict)
for s, r in recs.items(): Bk['%03d' % (fnv(s) % NB)][s] = r
for i in range(NB): json.dump({'v': 1, 'd': Bk.get('%03d' % i, {})}, open(os.path.join(OUT, '%03d.json' % i), 'w'), ensure_ascii=False, separators=(',', ':'))
BYB = collections.defaultdict(list)
for s, r in recs.items(): BYB[r['bor']].append((s, r))
bst = []
for b, L in BYB.items():
    L.sort(key=lambda x: x[1].get('filed') or '', reverse=True)
    json.dump({'v': 1, 'borough': b, 'rows': [[s, r['n'], r.get('nta'), r.get('u'), r.get('fl'), (r.get('filed') or '')[:4], r.get('st')] for s, r in L]}, open(os.path.join(OUT, 'b', slugify(b) + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    p2d = [r['pm2d'] for _, r in L if 'pm2d' in r and 0 <= r['pm2d'] < 240]
    bst.append({'name': b, 'slug': slugify(b), 'n': len(L), 'units': sum(r.get('u') or 0 for _, r in L), 'signed_off': sum(1 for _, r in L if r.get('done')),
                'median_permit_to_signoff_months': statistics.median(p2d) if p2d else None, 'filed_since_2020': sum(1 for _, r in L if (r.get('filed') or '') >= '2020')})
NTA = collections.defaultdict(list)
for r in recs.values():
    if r.get('nta') and 'pm2d' in r and 0 <= r['pm2d'] < 240: NTA[r['nta']].append(r['pm2d'])
idx = {'v': 1, 'updated': TODAY.isoformat(), 'source': 'NYC Department of Buildings, job application filings (NYC Open Data ic3t-wcy2)', 'source_url': SRC, 'count': len(recs),
       'units': sum(r.get('u') or 0 for r in recs.values()), 'signed_off': sum(1 for r in recs.values() if r.get('done')), 'boroughs': sorted(bst, key=lambda x: -x['n']),
       'nta': sorted([[k, len(v), statistics.median(v)] for k, v in NTA.items() if len(v) >= 10], key=lambda x: -x[1]),
       'by_year': dict(sorted(collections.Counter((r.get('filed') or '')[:4] for r in recs.values() if r.get('filed')).items())),
       's': [[s, r.get('filed') or ''] for s, r in recs.items()]}
json.dump(idx, open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump({'v': 1, 'rows': [[s, r['n'], r.get('nta') or '', r.get('u'), (r.get('filed') or '')[:4], r.get('st') or ''] for s, r in recs.items()]}, open(os.path.join(OUT, 'search.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('nyc buildings', len(recs), 'units', idx['units'], 'signed off', idx['signed_off'], 'with nearby', sum('nb' in r for r in recs.values()))
