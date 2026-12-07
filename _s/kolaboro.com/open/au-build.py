#!/usr/bin/env python3
"""p56 (7 Dec 2026): New South Wales strata schemes (3+ lots) from the NSW Spatial Services StrataHub layer
(portal.spatial.nsw.gov.au/server/rest/services/StrataHub/MapServer/0): plan number, registration date, address, suburb, LGA, lot total, site area, centroid.
Output: data/au/000..127.json, data/au/index.json, data/au/l/<lga>.json, data/au/search.json. Usage: build_au.py <site dir> <sp.jsonl>"""
import json, os, re, sys, glob, gzip, math, collections, datetime, statistics

SITE = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pub/_s/kolaboro.com'
RAW = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/nsw/sp.jsonl'
OUT = os.path.join(SITE, 'data/au'); NB = 128
TODAY = datetime.date(2026, 12, 7)


def fnv(t):
    h = 0x811c9dc5
    for c in t.encode(): h = ((h ^ c) * 0x01000193) & 0xffffffff
    return h


def slugify(s): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', str(s).lower())).strip('-')[:80]


def tc(s):
    out = []
    for w in re.sub(r'\s+', ' ', str(s or '').strip()).split(' '):
        lw = w.lower()
        if re.fullmatch(r'[\d/&-]+[a-z]?', lw): out.append(lw.upper() if re.search(r'\d[a-z]$', lw) else lw); continue
        if lw in ('nsw', 'lga'): out.append(lw.upper()); continue
        if lw.startswith('mc') and len(lw) > 2: out.append('Mc' + lw[2:3].upper() + lw[3:]); continue
        out.append(lw[:1].upper() + lw[1:])
    return ' '.join(out)


taken = set()
np_ = os.path.join(SITE, 'data/named.json')
try: taken |= {p['s'] for p in json.load(open(np_) if os.path.exists(np_) else gzip.open(np_ + '.gz'))['projects']}
except Exception as e: print('named not read', e)
for d in ('rg', 'fl', 'ny'):
    for f in glob.glob(os.path.join(SITE, 'data', d, '[0-9][0-9][0-9].json')): taken |= set(json.load(open(f))['d'])
KEEP = {}
for f in glob.glob(os.path.join(OUT, '[0-9][0-9][0-9].json')):
    for s, r in json.load(open(f))['d'].items(): KEEP[r['sp']] = s
taken |= set(KEEP.values())

recs = {}
for l in open(RAW):
    a = json.loads(l)
    n = a.get('lottotal') or 0
    if n < 3 or not a.get('planlabel'): continue
    sub = tc(a.get('suburb')); addr = tc(a.get('address'))
    street = re.sub(r'\s+' + re.escape(sub) + r'$', '', addr, flags=re.I) if sub else addr
    sp = a['planlabel']
    name = (street + ', ' + sub if street and sub and street != sub else addr or sp)
    if sp in KEEP: s = KEEP[sp]
    else:
        base = slugify((street or sp) + ' ' + (sub or '') + ' nsw'); s = base; k = 2
        while s in taken: s = '%s-%d' % (base, k); k += 1
    taken.add(s)
    rd = datetime.datetime.fromtimestamp(a['registrationdate'] / 1000, datetime.timezone.utc).date() if a.get('registrationdate') is not None else None
    rec = {'sp': sp, 'n': name, 'street': street or None, 'sub': sub or None, 'lga': tc(a.get('lga')) or None, 'pc': a.get('postcode'), 'u': n,
           'reg': rd.isoformat() if rd else None, 'age': (TODAY.year - rd.year) if rd else None, 'site': round(a['shape_Area']) if a.get('shape_Area') else None, 'rd': TODAY.isoformat()}
    if a.get('lat') and a.get('lng') and -38 < a['lat'] < -28 and 140 < a['lng'] < 154: rec['ge'] = [a['lat'], a['lng']]
    recs[s] = {k: v for k, v in rec.items() if v not in (None, '', [])}

G = collections.defaultdict(list)
for s, r in recs.items():
    if r.get('ge'): G[(int(r['ge'][0] * 300), int(r['ge'][1] * 300))].append(s)
def km(a, b):
    q = math.pi / 180; x = math.sin((b[0] - a[0]) * q / 2) ** 2 + math.cos(a[0] * q) * math.cos(b[0] * q) * math.sin((b[1] - a[1]) * q / 2) ** 2
    return 12742 * math.asin(math.sqrt(x))
for s, r in recs.items():
    if not r.get('ge'): continue
    gi, gj = int(r['ge'][0] * 300), int(r['ge'][1] * 300); c = []
    for di in (-1, 0, 1):
        for dj in (-1, 0, 1):
            for t in G.get((gi + di, gj + dj), []):
                if t != s:
                    d = km(r['ge'], recs[t]['ge'])
                    if d <= 0.3: c.append((d, t))
    c.sort()
    if c: r['nb'] = [[t, recs[t]['n'], int(d * 1000), recs[t]['u'], (recs[t].get('reg') or '')[:4]] for d, t in c[:6]]

os.makedirs(os.path.join(OUT, 'l'), exist_ok=True)
Bk = collections.defaultdict(dict)
for s, r in recs.items(): Bk['%03d' % (fnv(s) % NB)][s] = r
for i in range(NB): json.dump({'v': 1, 'd': Bk.get('%03d' % i, {})}, open(os.path.join(OUT, '%03d.json' % i), 'w'), ensure_ascii=False, separators=(',', ':'))
BYL = collections.defaultdict(list)
for s, r in recs.items(): BYL[r.get('lga') or 'Unknown'].append((s, r))
lst = []
for g, L in BYL.items():
    L.sort(key=lambda x: (x[1].get('sub') or '', x[1]['n']))
    json.dump({'v': 1, 'lga': g, 'rows': [[s, r['n'], r.get('sub'), r['u'], (r.get('reg') or '')[:4], r['sp']] for s, r in L]}, open(os.path.join(OUT, 'l', slugify(g) + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    ages = [r['age'] for _, r in L if r.get('age') is not None]
    lst.append({'name': g, 'slug': slugify(g), 'n': len(L), 'lots': sum(r['u'] for _, r in L), 'median_age': statistics.median(ages) if ages else None,
                'since_2018': sum(1 for _, r in L if (r.get('reg') or '') >= '2018'), 'big': sum(1 for _, r in L if r['u'] >= 50)})
ages = [r['age'] for r in recs.values() if r.get('age') is not None]
idx = {'v': 1, 'updated': TODAY.isoformat(), 'source': 'NSW Spatial Services, StrataHub strata plan layer', 'source_url': 'https://portal.spatial.nsw.gov.au/server/rest/services/StrataHub/MapServer/0',
       'count': len(recs), 'lots': sum(r['u'] for r in recs.values()), 'median_age': statistics.median(ages) if ages else None, 'since_2018': sum(1 for r in recs.values() if (r.get('reg') or '') >= '2018'),
       'by_decade': dict(sorted(collections.Counter(r['reg'][:3] + '0s' for r in recs.values() if r.get('reg')).items())), 'lgas': sorted(lst, key=lambda x: -x['n']),
       's': [[s, r.get('reg') or ''] for s, r in recs.items()]}
json.dump(idx, open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump({'v': 1, 'rows': [[s, r['n'], r.get('lga') or '', r['u'], (r.get('reg') or '')[:4], r['sp']] for s, r in recs.items()]}, open(os.path.join(OUT, 'search.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('nsw strata', len(recs), 'lots', idx['lots'], 'lgas', len(lst), 'since 2018', idx['since_2018'], 'with nearby', sum('nb' in r for r in recs.values()))
