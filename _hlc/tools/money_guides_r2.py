#!/usr/bin/env python3
"""Ronda 2: aplica las entradas nuevas de money.PAGE a las guías ya generadas (Varsovia, Salzburgo, Azores, ES y EN).
gen_deals y gen_en las aplican solas al regenerar (money.guide lee PAGE). Uso: python3 _hlc/tools/money_guides_r2.py"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
os.chdir(ROOT)
import money as M  # noqa: E402
G = [('destinos/varsovia', 'Varsovia', 'es', None, 'varsovia'), ('en/destinations/warsaw', 'Warsaw', 'en', 'Varsovia', 'warsaw'),
     ('destinos/salzburgo', 'Salzburgo', 'es', None, 'salzburgo'), ('en/destinations/salzburg', 'Salzburg', 'en', 'Salzburgo', 'salzburg'),
     ('destinos/azores', 'Azores', 'es', None, 'azores'), ('en/destinations/azores', 'The Azores', 'en', 'Azores', 'azores')]
for d, name, lang, key, slug in G:
    f = d + '/index.html'
    t = open(f, encoding='utf-8').read()
    o, n = M.extra(t, name, lang, key, slug)
    if n:
        open(f, 'w', encoding='utf-8').write(o)
    print(d, n, 'de', len(M.PAGE.get((lang, slug), [])))
