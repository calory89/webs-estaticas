#!/usr/bin/env python3
"""Monetización ronda 1 (1-dic-2026): posts antiguos con más clics en GSC (1-29 nov).

Enlaces de afiliado dentro del texto (Booking por CJ con dest_id, o la ficha del hotel concreto de top3hotels cuando
la ciudad no tiene dest_id; GetYourGuide por CJ), una caja ligera a mitad del post y un bloque de enlaces internos
al mismo destino. Los posts antiguos no se regeneran, así que basta con pasarlo una vez. Idempotente (data-m="1").

Notas de hoteles: nota en Booking según _hlc/top3.json (datos de top3hotels.com), con "cuando lo revisamos" porque
cambia. Uso: python3 _hlc/tools/money_posts.py  (desde la raíz de la rama)
"""
import html as H
import os
import re
import sys
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, '_hlc'))
import money as M  # noqa: E402

os.chdir(ROOT)
S_TXT, S_BOX = 'hlc-post-texto', 'hlc-post-caja'


def hotel_page(url, sid=S_TXT):
    return f'https://www.kqzyfj.com/click-101900924-17288959?sid={sid}&url=' + quote(url + '?lang=es', safe='')


def A(href, text, kind, city=None):
    return M.link(href, text, kind, city)


def city_hotels(city, text, key=None):
    return A(M.hotel_url(city, 'es', S_TXT, key), text, 'hotel', city)


def gyg(q, text):
    return A(M.gyg_url(q, 'es', S_TXT), text, 'gyg')


def box(title, items):
    """items: [(url, texto, clase, kind, city)]"""
    btns = ''.join(f'<a class="hlc-btn{c}" href="{u.replace("&", "&amp;")}" target="_blank" rel="sponsored nofollow noopener" '
                   f'data-hlc="m_caja_{k}"' + (f' data-tvcity="{H.escape(ci)}"' if ci else '') + f'>{t}</a>'
                   for u, t, c, k, ci in items)
    return (f'<aside class="hlc-mbox" {M.MARK} style="margin:24px 0;padding:16px 18px;border:1px solid #f0d9cf;'
            f'border-radius:14px;background:#fff8f4"><p style="margin:0 0 12px">{title}</p>'
            f'<div style="display:flex;flex-wrap:wrap;gap:10px">{btns}</div></aside>')


def more(title, links):
    lis = ''.join(f'<li><a href="{u}">{H.escape(t)}</a></li>' for u, t in links)
    return f'<div class="hlc-more" {M.MARK}><p><strong>{title}</strong></p><ul>{lis}</ul></div>'


def p(html_):
    return f'<p {M.MARK}>{html_}</p>'


T3 = {  # hoteles de top3hotels.com usados abajo: (url de Booking, nota)
    'resident': ('https://www.booking.com/hotel/gb/base2stay-liverpool.html', '9,2'),
    'boulevard': ('https://www.booking.com/hotel/es/boulevard-vitoria-gasteiz.html', '8,5'),
    'royal_aarhus': ('https://www.booking.com/hotel/dk/royal.html', '8,7'),
    'odeon': ('https://www.booking.com/hotel/dk/odeon.html', '8,5'),
}

POSTS = {
    '5-dulces-que-debes-probar-en-malasia': {
        'after': [('Este fue nuestro favorito entre todos', 'li',
                   p('Dónde probarlos: los kuih se venden sueltos en los mercados nocturnos (pasar malam) y en los puestos de barrio, '
                     'así que lo fácil es ir picando de varios. En Kuala Lumpur, la zona de Bukit Bintang tiene la calle Jalan Alor a un paseo y '
                     + city_hotels('Kuala Lumpur', 'hoteles en Kuala Lumpur de todos los precios') + ' para dormir cerca.')
                   + p('Si prefieres que alguien te explique qué es cada cosa mientras pruebas, hay '
                       + gyg('Kuala Lumpur food tour', 'tours gastronómicos por Kuala Lumpur') + ' de unas horas que pasan por mercados y puestos callejeros.'))],
        'more': ('Más sobre Malasia', [('/destinos/kuala-lumpur/', 'Qué ver en Kuala Lumpur'), ('/vuelos/a/kuala-lumpur/', 'Vuelos baratos a Kuala Lumpur')]),
    },
    'festivales-y-actividades-culturales-en-liverpool': {
        'after': [('Y hasta aquí algunos de los festivales', 'p',
                   p('Si vas por uno de estos festivales, reserva el hotel con margen: en esas fechas los del centro suben. Para estar a un paseo '
                     'del Waterfront y de la zona de bares de Ropewalks, ' + A(hotel_page(T3['resident'][0]), 'The Resident Liverpool', 'hotel', 'Liverpool')
                     + f', en Seel Street, tenía un {T3["resident"][1]} sobre 10 en Booking cuando lo revisamos.')
                   + p('Y si te sobra una mañana entre festival y festival, los ' + gyg('Liverpool Beatles', 'tours de los Beatles por Liverpool')
                       + ' son la otra gran excusa para visitar la ciudad.'))],
        'box_before': ('LIVERPOOL GIANTS', 'li', box('<b>¿Vas a Liverpool en fechas de festival?</b> Mira precios con tiempo, que se llenan.',
                       [(hotel_page(T3['resident'][0], S_BOX), '🏨 The Resident Liverpool (' + T3['resident'][1] + ')', '', 'hotel', 'Liverpool'),
                        (M.gyg_url('Liverpool', 'es', S_BOX), '🎟️ Visitas y entradas en Liverpool', ' g', 'gyg', None)])),
        'more': ('Más sobre Liverpool', [('/bienvenidos-a-liverpool/', 'Bienvenidos a Liverpool: primeras impresiones'),
                                         ('/museo-maritimo-de-liverpool/', 'El Museo Marítimo de Liverpool')]),
    },
    'vitoria-ruta-murales': {
        'wrap': [('Sé que todo viajero que se acerca a Vitoria', r'descubrir su Casco Viejo', 'gyg', 'Vitoria-Gasteiz')],
        'after': [('en el barrio de Zaramaga', 'p',
                   p('Si te quedas a dormir, ' + A(hotel_page(T3['boulevard'][0]), 'el Sercotel Boulevard', 'hotel', 'Vitoria-Gasteiz')
                     + f' está en el propio barrio de Zaramaga, el de los cuatro murales, y tenía un {T3["boulevard"][1]} sobre 10 en Booking cuando lo revisamos.'))],
        'box_before': ('id="6-_Al_Hilo_del_Tiempo"', 'h3', box('<b>¿Haces la ruta en un fin de semana?</b> Así queda el resto del viaje resuelto.',
                       [(hotel_page(T3['boulevard'][0], S_BOX), '🏨 Sercotel Boulevard, en Zaramaga', '', 'hotel', 'Vitoria-Gasteiz'),
                        (M.gyg_url('Vitoria-Gasteiz', 'es', S_BOX), '🎟️ Visitas guiadas en Vitoria', ' g', 'gyg', None)])),
        'more': ('Más sobre Vitoria-Gasteiz', [('/que-ver-en-vitoria/', 'Qué ver en Vitoria'), ('/visitar-vitoria-un-dia/', 'Qué hacer en Vitoria en un día'),
                                               ('/donde-alojarse-vitoria/', 'Dónde alojarse en Vitoria'),
                                               ('/como-llegar-vitoria-primer-paso-viaje-pais-vasco/', 'Cómo llegar a Vitoria')]),
    },
    'las-ciudades-mas-bonitas-de-dinamarca': {
        'after': [('el pueblo tiene varias tiendas pequeñas', 'p',
                   p('Lo más práctico es dormir en Copenhague y venir a pasar el día: hay ' + city_hotels('Copenhague', 'hoteles en Copenhague')
                     + ' para todos los bolsillos y Dragør queda a una media hora en el autobús 350S.')),
                  ('Situada a solo dos horas en coche de Aarhus', 'p',
                   p('Si haces base en Aarhus, el ' + A(hotel_page(T3['royal_aarhus'][0]), 'Hotel Royal', 'hotel', 'Aarhus')
                     + f' tenía un {T3["royal_aarhus"][1]} sobre 10 en Booking cuando lo revisamos, igual que el Hotel Oasia Aarhus City.')),
                  ('hay 123 castillos y casas señoriales', 'li',
                   p('Para moverte por Fionia, Odense es la base más cómoda. El ' + A(hotel_page(T3['odeon'][0]), 'Hotel Odeon', 'hotel', 'Odense')
                     + f' tenía un {T3["odeon"][1]} en Booking cuando lo revisamos.'))],
        'box_before': ('id="Skagen"', 'h3', box('<b>¿Montas la ruta desde Copenhague?</b> Reserva primero la base y luego las excursiones.',
                       [(M.hotel_url('Copenhague', 'es', S_BOX), '🏨 Hoteles en Copenhague para tus fechas', '', 'hotel', 'Copenhague'),
                        (M.gyg_url('Copenhague', 'es', S_BOX), '🎟️ Visitas y excursiones desde Copenhague', ' g', 'gyg', None)])),
        'more': ('Más sobre Dinamarca', [('/destinos/copenhague/', 'Qué ver en Copenhague'), ('/que-ver-en-los-alrededores-de-copenhague/', 'Qué ver en los alrededores de Copenhague'),
                                         ('/8-cosas-unicas-que-hacer-en-dinamarca/', '8 cosas únicas que hacer en Dinamarca'),
                                         ('/museos-interesantes-que-visitar-en-dinamarca/', 'Museos de Dinamarca'), ('/vuelos/a/copenhague/', 'Vuelos baratos a Copenhague')]),
    },
    '10-sitios-para-ver-campos-de-girasoles-en-europa': {
        'wrap': [('A una hora de Florencia se encuentra la zona del Chianti', r'la zona del Chianti', 'gyg', 'Chianti desde Florencia'),
                 ('al ser la región Toscana una zona tan turística', r'hoteles, hostales y casas rurales', 'hotel', 'Florencia'),
                 ('En la localidad de Aljarafe', r'paseos en globo aerostático', 'gyg', 'globo Sevilla')],
        'box_before': ('En Francia también vas a encontrar muchos campos de girasoles', 'p',
                       box('<b>¿Te decides por la Toscana?</b> Florencia es la base más cómoda para salir a los campos del Chianti.',
                           [(M.hotel_url('Florencia', 'es', S_BOX), '🏨 Hoteles en Florencia para tus fechas', '', 'hotel', 'Florencia'),
                            (M.gyg_url('Toscana desde Florencia', 'es', S_BOX), '🎟️ Excursiones por la Toscana', ' g', 'gyg', None)])),
        'more': ('Para organizar el viaje', [('/destinos/florencia/', 'Qué ver en Florencia'), ('/vuelos/a/florencia/', 'Vuelos baratos a Florencia'),
                                             ('/destinos/sevilla/', 'Qué ver en Sevilla')]),
    },
}


def para(t, needle, tag):
    i = t.find(needle)
    if i < 0:
        return None
    a = t.rfind(f'<{tag}', 0, i)
    b = t.find(f'</{tag}>', i)
    if a < 0 or b < 0:
        return None
    return a, b + len(tag) + 3


def apply(slug, spec):
    f = os.path.join(slug, 'index.html')
    t = open(f, encoding='utf-8').read()
    if M.MARK in t:
        return 'ya'
    n = 0
    for needle, rx, kind, q in spec.get('wrap', []):
        r = para(t, needle, 'p')
        if not r:
            print('  sin párrafo', slug, needle)
            continue
        frag = t[r[0]:r[1]]
        url = M.hotel_url(q, 'es', S_TXT) if kind == 'hotel' else M.gyg_url(q, 'es', S_TXT)
        new = M.wrap_first(frag, rx, lambda x: A(url, x, kind, q if kind == 'hotel' else None))
        if new:
            t = t[:r[0]] + new + t[r[1]:]
            n += 1
    for needle, tag, htm in spec.get('after', []):
        r = para(t, needle, tag)
        if not r:
            print('  sin ancla', slug, needle)
            continue
        end = r[1]
        if tag == 'li':
            end = t.find('</ul>', end)
            end = end + 5 if end > 0 else r[1]
        t = t[:end] + htm + t[end:]
        n += htm.count('sponsored')
    if spec.get('box_before'):
        needle, tag, htm = spec['box_before']
        r = para(t, needle, tag)
        if r:
            a = r[0]
            if tag == 'li':
                a = t.rfind('<ul', 0, a) if t.rfind('<ul', 0, a) > t.rfind('</ul>', 0, a) else a
            t = t[:a] + htm + t[a:]
            n += 1
        else:
            print('  sin ancla de caja', slug, needle)
    if spec.get('more'):
        i = t.find('Te ayudamos a ahorrar en tu viaje')
        a = t.rfind('<p', 0, i) if i > 0 else -1
        if a > 0:
            t = t[:a] + more(*spec['more']) + t[a:]
    open(f, 'w', encoding='utf-8').write(t)
    return n


if __name__ == '__main__':
    for s, sp in POSTS.items():
        print(s, apply(s, sp))
