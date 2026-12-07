#!/usr/bin/env python3
"""p61 (7 Dec 2026): map tiles of the register records that carry coordinates, for the "Buildings from official registers" layer on /map/.
Input: the published buckets data/rg (Malaysia), data/ny (New York City), data/au (New South Wales). Florida's register has no coordinates.
Output: data/geo/r/<lat10>_<lon10>.json, one file per 0.1 degree cell (about 11 km): {"v":1,"c":[[reg, slug, name, lat, lon, homes, year, abandoned]]}
and data/geo/r/index.json with the cells and counts. Nothing is geocoded here: the coordinates are the ones each register publishes."""
import json, glob, os, sys, math, collections
SITE = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pub/_s/kolaboro.com'
OUT = os.path.join(SITE, 'data/geo/r'); os.makedirs(OUT, exist_ok=True)
cells = collections.defaultdict(list); by = collections.Counter(); skipped = collections.Counter()
def add(reg, slug, x, year, ab=0):
    ge = x.get('ge')
    if not ge or len(ge) != 2: skipped[reg] += 1; return
    la, lo = float(ge[0]), float(ge[1])
    if not (-85 < la < 85 and -180 <= lo <= 180) or (la == 0 and lo == 0): skipped[reg] += 1; return
    key = '%d_%d' % (math.floor(la * 10), math.floor(lo * 10))
    cells[key].append([reg, slug, x.get('n') or slug, round(la, 5), round(lo, 5), x.get('u') or 0, year or '', ab]); by[reg] += 1
for f in sorted(glob.glob(os.path.join(SITE, 'data/rg/[0-9][0-9][0-9].json'))):
    for s, x in json.load(open(f))['d'].items():
        d = x.get('done') or ''
        add('m', s, x, d[:4] if d and d <= '2026-12-31' else '', 1 if x.get('st') == 'abandoned' else 0)
for f in sorted(glob.glob(os.path.join(SITE, 'data/ny/[0-9][0-9][0-9].json'))):
    for s, x in json.load(open(f))['d'].items(): add('n', s, x, (x.get('filed') or '')[:4])
for f in sorted(glob.glob(os.path.join(SITE, 'data/au/[0-9][0-9][0-9].json'))):
    for s, x in json.load(open(f))['d'].items(): add('a', s, x, (x.get('reg') or '')[:4])
for old in glob.glob(os.path.join(OUT, '*.json')): os.remove(old)
big = 0
for k, rows in cells.items():
    rows.sort(key=lambda r: (-(r[5] or 0), r[1]))
    p = os.path.join(OUT, k + '.json'); json.dump({'v': 1, 'c': rows}, open(p, 'w'), ensure_ascii=False, separators=(',', ':')); big = max(big, os.path.getsize(p))
idx = {'v': 1, 'updated': '2026-12-07', 'cell_degrees': 0.1, 'total': sum(by.values()), 'by_register': {'malaysia_kpkt_teduh': by['m'], 'new_york_city_dob': by['n'], 'new_south_wales_strata': by['a']},
       'fields': ['register (m, n, a)', 'slug', 'name', 'lat', 'lon', 'homes, units or lots', 'year (certificate, filing or registration)', 'abandoned (Malaysia)'],
       'note': 'Coordinates as published by each register. Florida condominiums have no coordinates on the state register and are not on the map.', 'cells': {k: len(v) for k, v in sorted(cells.items())}}
json.dump(idx, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'))
print('cells', len(cells), 'points', dict(by), 'skipped', dict(skipped), 'largest file', big, 'max cell', max(len(v) for v in cells.values()))
