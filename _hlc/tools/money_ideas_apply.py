#!/usr/bin/env python3
"""Ronda 2: mete el bloque de money_ideas en las páginas ya generadas, con los chollos de chollos/feed.json.
gen_deals y gen_en lo hacen solos al regenerar. Uso: python3 _hlc/tools/money_ideas_apply.py"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
os.chdir(ROOT)
import money_ideas as MI  # noqa: E402
D = json.load(open('chollos/feed.json', encoding='utf-8'))['deals']
xmas = lambda x: '2026-12-18' <= (x['depart'] or '')[:10] <= '2027-01-06'
PAGES = [('chollos', 'es', 'chollos', D), ('en/deals', 'en', 'deals', [x for x in D if x.get('url_en')]),
         ('chollos/ideas/navidad-2026', 'es', 'navidad-2026', [x for x in D if xmas(x)]),
         ('en/deals/ideas/christmas-2026', 'en', 'christmas-2026', [x for x in D if xmas(x) and x.get('url_en')]),
         ('chollos/ideas/puente-diciembre-2026', 'es', 'puente-diciembre-2026', [x for x in D if '2026-12-03' <= (x['depart'] or '')[:10] <= '2026-12-08']),
         ('chollos/ideas/larga-distancia', 'es', 'larga-distancia', []), ('en/deals/ideas/long-haul', 'en', 'long-haul', [])]
for path, lang, key, deals in PAGES:
    f = path + '/index.html'
    t = open(f, encoding='utf-8').read()
    if 'hlc-mideas' in t:
        print(path, 'ya'); continue
    if key in ('larga-distancia', 'long-haul') and 'dc-card' in t.split('dc-grid', 1)[-1][:3000]:
        print(path, 'tiene chollos, se salta'); continue
    b = MI.block(deals, lang, key)
    if not b:
        print(path, 'sin bloque'); continue
    m = re.search(r'<div class="dc-empty" data-x-empty hidden>.*?</div>', t, re.S)
    if m:
        i = m.end()
    else:
        m = re.search(r'<section class="sec" style="padding-top:10px">(?:(?!</section>).)*?<h2>(?:Preguntas frecuentes|FAQ)</h2>', t, re.S)
        i = m.start() if m else t.find('</div></main>')
    t = t[:i] + b + t[i:]
    open(f, 'w', encoding='utf-8').write(t)
    print(path, b.count('sponsored'), 'afiliado', b.count('<a href="/'), 'internos')
