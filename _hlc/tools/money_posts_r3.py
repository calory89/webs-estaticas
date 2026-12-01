#!/usr/bin/env python3
"""Monetización ronda 3 (1/2-dic-2026): posts antiguos indexados del mismo destino que las guías de los puestos 31-45
de GSC (Maldivas y Londres). Mismo método que money_posts_r2.py: enlaces de afiliado en párrafos nuevos escritos con
los datos de nuestras guías, caja ligera a mitad del post, "Más sobre X", fecha de revisión y dateModified.
Idempotente (data-m="1"). Uso: python3 _hlc/tools/money_posts_r3.py
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import money_posts_r2 as R2  # noqa: E402

MP, M = R2.MP, R2.M
p, box, gyg, city_hotels = MP.p, MP.box, MP.gyg, MP.city_hotels
R2.REV = '2026-12-01T23:30:00+00:00'
S_BOX = MP.S_BOX

POSTS = {
    'islas-maldivas-el-lugar-perfecto-para-una-luna-de-miel': {
        'after': [('Una de las actividades favoritas es hacer buceo', 'p',
                   p('Si nunca habéis buceado, lo normal es hacer un bautismo con una escuela de la propia isla; si ya tenéis título, los canales con corriente '
                     'de Ari son donde se ven tiburones de arrecife y mantas. Las ' + gyg('buceo Maldivas', 'salidas de buceo y snorkel con guía')
                     + ' se pueden reservar antes de llegar.')),
                  ('hay excursiones en barcos pero debes tomar precauciones', 'p',
                   p('Las excursiones más habituales son el picnic en un banco de arena, la visita a una isla deshabitada y el paseo en barco al atardecer '
                     'para ver delfines. Puedes mirar ' + gyg('excursiones Maldivas', 'precios de excursiones en Maldivas') + ' antes de ir y comparar con lo que te ofrezca el hotel.')),
                  ('Si viajas entre octubre y Año Nuevo', 'p',
                   p('Para que la luna de miel no se coma todo el presupuesto, una buena fórmula es pasar tres o cuatro noches en una guesthouse de isla local '
                     '(en nuestra <a href="/destinos/maldivas/">guía de Maldivas</a> salen entre 50 y 120 € la doble) y dejar un par de noches de resort para el final. '
                     'Antes de cerrar el vuelo, compara ' + city_hotels('Maldivas', 'resorts y guesthouses de Maldivas para vuestras fechas') + '.'))],
        'box_before': ('Viajes a las islas habitadas y desiertas', 'p',
                       box('<b>¿Ya tenéis fechas para la luna de miel?</b> Las villas sobre el agua y las mejores guesthouses se llenan antes en temporada alta.',
                           [(M.hotel_url('Maldivas', 'es', S_BOX), '🏨 Alojamiento en Maldivas para vuestras fechas', '', 'hotel', 'Maldivas'),
                            (M.gyg_url('Maldivas', 'es', S_BOX), '🎟️ Excursiones y buceo en Maldivas', ' g', 'gyg', None)])),
        'more': ('Más sobre Maldivas', [('/destinos/maldivas/', 'Qué ver en Maldivas en 7 días: islas locales y presupuesto'),
                                        ('/vuelos/a/maldivas/', 'Vuelos baratos a Maldivas: precios de hoy'),
                                        ('/destinos/sri-lanka/', 'Sri Lanka, para combinar con Maldivas en el mismo viaje')]),
    },
    'las-compras-perfectas-en-londres': {
        'after': [('Uniqlo: ', 'li',
                   p('Primark, Zara, H&amp;M, River Island y Uniqlo tienen tiendas grandes en Oxford Street, así que si el viaje es de compras compensa dormir cerca. '
                     'En nuestra <a href="/destinos/londres/">guía de Londres</a> verás que Paddington y Bayswater salen algo más baratos que el centro y quedan a un paseo '
                     'del extremo oeste de Oxford Street. Puedes mirar ' + city_hotels('Londres', 'hoteles en Londres para tus fechas') + ' antes de reservar el vuelo.'))],
        'more': ('Más sobre Londres', [('/destinos/londres/', 'Qué ver en Londres en 4 días: ruta y presupuesto'),
                                       ('/60-cosas-que-hacer-en-londres-gratis-o-casi/', '60 cosas que hacer en Londres gratis o casi'),
                                       ('/vuelos/a/londres/', 'Vuelos baratos a Londres: precios de hoy')]),
    },
}

TOPSHOP = (' <em ' + M.MARK + '>(Ojo: Topshop cerró sus tiendas propias en 2021, tras la quiebra de su grupo, Arcadia; '
           'comprueba dónde se vende ahora antes de ir.)</em>')

if __name__ == '__main__':
    for s, sp in POSTS.items():
        print(s, R2.apply(s, sp))
        # la caja como <div role="note"> y no <aside>: un <aside> dentro de <article> da landmark-complementary-is-top-level en axe
        f = os.path.join(s, 'index.html')
        t = open(f, encoding='utf-8').read()
        t2 = re.sub(r'<aside (class="hlc-mbox" data-m="1"[^>]*)>(.*?)</aside>', r'<div role="note" \1>\2</div>', t, flags=re.S)
        if t2 != t:
            open(f, 'w', encoding='utf-8').write(t2)
    f = 'las-compras-perfectas-en-londres/index.html'
    t = open(f, encoding='utf-8').read()
    if 'Topshop cerró' not in t:
        t2 = re.sub(r'(<li><strong>Topshop: </strong>.*?)(</li>)', lambda m: m.group(1) + TOPSHOP + m.group(2), t, count=1, flags=re.S)
        if t2 != t:
            open(f, 'w', encoding='utf-8').write(t2)
            print('nota Topshop')
