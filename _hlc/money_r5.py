"""Monetización ronda 5 (2-dic-2026): guías de los puestos 61-75 de clics en GSC (3-30 nov) y sus versiones ES/EN.

Riga (ES 63.º), Creta (ES 65.º) y Estocolmo (ES 70.º), con Riga, Crete y Stockholm en inglés. Mismo formato que
money_r3 (PAGE, WRAP, ADD), así que reutiliza sus funciones. Solo donde la guía dice que conviene reservar (entrada con
cola, barco que se contrata, visita guiada) o donde habla de dónde dormir; hoteles concretos de _hlc/top3.json
(top3hotels.com) con su nota "cuando lo revisamos". Un afiliado por párrafo como mucho. Idempotente (data-m3="clave").
"""
import money as M
import money_r3 as R3

_h = R3._h


def _g(q, lang, text):
    return M.link(M.gyg_url(q, lang), text, 'gyg')


MORFEAS = 'https://www.booking.com/hotel/gr/morfeas-chania.html'
THON_VASA = 'https://www.booking.com/hotel/se/terminus-stockholm.html'

PAGE = {
    ('es', 'creta'): [(r'Se sale en barco desde Elounda o Plaka', 'gyg', 'Spinalonga barco Elounda'),
                      (r'estudios y apartamentos tranquilos', 'hotel', None)],
    ('en', 'crete'): [(r'Boats leave from Elounda and Plaka', 'gyg', 'Spinalonga boat Elounda'),
                      (r'Gramvousa and Balos from Kissamos', 'gyg', 'Balos Gramvousa boat Kissamos'),
                      (r'solid mid-range hotels and apartments', 'hotel', None)],
    ('es', 'estocolmo'): [(r'Se visita con guía', 'gyg', 'Ayuntamiento Estocolmo visita guiada'),
                          (r'Se llega en barco desde el centro', 'gyg', 'Drottningholm barco Estocolmo'),
                          (r'Arlanda Express', 'traslado', None)],
    ('en', 'stockholm'): [(r'Take the guided tour of the Golden Hall', 'gyg', 'Stockholm City Hall guided tour'),
                          (r'by boat from City Hall in summer', 'gyg', 'Drottningholm boat Stockholm'),
                          (r'Take a ferry to the archipelago', 'gyg', 'Stockholm archipelago cruise'),
                          (r'Book ahead for weekends', 'gyg', 'ABBA The Museum tickets'),
                          (r'Arlanda Express', 'traslado', None)],
    ('es', 'riga'): [(r'Centro modernista \(Centrs\)', 'hotel', None)],
    ('en', 'riga'): [(r'organ concert at the Cathedral', 'gyg', 'Riga Cathedral organ concert')],
    # mismo destino que hubs y rutas del tramo: Hong Kong (hub 72.º), Seúl (ruta París-Seúl 62.º), Copenhague (hub 64.º y
    # ruta Manchester-Copenhague 73.º) y Dublín (hub 75.º)
    ('en', 'hong-kong'): [(r'Take a junk boat or harbour cruise', 'gyg', 'Aqua Luna junk boat Hong Kong')],
    ('es', 'seul'): [(r'Alquilar un hanbok', 'gyg', 'alquiler de hanbok Seúl')],
    ('en', 'seoul'): [(r'Wearing a hanbok', 'gyg', 'hanbok rental Seoul'),
                      (r'a decent mid-range hotel 80 to 140 USD', 'hotel', None)],
    ('es', 'copenhague'): [(r'Entrar a pasear cuesta bastante menos', 'gyg', 'Tivoli Gardens entrada'),
                           (r'algo más barato y con muy buena conexión en bici', 'hotel', None)],
    ('en', 'copenhagen'): [(r'About 35 minutes north by train to Humlebæk', 'gyg', 'Louisiana Museum of Modern Art')],
    ('es', 'dublin'): [(r'Lo mejor es la Gravity Bar', 'gyg', 'Guinness Storehouse entrada'),
                       (r'se hacen en excursión organizada', 'gyg', 'Glendalough excursión desde Dublín'),
                       (r'más barato, con muchos hostales y hoteles de cadena', 'hotel', None)],
    ('en', 'dublin'): [(r'Book a slot', 'gyg', 'Guinness Storehouse tickets'),
                       (r'Both are easier with a tour', 'gyg', 'Glendalough Newgrange tour from Dublin')],
    # Sevilla (hub desde Sevilla 71.º) y Bangkok (ruta Manchester-Bangkok 68.º)
    ('es', 'sevilla'): [(r'tienen espectáculos', 'gyg', 'espectáculo flamenco Casa de la Memoria Sevilla')],
    ('en', 'seville'): [(r'run small, serious shows', 'gyg', 'flamenco show Casa de la Memoria Seville')],
    ('es', 'bangkok'): [(r'Se recorre en barca de cola larga', 'gyg', 'khlongs Bangkok barca de cola larga'),
                        (r'el SkyWalk del edificio Mahanakhon', 'gyg', 'Mahanakhon SkyWalk')],
    ('en', 'bangkok'): [(r'Take a street food walk through Yaowarat or a cooking class', 'gyg', 'Bangkok Chinatown street food tour')],
}

# Guías cuyo "Qué ver" es la primera sección (money.extra no la toca): se envuelve con R3.wrap
WRAP = {('es', 'hong-kong'): [(r'el teleférico Ngong Ping 360', 'gyg', 'Ngong Ping 360 teleférico')],
        ('en', 'seville'): [(r'book a timed ticket online', 'gyg', 'Real Alcázar Seville tickets')]}
R3.WRAP.update({k: R3.WRAP.get(k, []) + v for k, v in WRAP.items()})

ADD = {
    ('es', 'creta'): [
        ('knossos', r'El gran yacimiento minoico, a pocos kilómetros de Heraclión',
         lambda: ' En julio y agosto la cola de la taquilla es larga y al sol, así que compensa llevar '
         + _g('Knossos entrada', 'es', 'la entrada o la visita guiada a Knossos') + ' comprada.'),
        ('samaria', r'Unos 16 kilómetros de bajada desde Xyloskalo',
         lambda: ' Si no quieres conducir de madrugada hasta la entrada, hay '
         + _g('Garganta de Samaria excursión', 'es', 'excursiones a Samaria con autobús desde La Canea o Rethymno') + '.'),
        ('morfeas', r'La Canea, ciudad vieja y puerto: la mejor base para el oeste',
         lambda: ' De los que revisamos en top3hotels.com, el ' + _h('morfeas', 'es', MORFEAS, 'Morfeas Hotel', 'Creta')
         + ' tenía un 9,4 en Booking y salía por unos 60 € la noche.'),
    ],
    ('en', 'crete'): [
        ('knossos', r'The Minoan palace near Heraklion is the headline act',
         lambda: ' In July and August the ticket queue is long and in full sun, so '
         + _g('Knossos skip the line ticket', 'en', 'a Knossos ticket or guided tour booked ahead') + ' is worth it.'),
        ('morfeas', r'Chania is the best all-round base',
         lambda: ' Of the places we checked for top3hotels.com, ' + _h('morfeas', 'en', MORFEAS, 'Morfeas Hotel', 'Creta')
         + ' in Chania scored 9.4 on Booking at about €60 a night.'),
    ],
    ('es', 'estocolmo'): [
        ('vasa', r'Un galeón del siglo XVII que se hundió en 1628',
         lambda: ' En verano, con ' + _g('Museo Vasa entrada', 'es', 'la entrada del Vasa comprada antes') + ' te ahorras la cola de la taquilla.'),
        ('islas', r'Lo mejor de la ciudad es el agua',
         lambda: ' Para elegir isla, tienes <a href="/conoce-las-5-mejores-islas-de-estocolmo/">las 5 islas de Estocolmo que más nos gustan</a>.'),
        ('thon', r'Norrmalm \(zona Estación Central\)',
         lambda: ' Aquí, el ' + _h('thon', 'es', THON_VASA, 'Thon Hotel Vasa', 'Estocolmo')
         + ' tenía un 8,9 en Booking cuando lo revisamos.'),
    ],
    ('en', 'stockholm'): [
        ('vasa', r'A 17th-century warship that sank on its maiden voyage',
         lambda: ' In summer, ' + _g('Vasa Museum ticket', 'en', 'a Vasa ticket bought in advance') + ' also saves you the ticket queue.'),
        ('thon', r'Norrmalm / City: Best for transport',
         lambda: ' Right by the station, ' + _h('thon', 'en', THON_VASA, 'Thon Hotel Vasa', 'Estocolmo')
         + ' scored 8.9 on Booking when we checked.'),
    ],
    ('es', 'riga'): [
        ('organo', r'Catedral de Riga \(Doms\)',
         lambda: ' La forma de oírlo es uno de ' + _g('concierto de órgano Catedral de Riga', 'es', 'los conciertos de órgano de la catedral') + '.'),
        ('mercado', r'Mercado Central \(Centrāltirgus\): cinco pabellones',
         lambda: ' Si prefieres que te lo expliquen, hay ' + _g('tour gastronómico Mercado Central Riga', 'es', 'recorridos con degustación por el mercado') + '.'),
    ],
    ('en', 'riga'): [
        ('mercado', r'Five former Zeppelin hangars hold meat, fish, dairy',
         lambda: ' If you would rather have someone explain it, there are '
         + _g('Riga Central Market food tour', 'en', 'tasting tours of the market') + '.'),
    ],
    ('es', 'seul'): [
        ('daam', r'Jongno e Insadong te dejan a pie de los palacios',
         lambda: ' En Jongno, el ' + _h('daam', 'es', 'https://www.booking.com/hotel/kr/dam.html', 'Hanok Hotel DAAM Seoul', 'Seúl')
         + ' tenía un 9,1 en Booking cuando lo revisamos.'),
    ],
    ('en', 'copenhagen'): [
        ('kanalhuset', r'Christianshavn: canals, calm streets and a village feel',
         lambda: ' Right on the canal, ' + _h('kanalhuset', 'en', 'https://www.booking.com/hotel/dk/kanalhuset.html', 'Kanalhuset', 'Copenhague')
         + ' scored 9.4 on Booking when we checked.'),
    ],
}

# Para que R3.add / R3.wrap encuentren las entradas de esta ronda sin tocar su código
R3.ADD.update({k: R3.ADD.get(k, []) + v for k, v in ADD.items()})


def apply(page, lang, slug):
    """WRAP/ADD de esta ronda (las entradas ya están sumadas a las de R3)."""
    return R3.apply(page, lang, slug)
