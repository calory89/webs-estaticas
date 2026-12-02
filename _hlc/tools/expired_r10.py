#!/usr/bin/env python3
"""Ronda 10: guía del destino y hoteles (Booking por CJ, sid hlc-caducado-hotel) en las páginas de chollos caducados ya
escritas (ES /chollos/<slug>/ y EN /en/deals/<slug>/). gen_deals y gen_en lo hacen solos al caducar los siguientes.
Uso: python3 _hlc/tools/expired_r10.py [--dry]  (desde la raíz)"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
os.chdir(ROOT)
import money_r10 as R  # noqa: E402
dry = '--dry' in sys.argv
tot = {'es': 0, 'en': 0}
for lang, base in (('es', 'chollos'), ('en', 'en/deals')):
    if not os.path.isdir(base):
        continue
    for d in sorted(os.listdir(base)):
        f = os.path.join(base, d, 'index.html')
        if not os.path.isfile(f):
            continue
        t = open(f, encoding='utf-8').read()
        o, n = R.expired_page(t, lang)
        if n and not dry:
            open(f, 'w', encoding='utf-8').write(o)
        tot[lang] += n
print(tot)
