"""Monetización ronda 3 (1/2-dic-2026): guías de los puestos 31-45 de clics en GSC (3-30 nov) y sus versiones ES/EN.

Breslavia, Hamburgo, Londres, Maldivas, Punta Cana, Sofía, Zanzíbar, Casablanca, Ginebra, Miami, Riga, Shanghái,
Sri Lanka y Turín. Solo donde la propia guía dice que conviene reservar (entrada con cola, excursión que se contrata)
o donde habla del precio de la doble.

- PAGE: entradas con el formato de money.PAGE (regex, 'hotel'|'gyg', consulta). money.py las suma a su PAGE, así que
  gen_deals y gen_en las aplican solas al regenerar (money.guide) y tools/money_guides_r3.py a las guías ya hechas.
- ADD: frases que se añaden al final de un párrafo concreto. Sirven para las ciudades sin dest_id en booking_dest.json
  (Breslavia, Ginebra, Shanghái, Turín): se nombra un hotel de _hlc/top3.json (top3hotels.com) con su nota "cuando lo
  revisamos" y se enlaza su ficha de Booking por CJ. También para enlazar los posts antiguos indexados del destino.
Idempotente: cada frase lleva data-m3="clave" y no se vuelve a poner si ya está.
"""
import re
from urllib.parse import quote

MARK3 = 'data-m3'
PID = '101900924'


def hotel_page(url, lang='es', sid='hlc-guia-texto-hotel'):
    return (f'https://www.kqzyfj.com/click-{PID}-17288959?sid={sid}&url='
            + quote(url + ('?lang=es' if lang == 'es' else '?lang=en-gb'), safe=''))


def _a(url, text, city):
    return (f'<a href="{url.replace("&", "&amp;")}" target="_blank" rel="sponsored nofollow noopener" data-m="1" '
            f'data-hlc="m_hotel" data-tvcity="{city}">{text}</a>')


def _h(key, lang, url, name, city):
    return _a(hotel_page(url, lang), name, city)


BB_WRO = 'https://www.booking.com/hotel/pl/b-amp-b-wroclaw-old-town.html'
BB_GVA = 'https://www.booking.com/hotel/ch/b-amp-b-geneva-airport.html'
NOVOTEL_SHA = 'https://www.booking.com/hotel/cn/novotel-atlantis-shanghai.html'
PSUSA_TRN = 'https://www.booking.com/hotel/it/torino-porta-susa.html'

PAGE = {
    ('es', 'breslavia'): [(r'cruceros cortos de una hora', 'gyg', 'crucero por el Óder Breslavia'),
                          (r'excursión a Książ con tren y entrada', 'gyg', 'Castillo de Książ desde Breslavia')],
    ('es', 'hamburgo'): [(r'reserva la entrada y evita los fines de semana', 'gyg', 'Miniatur Wunderland'),
                         (r'una habitación doble en un hotel sencillo entre 80 y 130', 'hotel', None)],
    ('en', 'hamburg'): [(r'Book ahead and avoid weekends if you can', 'gyg', 'Miniatur Wunderland'),
                        (r'€90 to €150 per night for a double', 'hotel', None)],
    ('es', 'londres'): [(r'la entrada a la Torre ronda las 30-35 libras', 'gyg', 'Torre de Londres entradas'),
                        (r'una función en el West End', 'gyg', 'musicales West End Londres'),
                        (r'Un hotel sencillo o una habitación privada, de 100 a 180', 'hotel', None)],
    ('en', 'london'): [(r'the Beefeater tours justify the ticket', 'gyg', 'Tower of London tickets'),
                       (r'take a Thames Clipper boat there', 'gyg', 'Thames river cruise Greenwich'),
                       (r'a decent mid-range room £110 to £200', 'hotel', None)],
    ('es', 'maldivas'): [(r'el snorkel desde barca con guía', 'gyg', 'snorkel Maldivas'),
                         (r'Las guesthouses de islas locales suelen costar entre 50 y 120 € la noche en doble', 'hotel', None),
                         (r'excursiones con tiburón ballena', 'gyg', 'tiburón ballena Maldivas')],
    ('en', 'maldives'): [(r'Expect roughly 50 to 120 USD a night for a clean double', 'hotel', None),
                         (r'a whale shark or manta day trip', 'gyg', 'whale shark Maldives')],
    ('es', 'punta-cana'): [(r'la excursión clásica, que sale desde Bayahibe', 'gyg', 'Isla Saona'),
                           (r'un hotel medio de 70 a 120 €', 'hotel', None)],
    ('en', 'punta-cana'): [(r'Book a small-group option if you can', 'gyg', 'Saona Island small group'),
                           (r"Santo Domingo's Zona Colonial is a proper day trip", 'gyg', 'Santo Domingo day trip from Punta Cana')],
    ('es', 'sofia'): [(r'el monasterio de Rila', 'gyg', 'Monasterio de Rila desde Sofía')],
    ('en', 'sofia'): [(r'Rila is easier with a tour', 'gyg', 'Rila Monastery from Sofia')],
    ('es', 'zanzibar'): [(r'Isla Prisión \(Changuu\)', 'gyg', 'Isla Prisión Zanzíbar'),
                         (r'opciones económicas desde unos 25-40 euros la doble', 'hotel', None)],
    ('en', 'zanzibar'): [(r'A short boat ride from Stone Town', 'gyg', 'Prison Island Zanzibar'),
                         (r'Sandbank lunch', 'gyg', 'Nakupenda sandbank Zanzibar')],
    ('es', 'ginebra'): [(r'El castillo sobre el agua', 'gyg', 'Castillo de Chillon')],
    ('en', 'geneva'): [(r'Take a lake cruise only if you want to sit down', 'gyg', 'Lake Geneva cruise')],
    ('es', 'miami'): [(r'El paseo en aerodeslizador \(airboat\)', 'gyg', 'Everglades airboat'),
                      (r'Excursión a Cayo Hueso \(Key West\)', 'gyg', 'Cayo Hueso desde Miami')],
    ('en', 'miami'): [(r'Airboat rides are noisy and very popular', 'gyg', 'Everglades airboat tour')],
    ('es', 'riga'): [(r'el Palacio de Rundāle', 'gyg', 'Palacio de Rundāle desde Riga')],
    ('en', 'riga'): [(r'Mid-range hotels and apartments usually run €70 to €120 a night', 'hotel', None)],
    ('es', 'shanghai'): [(r'las entradas van de 25 a 50 €', 'gyg', 'acróbatas Shanghái')],
    ('en', 'shanghai'): [(r'The Shanghai acrobatics shows', 'gyg', 'Shanghai acrobatics show')],
    ('es', 'sri-lanka'): [(r'parques nacionales para safaris en jeep', 'gyg', 'safari Yala'),
                          (r'salen excursiones de avistamiento de ballenas', 'gyg', 'avistamiento de ballenas Mirissa')],
    ('en', 'sri-lanka'): [(r'Foreign visitors pay a steep ticket', 'gyg', 'Sigiriya')],
}

# Guías cuyo "Qué ver" es la primera sección (money.extra no toca la primera sección): mismo formato que PAGE, pero se
# envuelve en cualquier párrafo del cuerpo menos el primero, y solo si el párrafo no tiene ya un afiliado.
WRAP = {
    ('es', 'breslavia'): [(r'Compra la entrada antes o a primera hora en verano', 'gyg', 'Panorama de Racławice')],
    ('en', 'wroclaw'): [(r'timed slots of about 30 minutes', 'gyg', 'Racławice Panorama Wroclaw')],
    ('es', 'casablanca'): [(r'la entrada cuesta unos 14 €', 'gyg', 'Mezquita Hassan II')],
    ('en', 'casablanca'): [(r'The guided tour lasts about an hour', 'gyg', 'Hassan II Mosque tour')],
    ('es', 'turin'): [(r'Reserva el ascensor con antelación', 'gyg', 'Mole Antonelliana ascensor'),
                      (r'La entrada cuesta unos 20 €', 'gyg', 'Museo Egipcio Turín')],
    ('en', 'turin'): [(r'book a timed slot online', 'gyg', 'Egyptian Museum Turin')],
}

# (lang, slug): [(clave, regex que identifica el párrafo, html que se añade al final del párrafo)]
ADD = {
    ('es', 'breslavia'): [('bbwro', r'Entre 70 y 140 € por noche en hotel doble',
                           lambda: ' Si quieres un nombre concreto, el ' + _h('bbwro', 'es', BB_WRO, 'B&amp;B HOTEL Wrocław Old Town', 'Breslavia')
                           + ', en el casco antiguo, tenía un 9,4 en Booking cuando lo revisamos.')],
    ('en', 'wroclaw'): [('bbwro', r'Expect about €60-120 a night for a decent double',
                         lambda: ' For a specific name, ' + _h('bbwro', 'en', BB_WRO, 'B&amp;B HOTEL Wrocław Old Town', 'Breslavia')
                         + ' in the Old Town scored 9.4 on Booking when we checked.')],
    ('es', 'ginebra'): [('bbgva', r'Dormir es lo que más encarece el viaje',
                         lambda: ' Por eso, si no te importa dormir junto al aeropuerto, el '
                         + _h('bbgva', 'es', BB_GVA, 'B&amp;B HOTEL Geneva Airport', 'Ginebra') + ' tenía un 8,6 en Booking cuando lo revisamos.')],
    ('en', 'geneva'): [('bbgva', r'Geneva Transport Card: if you stay in any hotel',
                        lambda: ' That is why an airport hotel such as '
                        + _h('bbgva', 'en', BB_GVA, 'B&amp;B HOTEL Geneva Airport', 'Ginebra') + ' (8.6 on Booking when we checked) works better here than in most cities.')],
    ('es', 'shanghai'): [('novsha', r'Entre 60 y 120 € la noche en hotel medio',
                          lambda: ' En Pudong, el ' + _h('novsha', 'es', NOVOTEL_SHA, 'Novotel Atlantis Shanghai', 'Shanghái')
                          + ' tenía un 9 en Booking cuando lo revisamos.')],
    ('en', 'shanghai'): [('novsha', r'Boutique hotels from €80-180 a night',
                          lambda: ' Over in Pudong, ' + _h('novsha', 'en', NOVOTEL_SHA, 'Novotel Atlantis Shanghai', 'Shanghái')
                          + ' scored 9 on Booking when we checked.')],
    ('es', 'turin'): [('psusa', r'Zona Porta Susa: práctica si llegas en tren',
                       lambda: ' Aquí, el ' + _h('psusa', 'es', PSUSA_TRN, 'Hotel Torino Porta Susa', 'Turín')
                       + ' tenía un 8,7 en Booking cuando lo revisamos.')],
    ('en', 'turin'): [('psusa', r'Expect €100-180 a night for a double in a good hotel',
                       lambda: ' If you would rather be by the station, ' + _h('psusa', 'en', PSUSA_TRN, 'Hotel Torino Porta Susa', 'Turín')
                       + ' scored 8.7 on Booking when we checked.')],
    # enlaces internos a los posts antiguos indexados del mismo destino
    ('es', 'londres'): [('compras', r'Borough Market funciona mejor con el estómago vacío',
                         lambda: ' Si el viaje es más de tiendas que de mercados, tienes las cadenas baratas de Oxford Street en '
                         '<a href="/las-compras-perfectas-en-londres/">nuestro post de compras en Londres</a>.')],
    ('es', 'maldivas'): [('lunamiel', r'Maldivas tiene fama de destino para recién casados',
                          lambda: ' Si es tu viaje de novios, en <a href="/islas-maldivas-el-lugar-perfecto-para-una-luna-de-miel/">'
                          'luna de miel en Maldivas</a> tienes ideas para combinar resort e isla local.')],
}


def add(page, lang, slug):
    """Añade las frases de ADD (idempotente). Devuelve (page, n)."""
    n = 0
    for key, rx, make in ADD.get((lang, slug), []):
        if f'{MARK3}="{key}"' in page:
            continue
        for m in re.finditer(r'<(p|li)(\s[^>]*)?>((?:(?!</?(?:p|li)[\s>]).)*?)</\1>', page, re.S):
            inner = m.group(3)
            if not re.search(rx, re.sub(r'<[^>]+>', '', inner)):
                continue
            if 'sponsored' in inner and 'href="/' not in make():
                break  # ya hay un afiliado en ese párrafo: no se pone otro
            frag = make().replace('<a ', f'<a {MARK3}="{key}" ', 1)
            new = m.group(0)[:-len(f'</{m.group(1)}>')] + frag + f'</{m.group(1)}>'
            page = page[:m.start()] + new + page[m.end():]
            n += 1
            break
    return page, n


def wrap(page, lang, slug):
    """Aplica WRAP (idempotente: salta lo ya enlazado). Devuelve (page, n)."""
    import money as M
    a, b, secs = M._sections(page)
    if not secs:
        return page, 0
    n = 0
    body = page[a:b]
    paras = list(re.finditer(r'<(p|li)(\s[^>]*)?>((?:(?!</?(?:p|li)[\s>]).)*?)</\1>', body, re.S))
    for rx, kind, q in WRAP.get((lang, slug), []):
        if re.search(r'<a [^>]*data-m="1"[^>]*>[^<]*' + rx, body):
            continue
        for i, m in enumerate(paras):
            inner = m.group(3)
            if 'sponsored' in inner or not re.search(rx, inner):
                continue
            url = M.gyg_url(q, lang)
            new = M.wrap_first(inner, rx, lambda s: M.link(url, s, kind))
            if new:
                body = body.replace(m.group(0), m.group(0).replace(inner, new, 1), 1)
                n += 1
                paras = list(re.finditer(r'<(p|li)(\s[^>]*)?>((?:(?!</?(?:p|li)[\s>]).)*?)</\1>', body, re.S))
            break
    return page[:a] + body + page[b:], n


def apply(page, lang, slug):
    """Lo que money.guide añade al final: WRAP y ADD."""
    page, n1 = wrap(page, lang, slug)
    page, n2 = add(page, lang, slug)
    return page, n1 + n2
