#!/usr/bin/env python3
"""Ronda 5: aplica money_r5 (PAGE y ADD) a las guías ya generadas de los puestos 61-75 de GSC, ES y EN.
gen_deals y gen_en lo aplican solos al regenerar (money.guide). Uso: python3 _hlc/tools/money_guides_r5.py [--dry]"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
os.chdir(ROOT)
import money as M  # noqa: E402
import money_r5 as R5  # noqa: E402
for k, v in R5.PAGE.items():
    if not all(e in M.PAGE.get(k, []) for e in v):
        M.PAGE[k] = M.PAGE.get(k, []) + v
G = [('destinos/riga', 'Riga', 'es', None, 'riga'), ('en/destinations/riga', 'Riga', 'en', 'Riga', 'riga'),
     ('destinos/creta', 'Creta', 'es', None, 'creta'), ('en/destinations/crete', 'Crete', 'en', 'Creta', 'crete'),
     ('destinos/estocolmo', 'Estocolmo', 'es', None, 'estocolmo'), ('en/destinations/stockholm', 'Stockholm', 'en', 'Estocolmo', 'stockholm'),
     ('destinos/hong-kong', 'Hong Kong', 'es', None, 'hong-kong'), ('en/destinations/hong-kong', 'Hong Kong', 'en', 'Hong Kong', 'hong-kong'),
     ('destinos/seul', 'Seúl', 'es', None, 'seul'), ('en/destinations/seoul', 'Seoul', 'en', 'Seúl', 'seoul'),
     ('destinos/copenhague', 'Copenhague', 'es', None, 'copenhague'), ('en/destinations/copenhagen', 'Copenhagen', 'en', 'Copenhague', 'copenhagen'),
     ('destinos/dublin', 'Dublín', 'es', None, 'dublin'), ('en/destinations/dublin', 'Dublin', 'en', 'Dublín', 'dublin'),
     ('destinos/sevilla', 'Sevilla', 'es', None, 'sevilla'), ('en/destinations/seville', 'Seville', 'en', 'Sevilla', 'seville'),
     ('destinos/bangkok', 'Bangkok', 'es', None, 'bangkok'), ('en/destinations/bangkok', 'Bangkok', 'en', 'Bangkok', 'bangkok')]
dry = '--dry' in sys.argv
tot = 0
for d, name, lang, key, slug in G:
    f = d + '/index.html'
    t = open(f, encoding='utf-8').read()
    o, n = M.extra(t, name, lang, key, slug)
    o, n2 = R5.apply(o, lang, slug)
    want = len(R5.PAGE.get((lang, slug), [])) + len(R5.ADD.get((lang, slug), [])) + len(R5.WRAP.get((lang, slug), []))
    if (n or n2) and not dry:
        open(f, 'w', encoding='utf-8').write(o)
    tot += n + n2
    print(f'{d}: {n}+{n2} de {want} nuevas de r5')
print('total', tot)
