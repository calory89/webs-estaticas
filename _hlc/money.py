"""Monetización ronda 1 (1-dic-2026): enlaces de afiliado dentro del texto, caja de reserva y enlaces internos.

Reglas de Carlos: todo por CJ (PID 101900924) con rel="sponsored nofollow"; hoteles a Booking (17288959) con dest_id
(hlc.js lo cambia a trivago al hacer clic en los 7 países aprobados); actividades y traslados a GetYourGuide
(15084034 ES, 15084019 EN). Como mucho 1 enlace de afiliado por párrafo, nunca en el primer párrafo, y un sid por
ubicación para medir en CJ:
  hlc-guia-texto-hotel / -gyg / -traslado   enlaces dentro del texto de las guías
  hlc-guia-caja                             caja "¿Ya tienes fechas?" de las guías
  hlc-post-texto / hlc-post-caja            lo mismo en posts antiguos (tools/money_posts.py)
Sin dest_id en booking_dest.json no se pone enlace de hotel (Booking falla con ?ss= solo).
Idempotente: todo lo que añade lleva data-m="1"; si la página ya lo tiene, no se toca.

Uso desde generadores:  page = money.guide(page, name, lang, key)
Para añadir enlaces a mano en una guía concreta: PAGE[(lang, slug)] = [(regex, tipo, consulta)], tipo hotel|gyg|traslado.
"""
import html as _h
import os
import re
import sys
from urllib.parse import quote, urlencode

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bk  # noqa: E402

PID = '101900924'
MARK = 'data-m="1"'


def hotel_url(city, lang='es', sid='hlc-guia-texto-hotel', key=None):
    d = bk.dest(key or city) or bk.dest(city)
    if not d:
        return None
    inner = f'https://www.booking.com/searchresults.{"es" if lang == "es" else "en-gb"}.html?' + urlencode(
        {'ss': city, 'dest_id': d[0], 'dest_type': d[1]})
    return f'https://www.kqzyfj.com/click-{PID}-17288959?sid={sid}&url=' + quote(inner, safe='')


def gyg_url(q, lang='es', sid='hlc-guia-texto-gyg'):
    return bk.gyg(q, lang, sid=sid)


def transfer_url(city, lang='es', sid='hlc-guia-texto-traslado'):
    return bk.gyg(f'{city} traslado aeropuerto' if lang == 'es' else f'{city} airport transfer', lang, sid=sid)


def link(href, text, kind, city=None):
    tv = f' data-tvcity="{_h.escape(city)}"' if kind == 'hotel' and city else ''
    return (f'<a href="{href.replace("&", "&amp;")}" target="_blank" rel="sponsored nofollow noopener" {MARK} '
            f'data-hlc="m_{kind}"{tv}>{text}</a>')


def wrap_first(frag, rx, make):
    """Envuelve la primera coincidencia de rx en el texto de frag (fuera de etiquetas y de <a>). None si no hay."""
    parts = re.split(r'(<[^>]+>)', frag)
    in_a = 0
    for i, seg in enumerate(parts):
        if seg.startswith('<'):
            if re.match(r'<a[\s>]', seg, re.I):
                in_a += 1
            elif re.match(r'</a>', seg, re.I):
                in_a = max(0, in_a - 1)
            continue
        if in_a or not seg.strip():
            continue
        m = re.search(rx, seg, re.I)
        if m:
            parts[i] = seg[:m.start()] + make(m.group(0)) + seg[m.end():]
            return ''.join(parts)
    return None


RX = {
    'es': {
        'hotel': r'\b(hotel(?:es)? de gama media|hotel(?:es)? sencillos?|hotel(?:es)? boutique|hotel(?:es)? econ[oó]micos?|apartahotel(?:es)?|habitaci(?:ón|ones) (?:dobles?|sencillas?)|hotel(?:es)?)\b',
        'gyg': r'\b(free walking tours?|free tours?|tours? a pie(?: gratuitos?)?|visitas? guiadas?|excursi(?:ón|ones) de un día|excursi(?:ón|ones)|paseos? en barco|tours?)\b',
        'traslado': r'\b(taxis? oficial(?:es)?|traslados? privados?|traslados?|taxis?)\b',
    },
    'en': {
        'hotel': r'\b(mid-range hotels?|budget hotels?|boutique hotels?|aparthotels?|double rooms?|guesthouses?|hotels?)\b',
        'gyg': r'\b(free walking tours?|walking tours?|guided tours?|day trips?|boat trips?|excursions?|tours?)\b',
        'traslado': r'\b(official taxis?|private transfers?|transfers?|taxis?)\b',
    },
}
SEC = {
    'hotel': r'(dónde dormir|dónde alojarse|where to stay)',
    'gyg': r'^(qué hacer|things to do)|excursiones de un día|day trips',
    'traslado': r'(aeropuerto|airport)',
}
SKIP_SEC = r'(3 mejores hoteles|3 best hotels|preguntas frecuentes|faq|errores|timos|sobrevalorad|overrated|mistakes|scams|cómo llegar a |how to get to )'
BOX_BEFORE = r'(cuándo ir|cuándo viajar|mejor época|when to (?:go|visit)|best time)'

# Enlaces escritos a mano para las guías con más clics (GSC 1-29 nov). (regex, tipo, consulta GYG o None)
PAGE = {
    ('es', 'belgrado'): [
                         (r'Novi Sad', 'gyg', 'Novi Sad desde Belgrado')],
    ('en', 'belgrade'): [(r'Novi Sad', 'gyg', 'Novi Sad from Belgrade')],
    ('es', 'chipre'): [(r'Desde Latchi salen barcos a la llamada Laguna Azul', 'gyg', 'Laguna Azul Chipre'),
                       (r'cruzar a pie por Led\w*', 'gyg', 'Nicosia')],
    ('en', 'cyprus'): [(r'Blue Lagoon', 'gyg', 'Blue Lagoon Cyprus')],
    ('es', 'buenos-aires'): [(r'Tigre', 'gyg', 'Tigre Buenos Aires'), (r'Colonia del Sacramento|Colonia', 'gyg', 'Colonia del Sacramento')],
    ('en', 'buenos-aires'): [(r'Tigre', 'gyg', 'Tigre Buenos Aires'), (r'Colonia del Sacramento|Colonia', 'gyg', 'Colonia del Sacramento')],
    ('es', 'ciudad-de-panama'): [(r'Canal de Panamá|esclusas de Miraflores', 'gyg', 'Canal de Panamá'), (r'San Blas|Guna Yala', 'gyg', 'San Blas Panamá')],
    ('en', 'panama-city'): [(r'Panama Canal|Miraflores Locks', 'gyg', 'Panama Canal'), (r'San Blas|Guna Yala', 'gyg', 'San Blas Panama')],
    ('es', 'tallin'): [(r'Helsinki', 'gyg', 'Helsinki desde Tallin')],
    ('en', 'tallinn'): [(r'Helsinki', 'gyg', 'Helsinki from Tallinn')],
    # ronda 2 (puestos 16-30 de clics en GSC 3-30 nov): solo donde la guía dice que conviene reservar o habla de precio
    ('es', 'varsovia'): [(r'Reserva la entrada', 'gyg', 'Museo del Levantamiento de Varsovia'),
                         (r'recital de piano en el jardín', 'gyg', 'Żelazowa Wola Chopin'),
                         (r'una habitación doble en hotel sencillo entre 50 y 90', 'hotel', None)],
    ('en', 'warsaw'): [(r'Warsaw Rising Museum', 'gyg', 'Warsaw Rising Museum'),
                       (r'take the fast train to Kraków', 'gyg', 'Krakow day trip from Warsaw')],
    ('es', 'salzburgo'): [(r'Fortaleza de Hohensalzburg', 'gyg', 'Fortaleza Hohensalzburg'),
                          (r'Un concierto de música de cámara', 'gyg', 'concierto Mozart Salzburgo'),
                          (r'Eisriesenwelt \(Werfen\)', 'gyg', 'Eisriesenwelt Werfen'),
                          (r'Hallstatt', 'gyg', 'Hallstatt desde Salzburgo'),
                          (r'una doble sencilla entre 90 y 140 €', 'hotel', None)],
    ('en', 'salzburg'): [(r'Hohensalzburg Fortress', 'gyg', 'Hohensalzburg Fortress'),
                         (r'Book a concert in a historic room', 'gyg', 'Salzburg Mozart concert'),
                         (r'Werfen ice caves \(Eisriesenwelt\)', 'gyg', 'Eisriesenwelt Werfen'),
                         (r'A good mid-range option', 'hotel', None)],
    ('es', 'azores'): [(r'Sete Cidades \(São Miguel\)', 'gyg', 'Sete Cidades'),
                       (r'Furnas', 'gyg', 'Furnas Azores'),
                       (r'avistamiento de cetáceos', 'gyg', 'avistamiento de ballenas Azores'),
                       (r'barranquismo, buceo y surf', 'gyg', 'barranquismo Azores'),
                       (r'hostels y guesthouses por poco dinero', 'hotel', None)],
    ('en', 'azores'): [(r'Terra Nostra Park', 'gyg', 'Furnas Azores'),
                       (r'Whale and dolphin watching', 'gyg', 'whale watching Azores'),
                       (r'Canyoning, diving and surfing', 'gyg', 'canyoning Azores')],
}


def _sections(page):
    """(inicio, fin) del cuerpo de la guía: del primer <h2 al H2 de los 3 hoteles / FAQ."""
    a = page.find('<h2')
    if a < 0:
        return None, None, []
    m = re.search(r'<h2[^>]*>[^<]*(3 mejores hoteles|3 best hotels)', page[a:])
    b = a + m.start() if m else len(page)
    body = page[a:b]
    secs = re.split(r'(?=<h2[\s>])', body)
    return a, b, secs


def _h2(sec):
    m = re.match(r'<h2[^>]*>(.*?)</h2>', sec, re.S)
    return re.sub(r'<[^>]+>', '', m.group(1)).strip().lower() if m else ''


def _add_in_section(sec, kind, lang, name, key, q=None, rx=None, maxn=1):
    """Pone hasta maxn enlaces en párrafos o elementos de lista sin enlaces de esta sección."""
    n = 0
    out = sec
    for m in list(re.finditer(r'<(p|li)(\s[^>]*)?>(.*?)</\1>', sec, re.S)):
        if n >= maxn:
            break
        inner = m.group(3)
        if 'sponsored' in inner or len(re.sub(r'<[^>]+>', '', inner)) < 60:
            continue
        if kind == 'hotel':
            url = hotel_url(name, lang, key=key)
        elif kind == 'gyg':
            url = gyg_url(q or name, lang)
        else:
            url = transfer_url(name, lang)
        if not url:
            return out, 0
        new = wrap_first(inner, rx or RX[lang][kind], lambda t: link(url, t, kind, name))
        if new:
            out = out.replace(m.group(0), m.group(0).replace(inner, new, 1), 1)
            n += 1
    return out, n


def box(name, lang='es', key=None, sid='hlc-guia-caja'):
    h = hotel_url(name, lang, sid, key)
    g = gyg_url(name, lang, sid)
    if lang == 'es':
        txt = (f'<b>¿Ya tienes fechas para {_h.escape(name)}?</b> Antes de cerrar el vuelo, mira qué hoteles quedan libres '
               'esas noches y qué visitas conviene reservar con antelación.')
        bh, bg = f'🏨 Hoteles en {_h.escape(name)} para tus fechas', f'🎟️ Visitas y excursiones en {_h.escape(name)}'
    else:
        txt = (f'<b>Got dates for {_h.escape(name)}?</b> Before you book the flight, check which hotels are still free '
               'those nights and which tours are worth booking ahead.')
        bh, bg = f'🏨 Hotels in {_h.escape(name)} for your dates', f'🎟️ Tours and day trips in {_h.escape(name)}'
    btn = lambda u, t, cls, kind: (f'<a class="hlc-btn{cls}" href="{u.replace("&", "&amp;")}" target="_blank" '
                                   f'rel="sponsored nofollow noopener" data-hlc="m_caja_{kind}"'
                                   + (f' data-tvcity="{_h.escape(name)}"' if kind == 'hotel' else '') + f'>{t}</a>')
    links = (btn(h, bh, '', 'hotel') if h else '') + btn(g, bg, ' g', 'gyg')
    # <div role="note"> y no <aside>: un <aside> dentro de <article> da landmark-complementary-is-top-level en axe (ronda 3)
    return (f'<div role="note" class="hlc-mbox" {MARK} style="margin:24px 0;padding:16px 18px;border:1px solid #f0d9cf;'
            f'border-radius:14px;background:#fff8f4"><p style="margin:0 0 12px">{txt}</p>'
            f'<div style="display:flex;flex-wrap:wrap;gap:10px">{links}</div></div>')


def extra(page, name, lang='es', key=None, slug=None):
    """Aplica las entradas de PAGE a una guía que ya pasó por guide() (ronda 2). Salta las que ya están enlazadas."""
    a, b, secs = _sections(page)
    if not secs:
        return page, 0
    todo = [(rx, kind, q) for rx, kind, q in PAGE.get((lang, slug), [])
            if not re.search(r'<a [^>]*data-m="1"[^>]*>[^<]*' + rx, page[a:b])]
    new, n, first = [], 0, True
    for s in secs:
        t = _h2(s)
        if not t or first or re.search(SKIP_SEC, t):
            first = first and not t
            new.append(s)
            continue
        for e in list(todo):
            s2, k = _add_in_section(s, e[1], lang, name, key, e[2], e[0])
            if k:
                s, n = s2, n + k
                todo.remove(e)
        new.append(s)
    return page[:a] + ''.join(new) + page[b:], n


def guide(page, name, lang='es', key=None, slug=None):
    """Guías de destino: enlaces en el texto (dormir, hacer, aeropuerto), los escritos a mano y la caja."""
    if MARK in page or not name:
        return page
    a, b, secs = _sections(page)
    if not secs:
        return page
    done = {'hotel': 0, 'gyg': 0, 'traslado': 0}
    new = []
    extra = PAGE.get((lang, slug), [])
    used = set()
    first = True
    for s in secs:
        t = _h2(s)
        if not t or first or re.search(SKIP_SEC, t):
            first = first and not t
            new.append(s)
            continue
        for j, (rx, kind, q) in enumerate(extra):
            if j in used:
                continue
            s2, n = _add_in_section(s, kind, lang, name, key, q, rx)
            if n:
                s = s2
                done[kind] += n
                used.add(j)
        for kind in ('hotel', 'gyg', 'traslado'):
            if done[kind] >= 2 or not re.search(SEC[kind], t):
                continue
            s, n = _add_in_section(s, kind, lang, name, key)
            done[kind] += n
        new.append(s)
    body = ''.join(new)
    bx = box(name, lang, key)
    m = None
    for mm in re.finditer(r'<h2[^>]*>(.*?)</h2>', body, re.S):
        if re.search(BOX_BEFORE, re.sub(r'<[^>]+>', '', mm.group(1)).lower()):
            m = mm
            break
    if m and len(re.sub(r'<[^>]+>', ' ', body[:m.start()]).split()) >= 350:
        body = body[:m.start()] + bx + body[m.start():]
    return page[:a] + body + page[b:]


# Monetización ronda 3: entradas de _hlc/money_r3.py (guías de los puestos 31-45 de GSC). PAGE se suma a la de arriba;
# WRAP y ADD se aplican al final de guide() para que sobrevivan al regenerar las guías (gen_deals / gen_en).
try:
    import money_r3 as _R3
    PAGE.update(_R3.PAGE)
    _guide_r12 = guide

    def guide(page, name, lang='es', key=None, slug=None):  # noqa: F811
        return _R3.apply(_guide_r12(page, name, lang, key, slug), lang, slug)[0]
except ImportError:
    pass


# Monetización ronda 5 (2-dic-2026): entradas de _hlc/money_r5.py (guías de Riga, Creta, Estocolmo y de los destinos
# de los hubs y rutas de los puestos 61-75 de GSC). Se suman a PAGE sin pisar las listas de rondas anteriores; sus ADD y
# WRAP se suman a los de money_r3 al importar, así que el guide() de la ronda 3 ya los aplica al regenerar.
try:
    import money_r5 as _R5
    for _k, _v in _R5.PAGE.items():
        PAGE[_k] = PAGE.get(_k, []) + [e for e in _v if e not in PAGE.get(_k, [])]
except ImportError:
    pass
