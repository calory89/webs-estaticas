#!/usr/bin/env python3
"""Ronda 10: aplica money_r10 (WRAP y ADD) a las guías ya generadas de los puestos 136-150 de GSC, ES y EN.
gen_deals y gen_en lo aplican solos al regenerar (money.guide -> money_r3.apply).
Uso: python3 _hlc/tools/money_guides_r10.py [--dry]"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
os.chdir(ROOT)
import money as M  # noqa: E402,F401
import money_r8 as _R8  # noqa: E402,F401  (las entradas de r8 siguen en R3)
import money_r9 as _R9  # noqa: E402,F401
import money_r10 as R7  # noqa: E402
dry = '--dry' in sys.argv
tot = 0
for d, name, lang, key, slug in R7.GUIDES:
    f = d + '/index.html'
    t = open(f, encoding='utf-8').read()
    o, n = R7.apply(t, lang, slug)
    # caja de reserva: <div role="note"> en vez de <aside> (axe landmark-complementary-is-top-level), como hace ya money.box
    i = o.find('<aside class="hlc-mbox"')
    if i >= 0:
        j = o.find('</aside>', i)
        o = o[:i] + '<div role="note" class="hlc-mbox"' + o[i + len('<aside class="hlc-mbox"'):j] + '</div>' + o[j + 8:]
        n += 1
    want = len(R7.ADD.get((lang, slug), [])) + len(R7.WRAP.get((lang, slug), []))
    if n and not dry:
        open(f, 'w', encoding='utf-8').write(o)
    tot += n
    print(f'{d}: {n} de {want}')
print('total', tot)
