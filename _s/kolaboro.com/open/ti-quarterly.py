# Kolaboro Transparency Index, quarterly edition: a frozen copy of the live index (same method as /transparency-index/ti-core.js)
import json, csv, io, sys, hashlib, math
SRC = sys.argv[1]; OUT = sys.argv[2]; ED = sys.argv[3]  # e.g. 2026-q4
d = json.load(open(SRC)); C = d['cases']; M = {}
EXCL = {'Sumba'}  # a Kolaboro founder develops a project in Sumba: the market is left out of every ranking
for c in C:
    mk = c.get('market')
    if not mk or mk in EXCL: continue
    mx = c.get('max') or 6; k = c.get('checks') or {}
    m = M.setdefault(mk, dict(market=mk, country=c.get('country') or '', n=0, d=0.0, v=0.0, clean=0, flagged=0, permit=0, escrow=0, conf4=0, checks=0))
    m['n'] += 1; m['d'] += min(1, (c.get('score') or 0) / mx); m['v'] += min(1, (c.get('vscore') or 0) / mx); m['checks'] += c.get('score') or 0
    if c.get('flags'): m['flagged'] += 1
    else: m['clean'] += 1
    if k.get('permit') == 2: m['permit'] += 1
    if k.get('escrow') is True: m['escrow'] += 1
    if (c.get('vscore') or 0) >= 4: m['conf4'] += 1
rows = []
for m in M.values():
    if m['n'] < 3: continue
    D, V, F = m['d']/m['n'], m['v']/m['n'], m['clean']/m['n']
    idx = math.floor(1000*(0.6*D+0.3*V+0.1*F)+0.5+1e-9)/10
    rows.append(dict(market=m['market'], country=m['country'], projects=m['n'], index=idx, disclosure=round(100*0.6*D,1), confirmed=round(100*0.3*V,1), no_flags=round(100*0.1*F,1),
                     avg_checks=round(m['checks']/m['n'],2), permit_public=round(m['permit']/m['n'],3), deposit_protection=round(m['escrow']/m['n'],3), confirmed_4plus=round(m['conf4']/m['n'],3), flagged=m['flagged'], small_sample=m['n'] < 10))
rows.sort(key=lambda r: (-r['index'], -r['projects'], r['market']))
for i, r in enumerate(rows): r['rank'] = rows[i-1]['rank'] if i and rows[i-1]['index'] == r['index'] else i+1
cty = {}
for r in rows:
    z = cty.setdefault(r['country'], dict(country=r['country'], markets=0, projects=0, w=0.0)); z['markets'] += 1; z['projects'] += r['projects']; z['w'] += r['index']*r['projects']
countries = sorted([dict(country=k, markets=v['markets'], projects=v['projects'], index=round(v['w']/v['projects'],1)) for k, v in cty.items() if v['projects'] >= 10], key=lambda x: -x['index'])
idxs = sorted(r['index'] for r in rows); med = idxs[len(idxs)//2] if len(idxs) % 2 else (idxs[len(idxs)//2-1]+idxs[len(idxs)//2])/2
o = dict(edition=ED, title='Kolaboro Off-plan Transparency Index, ' + ED.upper().replace('-', ' '), data_date=d['updated'], published='2026-12-07', method='https://kolaboro.com/how-we-score/', weights=dict(disclosure=0.6, confirmed=0.3, no_flags=0.1), min_projects=3, small_sample_below=10,
         excluded=[dict(market='Sumba', reason='A Kolaboro founder develops a project in Sumba (Eco Beach City); the market is left out of every ranking.')],
         projects_in_data=len(C), projects_ranked=sum(r['projects'] for r in rows), markets_ranked=len(rows), median_index=med, licence='https://creativecommons.org/licenses/by/4.0/', rows=rows, countries=countries)
raw = json.dumps(o, ensure_ascii=False, separators=(',', ':')); o['sha256'] = hashlib.sha256(raw.encode()).hexdigest()
json.dump(o, open(OUT + '/' + ED + '.json', 'w'), ensure_ascii=False, separators=(',', ':'))
f = io.StringIO(); w = csv.writer(f); keys = ['rank','market','country','projects','index','disclosure','confirmed','no_flags','avg_checks','permit_public','deposit_protection','confirmed_4plus','flagged','small_sample']
w.writerow(keys); [w.writerow([r[k] for k in keys]) for r in rows]; open(OUT + '/' + ED + '.csv', 'w').write(f.getvalue())
print(len(rows), 'markets', o['projects_ranked'], 'projects, median', med, 'top', rows[0]['market'], rows[0]['index'], 'countries', len(countries))
