#!/usr/bin/env python3
"""p50 (3 Dec 2026): registry project buckets for kolaboro.com (/data/rg/), read by _worker.js/kbx_rg.js.
Input: TEDUH detail records (/home/claude/teduh/detail2.jsonl) and the published named.json (to avoid slug clashes).
Output into <site>/data/rg/: 000..127.json buckets, index.json (slugs, lastmod, counts by market), m/<market>.json lists.
Only facts read from the register; no phone numbers or emails are copied."""
import json, re, sys, os, datetime, collections
SITE = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pub/_s/kolaboro.com'
NB = 128; RD = '2026-12-03'
def fnv(s):
    h = 2166136261
    for ch in s:
        h ^= ord(ch); h = (h * 16777619) & 0xffffffff
    return '%03d' % (h % NB)
def slugify(s): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')[:80].strip('-')
def tc(s):
    s = re.sub(r'\s+', ' ', s or '').strip()
    return s.title() if s.isupper() else s
def d1(s):
    s = (s or '').strip()
    for f in ('%d %b %Y', '%Y-%m-%d', '%d/%m/%Y'):
        try: return datetime.datetime.strptime(s, f).date()
        except Exception: pass
    return None
def num(s):
    try: return float(str(s).replace(',', ''))
    except Exception: return None
TR = {'Pangsapuri Suite': 'suite apartment', 'Rumah Kedai (G)': 'shophouse', 'Rumah Kedai (H)': 'shophouse (strata)', 'Rumah Kedai': 'shophouse', 'Rumah Berpagar': 'gated house', 'Soho': 'SOHO unit', 'TIADA MAKLUMAT': 'type not given', 'Rumah Pangsa/Kondo': 'apartment or condominium', 'Rumah Pangsa': 'flat', 'Rumah Teres': 'terraced house', 'Rumah Berkembar': 'semi-detached house',
      'Rumah Sesebuah': 'detached house', 'Banglo': 'bungalow', 'Pangsapuri Servis': 'serviced apartment', 'Pangsapuri': 'apartment', 'Kondominium': 'condominium',
      'Rumah Bandar': 'townhouse', 'Rumah Kluster': 'cluster house', 'Kedai Pejabat': 'shop-office', 'Kedai': 'shop', 'Flat': 'flat', 'Studio': 'studio'}
def tr(j):
    for k, v in TR.items():
        if j.lower().startswith(k.lower()): return v + j[len(k):]
    return j
KEEP = {}
def build(d, taken):
    pj = d.get('projek') or {}; pm = d.get('pemaju') or {}; pjb = d.get('pjb') or {}; st = d.get('status') or {}
    ov = st.get('keseluruhan') or ''
    if ov.startswith('Siap'): stage = 'completed'
    elif ov == 'Terbengkalai': stage = 'abandoned'
    else: return None
    name = tc(pj.get('nama') or d.get('nama')); pid = pj.get('kod_projek') or d.get('id')
    if not name or not pid: return None
    rows = st.get('rows') or []
    dones = [x for x in (d1(r.get('ccc')) or d1(r.get('vp')) for r in rows) if x]
    done = max(dones) if dones else None
    if stage == 'completed' and (not done or done < datetime.date(2000, 1, 1)): return None   # p54: from 2013; p55 (6 Dec 2026): from 2000
    vp = d1(pjb.get('serahKosongBaharuIkutPjbPertama')) or d1(pjb.get('serahKosongIkutPjb')); vp0 = d1(pjb.get('serahKosongIkutPjb'))
    vpx = pjb.get('pindaanTempohSerahKosong') == 'Ya'
    units = int(sum(num(r.get('unit')) or 0 for r in rows)) or None
    pmin = min([num(r.get('hargaMin')) for r in rows if num(r.get('hargaMin'))] or [0]) or None
    pmax = max([num(r.get('hargaMax')) for r in rows if num(r.get('hargaMax'))] or [0]) or None
    ty = list(dict.fromkeys('%s%s' % (tr(r.get('jenis') or ''), (' (%s storey%s)' % (r['tingkat'], '' if str(r['tingkat']) in ('1', '1.0') else 's')) if r.get('tingkat') not in (None, '', '-', '0') else '') for r in rows if r.get('jenis')))[:4]
    neg = pj.get('negeri') or ''; dae = (pj.get('daerah') or '').strip()
    ar = d.get('lokasi') or ', '.join(x for x in [dae, neg] if x)
    mk = 'Kuala Lumpur' if 'Kuala Lumpur' in neg else 'Malaysia'
    if re.sub(r'[^a-z0-9]', '', name.lower()) == re.sub(r'[^a-z0-9]', '', (pm.get('nama') or '').lower()):
        name = '%s project %s, %s' % (re.sub(r'\.$', '', name), pid, dae or neg or 'Malaysia')
    if str(pid) in KEEP: s = KEEP[str(pid)]   # p54: a published page keeps its URL
    else:
        base = slugify(name + ('' if str(pid) in name else '-' + (dae or neg or 'malaysia'))); s = base; k = 2
        while s in taken: s = '%s-%d' % (base, k); k += 1
    taken.add(s)
    api = 'https://teduh.kpkt.gov.my/api/projek-swasta/%s' % pid
    br = (d.get('brochure') or {}).get('dokumen_url')
    fl = []
    if stage == 'completed' and done and vp:
        g = round((done - vp).days / 30.44)
        if g >= 1: fl.append('Completion certificate dated %d month%s after the possession date in the sale and purchase agreement (KPKT register, read 3 Dec 2026)' % (g, '' if g == 1 else 's'))
    if vpx: fl.append('Possession date extended from the original agreement date%s (KPKT register, read 3 Dec 2026)' % ((' ' + vp0.strftime('%d %b %Y')) if vp0 else ''))
    if stage == 'abandoned': fl.append('Listed by the housing ministry (KPKT) as an abandoned project (TEDUH, read 3 Dec 2026)')
    src = [['KPKT TEDUH project record ' + str(pid), api], ['TEDUH progress search', 'https://teduh.kpkt.gov.my/semakan-status-kemajuan']]
    if br: src.append(['Brochure filed with the permit', br])
    rec = {'n': name, 'dv': tc(pm.get('nama')) or None, 'dvp': tc((pm.get('nama_pemaju_induk') or '')) or None, 'mk': mk, 'ar': ar, 'cc': 'MY', 'st': stage,
           'cert': ('CCC' if 'CCC' in ov else 'CFO' if 'CFO' in ov else None), 'done': done.isoformat() if done else None,
           'vp': vp.isoformat() if vp else None, 'vpx': vpx or None, 'pm': pj.get('permitNo'), 'pa': pj.get('permitMula'), 'pb': pj.get('permitTamat'), 'spa': pjb.get('jenis'),
           'u': units, 'pmin': pmin, 'pmax': pmax, 'cur': 'MYR', 'ty': ty, 'fl': fl, 'src': src, 'rd': RD, 'lm': RD, 'id': pid}
    # p54: more of what the register shows, for every project page
    def mo(t):
        m = re.match(r'(\d+)\s*Bulan', str(t or '')); return int(m.group(1)) if m else None
    def area(t):
        v = num(str(t or '').replace('mps', '')); return v if v and v > 5 else None
    rec['rw'] = [[tr(r.get('jenis') or ''), (str(r.get('tingkat')) if r.get('tingkat') not in (None, '', '-', '0') else None), (int(num(r.get('bilik'))) if num(r.get('bilik')) else None),
                  (int(num(r.get('tandas'))) if num(r.get('tandas')) else None), area(r.get('keluasan')), (int(num(r.get('unit'))) if num(r.get('unit')) else None),
                  num(r.get('hargaMin')), num(r.get('hargaMax')), num(r.get('peratus')), (d1(r.get('ccc')).isoformat() if d1(r.get('ccc')) else None),
                  (d1(r.get('vp')).isoformat() if d1(r.get('vp')) else None)] for r in rows[:30] if r.get('jenis')]
    rec['spo'] = mo(pjb.get('tempohAsal')); rec['spx'] = mo(pjb.get('tempohTambahanDiluluskan'))
    rec['spd'] = d1(pjb.get('tarikhPjbPertama')).isoformat() if d1(pjb.get('tarikhPjbPertama')) else None
    if d.get('lat') and d.get('lng'):
        try:
            la, ln = float(d['lat']), float(d['lng'])
            if 0.5 < la < 7.5 and 99 < ln < 120: rec['ge'] = [round(la, 5), round(ln, 5)]
        except Exception: pass
    ll = pm.get('latest_lesen') or {}
    if ll.get('no_lesenpermit'): rec['dl'] = [ll.get('no_lesenpermit'), ll.get('tarikh_mula'), ll.get('tarikh_luput')]
    w = (pm.get('alamat_web') or '').strip()
    if w and re.match(r'^(https?://)?[a-z0-9.-]+\.[a-z]{2,}(/\S*)?$', w, re.I): rec['dw'] = w if w.startswith('http') else 'https://' + w
    if pm.get('mempunyaiKesalahan') == 'Ada Kesalahan': rec['dof'] = True
    if pm.get('statusPemaju') and pm.get('statusPemaju') != 'Aktif': rec['dps'] = 'wound up' if pm.get('statusPemaju') == 'Digulung' else pm.get('statusPemaju')
    if pm.get('bilanganProjek'): rec['dnp'] = int(num(pm.get('bilanganProjek')) or 0) or None
    return s, {k: v for k, v in rec.items() if v not in (None, [], '')}
if __name__ == '__main__':
    import gzip, glob as _g
    _np = os.path.join(SITE, 'data/named.json')
    named = json.load(open(_np) if os.path.exists(_np) else gzip.open(_np + '.gz'))
    for _f in _g.glob(os.path.join(SITE, 'data/rg/[0-9][0-9][0-9].json')):
        for _s, _r in json.load(open(_f))['d'].items():
            if _r.get('id'): KEEP[str(_r['id'])] = _s
    taken = {p['s'] for p in named['projects']}; taken |= set(KEEP.values())   # p54
    nkeys = {(re.sub(r'[^a-z0-9]', '', p['n'].lower()), p['mk']) for p in named['projects']}
    out = {}; seen_ids = set()
    import itertools
    for line in itertools.chain.from_iterable(open(p) for p in (sys.argv[2] if len(sys.argv) > 2 else '/home/claude/teduh/detail2.jsonl,/home/claude/teduh/detail3.jsonl').split(',') if os.path.exists(p)):
        try: d = json.loads(line)
        except Exception: continue
        if d.get('missing') or d.get('id') in seen_ids: continue
        seen_ids.add(d.get('id'))
        r = build(d, taken)
        if not r: continue
        s, rec = r
        if (re.sub(r'[^a-z0-9]', '', rec['n'].lower()), rec['mk']) in nkeys and rec['st'] != 'completed': continue
        out[s] = rec
    os.makedirs(os.path.join(SITE, 'data/rg/m'), exist_ok=True)
    B = collections.defaultdict(dict)
    for s, r in out.items(): B[fnv(s)][s] = r
    for i in range(NB):
        n = '%03d' % i
        json.dump({'v': 1, 'd': B.get(n, {})}, open(os.path.join(SITE, 'data/rg/%s.json' % n), 'w'), ensure_ascii=False, separators=(',', ':'))
    M = collections.defaultdict(list)
    for s, r in out.items(): M[r['mk']].append([s, r['n'], r.get('ar'), r['st'], r.get('done'), r.get('dv')])
    for mk, L in M.items():
        L.sort(key=lambda x: (x[4] or ''), reverse=True)
        json.dump({'v': 1, 'market': mk, 'count': len(L), 'cols': ['slug', 'name', 'area', 'status', 'completed', 'developer'], 'rows': L},
                  open(os.path.join(SITE, 'data/rg/m/%s.json' % slugify(mk)), 'w'), ensure_ascii=False, separators=(',', ':'))
    import hashlib, csv, statistics
    for mk, L in M.items():   # CSV per market (CC BY 4.0, same rows as the JSON list)
        with open(os.path.join(SITE, 'data/rg/m/%s.csv' % slugify(mk)), 'w', newline='', encoding='utf-8') as fh:
            w = csv.writer(fh); w.writerow(['slug', 'name', 'area', 'status', 'completed', 'developer', 'url'])
            for r in L: w.writerow(r + ['https://kolaboro.com/projects/%s/' % r[0]])
    gaps = []
    DV = collections.defaultdict(lambda: [0, 0, []])
    for r in out.values():
        if r['st'] != 'completed' or not r.get('vp') or not r.get('done'): continue
        g = round((datetime.date.fromisoformat(r['done']) - datetime.date.fromisoformat(r['vp'])).days / 30.44); gaps.append(g)
        if r.get('dv'): e = DV[r['dv']]; e[0] += 1; e[1] += (g >= 1); e[2].append(g)
    stats = {'with_both_dates': len(gaps), 'certificate_after_possession_date': sum(g >= 1 for g in gaps), 'certificate_on_or_before': sum(g < 1 for g in gaps),
             'median_gap_months': statistics.median(gaps) if gaps else None, 'gap_12_plus_months': sum(g >= 12 for g in gaps),
             'note': 'Gap = months from the possession date in the sale and purchase agreement (as last amended on the register) to the completion certificate date. Negative means the certificate came first.'}
    devs = sorted(([k, v[0], v[1], statistics.median(v[2])] for k, v in DV.items()), key=lambda x: (-x[1], x[0]))[:100]
    sha = {('%03d' % i): hashlib.sha256(open(os.path.join(SITE, 'data/rg/%03d.json' % i), 'rb').read()).hexdigest() for i in range(NB)}
    idx = {'v': 1, 'updated': RD, 'license': 'CC BY 4.0 (Kolaboro compilation); facts from KPKT TEDUH', 'schema': 'https://kolaboro.com/open/rg-schema.json', 'builder': 'https://kolaboro.com/open/rg-build.py',
           'stats': stats, 'top_developers': {'cols': ['developer', 'projects_with_both_dates', 'certificate_after_possession_date', 'median_gap_months'], 'rows': devs}, 'sha256': sha, 'count': len(out), 'source': 'Malaysia KPKT TEDUH (teduh.kpkt.gov.my)', 'by_market': {k: len(v) for k, v in M.items()},
           'by_status': dict(collections.Counter(r['st'] for r in out.values())), 's': sorted([[s, r['lm']] for s, r in out.items()])}
    json.dump(idx, open(os.path.join(SITE, 'data/rg/index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    # p64 (18 Dec 2026): what a market page needs from the index (which markets have a register list), in a file of a few bytes;
    # /m/m-rg.js read the whole index (0.9 MB) on every market page for these two numbers
    json.dump({'v': 1, 'updated': idx['updated'], 'source': idx.get('source'), 'count': idx.get('count'), 'by_market': idx['by_market']}, open(os.path.join(SITE, 'data/rg/markets.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('registry projects', len(out), idx['by_market'], idx['by_status'])
