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
# R32/R34: textos sin espacios muy largos (URLs, nombres compuestos, listas de telefonos) desbordaban en movil
LONGTOK = re.compile(r'[^\s<>]{34,}')
EL = re.compile(r'<(a|h1|dd|span class="ad")((?: [^>]*)?)>([^<]*)</(a|h1|dd|span)>')
def _el(m):
    tag, attrs, text, close = m.group(1), m.group(2) or '', m.group(3), m.group(4)
    t2 = text
    if 'href="tel:' in attrs:
        t2 = re.sub(r'(?<=\d);(?=\+?\d)', '; ', t2)
        if len(re.sub(r'\D', '', t2)) >= 14: t2 = re.sub(r'(?<=\d)/(?=\+?\d{5})', ' / ', t2)
    if not LONGTOK.search(H.unescape(t2)) or 'overflow-wrap' in attrs:
        return m.group(0) if t2 == text else '<%s%s>%s</%s>' % (tag, attrs, t2, close)
    return '<%s%s style="overflow-wrap:anywhere">%s</%s>' % (tag, attrs, t2, close)
for sub in ('c', 's', 't', 'country'):
    dd = os.path.join(D, sub)
    if not os.path.isdir(dd): continue
    for f in os.listdir(dd):
        if not f.endswith('.html'): continue
        p = os.path.join(dd, f); s = io.open(p, encoding='utf-8', newline='').read()
        i = s.find('<body')
        if i < 0: continue
        b = EL.sub(_el, s[i:])
        def _tel(m):
            t = re.sub(r'https?://\S+', '', m.group(2)); t = re.sub(r'^[\s;,/|]+|[\s;,/|]+$', '', re.sub(r'\s*[;,]\s*[;,]\s*', '; ', t))
            return m.group(1) + t + m.group(3) if t and t != m.group(2) else m.group(0)
        b = re.sub(r'(<a href="tel:[^"]*">)([^<]*https?://[^<]*)(</a>)', _tel, b)
        if b != s[i:]: io.open(p, 'w', encoding='utf-8', newline='').write(s[:i] + b); bump('r34 textos largos')
# R36: 100 carteles (listas de 5 sitios con nombres largos) salian en 2 hojas al imprimir: se compacta solo la version impresa
PR_OLD = '@media print{.page{padding:14mm 14mm 10mm}}'
PR_NEW = '@media print{.page{padding:14mm 14mm 10mm}h1{margin:8mm 0 4mm}.sub{margin-bottom:5mm}.kinds{margin-bottom:6mm}.qrbox{margin:0 0 3mm}.five li{padding:1.6mm 0}.free{margin-top:5mm}.emg{margin-top:3mm}.foot{padding-top:4mm}}'
CD = os.path.join(D, 'c')
if os.path.isdir(CD):
    for f in os.listdir(CD):
        if not f.endswith('.cartel.html'): continue
        p = os.path.join(CD, f); s = io.open(p, encoding='utf-8', newline='').read()
        if PR_NEW in s or s.count(PR_OLD) != 1: continue
        io.open(p, 'w', encoding='utf-8', newline='').write(s.replace(PR_OLD, PR_NEW)); bump('r36 cartel impreso')
# R37: el mismo sitio dos veces en una lista (dos objetos de OSM a menos de 150 m con el mismo nombre y tipo: edificio y entrada,
# o duplicado) -> se queda la primera. No se aplica a fuentes de agua ni aseos (suele haber varios juntos de verdad).
import json as _json, math as _math
_LD = re.compile(r'(<script type="application/ld\+json">)(.*?)(</script>)', re.S)
_UL = re.compile(r'<ul class="pl">(.*?)</ul>', re.S)
_LI = re.compile(r'<li><div class="pl-h"><a href="([^"]+)">([^<]+)</a><span class="ct">([^<]+)</span>.*?</li>', re.S)
_SKIP = re.compile(r'(?i)water|eau\b|agua|água|wasser|woda|вод|ماء|پانی|آب|toilet|aseo|baño|туалет|toalet|wc\b|سرویس|دورات|بیت الخلاء|sanit|banheiro|casas de banho|lavabo|toiletten|shower|douche|ducha|душ|prysznic|دوش|دشّ|banho|puits|pozo|well\b')
def _km(a, b):
    la1, lo1, la2, lo2 = map(_math.radians, (a[0], a[1], b[0], b[1]))
    h = _math.sin((la2 - la1) / 2) ** 2 + _math.cos(la1) * _math.cos(la2) * _math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * _math.asin(_math.sqrt(h))
def _url(h): return 'https://supportnear.com/' + re.sub(r'^(\.\./)+', '', h)
for sub in ('c', 't'):
    dd = os.path.join(D, sub)
    if not os.path.isdir(dd): continue
    for f in os.listdir(dd):
        if not f.endswith('.html') or f.endswith('.cartel.html'): continue
        p = os.path.join(dd, f); s = io.open(p, encoding='utf-8', newline='').read()
        if '<ul class="pl">' not in s: continue
        geo = {}; lds = []
        for m in _LD.finditer(s):
            try: d = _json.loads(m.group(2))
            except Exception: continue
            lds.append((m, d))
            for b in (d if isinstance(d, list) else [d]):
                if isinstance(b, dict) and b.get('@type') == 'ItemList':
                    for it in b.get('itemListElement', []):
                        x = it.get('item', {}); g = x.get('geo') or {}
                        if x.get('url') and 'latitude' in g: geo[x['url']] = (g['latitude'], g['longitude'])
        def G(h):
            m = re.search(r'@(-?[\d.]+),(-?[\d.]+)$', h)
            return (float(m.group(1)), float(m.group(2))) if m else geo.get(_url(h))
        gone = set()
        def _ul(m):
            items = list(_LI.finditer(m.group(1)))
            if len(''.join(x.group(0) for x in items)) != len(m.group(1)): return m.group(0)
            seen = []; out = []
            fr = {}
            for li in _LI.finditer(s): fr[li.group(2)] = fr.get(li.group(2), 0) + 1
            for li in items:
                h, nm, ct = li.group(1), li.group(2), li.group(3); g = G(h)
                if g and fr.get(nm, 0) < 3 and not _SKIP.search(H.unescape(nm + ' ' + ct)) and any(nm == n2 and ct == c2 and _km(g, g2) <= 0.15 for (n2, c2, g2) in seen):
                    gone.add(_url(h)); continue
                if g: seen.append((nm, ct, g))
                out.append(li.group(0))
            return '<ul class="pl">' + ''.join(out) + '</ul>'
        s2 = _UL.sub(_ul, s)
        if s2 == s: continue
        for m, d in lds:
            ch = False
            for b in (d if isinstance(d, list) else [d]):
                if isinstance(b, dict) and b.get('@type') == 'ItemList':
                    L = [it for it in b.get('itemListElement', []) if it.get('item', {}).get('url') not in gone]
                    if len(L) != len(b.get('itemListElement', [])):
                        for k, it in enumerate(L): it['position'] = k + 1
                        b['itemListElement'] = L; ch = True
            if ch: s2 = s2.replace(m.group(0), m.group(1) + _json.dumps(d, ensure_ascii=False) + m.group(3), 1)
        io.open(p, 'w', encoding='utf-8', newline='').write(s2); bump('r37 duplicados en listas'); cnt['r37 entradas quitadas'] = cnt.get('r37 entradas quitadas', 0) + len(gone)
# R38: en las páginas de necesidad con menos de 5 sitios con nombre, un consejo de dónde más buscar (7 idiomas, 5 necesidades)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tips_r38 as _TP
_NEED = re.compile(r'^(.+)-(hygiene|shelter|food|health|social|warm|water)(\.en)?\.html$')
_OTHER = re.compile(r'<h2>[^<]*</h2><p class="needs">')
CD = os.path.join(D, 'c')
if os.path.isdir(CD):
    for f in os.listdir(CD):
        m = _NEED.match(f)
        if not m: continue
        p = os.path.join(CD, f); s = io.open(p, encoding='utf-8', newline='').read()
        if 'http-equiv="refresh"' in s[:4000] or 'noindex' in s[:6000]: continue
        if s.count('<div class="pl-h">') >= 5: continue
        ml = re.search(r'<html lang="([a-z]+)"', s); lang = ml.group(1) if ml else ''
        if lang not in _TP.T or m.group(2) not in _TP.T[lang]: continue
        blk = '<h2 id="si-no">%s</h2>\n<p>%s</p>\n' % (_TP.H[lang], H.escape(_TP.T[lang][m.group(2)], quote=False))
        if 'id="si-no"' in s:  # R43: si el texto ha cambiado, se actualiza
            s2 = re.sub(r'<h2 id="si-no">[^<]*</h2>\n<p>[^<]*</p>\n', lambda _m: blk, s, count=1)
            if s2 != s: io.open(p, 'w', encoding='utf-8', newline='').write(s2); bump('r43 consejo actualizado')
            continue
        mo = _OTHER.search(s)
        if not mo: continue
        io.open(p, 'w', encoding='utf-8', newline='').write(s[:mo.start()] + blk + s[mo.start():]); bump('r38 consejo si no hay cerca')
# R40: (1) en francés la web tutea; tres frases quedaban de usted. (2) horarios: «Tue,Fri» → «Tue, Fri» y «PH» → festivos en el idioma de la página
FR_TU = [('Corrigez-le sur OpenStreetMap', 'Corrige-le sur OpenStreetMap'), ('un téléphone ; vérifiez avant d’y aller', 'un téléphone ; vérifie avant d’y aller'),
         ('Appelez ou écrivez avant d’y aller', 'Appelle ou écris avant d’y aller')]
_DAYS = ('Mon|Tue|Wed|Thu|Fri|Sat|Sun|lun|mar|mer|jeu|ven|sam|dim|mié|jue|vie|sáb|dom|seg|ter|qua|qui|sex|pon|wt|śr|czw|pt|sob|niedz|'
         'mie|joi|vin|sâm|dum|пн|вт|ср|чт|пт|сб|вс|нд|PH')
_DT = r'(?:%s)(?:–(?:%s))?' % (_DAYS, _DAYS)
_DLIST = re.compile(r'(?<![\w])(%s(?:,%s)+)(?= \d| closed| cerrado| fermé| fechado| zamknięte| закрыто| зачинено|["<]| ·)' % (_DT, _DT))
_PH = {'en': 'holidays', 'es': 'festivos', 'fr': 'jours fériés', 'pt': 'feriados', 'pl': 'święta', 'ru': 'праздники', 'uk': 'свята', 'ro': 'sărbători'}
_SCR = re.compile(r'(<script\b.*?</script>)', re.S)
for sub in ('c', 's', 't', 'country'):
    dd = os.path.join(D, sub)
    if not os.path.isdir(dd): continue
    for f in os.listdir(dd):
        if not f.endswith('.html'): continue
        p = os.path.join(dd, f); s = io.open(p, encoding='utf-8', newline='').read(); s0 = s
        ml = re.search(r'<html lang="([a-z]+)"', s); lang = ml.group(1) if ml else ''
        if lang == 'fr':
            for a, b in FR_TU: s = s.replace(a, b)
        ph = _PH.get(lang)
        def _fix(m):
            toks = m.group(1).split(',')
            if ph: toks = [ph if t == 'PH' else t for t in toks]
            return ', '.join(toks)
        parts = _SCR.split(s)
        s = ''.join(x if x.startswith('<script') else _DLIST.sub(_fix, x) for x in parts)
        if s != s0: io.open(p, 'w', encoding='utf-8', newline='').write(s); bump('r40 frances/horarios')
# R41: concordancia con 1 (y 0 en francés) en la frase de horarios/teléfonos; «00:00+» (abierto desde las 00:00 sin fin) → «00:00–24:00»
SING = [(re.compile(r'(>)1 of the (\d+) places with a name list '), r'\g<1>1 of the \2 places with a name lists '), (re.compile(r', 1 tienen horario'), ', 1 tiene horario'),
        (re.compile(r', ([01]) indiquent des horaires'), r', \1 indique des horaires'), (re.compile(r', 1 têm horário'), ', 1 tem horário'), (re.compile(r', 1 au program'), ', 1 are program')]
for sub in ('c', 's', 't'):
    dd = os.path.join(D, sub)
    if not os.path.isdir(dd): continue
    for f in os.listdir(dd):
        if not f.endswith('.html'): continue
        p = os.path.join(dd, f); s = io.open(p, encoding='utf-8', newline='').read(); s0 = s
        for a, b in SING: s = a.sub(b, s)
        if '00:00+' in s:
            parts = _SCR.split(s); s = ''.join(x if x.startswith('<script') else x.replace(' 00:00+', ' 00:00–24:00') for x in parts)
        if s != s0: io.open(p, 'w', encoding='utf-8', newline='').write(s); bump('r41 concordancia/00:00+')
# R42: paginas de pais con la preposicion de ciudad en el titulo/h1/JSON-LD
import cc_h1_r42 as _CH
CCD = os.path.join(D, 'country')
if os.path.isdir(CCD):
    for f in os.listdir(CCD):
        if not f.endswith('.html'): continue
        p = os.path.join(CCD, f); s = io.open(p, encoding='utf-8', newline='').read(); s0 = s
        for a, b in _CH.FIX.items():
            if a in s: s = s.replace(a + ' ·', b + ' ·').replace(a + '<', b + '<').replace(a + '"', b + '"')
        if s != s0: io.open(p, 'w', encoding='utf-8', newline='').write(s); bump('r42 titulo de pais')
# R43: coma latina «, » entre cifras en textos árabes, persas y urdu → coma árabe «، » (lede, título, descripciones)
_RC = re.compile(r'([؀-ۿ]), (?=\d)')
for sub in ('c', 's', 't', 'country'):
    dd = os.path.join(D, sub)
    if not os.path.isdir(dd): continue
    for f in os.listdir(dd):
        if not f.endswith('.html'): continue
        p = os.path.join(dd, f); s = io.open(p, encoding='utf-8', newline='').read()
        if not re.search(r'<html lang="(ar|fa|ur)"', s[:3000]): continue
        parts = _SCR.split(s); s2 = ''.join(x if x.startswith('<script') else _RC.sub(r'\1، ', x) for x in parts)
        if s2 != s: io.open(p, 'w', encoding='utf-8', newline='').write(s2); bump('r43 coma arabe')
# R45: persa: registro formal en toda la web (la mayoría de frases ya iban con «کنید»; unas pocas plantillas tuteaban)
_FA = [(re.compile(r'(باز|استفاده|تایپ|اسکن|اصلاحش|چاپش) کن(?=[\s\.،:<]|$)'), r'\1 کنید'), (re.compile(r'دنبال یک چیز بگرد(?=<)'), 'دنبال یک چیز بگردید'),
       (re.compile(r'تا همه را ببینی و راه پیاده را بدانی\.'), 'تا همه را ببینید و راه پیاده را بدانید.'), (re.compile(r'تا ببینی کجا هستند\.'), 'تا ببینید کجا هستند.')]
for sub in ('c', 's', 't', 'country', 'fa'):
    dd = os.path.join(D, sub)
    if not os.path.isdir(dd): continue
    for f in os.listdir(dd):
        if not f.endswith('.html'): continue
        p = os.path.join(dd, f); s = io.open(p, encoding='utf-8', newline='').read()
        if '<html lang="fa"' not in s[:3000]: continue
        parts = _SCR.split(s); out = []
        for x in parts:
            if not x.startswith('<script'):
                for a, b in _FA: x = a.sub(b, x)
            out.append(x)
        s2 = ''.join(out)
        if s2 != s: io.open(p, 'w', encoding='utf-8', newline='').write(s2); bump('r45 persa formal')
# R46: títulos repetidos. (1) Fichas /s/ con el mismo nombre, tipo y ciudad (dos sitios distintos): se añade la calle al título.
# (2) Páginas de país con el mismo título que su capital (Djibouti, Panamá, Argel/Argelia, Túnez): «— todo el país».
SD = os.path.join(D, 's')
if os.path.isdir(SD):
    _TT = {}
    for f in os.listdir(SD):
        if not f.endswith('.html'): continue
        s = io.open(os.path.join(SD, f), encoding='utf-8', newline='').read()
        m = re.search(r'<title>([^<]*) · SupportNear</title>', s)
        if m: _TT.setdefault(m.group(1), []).append((f, s))
    for t, grp in _TT.items():
        if len(grp) < 2: continue
        new = {}
        for f, s in grp:
            ad = re.search(r'<dt>[^<]*</dt><dd>([^<]*)</dd>', s)
            a = H.unescape(ad.group(1)).split(',')[0].strip() if ad else ''
            if not a or not re.search(r'\d', a) or not re.search(r'[^\W\d_]{3}', a) or len(a) > 48: new = None; break
            new[f] = a
        if not new or len(set(new.values())) != len(new): continue
        for f, s in grp:
            nm, rest = t.split(' — ', 1) if ' — ' in t else (t, '')
            if not rest: continue
            t2 = '%s (%s) — %s' % (nm, H.escape(new[f], quote=False), rest)
            s2 = s.replace('<title>%s · SupportNear</title>' % t, '<title>%s · SupportNear</title>' % t2, 1)
            s2 = s2.replace('<meta property="og:title" content="%s">' % t, '<meta property="og:title" content="%s">' % H.escape(H.unescape(t2)), 1)
            if s2 != s: io.open(os.path.join(SD, f), 'w', encoding='utf-8', newline='').write(s2); bump('r46 titulo ficha repetido')
_CTRY = {'djibouti': ('Aide gratuite à Djibouti', 'Aide gratuite à Djibouti — tout le pays'),
         'panama': ('Ayuda gratis en Panamá', 'Ayuda gratis en Panamá — todo el país'),
         'algeria': ('مساعدة مجانية في الجزائر', 'مساعدة مجانية في الجزائر — كل البلد'),
         'tunisia': ('مساعدة مجانية في تونس', 'مساعدة مجانية في تونس — كل البلد')}
for k, (a, b) in _CTRY.items():
    p = os.path.join(D, 'country', k + '.html')
    if not os.path.exists(p): continue
    s = io.open(p, encoding='utf-8', newline='').read()
    s2 = s.replace('<title>%s · SupportNear</title>' % a, '<title>%s · SupportNear</title>' % b).replace('<meta property="og:title" content="%s">' % a, '<meta property="og:title" content="%s">' % b)
    if s2 != s: io.open(p, 'w', encoding='utf-8', newline='').write(s2); bump('r46 titulo pais = capital')
# R50: la gente busca la dirección de un sitio («calle richard wagner 15 zaragoza», «6 place henri frenay paris»): la calle va en el título de la ficha
SD = os.path.join(D, 's')
if os.path.isdir(SD):
    for f in os.listdir(SD):
        if not f.endswith('.html'): continue
        p = os.path.join(SD, f); s = io.open(p, encoding='utf-8', newline='').read()
        m = re.search(r'<title>([^<]*) · SupportNear</title>', s)
        if m and re.search(r' \([\d\s-]+\) — ', m.group(1)):  # R50: quitar «(3400)» (código postal suelto puesto por R46)
            t0 = m.group(1); t1 = re.sub(r' \([\d\s-]+\) — ', ' — ', t0, count=1)
            s = s.replace('<title>%s · SupportNear</title>' % t0, '<title>%s · SupportNear</title>' % t1, 1).replace('<meta property="og:title" content="%s">' % t0, '<meta property="og:title" content="%s">' % t1, 1)
            io.open(p, 'w', encoding='utf-8', newline='').write(s); bump('r50 quita numero suelto'); m = re.search(r'<title>([^<]*) · SupportNear</title>', s)
        ad = re.search(r'<dt>[^<]*</dt><dd>([^<]*)</dd>', s)
        if not m or not ad or ' — ' not in m.group(1): continue
        t = m.group(1); a = H.unescape(ad.group(1)).split(',')[0].strip()
        if not re.search(r'\d', a) or not re.search(r'[^\W\d_]{3}', a) or re.search(r'\d:\d\d|–', a) or len(a) > 40 or H.escape(a, quote=False) in t: continue
        nm, rest = t.split(' — ', 1)
        if H.unescape(nm).strip().lower() == a.lower(): continue
        t2 = '%s (%s) — %s' % (nm, H.escape(a, quote=False), rest)
        if len(H.unescape(t2)) > 90: continue
        s2 = s.replace('<title>%s · SupportNear</title>' % t, '<title>%s · SupportNear</title>' % t2, 1)
        s2 = s2.replace('<meta property="og:title" content="%s">' % t, '<meta property="og:title" content="%s">' % H.escape(H.unescape(t2)), 1)
        if s2 != s: io.open(p, 'w', encoding='utf-8', newline='').write(s2); bump('r50 calle en el titulo')
print('persist', cnt)
