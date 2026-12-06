#!/usr/bin/env python3
"""p54 (6 Dec 2026): register details for named Kolaboro projects that come from Malaysia's housing register (KPKT TEDUH).
For each named project whose sources cite a TEDUH record, writes the register's unit rows, sale agreement terms, coordinates,
developer licence and status, nearby delivered projects and links to the developer's delivery record and the district base rate.
Output: data/rg/nx/NN.json (32 buckets, FNV-1a of the project slug). Usage: build_nx.py <site dir>"""
import json, os, re, sys, gzip, glob, math, collections, datetime

SITE = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pub/_s/kolaboro.com'
RG = os.path.join(SITE, 'data/rg')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_rg as B   # reuse the register parsers (num, d1, tr)


def fnv(t):
    h = 0x811c9dc5
    for c in t.encode(): h = ((h ^ c) * 0x01000193) & 0xffffffff
    return h


def slugify(s): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', str(s).lower())).strip('-')[:80]


np_ = os.path.join(SITE, 'data/named.json')
P = json.load(open(np_) if os.path.exists(np_) else gzip.open(np_ + '.gz'))['projects']
want = {}
for p in P:
    t = json.dumps(p.get('src', '')) + json.dumps(p.get('du', '')) + json.dumps(p.get('url', ''))
    m = re.search(r'projek-swasta/(\d+-\d+)', t)
    if m: want[m.group(1)] = p
det = {}
for f in ['/home/claude/teduh/detail.jsonl', '/home/claude/teduh/detail2.jsonl']:
    for l in open(f):
        try: d = json.loads(l)
        except Exception: continue
        if d.get('projek') and str(d.get('id')) in want: det[str(d['id'])] = d

recs = {}
for f in glob.glob(os.path.join(RG, '[0-9][0-9][0-9].json')): recs.update(json.load(open(f))['d'])
devs = json.load(open(os.path.join(RG, 'devs.json')))['d']; dbyn = {v['name']: k for k, v in devs.items()}
areas = json.load(open(os.path.join(RG, 'areas.json')))['d']
GEO = [(s, r['ge'][0], r['ge'][1]) for s, r in recs.items() if r.get('ge')]
GRID = collections.defaultdict(list)
for s, la, ln in GEO: GRID[(int(la * 20), int(ln * 20))].append((s, la, ln))


def km(a, b, c, d):
    q = math.pi / 180; x = math.sin((c - a) * q / 2) ** 2 + math.cos(a * q) * math.cos(c * q) * math.sin((d - b) * q / 2) ** 2
    return 12742 * math.asin(math.sqrt(x))


def mo(t):
    m = re.match(r'(\d+)\s*Bulan', str(t or '')); return int(m.group(1)) if m else None


def area(t):
    v = B.num(str(t or '').replace('mps', '')); return v if v and v > 5 else None


out = collections.defaultdict(dict)
for pid, p in want.items():
    d = det.get(pid)
    if not d: continue
    pm = d.get('pemaju') or {}; pjb = d.get('pjb') or {}; st = d.get('status') or {}; pj = d.get('projek') or {}
    rows = st.get('rows') or []
    x = {'id': pid, 'rd': '2026-12-03', 'stage': st.get('keseluruhan'), 
         'rw': [[B.tr(r.get('jenis') or ''), (str(r.get('tingkat')) if r.get('tingkat') not in (None, '', '-', '0') else None),
                 (int(B.num(r.get('bilik'))) if B.num(r.get('bilik')) else None), (int(B.num(r.get('tandas'))) if B.num(r.get('tandas')) else None),
                 area(r.get('keluasan')), (int(B.num(r.get('unit'))) if B.num(r.get('unit')) else None), B.num(r.get('hargaMin')), B.num(r.get('hargaMax')),
                 B.num(r.get('peratus')), (B.d1(r.get('ccc')).isoformat() if B.d1(r.get('ccc')) else None), (B.d1(r.get('vp')).isoformat() if B.d1(r.get('vp')) else None)]
                for r in rows[:30] if r.get('jenis')],
         'spa': pjb.get('jenis'), 'spo': mo(pjb.get('tempohAsal')), 'spx': mo(pjb.get('tempohTambahanDiluluskan')),
         'spd': B.d1(pjb.get('tarikhPjbPertama')).isoformat() if B.d1(pjb.get('tarikhPjbPertama')) else None,
         'vp': (B.d1(pjb.get('serahKosongBaharuIkutPjbPertama')) or B.d1(pjb.get('serahKosongIkutPjb'))),
         'vpx': pjb.get('pindaanTempohSerahKosong') == 'Ya' or None, 'pm': pj.get('permitNo'), 'pa': pj.get('permitMula'), 'pb': pj.get('permitTamat'),
         'dv': B.tc(pm.get('nama')) or None}
    x['vp'] = x['vp'].isoformat() if x['vp'] else None
    ll = pm.get('latest_lesen') or {}
    if ll.get('no_lesenpermit'): x['dl'] = [ll.get('no_lesenpermit'), ll.get('tarikh_mula'), ll.get('tarikh_luput')]
    w = (pm.get('alamat_web') or '').strip()
    if w and re.match(r'^(https?://)?[a-z0-9.-]+\.[a-z]{2,}(/\S*)?$', w, re.I): x['dw'] = w if w.startswith('http') else 'https://' + w
    if pm.get('mempunyaiKesalahan') == 'Ada Kesalahan': x['dof'] = True
    if pm.get('statusPemaju') and pm.get('statusPemaju') != 'Aktif': x['dps'] = 'wound up' if pm.get('statusPemaju') == 'Digulung' else pm.get('statusPemaju')
    if x['dv'] in dbyn:
        v = devs[dbyn[x['dv']]]; x['ds'] = v['slug']; x['dst'] = [v['n'], v['both'], v['late'], v['late12'], v['abandoned']]
    ar = d.get('lokasi') or ''
    if slugify(ar) in areas:
        a = areas[slugify(ar)]; x['as'] = a['slug']; x['ar'] = a['name']; x['ast'] = [a['both'], a['late'], a['late12'], a.get('median_entry_price_myr')]
    try:
        la, ln = float(d.get('lat')), float(d.get('lng'))
        if 0.5 < la < 7.5 and 99 < ln < 120:
            x['ge'] = [round(la, 5), round(ln, 5)]; gi, gj = int(la * 20), int(ln * 20); cand = []
            for di in (-1, 0, 1):
                for dj in (-1, 0, 1):
                    for t, la2, ln2 in GRID.get((gi + di, gj + dj), []):
                        if str(recs[t].get('ar') or '').split(',')[-1].strip().lower() != str(ar or '').split(',')[-1].strip().lower(): continue   # same state
                        dd = km(la, ln, la2, ln2)
                        if dd <= 3: cand.append((dd, t))
            cand.sort()
            x['nb'] = [[t, recs[t]['n'], round(dd, 1), recs[t]['st'], (recs[t].get('done') or '')[:4],
                        (round((datetime.date.fromisoformat(recs[t]['done']) - datetime.date.fromisoformat(recs[t]['vp'])).days / 30.44) if recs[t].get('done') and recs[t].get('vp') else None)] for dd, t in cand[:6]]
    except (TypeError, ValueError): pass
    out['%02d' % (fnv(p['s']) % 32)][p['s']] = {k: v for k, v in x.items() if v not in (None, [], '')}
os.makedirs(os.path.join(RG, 'nx'), exist_ok=True)
for b, d in out.items(): json.dump({'v': 1, 'd': d}, open(os.path.join(RG, 'nx', b + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('named with register details', sum(len(v) for v in out.values()), 'with coordinates', sum('ge' in r for v in out.values() for r in v.values()),
      'with developer record', sum('ds' in r for v in out.values() for r in v.values()))
