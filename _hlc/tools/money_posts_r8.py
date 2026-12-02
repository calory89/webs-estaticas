#!/usr/bin/env python3
"""Monetización ronda 8 (2-dic-2026): posts antiguos indexados de los destinos del tramo 106-120 de GSC (3-30 nov).

Las guías del tramo (Milán, La Habana, Manila...) ya enlazan sus posts; aquí se trabajan esos posts:
"Hoteles baratos en Milán" y "La vida nocturna en Milán", "Qué ver en La Habana: 10 imprescindibles" y "Los mejores
escenarios para bucear en Filipinas" (que no enlazaba la guía de Manila).

Mismo método que money_posts_r2/r6: párrafo nuevo donde el lector decide, caja ligera solo en el post largo,
"Más sobre X", fecha de revisión honesta y dateModified. Hoteles: Booking con dest_id (Milán) o ficha concreta de
_hlc/top3.json (top3hotels.com) con su nota "cuando lo revisamos". La Habana no tiene dest_id ni hoteles en top3.json:
solo GetYourGuide. Los precios en CUC llevan nota (precio de 2019; el CUC desapareció en 2021).
Idempotente (data-m="1"). Uso: python3 _hlc/tools/money_posts_r8.py  (desde la raíz de la rama)
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import money_posts_r2 as R2  # noqa: E402

MP, M = R2.MP, R2.M
p, gyg, hotel_page, A, city_hotels = MP.p, MP.gyg, MP.hotel_page, MP.A, MP.city_hotels
REV = '2026-12-02T01:30:00+00:00'
R2.REV = REV
REV_TXT = {
    'hoteles-baratos-en-milan': 'Enlaces revisados el 2 de diciembre de 2026; los hoteles y precios son de la versión original de 2019.',
    'la-vida-nocturna-en-milan': 'Enlaces revisados el 2 de diciembre de 2026; los locales y horarios son de la versión original de 2019.',
    'que-ver-en-la-habana-10-imprescindibles': 'Enlaces revisados el 2 de diciembre de 2026; horarios y precios son de la versión original de 2019.',
    'los-mejores-escenarios-para-bucear-en-filipinas': 'Enlaces revisados el 2 de diciembre de 2026.',
}
S_BOX = MP.S_BOX

CASTELLO = 'https://www.booking.com/hotel/it/milano-castello.html'
MERCANTI = 'https://www.booking.com/hotel/it/aparthotel-dei-mercanti.html'
REDPLANET = 'https://www.booking.com/hotel/ph/red-planet-binondo.html'


def T3(url, text, city, sid=MP.S_TXT):
    return A(hotel_page(url, sid), text, 'hotel', city)


def box(title, items):
    return MP.box(title, items).replace('<aside ', '<div role="note" ', 1).replace('</aside>', '</div>')


HOTELES_MI = '/hoteles-baratos-en-milan/'
NOCHE_MI = '/la-vida-nocturna-en-milan/'

POSTS = {
    'hoteles-baratos-en-milan': {
        'after': [
            ('Pero antes de hablar de los ', 'p',
             p('Un aviso antes de seguir: los precios de este post son de 2019 y en Milán se disparan en semana de feria (el Salone '
               'del Mobile en abril, la semana de la moda). Para saber lo que cuestan hoy, mira '
               + city_hotels('Milán', 'los hoteles de Milán para tus fechas') + ' antes de fijarte en ninguno de la lista.')),
            ('Hotel situado en el pleno corazón de Milán, a solo dos pasos del precioso barrio de Brera', 'p',
             p('Si quieres algo en la misma zona con mejor nota, de los hoteles que revisamos en top3hotels.com el '
               + T3(CASTELLO, 'Hotel Milano Castello', 'Milán') + ', entre el Castello Sforzesco y Brera, tenía un 9,3 en Booking; '
               'el Aparthotel Dei Mercanti, a un paso del Duomo, tenía un 8,5.')),
        ],
        'box_before': ('id="Zona_3_Citta_studi', 'h2',
                       box('<b>¿Ya tienes fechas para Milán?</b> Mira primero si coincide con alguna feria: cambia el precio de todo.',
                           [(M.hotel_url('Milán', 'es', S_BOX), '🏨 Hoteles en Milán para tus fechas', '', 'hotel', 'Milán'),
                            (M.gyg_url('Última Cena Leonardo Milán entrada', 'es', S_BOX), '🎟️ Entradas a la Última Cena', ' g', 'gyg', None)])),
        'more': ('Más sobre Milán', [('/destinos/milan/', 'Qué ver en Milán en 3 días'), (NOCHE_MI, 'La vida nocturna en Milán'),
                                     ('/vuelos/a/milan/', 'Vuelos baratos a Milán')]),
    },
    'la-vida-nocturna-en-milan': {
        'after': [
            ('Situado en la zona dei Navigli es uno de los mejores sitios para hacer el aperitivo', 'p',
             p('Si es tu primera noche y prefieres que te guíen, hay '
               + gyg('aperitivo Navigli Milán tour', 'rutas de aperitivo por los Navigli') + ' con un par de paradas incluidas.')),
            ('Si eres una persona que le gusta mucho estar en la calle con los amigos', 'p',
             p('Para volver andando después, al otro lado del Parco Sempione está el '
               + T3(CASTELLO, 'Hotel Milano Castello', 'Milán') + ', que tenía un 9,3 en Booking cuando lo revisamos en top3hotels.com.')),
        ],
        'more': ('Más sobre Milán', [('/destinos/milan/', 'Qué ver en Milán en 3 días'), (HOTELES_MI, 'Hoteles baratos en Milán por zonas'),
                                     ('/vuelos/a/milan/', 'Vuelos baratos a Milán')]),
    },
    'que-ver-en-la-habana-10-imprescindibles': {
        'after': [
            ('No te resistirás a alquilar uno', 'p',
             p('Si prefieres cerrar precio y duración antes de llegar, hay '
               + gyg('paseo en coche clásico descapotable La Habana', 'paseos en descapotable de los años 50 que se reservan online')
               + ', con recogida en el hotel o en el Parque Central.')),
            ('Te encuentras en la plaza más antigua de las 4 plazas', 'p',
             p('Las cuatro plazas están a menos de diez minutos andando una de otra. Si quieres recorrerlas con alguien que te las cuente, hay '
               + gyg('La Habana Vieja visita guiada a pie', 'visitas guiadas a pie por La Habana Vieja') + '.')),
        ],
        'more': ('Más sobre La Habana', [('/destinos/la-habana/', 'Qué ver en La Habana en 4 días'),
                                          ('/lugares-menos-turisticos-de-la-habana/', 'Lugares menos turísticos de La Habana'),
                                          ('/rutas-para-correr-en-la-habana/', 'Rutas para correr en La Habana')]),
    },
    'los-mejores-escenarios-para-bucear-en-filipinas': {
        'after': [
            ('Entre la cantidad de escenarios que tiene Filipinas Puerto Galera', 'p',
             p('Si haces noche en Manila antes de bajar a Batangas a coger el barco, en Binondo el '
               + T3(REDPLANET, 'Red Planet Manila Binondo', 'Manila') + ' tenía un 8,2 en Booking y salía por unos 28 € la noche '
               'cuando lo revisamos en top3hotels.com.')),
            ('Mas allá del puerto, se encuentra la Península de Anilao', 'p',
             p('Si no quieres organizar el transporte, hay ' + gyg('Anilao buceo excursión desde Manila', 'salidas de buceo a Anilao desde Manila') + '.')),
        ],
        'more': ('Más sobre Filipinas', [('/destinos/manila/', 'Qué ver en Manila en 3 días'), ('/vuelos/a/manila/', 'Vuelos baratos a Manila')]),
    },
}

NOTES = [
    ('que-ver-en-la-habana-10-imprescindibles', 'Castillo de la Real Fuerza 3 CUC', 'precio de 2019; el CUC desapareció en 2021'),
    ('que-ver-en-la-habana-10-imprescindibles', 'Convento 2 CUC', 'precio de 2019'),
    ('que-ver-en-la-habana-10-imprescindibles', '6 CUC el Castillo', 'precio de 2019'),
]


def fix_rev(slug):
    """R2.apply escribe su fecha fija del 1-dic: aquí va la de esta ronda y lo que de verdad se ha revisado."""
    f = os.path.join(slug, 'index.html')
    t = open(f, encoding='utf-8').read()
    old = f'<time datetime="2026-12-01">{R2.REV_TXT}</time>'
    if old not in t:
        return 0
    t = t.replace(old, f'<time datetime="2026-12-02">{REV_TXT[slug]}</time>', 1)
    if '"dateModified"' not in t:
        t = re.sub(r'("datePublished"\s*:\s*"[^"]+")', r'\1,"dateModified":"' + REV + '"', t, count=1)
    open(f, 'w', encoding='utf-8').write(t)
    return 1


def notes():
    n = 0
    for slug, needle, txt in NOTES:
        f = os.path.join(slug, 'index.html')
        t = open(f, encoding='utf-8').read()
        i = t.find(needle)
        if i < 0 or f'({txt})</em>' in t[i:i + len(needle) + 80]:
            continue
        j = i + len(needle)
        t = t[:j] + f' <em {M.MARK}>({txt})</em>' + t[j:]
        open(f, 'w', encoding='utf-8').write(t)
        n += 1
    return n


if __name__ == '__main__':
    for s, sp in POSTS.items():
        print(s, R2.apply(s, sp), 'fecha:', fix_rev(s))
    print('notas', notes())
