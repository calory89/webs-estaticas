#!/usr/bin/env python3
"""Monetización ronda 4: mete en los hubs ya generados lo mismo que gen_prices pone al regenerar (money_r4):
"Dónde dormir en X" en /vuelos/a/ y /en/flights/to/, y la frase de hotel del destino más barato en /vuelos/desde/ y
/en/flights/from/. Idempotente (<!--hlc-m4-->). Uso: python3 _hlc/tools/money_hubs_r4.py  (desde la raíz de la rama)"""
import glob
import html
import json
import os
import re
import sys
from urllib.parse import unquote

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import gen_deals as G  # noqa: E402
import money_r4 as R4  # noqa: E402

IDX = {}
for row in json.load(open('vuelos/rutas-idx.json', encoding='utf-8')):
    IDX[row[0]] = row          # slug ES
    IDX['en:' + row[1]] = row  # slug EN


def put(path, block, before):
    t = open(path, encoding='utf-8').read()
    if R4.A in t or not block:
        return 0
    for rx in before:
        m = re.search(rx, t)
        if m:
            open(path, 'w', encoding='utf-8').write(t[:m.start()] + block + t[m.start():])
            return 1
    return 0


def dates(t):
    m = re.search(r'data-hlc="precios_hotel"', t)
    a = t.rfind('href="', 0, m.start()) if m else -1
    if a < 0:
        return None, None
    u = unquote(unquote(t[a + 6:t.find('"', a + 6)]))
    ci, co = re.search(r'checkin=(\d{4}-\d{2}-\d{2})', u), re.search(r'checkout=(\d{4}-\d{2}-\d{2})', u)
    return (ci.group(1) if ci else None), (co.group(1) if co else None)


n = {'a': 0, 'to': 0, 'desde': 0, 'from': 0}
BEFORE_D = [r'<h2>(Cuándo es más barato volar a|When it is cheapest to fly to) ', r'<h2>(Preguntas frecuentes|FAQ)</h2>']
for p in sorted(glob.glob('vuelos/a/*/index.html')):
    t = open(p, encoding='utf-8').read()
    m = re.search(r'<h1 class="x-h1">Vuelos baratos a (.+?) desde ', t)
    if not m:
        continue
    key = html.unescape(m.group(1))
    ll = G.dest_ll({'destino': key})
    ci, co = dates(t)
    n['a'] += put(p, R4.dest_block(key, key, False, ll, ci, co), BEFORE_D)
    ma = re.search(r'hreflang="en" href="https://www\.happylowcost\.com(/en/flights/to/[^"]+)"', t)
    if ma and os.path.exists(ma.group(1).strip('/') + '/index.html'):
        pe = ma.group(1).strip('/') + '/index.html'
        te = open(pe, encoding='utf-8').read()
        me = re.search(r'<h1 class="x-h1">Flight deals to (.+?)(?::| from €)', te)
        if me:
            ci, co = dates(te)
            n['to'] += put(pe, R4.dest_block(html.unescape(me.group(1)), key, True, ll, ci, co), BEFORE_D)

BEFORE_O = [r'<div class="hlc-row" style="margin:18px 0 6px">']
for base, en in (('vuelos/desde', False), ('en/flights/from', True)):
    for p in sorted(glob.glob(base + '/*/index.html')):
        t = open(p, encoding='utf-8').read()
        cands = []
        for href, price in re.findall(r'<th scope="row"><a href="(/(?:en/flights|vuelos)/[^"/]+/)">[^<]*</a></th><td class="pm-p">(?:€)?(\d+)', t):
            sl = href.strip('/').split('/')[-1]
            row = IDX.get(('en:' if en else '') + sl)
            if row:
                cands.append(((row[4] if en else row[3]), row[3], int(price), None, None))
        cands.sort(key=lambda c: c[2])
        n['from' if en else 'desde'] += put(p, R4.orig_line(cands, en), BEFORE_O)
print(n)
