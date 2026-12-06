#!/usr/bin/env python3
"""p51 (4 Dec 2026): derived registry products from data/rg/ buckets.
Writes data/rg/devs.json (developer track records), data/rg/areas.json (district stats),
data/rg/search.json (compact search index), data/rg/feed.json (latest certificates and abandoned),
adds by_year to index.json, and writes open/rg-datapackage.json and open/rg-openapi.json.
Every number is counted from the register records in the buckets; nothing is estimated here.
Usage: build_rg2.py <site dir>"""
import json, os, re, sys, glob, statistics, collections, datetime

SITE = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pub/_s/kolaboro.com'
RG = os.path.join(SITE, 'data/rg')
ORIGIN = 'https://kolaboro.com'


def slugify(s):
    return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', str(s).lower())).strip('-')[:80]


def norm_dev(s):
    s = str(s or '').lower().replace('&', ' and ')
    s = re.sub(r'\b(sdn\.?\s*bhd\.?|bhd\.?|berhad|sendirian)\b', ' ', s)
    s = re.sub(r'\([^)]*\)', ' ', s)
    return re.sub(r'[^a-z0-9]', '', s)


def gap(r):
    if r.get('st') != 'completed' or not r.get('vp') or not r.get('done'): return None
    return round((datetime.date.fromisoformat(r['done']) - datetime.date.fromisoformat(r['vp'])).days / 30.44)


def med(a):
    return statistics.median(a) if a else None


recs = {}
for f in sorted(glob.glob(os.path.join(RG, '[0-9][0-9][0-9].json'))):
    recs.update(json.load(open(f))['d'])
I = json.load(open(os.path.join(RG, 'index.json')))

# Kolaboro developer profiles (named.json) for entity linking, matched on a normalised legal name
kd = {}
try:
    import gzip
    _np = os.path.join(SITE, 'data/named.json')
    for p in json.load(open(_np) if os.path.exists(_np) else gzip.open(_np + '.gz'))['projects']:
        if p.get('dv') and p.get('dvs') and (p.get('co') == 'Malaysia' or p.get('mk') in I.get('by_market', {})):
            k = norm_dev(p['dv'])
            if len(k) >= 4: kd.setdefault(k, p['dvs'])
except Exception as e:
    print('named.json not read:', e)


def summary(rows):
    g = [x for x in (gap(r) for r in rows) if x is not None]
    pr = [r['pmin'] for r in rows if isinstance(r.get('pmin'), (int, float)) and r['pmin'] > 0 and r.get('cur') == 'MYR']
    yrs = [r['done'][:4] for r in rows if r.get('done')]
    return {'n': len(rows), 'completed': sum(r.get('st') == 'completed' for r in rows), 'abandoned': sum(r.get('st') == 'abandoned' for r in rows),
            'both': len(g), 'late': sum(x >= 1 for x in g), 'late12': sum(x >= 12 for x in g), 'median_gap': med(g),
            'median_entry_price_myr': round(med(pr)) if pr else None, 'units': sum(r.get('u') or 0 for r in rows),
            'first': min(yrs) if yrs else None, 'last': max(yrs) if yrs else None}


# 1 developers
BYD = collections.defaultdict(list)
for s, r in recs.items():
    if r.get('dv'): BYD[r['dv']].append((s, r))
devs, taken = {}, set()
# p54: a developer page keeps its URL across rebuilds (slug by legal name from the previous devs.json)
KEEPD = {}
for _pf in [os.environ.get('RG_PREV_DEVS', ''), os.path.join(RG, 'devs.json')]:
    try:
        if _pf and os.path.exists(_pf): KEEPD.update({v['name']: k for k, v in json.load(open(_pf))['d'].items()}); break
    except Exception: pass
taken |= set(KEEPD.values())
for name, L in BYD.items():
    if name in KEEPD: sl = KEEPD[name]
    else:
        sl = slugify(re.sub(r'\b(sdn\.?\s*bhd\.?|berhad|bhd\.?)\b', '', name, flags=re.I)) or slugify(name)
        base, k = sl, 2
        while sl in taken: sl = '%s-%d' % (base, k); k += 1
    taken.add(sl)
    rows = [r for _, r in L]
    sm = summary(rows)
    L.sort(key=lambda x: x[1].get('done') or '', reverse=True)
    sm.update({'name': name, 'slug': sl, 'markets': sorted({r['mk'] for r in rows}),
               'areas': [a for a, _ in collections.Counter(r.get('ar') for r in rows if r.get('ar')).most_common(5)],
               'projects': [[s, r['n'], r.get('ar'), r['st'], r.get('done'), gap(r)] for s, r in L[:300]]})
    k2 = norm_dev(name)
    if k2 in kd: sm['kolaboro'] = ORIGIN + '/developers/' + kd[k2] + '/'
    devs[sl] = sm
# p53: full records (with project lists) in 32 buckets by FNV-1a of the slug; devs.json keeps the summaries only
def fnv(t):
    h = 0x811c9dc5
    for c in t.encode():
        h = ((h ^ c) * 0x01000193) & 0xffffffff
    return h
os.makedirs(os.path.join(RG, 'dv'), exist_ok=True)
DB = collections.defaultdict(dict)
for k, v in devs.items(): DB['%02d' % (fnv(k) % 32)][k] = v
for b, d in DB.items(): json.dump({'v': 1, 'd': d}, open(os.path.join(RG, 'dv', b + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
slim = {k: {kk: vv for kk, vv in v.items() if kk != 'projects'} for k, v in devs.items()}
json.dump({'v': 1, 'updated': I['updated'], 'source': I['source'], 'late_rule': 'late = completion certificate dated 1 month or more after the possession date in the sale and purchase agreement (as last amended on the register)',
           'count': len(devs), 'buckets': 32, 'd': slim}, open(os.path.join(RG, 'devs.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# p54: nearest registry projects within 3 km (haversine), from the register's own coordinates
import math
GEO = [(s, r['ge'][0], r['ge'][1]) for s, r in recs.items() if r.get('ge')]
GRID = collections.defaultdict(list)
for s, la, ln in GEO: GRID[(int(la * 20), int(ln * 20))].append((s, la, ln))
def km(a, b, c, d):
    p = math.pi / 180; x = math.sin((c - a) * p / 2) ** 2 + math.cos(a * p) * math.cos(c * p) * math.sin((d - b) * p / 2) ** 2
    return 12742 * math.asin(math.sqrt(x))
NB = {}
for s, la, ln in GEO:
    gi, gj = int(la * 20), int(ln * 20); cand = []
    for di in (-1, 0, 1):
        for dj in (-1, 0, 1):
            for t, la2, ln2 in GRID.get((gi + di, gj + dj), []):
                if t != s:
                    dd = km(la, ln, la2, ln2)
                    if dd <= 3: cand.append((dd, t))
    cand.sort()
    if cand: NB[s] = [[t, recs[t]['n'], round(dd, 1), recs[t]['st'], (recs[t].get('done') or '')[:4]] for dd, t in cand[:6]]

# 1b developer and district slugs written back into the buckets, so a project page links to both without loading devs.json
import hashlib
dsl = {v['name']: k for k, v in devs.items()}
for f in sorted(glob.glob(os.path.join(RG, '[0-9][0-9][0-9].json'))):
    b = json.load(open(f))
    for s, r in b['d'].items():
        if r.get('dv') in dsl:
            r['ds'] = dsl[r['dv']]; v = devs[r['ds']]; r['dst'] = [v['n'], v['both'], v['late'], v['late12'], v['abandoned']]
        if r.get('ar'): r['as'] = slugify(r['ar'])
        if s in NB: r['nb'] = NB[s]
        else: r.pop('nb', None)
    json.dump(b, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
I['sha256'] = {os.path.basename(f)[:3]: hashlib.sha256(open(f, 'rb').read()).hexdigest() for f in sorted(glob.glob(os.path.join(RG, '[0-9][0-9][0-9].json')))}

# 2 areas (district, state)
BYA = collections.defaultdict(list)
for s, r in recs.items():
    if r.get('ar'): BYA[r['ar']].append(r)
areas = {}
for a, rows in BYA.items():
    sm = summary(rows); sm.update({'name': a, 'slug': slugify(a), 'market': collections.Counter(r['mk'] for r in rows).most_common(1)[0][0],
                                   'state': a.split(',')[-1].strip()})
    areas[sm['slug']] = sm
json.dump({'v': 1, 'updated': I['updated'], 'count': len(areas), 'd': areas}, open(os.path.join(RG, 'areas.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# 3 national stats for the risk model, by year of certificate
nat = summary(list(recs.values()))
BYY = collections.defaultdict(list)
for r in recs.values():
    if r.get('done'): BYY[r['done'][:4]].append(r)
by_year = {y: {'n': len(v), 'both': s['both'], 'late': s['late'], 'late12': s['late12'], 'median_gap': s['median_gap']} for y, v in sorted(BYY.items()) for s in [summary(v)]}
I['by_year'] = by_year
I['national'] = {k: nat[k] for k in ('n', 'completed', 'abandoned', 'both', 'late', 'late12', 'median_gap', 'median_entry_price_myr', 'units')}
I['derived'] = {'developers': ORIGIN + '/data/rg/devs.json', 'areas': ORIGIN + '/data/rg/areas.json', 'search': ORIGIN + '/data/rg/search.json', 'feed': ORIGIN + '/data/rg/feed.json'}
json.dump(I, open(os.path.join(RG, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# 4 search index: [slug, name, developer slug, area, status, year]
dslug = {v['name']: k for k, v in devs.items()}
S = [[s, r['n'], dslug.get(r.get('dv'), ''), r.get('ar') or '', r['st'], (r.get('done') or '')[:4]] for s, r in recs.items()]
json.dump({'v': 1, 'cols': ['slug', 'name', 'developer_slug', 'area', 'status', 'year'], 'rows': S}, open(os.path.join(RG, 'search.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# 5 feed: newest certificates and every abandoned project
new = sorted((x for x in recs.items() if x[1].get('done')), key=lambda x: x[1]['done'], reverse=True)[:60]
ab = [x for x in recs.items() if x[1]['st'] == 'abandoned']
json.dump({'v': 1, 'updated': I['updated'], 'latest_certificates': [[s, r['n'], r.get('dv'), r.get('ar'), r['done'], gap(r)] for s, r in new],
           'abandoned': [[s, r['n'], r.get('dv'), r.get('ar'), r.get('u')] for s, r in sorted(ab, key=lambda x: x[1]['n'])]},
          open(os.path.join(RG, 'feed.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# 6 open data descriptors
OP = os.path.join(SITE, 'open')
res = [{'name': 'index', 'path': ORIGIN + '/data/rg/index.json', 'format': 'json'}, {'name': 'developers', 'path': ORIGIN + '/data/rg/devs.json', 'format': 'json'},
       {'name': 'areas', 'path': ORIGIN + '/data/rg/areas.json', 'format': 'json'}, {'name': 'search', 'path': ORIGIN + '/data/rg/search.json', 'format': 'json'}]
for mk in I['by_market']:
    res.append({'name': 'projects-' + slugify(mk), 'path': ORIGIN + '/data/rg/m/%s.csv' % slugify(mk), 'format': 'csv', 'mediatype': 'text/csv',
                'schema': {'fields': [{'name': n, 'type': t} for n, t in [('slug', 'string'), ('name', 'string'), ('area', 'string'), ('status', 'string'), ('completed', 'date'), ('developer', 'string'), ('url', 'string')]]}})
json.dump({'name': 'kolaboro-registry-projects', 'title': 'Kolaboro registry projects: promised handover vs completion certificate', 'version': I['updated'],
           'licenses': [{'name': 'CC-BY-4.0', 'path': 'https://creativecommons.org/licenses/by/4.0/'}], 'homepage': ORIGIN + '/projects/registry/',
           'sources': [{'title': 'KPKT TEDUH (Malaysia housing ministry)', 'path': 'https://teduh.kpkt.gov.my/'}], 'resources': res},
          open(os.path.join(OP, 'rg-datapackage.json'), 'w'), indent=1, ensure_ascii=False)

slugp = {'name': 'slug', 'in': 'path', 'required': True, 'schema': {'type': 'string', 'pattern': '^[a-z0-9-]{1,90}$'}}
ok = lambda d: {'200': {'description': d, 'content': {'application/json': {}}}, '404': {'description': 'Not found'}}
json.dump({'openapi': '3.1.0', 'info': {'title': 'Kolaboro registry API', 'version': '1.0', 'license': {'name': 'CC BY 4.0', 'url': 'https://creativecommons.org/licenses/by/4.0/'},
           'description': 'Housing projects read from official registers: promised possession date vs completion certificate, developer track records, district base rates and a delivery-delay risk estimate. Free, no key, CORS open.'},
           'servers': [{'url': ORIGIN}],
           'paths': {
               '/api/v1/registry/{slug}': {'get': {'summary': 'One registry project', 'parameters': [slugp], 'responses': ok('Project record')}},
               '/api/v1/registry/search': {'get': {'summary': 'Search projects by name, developer or district', 'parameters': [
                   {'name': 'q', 'in': 'query', 'required': True, 'schema': {'type': 'string', 'minLength': 2, 'maxLength': 80}},
                   {'name': 'status', 'in': 'query', 'schema': {'type': 'string', 'enum': ['completed', 'abandoned']}},
                   {'name': 'limit', 'in': 'query', 'schema': {'type': 'integer', 'minimum': 1, 'maximum': 50}}], 'responses': ok('Matches')}},
               '/api/v1/registry/developer/{slug}': {'get': {'summary': 'Developer delivery track record', 'parameters': [slugp], 'responses': ok('Track record')}},
               '/api/v1/registry/area/{slug}': {'get': {'summary': 'District base rates', 'parameters': [slugp], 'responses': ok('District stats')}},
               '/api/v1/registry/risk': {'get': {'summary': 'Delivery-delay risk estimate from the register (developer and district shrunk toward the national rate)', 'parameters': [
                   {'name': 'developer', 'in': 'query', 'schema': {'type': 'string'}}, {'name': 'area', 'in': 'query', 'schema': {'type': 'string'}}], 'responses': ok('Estimate with the counts behind it')}},
               '/api/v1/registry/badge/{slug}.svg': {'get': {'summary': 'Embeddable SVG badge for a project or developer (dev-<slug>)', 'parameters': [slugp], 'responses': {'200': {'description': 'SVG', 'content': {'image/svg+xml': {}}}}}},
               '/api/v1/registry/feed.xml': {'get': {'summary': 'Atom feed: newest completion certificates and abandoned projects', 'responses': {'200': {'description': 'Atom', 'content': {'application/atom+xml': {}}}}}}}},
          open(os.path.join(OP, 'rg-openapi.json'), 'w'), indent=1)
print('devs', len(devs), 'linked', sum('kolaboro' in v for v in devs.values()), 'areas', len(areas), 'years', len(by_year), 'search', len(S), 'abandoned', len(ab))
