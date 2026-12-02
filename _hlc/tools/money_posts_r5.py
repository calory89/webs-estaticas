#!/usr/bin/env python3
"""Monetización ronda 5 (2-dic-2026): posts antiguos de los puestos 61-75 de clics en GSC (3-30 nov).
El tiempo en Atenas (67.º, pos. 5,4) y las cinco plazas de Buenos Aires (69.º). Mismo método que money_posts_r2/r4:
afiliados (Booking y GetYourGuide por CJ) en un párrafo nuevo justo donde el lector decide, con datos de nuestras guías
y de top3hotels.com; caja ligera solo en el post largo; "Más sobre X", fecha de revisión, dateModified y una nota de
dato caducado. Idempotente (data-m="1"). Uso: python3 _hlc/tools/money_posts_r5.py  (desde la raíz de la rama)
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import money_posts_r2 as R2  # noqa: E402

MP, M = R2.MP, R2.M
p, gyg, city_hotels, hotel_page, A = MP.p, MP.gyg, MP.city_hotels, MP.hotel_page, MP.A
R2.REV = '2026-12-02T00:30:00+00:00'
R2.REV_TXT = 'Revisado el 2 de diciembre de 2026.'
S_BOX = MP.S_BOX


def T3(url, text, city):
    return A(hotel_page(url), text, 'hotel', city)


def box(title, items):
    # <div role="note"> y no <aside> dentro de <article> (axe: landmark-complementary-is-top-level, ronda 3)
    return MP.box(title, items).replace('<aside ', '<div role="note" ', 1).replace('</aside>', '</div>')


POSTS = {
    'el-tiempo-en-atenas-que-llevar-en-la-maleta': {
        'after': [
            ('la temporada baja es en invierno', 'p',
             p('La otra ventaja del invierno es el alojamiento: los hoteles del centro bajan bastante respecto a mayo o septiembre. '
               'De los que revisamos en top3hotels.com, el ' + T3('https://www.booking.com/hotel/gr/evripides.html', 'Evripides Hotel', 'Atenas')
               + ' (9,0 en Booking) queda a un paseo de Monastiraki y el Casual Kubic, en Omonia, era la opción económica mejor valorada (8,3).')),
            ('caminar por el centro en verano', 'p',
             p('En julio y agosto, sube a la Acrópolis a primera hora, antes de que apriete el sol sobre el mármol. Con '
               + gyg('Acrópolis entrada', 'la entrada de la Acrópolis comprada antes') + ' te ahorras la cola de la taquilla, que a media mañana es larga y sin sombra.')),
        ],
        'more': ('Más sobre Atenas', [('/destinos/atenas/', 'Qué ver en Atenas en 3 días: ruta, dónde dormir y presupuesto'),
                                      ('/visitas-imprescindibles-que-no-te-puedes-peder-de-atenas/', 'Atenas: visitas imprescindibles'),
                                      ('/5-lugares-historicos-imperdibles-en-atenas/', '5 lugares históricos imperdibles en Atenas'),
                                      ('/el-free-tour-en-atenas-la-nueva-manera-de-viajar/', 'El free tour en Atenas'),
                                      ('/vuelos/a/atenas/', 'Vuelos baratos a Atenas: precios de hoy')]),
    },
    'las-cinco-plazas-de-buenos-aires-mas-bonitas': {
        'after': [
            ('Debido a su ubicación siempre está rodeada', 'p',
             p('Plaza de Mayo, el Cabildo y la Catedral entran en casi todos los '
               + gyg('free tour centro histórico Buenos Aires', 'free tours por el centro histórico') + ', que es la forma más rápida de entender lo que ha pasado en esta plaza.')),
            ('Uniendo dos culturas en una sola', 'p',
             p('Plaza Francia está pegada al Cementerio de la Recoleta, así que lo normal es verlos juntos. Si quieres dormir por aquí, el '
               + T3('https://www.booking.com/hotel/ar/up-laprida-solo-adultos.html', 'Up Laprida', 'Buenos Aires')
               + ' (solo adultos, en Recoleta) tenía un 8,3 en Booking cuando lo revisamos en top3hotels.com.')),
            ('cuando se celebran las ferias', 'p',
             p('La feria grande de San Telmo es la de los domingos, por la calle Defensa hasta la plaza. Hay '
               + gyg('San Telmo tour a pie', 'recorridos a pie por San Telmo') + ' que acaban aquí, y en <a href="/14-lugares-imperdibles-en-san-telmo/">14 lugares imperdibles en San Telmo</a> tienes el barrio entero.')),
        ],
        'box_before': ('>Plaza Francia<', 'h2',
                       box('<b>¿Ya tienes fechas para Buenos Aires?</b> Recoleta, Retiro y San Telmo son las zonas más cómodas para ver estas plazas a pie.',
                           [(M.hotel_url('Buenos Aires', 'es', S_BOX), '🏨 Hoteles en Buenos Aires para tus fechas', '', 'hotel', 'Buenos Aires'),
                            (M.gyg_url('Buenos Aires', 'es', S_BOX), '🎟️ Visitas y excursiones en Buenos Aires', ' g', 'gyg', None)])),
        'more': ('Más sobre Buenos Aires', [('/destinos/buenos-aires/', 'Qué hacer en Buenos Aires en 4 días: qué ver y cuánto cuesta'),
                                            ('/14-lugares-imperdibles-en-san-telmo/', '14 lugares imperdibles en San Telmo'),
                                            ('/cinco-cosas-gratis-en-buenos-aires/', 'Cinco cosas gratis que hacer en Buenos Aires'),
                                            ('/comer-en-buenos-aires/', 'Comer en Buenos Aires'),
                                            ('/vuelos/a/buenos-aires/', 'Vuelos baratos a Buenos Aires: precios de hoy')]),
    },
}

NOTES = [
    ('el-tiempo-en-atenas-que-llevar-en-la-maleta', 'normalmente a las 15:00',
     'dato del post original: en los últimos inviernos la Acrópolis ha abierto de 8:00 a 17:00; mira el horario de cada sitio en odysseus.culture.gr antes de ir'),
]


def notes():
    n = 0
    for slug, needle, txt in NOTES:
        f = os.path.join(slug, 'index.html')
        t = open(f, encoding='utf-8').read()
        i = t.find(needle)
        if i < 0 or txt[:30] in t:
            continue
        j = i + len(needle)
        t = t[:j] + f' <em {M.MARK}>({txt})</em>' + t[j:]
        open(f, 'w', encoding='utf-8').write(t)
        n += 1
    return n


if __name__ == '__main__':
    for s, sp in POSTS.items():
        print(s, R2.apply(s, sp))
    print('notas', notes())
