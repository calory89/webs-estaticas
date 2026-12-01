#!/usr/bin/env python3
"""Ronda 3: aplica money_r3 (PAGE y ADD) a las guías ya generadas de los puestos 31-45 de GSC, ES y EN.
gen_deals y gen_en lo aplican solos al regenerar (money.guide). Uso: python3 _hlc/tools/money_guides_r3.py [--dry]"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
os.chdir(ROOT)
import money as M  # noqa: E402
import money_r3 as R3  # noqa: E402
M.PAGE.update(R3.PAGE)
ES = {'breslavia': 'Breslavia', 'hamburgo': 'Hamburgo', 'londres': 'Londres', 'maldivas': 'Maldivas', 'punta-cana': 'Punta Cana',
      'sofia': 'Sofía', 'zanzibar': 'Zanzíbar', 'casablanca': 'Casablanca', 'ginebra': 'Ginebra', 'miami': 'Miami', 'riga': 'Riga',
      'shanghai': 'Shanghái', 'sri-lanka': 'Sri Lanka', 'turin': 'Turín'}
EN = {'wroclaw': ('Wrocław', 'breslavia'), 'hamburg': ('Hamburg', 'hamburgo'), 'london': ('London', 'londres'),
      'maldives': ('The Maldives', 'maldivas'), 'punta-cana': ('Punta Cana', 'punta-cana'), 'sofia': ('Sofia', 'sofia'),
      'zanzibar': ('Zanzibar', 'zanzibar'), 'casablanca': ('Casablanca', 'casablanca'), 'geneva': ('Geneva', 'ginebra'),
      'miami': ('Miami', 'miami'), 'riga': ('Riga', 'riga'), 'shanghai': ('Shanghai', 'shanghai'), 'sri-lanka': ('Sri Lanka', 'sri-lanka'),
      'turin': ('Turin', 'turin')}
G = [(f'destinos/{s}', n, 'es', None, s) for s, n in ES.items()] + \
    [(f'en/destinations/{s}', n, 'en', ES[k], s) for s, (n, k) in EN.items()]
dry = '--dry' in sys.argv
tot = 0
for d, name, lang, key, slug in G:
    f = d + '/index.html'
    t = open(f, encoding='utf-8').read()
    o, n = M.extra(t, name, lang, key, slug)
    o, n2 = R3.apply(o, lang, slug)
    want = len(R3.PAGE.get((lang, slug), [])) + len(R3.ADD.get((lang, slug), [])) + len(R3.WRAP.get((lang, slug), []))
    if (n or n2) and not dry:
        open(f, 'w', encoding='utf-8').write(o)
    tot += n + n2
    print(f'{d}: {n}+{n2} de {want}')
print('total', tot)
