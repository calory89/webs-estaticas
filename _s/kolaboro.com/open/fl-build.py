#!/usr/bin/env python3
"""p55 (6 Dec 2026): Florida condominium register (DBPR Division of Florida Condominiums, Timeshares and Mobile Homes).
Reads the public extracts (condo register by region + annual fee payment history) and writes a sharded store:
data/fl/000..127.json (FNV-1a of slug mod 128), data/fl/index.json, data/fl/c/<county>.json, data/fl/stats.json.
Nothing is estimated: every field is the register's. Managing-entity mailing addresses are not copied.
Usage: build_fl.py <site dir> <raw dir>"""
import csv, json, os, re, sys, glob, collections, datetime, gzip, statistics

SITE = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pub/_s/kolaboro.com'
RAW = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/fl/raw'
OUT = os.path.join(SITE, 'data/fl')
NB = 128
TODAY = datetime.date(2026, 12, 6)
SRC_REG = 'https://www2.myfloridalicense.com/condos-timeshares-mobile-homes/public-records/'


def fnv(t):
    h = 0x811c9dc5
    for c in t.encode(): h = ((h ^ c) * 0x01000193) & 0xffffffff
    return h


def slugify(s): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', str(s).lower())).strip('-')[:80]


SMALL = {'a', 'an', 'and', 'of', 'the', 'at', 'on', 'in', 'by', 'for', 'to'}
def tc(s):
    s = re.sub(r'\s+', ' ', str(s or '').strip())
    out = []
    for i, w in enumerate(s.split(' ')):
        lw = w.lower()
        if re.fullmatch(r'(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)', lw) or re.fullmatch(r'[a-z]?\d+[a-z]?', lw): out.append(w.upper() if not lw.isdigit() else w); continue
        if lw.strip('.,') in ('ne', 'nw', 'se', 'sw', 'fl', 'n.e.', 'n.w.', 's.e.', 's.w.', 'us', 'usa', 'ii', 'iii'): out.append(w.upper()); continue
        if lw in ('inc', 'inc.', 'llc', 'assn', 'no.', 'no'): out.append({'inc': 'Inc', 'inc.': 'Inc.', 'llc': 'LLC', 'assn': 'Assn', 'no.': 'No.', 'no': 'No'}[lw]); continue
        out.append(lw if (i and lw in SMALL) else lw[:1].upper() + lw[1:])
    return ' '.join(out)


def d1(s):
    try: return datetime.datetime.strptime(s.strip(), '%m/%d/%Y').date()
    except Exception: return None


MARKET = {'Dade': 'Miami', 'Miami-Dade': 'Miami'}
reg = {}
for f in ['Condo_NF', 'condo_CE', 'Condo_CW', 'Condo_MD', 'condo_PB']:
    for r in csv.DictReader(open(os.path.join(RAW, f + '.csv'), encoding='latin-1')):
        if r.get('Project Number'): r['_t'] = 'condo'; reg[r['Project Number'].strip()] = r
# p55: cooperatives and timeshare projects from the same division
for f, t, nk, dk in [('coopmailing', 'coop', 'COOP Name', 'Incorporated Date'), ('tsmailing', 'timeshare', 'TS Name', 'Approval Date')]:
    try:
        for r in csv.DictReader(open(os.path.join(RAW, f + '.csv'), encoding='latin-1')):
            if r.get('Project Number') and r['Project Number'].strip() not in reg:
                r['_t'] = t; r['Condo Name'] = r.get(nk, ''); r['Recorded Date'] = (r.get(dk) or '').strip('"'); reg[r['Project Number'].strip()] = r
    except FileNotFoundError: pass
pay = collections.defaultdict(dict)
for f in glob.glob(os.path.join(RAW, 'paymenthist_8002*.csv')) + glob.glob(os.path.join(RAW, 'paymenthist_8004.csv')) + glob.glob(os.path.join(RAW, 'paymenthist_8006.csv')):
    for r in csv.DictReader(open(f, encoding='latin-1')):
        try: y = int(r['Billing Year'])
        except Exception: continue
        if y < 2015: continue
        n = lambda k: float(r.get(k) or 0)
        pay[r['Project Number'].strip()][y] = [y, n('Amount Billed'), n('Amount Paid'), n('Pending Amount Due')]
conv = {}
try:
    for r in csv.DictReader(open(os.path.join(RAW, 'condo_conv.csv'), encoding='latin-1')):
        k = (r.get('Project Number') or '').strip()
        if k: conv[k] = r
except Exception: pass

# slugs must not collide with existing Kolaboro pages
taken = set()
np_ = os.path.join(SITE, 'data/named.json')
try: taken |= {p['s'] for p in json.load(open(np_) if os.path.exists(np_) else gzip.open(np_ + '.gz'))['projects']}
except Exception as e: print('named not read', e)
for f in glob.glob(os.path.join(SITE, 'data/rg/[0-9][0-9][0-9].json')): taken |= set(json.load(open(f))['d'])
KEEP = {}
for f in glob.glob(os.path.join(OUT, '[0-9][0-9][0-9].json')):
    for s, r in json.load(open(f))['d'].items(): KEEP[r['id']] = s
taken |= set(KEEP.values())

recs = {}
for pid, r in sorted(reg.items()):
    name = tc(r['Condo Name']); addr = re.sub(r'\s+', ' ', r['Street City State Zip'] or '').strip(' ,')
    parts = [p.strip() for p in addr.split(',')]
    city = tc(parts[-2]) if len(parts) >= 3 else ''
    county = {'Dade': 'Miami-Dade', 'Desoto': 'DeSoto', 'St Johns': 'St. Johns', 'St Lucie': 'St. Lucie'}.get(tc(r['County']), tc(r['County'])) or 'Unknown county'; mk = MARKET.get(county, 'Florida')
    if pid in KEEP: s = KEEP[pid]
    else:
        base = slugify(name + ' ' + (city or county) + ' fl') or slugify(pid); s = base; k = 2
        while s in taken: s = '%s-%d' % (base, k); k += 1
    taken.add(s)
    rd = d1(r['Recorded Date'])
    ph = [pay[pid][y] for y in sorted(pay.get(pid, {}))][-10:]
    try: units = int(r['Units'] or 0) or None
    except ValueError: units = None
    rec = {'t': r['_t'], 'wk': (int(r['Weeks']) if (r.get('Weeks') or '').isdigit() else None), 'id': pid, 'fn': (r['File Number'] or '').strip() or None, 'n': name, 'addr': tc(addr.replace(', FL', ', FL')) if addr else None, 'city': city or None, 'county': county,
           'mk': mk, 'cc': 'US', 'u': units, 'rec': rd.isoformat() if rd else None, 'ps': r['Primary Status'] or None, 'ss': r['Secondary Status'] or None,
           'me': tc(r['Managing Entity Name']) if r.get('Managing Entity Name') else None, 'mid': (r.get('Managing Entity Number') or '').strip() or None,
           'ph': ph, 'conv': True if pid in conv else None, 'rd': TODAY.isoformat()}
    if rd: rec['age'] = TODAY.year - rd.year
    recs[s] = {k: v for k, v in rec.items() if v not in (None, [], '')}

os.makedirs(os.path.join(OUT, 'c'), exist_ok=True)
B = collections.defaultdict(dict)
for s, r in recs.items(): B['%03d' % (fnv(s) % NB)][s] = r
for i in range(NB): json.dump({'v': 1, 'd': B.get('%03d' % i, {})}, open(os.path.join(OUT, '%03d.json' % i), 'w'), ensure_ascii=False, separators=(',', ':'))

BYC = collections.defaultdict(list)
for s, r in recs.items(): BYC[r['county']].append((s, r))
cstats = {}
for c, L in BYC.items():
    L.sort(key=lambda x: (x[1].get('city') or '', x[1]['n']))
    json.dump({'v': 1, 'county': c, 'rows': [[s, r['n'], r.get('city'), r.get('u'), (r.get('rec') or '')[:4], r.get('ss')] for s, r in L]},
              open(os.path.join(OUT, 'c', slugify(c) + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    ages = [r['age'] for _, r in L if 'age' in r]
    cstats[slugify(c)] = {'name': c, 'slug': slugify(c), 'n': len(L), 'units': sum(r.get('u') or 0 for _, r in L), 'delinquent': sum(r.get('ss') == 'Delinquent' for _, r in L),
                          'over30': sum(a >= 30 for a in ages), 'median_age': statistics.median(ages) if ages else None,
                          'new_since_2020': sum(1 for _, r in L if (r.get('rec') or '0') >= '2020'), 'market': L[0][1]['mk']}
ages = [r['age'] for r in recs.values() if 'age' in r]
idx = {'v': 1, 'updated': TODAY.isoformat(), 'source': 'Florida DBPR, Division of Florida Condominiums, Timeshares and Mobile Homes (public records extracts)', 'source_url': SRC_REG,
       'count': len(recs), 'units': sum(r.get('u') or 0 for r in recs.values()), 'delinquent': sum(r.get('ss') == 'Delinquent' for r in recs.values()),
       'over30': sum(a >= 30 for a in ages), 'median_age': statistics.median(ages) if ages else None,
       'by_decade': dict(sorted(collections.Counter((r['rec'][:3] + '0s') for r in recs.values() if r.get('rec')).items())),
       'counties': sorted(cstats.values(), key=lambda x: -x['n']), 's': [[s, r.get('rec') or ''] for s, r in recs.items()]}
json.dump(idx, open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
# search index
json.dump({'v': 1, 'cols': ['slug', 'name', 'city', 'county', 'units', 'year', 'status'], 'rows': [[s, r['n'], r.get('city', ''), r['county'], r.get('u'), (r.get('rec') or '')[:4], r.get('ss', '')] for s, r in recs.items()]},
          open(os.path.join(OUT, 'search.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('florida condos', len(recs), 'units', idx['units'], 'delinquent', idx['delinquent'], 'over30', idx['over30'], 'counties', len(cstats),
      'with fee history', sum(1 for r in recs.values() if r.get('ph')))
