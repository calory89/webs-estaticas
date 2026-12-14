# p62: data for the Florida milestone, New York permit-time and NSW since-2018 list pages (read from the published stores)
import json, glob, statistics, datetime, collections, os
D = '/home/claude/pub/_s/kolaboro.com/data/'
def load(k):
    out = []
    for f in glob.glob(D + k + '/[0-9]*.json'): out += list(json.load(open(f))['d'].items())
    return out
fl, ny, au = load('fl'), load('ny'), load('au')
upd = '2026-12-14'
# Florida: condominiums whose register date turns 30 in 2026-2030
F = {}
for y in range(2026, 2031):
    rows = sorted([[s, x['n'], x.get('city') or '', x.get('county') or '', x.get('u') or 0, x['rec']] for s, x in fl if x['t'] == 'condo' and x.get('rec') and int(x['rec'][:4]) + 30 == y], key=lambda r: (r[3], r[2], r[1]))
    F[str(y)] = rows
json.dump({'v': 1, 'updated': upd, 'src': 'Florida DBPR condominium register', 'y': F}, open(D + 'p62/fl-ms.json', 'w'), separators=(',', ':'))
# New York: days from filing to approval
def dd(a, b):
    try: return (datetime.date.fromisoformat(b) - datetime.date.fromisoformat(a)).days
    except Exception: return None
R = []
for s, x in ny:
    d = dd(x.get('filed') or '', x.get('appr') or '')
    if d is not None and 0 <= d <= 7300: R.append([s, x['n'], x.get('bor') or '', x.get('nta') or '', x.get('u') or 0, x['filed'], x['appr'], d])
by = collections.defaultdict(list); byy = collections.defaultdict(list)
for r in R: by[r[2]].append(r[7]); byy[r[5][:4]].append(r[7])
med = {b: [len(v), int(statistics.median(v))] for b, v in sorted(by.items())}
medy = {y: [len(v), int(statistics.median(v))] for y, v in sorted(byy.items()) if len(v) >= 30}
R.sort(key=lambda r: r[7])
json.dump({'v': 1, 'updated': upd, 'src': 'NYC Department of Buildings job filings (BIS and DOB NOW)', 'n': len(R), 'median': int(statistics.median([r[7] for r in R])), 'bor': med, 'year': medy,
           'fast': [r for r in R if r[4] >= 20][:100], 'slow': [r for r in R if r[4] >= 20][-100:][::-1]}, open(D + 'p62/ny-perm.json', 'w'), separators=(',', ':'))
# NSW: strata plans registered since 1 Jan 2018
A = sorted([[s, x['n'], x.get('lga') or '', x.get('u') or 0, x.get('reg') or ''] for s, x in au if (x.get('reg') or '') >= '2018-01-01'], key=lambda r: r[4], reverse=True)
lc = collections.Counter(r[2] for r in A)
json.dump({'v': 1, 'updated': upd, 'src': 'NSW Spatial Services strata plan register', 'n': len(A), 'lots': sum(r[3] for r in A), 'lga': lc.most_common(), 'rows': A[:300]}, open(D + 'p62/au-2018.json', 'w'), separators=(',', ':'))
for f in os.listdir(D + 'p62'): print(f, os.path.getsize(D + 'p62/' + f))
print({k: len(v) for k, v in F.items()}, len(R), med, len(A))
