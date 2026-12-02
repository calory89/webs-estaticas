#!/usr/bin/env python3
"""Ronda 5: mete el bloque de money_ideas (hoteles con las fechas de los chollos + enlaces internos de la ronda 5) en
ideas ya generadas, sin esperar al workflow. Los chollos salen de los enlaces de la propia página cruzados con
chollos/feed.json. Idempotente (hlc-mideas). Uso: python3 _hlc/tools/money_ideas_r5.py [slug_es|slug_en ...]"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
os.chdir(ROOT)
import money_ideas as MI  # noqa: E402

feed = json.load(open('chollos/feed.json', encoding='utf-8'))
rows = feed.get('deals') or feed.get('items') or [v for v in feed.values() if isinstance(v, list)][0]
by_es = {r['url'].replace('https://www.happylowcost.com', ''): r for r in rows if r.get('url')}
by_en = {(r.get('url_en') or '').replace('https://www.happylowcost.com', ''): r for r in rows if r.get('url_en')}
PAGES = [('chollos/ideas/' + s, 'es', s) for s in ('menos-de-100-euros', 'fin-de-semana')] + \
        [('en/deals/ideas/' + s, 'en', s) for s in ('under-100', 'weekend-getaways')]
for d, lang, key in PAGES:
    f = d + '/index.html'
    t = open(f, encoding='utf-8').read()
    if 'hlc-mideas' in t:
        print(d, 'ya')
        continue
    pre = '/chollos/' if lang == 'es' else '/en/deals/'
    hrefs = re.findall(r'href="(' + re.escape(pre) + r'[a-z0-9-]+-\d{4}-\d{2}-\d{2}/)"', t)
    idx = by_es if lang == 'es' else by_en
    deals = [idx[h] for h in dict.fromkeys(hrefs) if h in idx]
    blk = MI.block(deals, lang, key)
    m = None
    for mm in re.finditer(r'<section class="sec" style="padding-top:10px">', t):
        tail = t[mm.end():mm.end() + 300]
        if re.search(r'Más rutas del mismo presupuesto|More routes on the same budget|Preguntas frecuentes|<h2>FAQ', tail) or '<h2' not in tail[:40]:
            m = mm
            break
    if not m or not blk:
        print(d, 'sin sitio' if not m else 'sin bloque')
        continue
    t = t[:m.start()] + blk + t[m.start():]
    open(f, 'w', encoding='utf-8').write(t)
    print(d, len(deals), 'chollos,', blk.count('sponsored'), 'afiliados,', blk.count('href="/'), 'internos')
