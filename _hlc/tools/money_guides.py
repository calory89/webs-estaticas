#!/usr/bin/env python3
"""Aplica money.guide a las guías ya generadas (ES y EN) sin regenerar todo el pipeline.
gen_deals y gen_en ya lo llaman al escribir; esto sirve para publicar el cambio sin esperar al workflow.
Uso: python3 _hlc/tools/money_guides.py"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
os.chdir(ROOT)
import money as M  # noqa: E402
from en_names import NAMES  # noqa: E402

st = {'es': 0, 'en': 0, 'links': 0, 'box': 0}
for p in json.load(open('hlc/destinos.json', encoding='utf-8')):
    f = f"destinos/{p['s']}/index.html"
    if not os.path.isfile(f):
        continue
    t = open(f, encoding='utf-8').read()
    o = M.guide(t, p['n'], 'es', None, p['s'])
    if o != t:
        open(f, 'w', encoding='utf-8').write(o)
        st['es'] += 1; st['links'] += o.count(M.MARK) - t.count(M.MARK); st['box'] += 'hlc-mbox' in o
    m = re.search(r'hreflang="en" href="https://www\.happylowcost\.com/en/destinations/([^/"]+)/"', t)
    if not m:
        continue
    fe = f"en/destinations/{m.group(1)}/index.html"
    if not os.path.isfile(fe):
        continue
    te = open(fe, encoding='utf-8').read()
    oe = M.guide(te, NAMES.get(p['s'], p['n']), 'en', p['n'], m.group(1))
    if oe != te:
        open(fe, 'w', encoding='utf-8').write(oe)
        st['en'] += 1; st['links'] += oe.count(M.MARK) - te.count(M.MARK); st['box'] += 'hlc-mbox' in oe
print(json.dumps(st))
