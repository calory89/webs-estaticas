#!/usr/bin/env python3
"""Ronda 6: mete el bloque "Dónde dormir con estos chollos" / "Where to stay on these deals" (money_ideas: Booking por CJ
con dest_id y las fechas de los 3 chollos más baratos) en los listados por salida ya generados: /chollos/desde/<país>/,
/chollos/desde/<país>/<ciudad>/ y /en/deals/from/<city>/. gen_deals y gen_en ya lo ponen al regenerar.
Los chollos salen de los enlaces de cada página cruzados con chollos/feed.json. Idempotente (hlc-mideas)."""
import glob, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
os.chdir(ROOT)
import money_ideas as MI  # noqa: E402

feed = json.load(open('chollos/feed.json', encoding='utf-8'))
rows = feed.get('deals') or feed.get('items') or [v for v in feed.values() if isinstance(v, list)][0]
by_es = {r['url'].replace('https://www.happylowcost.com', ''): r for r in rows if r.get('url')}
by_en = {(r.get('url_en') or '').replace('https://www.happylowcost.com', ''): r for r in rows if r.get('url_en')}
pages = [(f, 'es') for f in glob.glob('chollos/desde/*/index.html') + glob.glob('chollos/desde/*/*/index.html')] + \
        [(f, 'en') for f in glob.glob('en/deals/from/*/index.html')]
tot = links = 0
for f, lang in sorted(pages):
    t = open(f, encoding='utf-8').read()
    if 'hlc-mideas' in t or 'noindex' in t[:3000]:
        continue
    pre = '/chollos/' if lang == 'es' else '/en/deals/'
    hrefs = re.findall(r'href="(' + re.escape(pre) + r'[a-z0-9-]+-\d{4}-\d{2}-\d{2}/)"', t)
    idx = by_es if lang == 'es' else by_en
    deals = [idx[h] for h in dict.fromkeys(hrefs) if h in idx]
    blk = MI.block(deals, lang, 'desde' if lang == 'es' else 'from')
    if not blk:
        continue
    i = t.find('<section class="sec" style="padding-top:6px"><p><a class="hlc-btn o" href="/vuelos/desde/')
    if i < 0:
        i = t.find('<p style="margin-top:16px"><a class="hlc-btn o" href="/en/flights/from/')
        i = t.find('</p>', i) + 4 if i >= 0 else -1
    if i < 0:
        i = t.find('\n</div></main>')
    if i < 0:
        print('sin sitio', f)
        continue
    t = t[:i] + blk + t[i:]
    open(f, 'w', encoding='utf-8').write(t)
    tot += 1
    links += blk.count('sponsored')
    print(f, len(deals), 'chollos,', blk.count('sponsored'), 'afiliados')
print('páginas', tot, 'afiliados', links)
