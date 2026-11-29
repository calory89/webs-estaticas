# Arreglos que se aplican en cada ronda sobre el stage (idempotentes). Uso: persist.py <carpeta del sitio>
import sys, os, io, re, html as H
D = sys.argv[1]
cnt = {}
def bump(k): cnt[k] = cnt.get(k, 0) + 1

# R29: atribucion del mapa subrayada (portada)
OLD = '.leaflet-control-attribution a{color:#9ab!important}'
NEW = OLD + '.leaflet-control-attribution a{text-decoration:underline!important}'
for f in ('index.html', 'index.full.html'):
    p = os.path.join(D, f)
    if os.path.exists(p):
        s = io.open(p, encoding='utf-8', newline='').read()
        if NEW not in s and s.count(OLD) == 1:
            io.open(p, 'w', encoding='utf-8', newline='').write(s.replace(OLD, NEW)); bump('r29 atribucion')

# R30: aseos y duchas cuyo nombre en OSM es el operador (ayuntamiento, empresa, tienda): se ensena «tipo · operador»
SHORT = {'Free public toilets': 'Public toilets', 'Toilettes publiques gratuites': 'Toilettes publiques', 'Aseos públicos gratuitos': 'Aseos públicos',
         'سرویس بهداشتی رایگان': 'سرویس بهداشتی عمومی', 'Бесплатные общественные туалеты': 'Общественный туалет', 'Darmowe toalety publiczne': 'Toaleta publiczna',
         'Casas de banho públicas grátis': 'Casas de banho públicas', 'دورات مياه عامة مجانية': 'دورات مياه عامة', 'Безкоштовні громадські туалети': 'Громадський туалет',
         'Public showers': 'Public showers', 'Douches publiques': 'Douches publiques', 'Duchas públicas': 'Duchas públicas', 'دشّات عامة': 'دشّات عامة',
         'Public baths': 'Public baths', 'Общественный душ': 'Общественный душ', 'Duches públicos': 'Duches públicos', 'دوش عمومی': 'دوش عمومی', 'Bains publics': 'Bains publics'}
OPER = re.compile(r"(\bS\.?\s?L\.?\s?U?\.?|\bS\.?\s?A\.?\s?U?\.?|\bLtd\.?|\bLimited|\bGmbH|\bInc\.?|\bLLC|\bplc|\bSAS|\bSARL|\bB\.V\.)$"
                  r"|^(Ayuntamiento|Ajuntament|Concello|Udala|Câmara Municipal|Mairie|Ville de|City of|Comune di|Stadt )\b"
                  r"|\b(City Council|Borough Council|Council|Municipality|Municipalidad)$"
                  r"|^(Mercadona|El Corte ingl[ée]s|Mc ?Donald'?s|McDonald’s|Burger King|JCDecaux|Clear Channel|Carrefour|Lidl|Aldi|IKEA|Starbucks|KFC|BK Gastronomie|Deutsche Städte-Medien)\b", re.I)
def label(ct): return SHORT.get(H.unescape(ct))
LI = re.compile(r'(<div class="pl-h"><a href="[^"]+">)([^<]+)(</a><span class="ct">)([^<]+)(</span>)')
def fix_list(s):
    def rep(m):
        nm = H.unescape(m.group(2)); lb = label(m.group(4))
        if not lb or not OPER.search(nm.strip()) or nm.startswith(lb + ' · '): return m.group(0)
        bump('r30 nombre en lista'); return m.group(1) + H.escape(lb + ' · ' + nm, quote=False) + m.group(3) + m.group(4) + m.group(5)
    return LI.sub(rep, s)
def fix_place(s):
    m = re.search(r'<title>([^<]+) — ([^<·]+?) · ', s)
    if not m: return s
    nm = H.unescape(m.group(1)); lb = label(m.group(2).strip())
    if not lb or not OPER.search(nm.strip()) or nm.startswith(lb + ' · '): return s
    new = H.escape(lb + ' · ' + nm, quote=False); old = m.group(1)
    s = s.replace('<title>%s — ' % old, '<title>%s — ' % new, 1)
    s = s.replace('<meta property="og:title" content="%s — ' % H.escape(nm), '<meta property="og:title" content="%s — ' % H.escape(lb + ' · ' + nm), 1)
    s = s.replace('<h1>%s</h1>' % old, '<h1>%s</h1>' % new, 1)
    bump('r30 ficha'); return s
for sub, fn in (('c', fix_list), ('t', fix_list), ('s', lambda s: fix_list(fix_place(s)))):
    dd = os.path.join(D, sub)
    if not os.path.isdir(dd): continue
    for f in os.listdir(dd):
        if not f.endswith('.html'): continue
        p = os.path.join(dd, f); s = io.open(p, encoding='utf-8', newline='').read(); s2 = fn(s)
        if s2 != s: io.open(p, 'w', encoding='utf-8', newline='').write(s2); bump('r30 ficheros')
# R31: la portada y el indice de ciudades enlazan a las guias (Google solo conocia el blog por el sitemap)
A = '<a href="c/" data-i18n="menu.cities">Cities</a><a href="cambios"'
B = '<a href="c/" data-i18n="menu.cities">Cities</a><a href="blog/" lang="es">Guías · Guides</a><a href="cambios"'
for f in ('index.html', 'index.full.html'):
    p = os.path.join(D, f)
    if os.path.exists(p):
        s = io.open(p, encoding='utf-8', newline='').read()
        if B not in s and s.count(A) == 1:
            io.open(p, 'w', encoding='utf-8', newline='').write(s.replace(A, B)); bump('r31 portada guias')
p = os.path.join(D, 'c', 'index.html')
if os.path.exists(p):
    s = io.open(p, encoding='utf-8', newline='').read()
    m = re.search(r'(<p class="lede">[^<]*</p>)', s)
    L = '<p class="note"><a href="../blog/">Guides</a>: free showers, food banks, free medical care · <a href="../blog/" lang="es">Guías</a>: duchas, comedores, médico gratis</p>'
    if m and L not in s:
        io.open(p, 'w', encoding='utf-8', newline='').write(s.replace(m.group(1), m.group(1) + L, 1)); bump('r31 ciudades guias')
# R32: cada ficha /s/ enlaza a la guia de su necesidad (y a «como corregir un sitio»)
import json as _json
try:
    _CIT = _json.load(open('/home/claude/sn/blog/cities_live.json', encoding='utf-8'))
except Exception:
    _CIT = {}
_T = {}
for _f in os.listdir(os.path.join(D, 'blog')) if os.path.isdir(os.path.join(D, 'blog')) else []:
    if _f.endswith('.html'):
        _m = re.search(r'<h1>([^<]+)</h1>', io.open(os.path.join(D, 'blog', _f), encoding='utf-8').read())
        if _m: _T[_f[:-5]] = H.unescape(_m.group(1))
LATAM = set('AR BO CL CO CR CU DO EC GT HN MX NI PA PE PR PY SV UY VE'.split())
ENC = set('GB IE US CA AU NZ SG'.split())
def guides_for(lang, cc, need):
    g = []
    if lang == 'es' and cc == 'ES':
        g = {'food': ['comedores-sociales-abiertos-hoy'], 'shelter': ['donde-dormir-esta-noche-albergues'], 'hygiene': ['duchas-gratis'],
             'health': ['medico-gratis-sin-papeles'], 'social': ['como-funciona-la-ayuda-social-en-espana'], 'warm': ['cargar-el-movil-y-wifi-gratis'],
             'clothes': ['roperos-y-tiendas-solidarias']}.get(need, [])
    elif lang == 'es' and cc in LATAM and need in ('food', 'shelter', 'social'):
        g = ['albergues-y-comedores-latinoamerica']
    elif lang == 'en' and cc in ENC:
        g = {'food': ['food-banks-open-today'], 'hygiene': ['free-showers-near-me'], 'health': ['free-medical-care']}.get(need, [])
        if cc in ('GB', 'IE') and need == 'shelter': g = ['cold-weather-shelters-uk-ireland']
        if cc in ('GB', 'IE') and need == 'social': g = ['free-help-uk-ireland']
    elif lang == 'fr' and cc in ('FR', 'BE', 'CH', 'LU'):
        g = {'food': ['ou-manger-gratuitement'], 'hygiene': ['douches-gratuites']}.get(need, [])
    elif lang == 'pt' and cc in ('PT', 'BR') and need in ('food', 'hygiene'):
        g = ['onde-comer-e-tomar-banho-gratis']
    if lang == 'es': g = g + ['anadir-o-corregir-tu-entidad']
    if lang == 'en': g = g + ['add-your-organisation']
    return [x for x in g if x in _T]
SD = os.path.join(D, 's')
if os.path.isdir(SD) and _T:
    LBL = {'es': 'Guías', 'en': 'Guides', 'fr': 'Guides', 'pt': 'Guias'}
    for f in os.listdir(SD):
        if not f.endswith('.html'): continue
        p = os.path.join(SD, f); s = io.open(p, encoding='utf-8', newline='').read()
        if 'class="note guia"' in s: continue
        ml = re.search(r'<html lang="([a-z]+)"', s); mh = re.search(r'<header class="top">.*?<a href="\.\./c/([a-z0-9-]+?)-(food|shelter|hygiene|health|social|warm|clothes)">', s)
        mo = re.search(r'(<p class="note"><a href="https://www\.openstreetmap\.org/[^"]+"[^>]*>[^<]*</a></p>\n)', s)
        if not (ml and mh and mo): continue
        lang = ml.group(1); city = _CIT.get(mh.group(1), {}); g = guides_for(lang, city.get('cc', ''), mh.group(2))
        if not g or lang not in LBL: continue
        line = '<p class="note guia">%s: %s</p>\n' % (LBL[lang], ' · '.join('<a href="../blog/%s">%s</a>' % (x, H.escape(_T[x])) for x in g))
        io.open(p, 'w', encoding='utf-8', newline='').write(s.replace(mo.group(1), mo.group(1) + line, 1)); bump('r32 ficha guia')
# R32: enlaces cuyo texto es una URL larga desbordaban la pantalla en movil (sobre todo en paginas RTL)
LONGA = re.compile(r'<a (href="[^"]+"(?: rel="[^"]*")?(?: target="[^"]*")?)>(https?://[^<\s]{36,})</a>')
for sub in ('c', 's', 't'):
    dd = os.path.join(D, sub)
    if not os.path.isdir(dd): continue
    for f in os.listdir(dd):
        if not f.endswith('.html'): continue
        p = os.path.join(dd, f); s = io.open(p, encoding='utf-8', newline='').read()
        if 'https://' not in s: continue
        s2 = LONGA.sub(lambda m: '<a %s style="overflow-wrap:anywhere">%s</a>' % (m.group(1), m.group(2)), s)
        def _tel(m):
            t = re.sub(r'https?://\S+', '', m.group(2)); t = re.sub(r'^[\s;,/|]+|[\s;,/|]+$', '', re.sub(r'\s*[;,]\s*[;,]\s*', '; ', t))
            return m.group(1) + t + m.group(3) if t and t != m.group(2) else m.group(0)
        s2 = re.sub(r'(<a href="tel:[^"]*">)([^<]*https?://[^<]*)(</a>)', _tel, s2)
        if s2 != s: io.open(p, 'w', encoding='utf-8', newline='').write(s2); bump('r32 url larga')
# R33: paginas de pais enlazan a las guias de su idioma y pais
CG = {'espana': ('es', ['como-funciona-la-ayuda-social-en-espana', 'primeras-24-horas-en-la-calle', 'informe-ayuda-gratuita-espana-2026', 'telefonos-de-emergencia-por-pais']),
      'united-kingdom': ('en', ['free-help-uk-ireland', 'homeless-help-london', 'cold-weather-shelters-uk-ireland', 'free-showers-near-me']),
      'ireland': ('en', ['homeless-help-dublin', 'free-help-uk-ireland', 'cold-weather-shelters-uk-ireland']),
      'united-states': ('en', ['food-banks-open-today', 'free-medical-care', 'free-showers-near-me']),
      'canada': ('en', ['food-banks-open-today', 'free-medical-care', 'free-showers-near-me']),
      'australia': ('en', ['food-banks-open-today', 'free-medical-care', 'free-showers-near-me']),
      'new-zealand': ('en', ['food-banks-open-today', 'free-medical-care']),
      'france': ('fr', ['douches-gratuites', 'ou-manger-gratuitement']), 'belgium': ('fr', ['douches-gratuites', 'ou-manger-gratuitement']),
      'portugal': ('pt', ['onde-comer-e-tomar-banho-gratis']), 'brazil': ('pt', ['onde-comer-e-tomar-banho-gratis']),
      'mexico': ('es', ['albergues-y-comedores-latinoamerica']), 'argentina': ('es', ['albergues-y-comedores-latinoamerica']),
      'colombia': ('es', ['albergues-y-comedores-latinoamerica'])}
CL = {'es': 'Guías', 'en': 'Guides', 'fr': 'Guides', 'pt': 'Guias'}
for sl, (lg, gs) in CG.items():
    p = os.path.join(D, 'country', sl + '.html')
    if not os.path.exists(p): continue
    s = io.open(p, encoding='utf-8', newline='').read()
    if 'class="note guia"' in s: continue
    ml = re.search(r'<html lang="([a-z]+)"', s); m = re.search(r'(<p class="lede">.*?</p>)', s)
    gs = [g for g in gs if g in _T]
    if not (ml and m and gs) or ml.group(1) != lg: continue
    line = '<p class="note guia">%s: %s</p>' % (CL[lg], ' · '.join('<a href="../blog/%s">%s</a>' % (g, H.escape(_T[g])) for g in gs))
    io.open(p, 'w', encoding='utf-8', newline='').write(s.replace(m.group(1), m.group(1) + '\n' + line, 1)); bump('r33 pais guia')
print('persist', cnt)
