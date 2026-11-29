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
print('persist', cnt)
