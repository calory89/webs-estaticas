#!/usr/bin/env python3
"""Ronda 6: aplica money_r6 (WRAP y ADD) a las guías ya generadas de los puestos 76-90 de GSC y de los destinos de sus
hubs y rutas, ES y EN. gen_deals y gen_en lo aplican solos al regenerar (money.guide -> money_r3.apply).
Uso: python3 _hlc/tools/money_guides_r6.py [--dry]"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
os.chdir(ROOT)
import money as M  # noqa: E402,F401
import money_r6 as R6  # noqa: E402
dry = '--dry' in sys.argv
tot = 0
for d, name, lang, key, slug in R6.GUIDES:
    f = d + '/index.html'
    t = open(f, encoding='utf-8').read()
    o, n = R6.apply(t, lang, slug)
    want = len(R6.ADD.get((lang, slug), [])) + len(R6.WRAP.get((lang, slug), []))
    if n and not dry:
        open(f, 'w', encoding='utf-8').write(o)
    tot += n
    print(f'{d}: {n} de {want}')
print('total', tot)
