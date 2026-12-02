"""Monetización ronda 10 (2-dic-2026): guías de los destinos de los puestos 136-150 de clics en GSC (4 nov-1 dic).

Tramo: /vuelos/alicante-buenos-aires/ (136), /vuelos/desde/munich/ (137), post pueblos de Inglaterra (138),
/chollos/desde/espana/alicante/ (139), Orlando EN (140, ya en r8), /en/flights/berlin-kyoto/ (141, Kioto ya en r8),
/vuelos/sevilla-san-francisco/ (142), /chollos/a/asia/ (143), /en/flights/madrid-buenos-aires/ (144),
chollo caducado Zaragoza-Londres (145), /vuelos/zaragoza-riga/ (146, Riga ya en r3/r5), post 10 lugares para nadar
(147, ya en r4), Toronto EN (148), /vuelos/gran-canaria-orlando/ (149) y chollo caducado Zaragoza-Bruselas (150).
Rutas, hubs y listados ya llevan sus bloques de hotel (money_r4, money_desde_r6) y se regeneran solos. Aquí van las guías
de Buenos Aires, San Francisco, Toronto y Bruselas, ES y EN, que no tenían enlaces escritos a mano (salvo Tigre y Colonia
en Buenos Aires, de la ronda 1) ni enlazaban a sus posts antiguos.

Mismo formato que money_r3/r6-r9: WRAP (envolver una frase) y ADD (frase al final de un párrafo o punto de lista).
Hoteles: ficha de _hlc/top3.json (top3hotels.com) con su nota y precio "cuando lo revisamos". Toronto no tiene dest_id.
GetYourGuide solo donde la guía ya habla de reservar, de una visita guiada, una clase o una excursión. Un afiliado por
párrafo como mucho (R3.wrap y R3.add lo comprueban). Idempotente.
"""
import re

import money as M
import money_r3 as R3

_h = R3._h
BK = 'https://www.booking.com/hotel/'


def _g(q, lang, text):
    return M.link(M.gyg_url(q, lang), text, 'gyg')


def _e(key, anchor, make):
    return (key, re.escape(anchor), make)


def _w(anchor, q):
    return (re.escape(anchor), 'gyg', q)


# Hoteles de _hlc/top3.json (nota de Booking y precio por noche cuando se revisaron)
UPLAPRIDA = BK + 'ar/up-laprida-solo-adultos.html'          # 8,3 · 76 € · Recoleta
TANGUERO = BK + 'ar/tanguero-boutique-antique.html'         # 9,3 · 80 € · centro
ORCHARD = BK + 'us/orchard.html'                            # 8,8 · 186 € · Union Square
BERESFORD = BK + 'us/beresford-arms.html'                   # 8,0 · 117 € · Theater District
PANTAGES = BK + 'ca/pantages-suites-spa.html'               # 8,8 · 183 € · Yonge-Dundas
SOHO_TO = BK + 'ca/soho-metropolitan.html'                  # 9,0 · 339 € · Entertainment District
IBIS_BRU = BK + 'be/ibisstcatherine.html'                   # 8,1 · 139 € · Sainte-Catherine

SANTELMO = '/14-lugares-imperdibles-en-san-telmo/'
BA_GRATIS = '/cinco-cosas-gratis-en-buenos-aires/'
TO_GRATIS = '/12-planes-para-hacer-gratis-en-toronto/'
TO_POST = '/toronto-una-ciudad-imperdible/'
BRU_BEER = '/bruselas-se-mueve-al-ritmo-de-la-cerveza/'

WRAP = {
    ('es', 'buenos-aires'): [_w('tiene visitas guiadas con vistas desde el faro', 'Palacio Barolo visita guiada faro')],
}

ADD = {
    ('es', 'buenos-aires'): [
        _e('colon', 'Teatro Colón: uno de los grandes teatros de ópera del mundo',
           lambda: ' Puedes ' + _g('Teatro Colón visita guiada', 'es', 'reservar la visita guiada')
           + ' para no depender de los huecos que queden en taquilla.'),
        _e('boca', 'La Boca y Caminito: las casas de chapa pintada',
           lambda: ' Si prefieres ir con alguien que conozca el barrio, hay '
           + _g('La Boca Caminito Bombonera visita guiada', 'es', 'visitas guiadas por La Boca que entran en el estadio') + '.'),
        _e('santelmo', 'San Telmo: adoquines, casonas viejas',
           lambda: ' En <a href="' + SANTELMO + '">14 lugares imperdibles en San Telmo</a> tienes el barrio calle a calle.'),
        _e('milonga', 'Una milonga es la mejor noche que puedes pasar',
           lambda: ' Si quieres llegar con algo aprendido, hay ' + _g('clase de tango Buenos Aires principiantes', 'es',
                                                                    'clases de tango para principiantes') + ' de una o dos horas.'),
        _e('tanguero', 'Microcentro y Monserrat: práctico para ver los clásicos a pie',
           lambda: ' Si aun así quieres dormir en el centro, el ' + _h('tanguero', 'es', TANGUERO, 'Tanguero Hotel Boutique Antique', 'Buenos Aires')
           + ' tenía un 9,3 en Booking y salía por unos 80 € la noche cuando lo revisamos.'),
        _e('gratis', 'Ajustado: entre 35 y 55 euros',
           lambda: ' Y para gastar poco, en <a href="' + BA_GRATIS + '">cinco cosas gratis en Buenos Aires</a> tienes planes que no cuestan nada.'),
    ],
    ('en', 'buenos-aires'): [
        _e('colon', 'One of the great opera houses of the world. Even if you do not see a performance',
           lambda: ' You can ' + _g('Teatro Colon guided tour', 'en', 'book the guided tour') + ' a day or two ahead.'),
        _e('barolo', 'The Barolo is an eccentric early-20th-century office building',
           lambda: ' The ' + _g('Palacio Barolo guided tour', 'en', 'guided tours up to the lighthouse') + ' are the way to see the rooftop.'),
        _e('tango', 'Tango, the right way.',
           lambda: ' If you want a lesson first, ' + _g('tango class Buenos Aires beginners', 'en', 'beginner tango classes')
           + ' are easy to book for the same day.'),
        _e('futbol', 'Football. Boca at La Bombonera and River at El Monumental',
           lambda: ' Match-day packages with ' + _g('Boca Juniors match experience Buenos Aires', 'en', 'ticket and transport included')
           + ' are the simplest way in.'),
        _e('uplaprida', 'Recoleta: elegant, quiet and safe-feeling',
           lambda: ' In Recoleta, ' + _h('uplaprida', 'en', UPLAPRIDA, 'Up Laprida', 'Buenos Aires')
           + ' (adults only) scored 8.3 on Booking at about €76 a night when we checked.'),
        _e('tanguero', 'Retiro and the Microcentro: convenient for transport',
           lambda: ' Downtown, ' + _h('tanguero', 'en', TANGUERO, 'Tanguero Hotel Boutique Antique', 'Buenos Aires')
           + ' had 9.3 on Booking at about €80 a night when we checked.'),
    ],
    ('es', 'san-francisco'): [
        _e('alcatraz', 'Alcatraz. Se visita en ferry desde el Pier 33',
           lambda: ' Si ya no quedan, mira las ' + _g('Alcatraz entrada ferry tour', 'es', 'visitas que incluyen el ferry a Alcatraz')
           + ' antes de darla por perdida.'),
        _e('beresford', 'Los precios que ves no incluyen impuestos',
           lambda: ' De lo poco por debajo de 150 €, en el Theater District, junto a Union Square, el '
           + _h('beresford', 'es', BERESFORD, 'Beresford Arms', 'San Francisco')
           + ' tenía un 8 en Booking y salía por unos 117 € la noche cuando lo revisamos.'),
    ],
    ('en', 'san-francisco'): [
        _e('alcatraz', 'Yes, it is touristy, and yes, it is worth it.',
           lambda: ' If the official slots are gone, ' + _g('Alcatraz tour tickets ferry', 'en', 'tours that include the Alcatraz ferry')
           + ' sometimes still have space.'),
        _e('bike', 'Rent a bike and ride across the Golden Gate Bridge.',
           lambda: ' You can ' + _g('San Francisco bike rental Golden Gate Bridge', 'en', 'book the bike rental online') + ' the day before.'),
        _e('orchard', 'Union Square and Downtown: Central and well connected',
           lambda: ' Near the square, ' + _h('orchard', 'en', ORCHARD, 'Orchard Hotel', 'San Francisco')
           + ' scored 8.8 on Booking at about €186 a night when we checked; Beresford Arms, in the Theater District, was about €117 with 8.0.'),
    ],
    ('es', 'toronto'): [
        _e('cn', 'Es el símbolo de la ciudad y sí, merece la pena subir una vez',
           lambda: ' Para no hacer la cola de la taquilla, ' + _g('CN Tower entrada', 'es', 'compra la entrada con hora') + ' antes de ir.'),
        _e('islas', 'Desde el lago se tiene la mejor vista del skyline',
           lambda: ' Si prefieres verlo desde el agua sin bajar en las islas, hay '
           + _g('crucero puerto Toronto islas', 'es', 'paseos en barco por el puerto') + ' de una hora.'),
        _e('gratis', 'Pasear por las islas cuesta lo que el ferri',
           lambda: ' Tienes más ideas en <a href="' + TO_GRATIS + '">12 planes para hacer gratis en Toronto</a>.'),
        _e('pantages', 'Downtown / Entertainment District: junto a la CN Tower',
           lambda: ' Junto a Yonge-Dundas, el ' + _h('pantages', 'es', PANTAGES, 'Pantages Hotel Toronto Centre', 'Toronto')
           + ' tenía un 8,8 en Booking y salía por unos 183 € la noche cuando lo revisamos.'),
        _e('post', 'Hamilton y sus cascadas: a una hora en GO Train',
           lambda: ' Más sobre la ciudad y las cataratas en <a href="' + TO_POST + '">Toronto, una ciudad imperdible</a>.'),
    ],
    ('en', 'toronto'): [
        _e('cn', "The tower is the city's symbol, and the view from 346 metres up",
           lambda: ' To skip the ticket line, ' + _g('CN Tower ticket', 'en', 'book a timed ticket') + ' for that slot.'),
        _e('kayak', "Kayak or paddleboard around the islands' lagoons.",
           lambda: ' Or join a ' + _g('Toronto Islands kayak tour', 'en', 'guided kayak tour') + ' if you have never paddled.'),
        _e('soho', 'Entertainment District / King West: This puts you close to the CN Tower',
           lambda: ' At the top end, ' + _h('soho', 'en', SOHO_TO, 'SoHo Hotel Toronto', 'Toronto')
           + ' scored 9.0 on Booking at about €339 a night when we checked; Pantages Hotel, by Yonge-Dundas, had 8.8 for about €183.'),
        _e('boat', 'Niagara Falls: The GO train or bus takes about 2 hours each way',
           lambda: ' You can ' + _g('Niagara City Cruises boat ticket', 'en', 'book the boat ticket') + ' before you go.'),
    ],
    ('es', 'bruselas'): [
        _e('grandplace', 'Grand-Place: el motivo por el que vienes',
           lambda: ' Si quieres que te cuenten la historia de cada casa gremial, hay '
           + _g('free tour Bruselas español', 'es', 'free tours en español por el centro') + '.'),
        _e('cata', 'Haz una cata de cerveza, aunque no seas aficionado',
           lambda: ' Si prefieres que te lleven, hay ' + _g('Bruselas tour cerveza cata', 'es', 'rutas de cerveza con cata')
           + '; y en <a href="' + BRU_BEER + '">Bruselas se mueve al ritmo de la cerveza</a> tienes los museos y bares.'),
        _e('gante', 'Si te sobra tiempo, Gante (unos 35 minutos en tren)',
           lambda: ' Si no quieres organizarlo, hay ' + _g('excursión Brujas y Gante desde Bruselas', 'es', 'excursiones de un día a Brujas y Gante')
           + ' con guía, y en <a href="/destinos/brujas/">nuestra guía de Brujas</a> tienes qué ver.'),
        _e('ibis', 'Sainte-Catherine y Dansaert: mi zona favorita',
           lambda: ' En la misma Sainte-Catherine, el ' + _h('ibis', 'es', IBIS_BRU, 'Ibis Brussels City Centre', 'Bruselas')
           + ' tenía un 8,1 en Booking y salía por unos 139 € la noche cuando lo revisamos.'),
    ],
    ('en', 'brussels'): [
        _e('grandplace', 'Yes, it is crowded. Go anyway, and go early',
           lambda: ' A ' + _g('Brussels walking tour Grand Place', 'en', 'walking tour of the old centre') + ' fills in the guild-house stories.'),
        _e('beer', 'Drink properly. Try À la Mort Subite',
           lambda: ' Or let someone else plan it with a ' + _g('Brussels beer tasting tour', 'en', 'beer tasting tour') + '.'),
        _e('ibis', 'Saint-Géry and Dansaert: lively, with bars',
           lambda: ' Around the corner in Sainte-Catherine, ' + _h('ibis', 'en', IBIS_BRU, 'Ibis Brussels City Centre', 'Bruselas')
           + ' scored 8.1 on Booking at about €139 a night when we checked.'),
    ],
}

PAGE = {}

# Para que R3.wrap / R3.add (que ya llama money.guide al regenerar) encuentren las entradas de esta ronda
R3.WRAP.update({k: R3.WRAP.get(k, []) + [e for e in v if e not in R3.WRAP.get(k, [])] for k, v in WRAP.items()})
R3.ADD.update({k: R3.ADD.get(k, []) + [e for e in v if e[0] not in [x[0] for x in R3.ADD.get(k, [])]] for k, v in ADD.items()})

GUIDES = [('destinos/buenos-aires', 'Buenos Aires', 'es', None, 'buenos-aires'),
          ('en/destinations/buenos-aires', 'Buenos Aires', 'en', 'Buenos Aires', 'buenos-aires'),
          ('destinos/san-francisco', 'San Francisco', 'es', None, 'san-francisco'),
          ('en/destinations/san-francisco', 'San Francisco', 'en', 'San Francisco', 'san-francisco'),
          ('destinos/toronto', 'Toronto', 'es', None, 'toronto'), ('en/destinations/toronto', 'Toronto', 'en', 'Toronto', 'toronto'),
          ('destinos/bruselas', 'Bruselas', 'es', None, 'bruselas'), ('en/destinations/brussels', 'Brussels', 'en', 'Bruselas', 'brussels')]


def apply(page, lang, slug):
    return R3.apply(page, lang, slug)


# ---------- chollos caducados (puestos 145 y 150 del tramo): enlace a la guía del destino y a sus hoteles ----------
# La página caducada solo ofrecía "precio de hoy en esta ruta", "chollos de hoy" y "crear alerta". Quien llega ahí ya
# había elegido destino, así que se le da la guía (qué ver y dónde dormir) y los hoteles de la ciudad (Booking por CJ con
# dest_id, sid propio para medirlo). Solo si existe la guía o el dest_id; si no, la página queda como estaba.
MARK10 = 'data-m10'


def _slug(s):
    import unicodedata
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def expired_extra(h1, lang='es', root='.'):
    """h1 del chollo ("✈️ Zaragoza → Bruselas desde 61 € ...") -> párrafo con guía y hoteles, o ''."""
    import os
    txt = re.sub(r'<[^>]+>', '', h1 or '')
    m = re.search(r'→\s*(.+?)\s+(?:desde|from|for|por)\b', txt)
    if not m:
        return ''
    name = m.group(1).strip()
    base = 'destinos' if lang == 'es' else 'en/destinations'
    gdir = os.path.join(root, base, _slug(name))
    guide = f'/{base}/{_slug(name)}/' if os.path.isfile(os.path.join(gdir, 'index.html')) else ''
    href = M.hotel_url(name, lang, 'hlc-caducado-hotel')
    if not guide and not href:
        return ''
    if lang == 'es':
        parts = []
        if href:
            parts.append(M.link(href, f'los hoteles libres en {name}', 'hotel', name).replace('<a ', f'<a {MARK10} ', 1))
        if guide:
            parts.append(f'<a {MARK10} href="{guide}">nuestra guía de {name}</a>, con qué ver y en qué barrio dormir')
        return f'<p {MARK10} style="margin:18px 0 0">Si ya tenías fechas para {name}, mira ' + ' y '.join(parts) + '.</p>'
    parts = []
    if href:
        parts.append(M.link(href, f'hotels still free in {name}', 'hotel', name).replace('<a ', f'<a {MARK10} ', 1))
    if guide:
        parts.append(f'<a {MARK10} href="{guide}">our {name} guide</a>, with what to see and where to stay')
    return f'<p {MARK10} style="margin:18px 0 0">If you already had dates for {name}, check ' + ' and '.join(parts) + '.</p>'


def expired_page(page, lang='es', root='.'):
    """Mete expired_extra antes de </div></main> de una página caducada ya escrita. Idempotente. Devuelve (page, n)."""
    if 'data-expired' not in page or MARK10 in page:
        return page, 0
    m = re.search(r'<h1[^>]*>(.*?)</h1>', page, re.S)
    extra = expired_extra(m.group(1) if m else '', lang, root)
    i = page.rfind('</div></main>')
    if not extra or i < 0:
        return page, 0
    return page[:i] + extra + page[i:], 1
