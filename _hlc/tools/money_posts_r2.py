#!/usr/bin/env python3
"""Monetización ronda 2 (1/2-dic-2026): posts antiguos de los puestos 16-30 de clics en GSC (3-30 nov).

Mismo método que money_posts.py (ronda 1): enlaces de afiliado dentro de la frase donde el lector decide, una caja
ligera a mitad del post, bloque "Más sobre X" con enlaces internos, fecha de revisión visible y dateModified.
Hoteles: Booking por CJ con dest_id (Copenhague) o la ficha del hotel concreto de _hlc/top3.json (top3hotels.com)
cuando la ciudad no tiene dest_id (Córdoba, Aarhus, Odense) o el post habla de una zona; nota "cuando lo revisamos".
Actividades: GetYourGuide por CJ. sid hlc-post-texto / hlc-post-caja. Idempotente (data-m="1").
Uso: python3 _hlc/tools/money_posts_r2.py  (desde la raíz de la rama)
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import money_posts as MP  # noqa: E402

M = MP.M
A, p, box, more, gyg, hotel_page, city_hotels = MP.A, MP.p, MP.box, MP.more, MP.gyg, MP.hotel_page, MP.city_hotels
S_BOX = MP.S_BOX
REV = '2026-12-01T22:00:00+00:00'
REV_TXT = 'Revisado el 1 de diciembre de 2026.'

T3 = {  # top3hotels.com (_hlc/top3.json): (ficha de Booking, nota, zona)
    'colomera': ('https://www.booking.com/hotel/es/h10-palacio-colomera.html', '9,2'),
    'maestre': ('https://www.booking.com/hotel/es/maestre.html', '8,5'),
    'evripides': ('https://www.booking.com/hotel/gr/evripides.html', '9,0'),
    'kubic': ('https://www.booking.com/hotel/gr/kubic-athens-athina12345678.html', '8,3'),
    'royal_aarhus': ('https://www.booking.com/hotel/dk/royal.html', '8,7'),
    'odeon': ('https://www.booking.com/hotel/dk/odeon.html', '8,5'),
}
CO = lambda k, t, sid=MP.S_TXT: A(hotel_page(T3[k][0], sid), t, 'hotel', 'Córdoba')

MORE_CORDOBA = [('/destinos/cordoba/', 'Qué ver en Córdoba: guía con ruta y presupuesto'),
                ('/que-ver-en-cordoba-en-dos-dias/', 'Qué ver en Córdoba en dos días'),
                ('/alcazar-de-los-reyes-cristianos-cordoba/', 'El Alcázar de los Reyes Cristianos'),
                ('/patios-de-cordoba/', 'Los patios de Córdoba')]

POSTS = {
    'que-hacer-en-cordoba-durante-el-puente-de-la-inmaculada': {
        'wrap': [('El Mercado Navideño de Córdoba se celebra', r'veintidós de diciembre de 2019', None, None)],
        'after': [('La Sinagoga. Un símbolo', 'li',
                   p('La Mezquita y el Alcázar son lo más visitado de Córdoba y en el puente hay más gente que de costumbre, así que si puedes ve a primera hora. '
                     'Si quieres que alguien te cuente lo que estás viendo, hay ' + gyg('Mezquita de Córdoba visita guiada', 'visitas guiadas a la Mezquita y la Judería')
                     + ' de hora y media o dos horas.')),
                  ('no pierdas la oportunidad de conocer el alumbrado navideño', 'p',
                   p('Para dormir a un paseo de Las Tendillas y del alumbrado, el ' + CO('colomera', 'H10 Palacio Colomera')
                     + f' tenía un {T3["colomera"][1]} sobre 10 en Booking cuando lo revisamos. Si buscas algo más sencillo en el casco histórico, el Hotel Maestre, '
                     f'cerca de la Plaza del Potro, tenía un {T3["maestre"][1]}. En el puente se llenan antes que el resto del año.'))],
        'box_before': ('Conoce el Mercado Navideño', 'h2',
                       box('<b>¿Vas a Córdoba en el puente de diciembre?</b> Cierra antes el alojamiento, que es lo primero que se agota.',
                           [(hotel_page(T3['colomera'][0], S_BOX), '🏨 H10 Palacio Colomera (' + T3['colomera'][1] + ')', '', 'hotel', 'Córdoba'),
                            (hotel_page(T3['maestre'][0], S_BOX), '🏨 Hotel Maestre, en el casco histórico', '', 'hotel', 'Córdoba'),
                            (M.gyg_url('Córdoba', 'es', S_BOX), '🎟️ Visitas en Córdoba', ' g', 'gyg', None)])),
        'more': ('Más sobre Córdoba', MORE_CORDOBA + [('/chollos/ideas/puente-diciembre-2026/', 'Chollos para el puente de diciembre')]),
    },
    'conoce-el-misterio-de-la-facultad-de-filosofia-y-letras': {
        'after': [('entre la Puerta de Almodóvar y la Mezquita', 'p',
                   p('Al estar en plena Judería, la facultad encaja en cualquier paseo entre la Mezquita y la Puerta de Almodóvar. Si quieres verla con alguien que te cuente '
                     'las historias del barrio, las ' + gyg('Judería de Córdoba', 'visitas guiadas por la Judería') + ' suelen pasar por esta zona.')),
                  ('tienes una cita obligada durante tu visita a la capital andaluza', 'p',
                   p('Si haces noche, el ' + CO('maestre', 'Hotel Maestre') + f', en el casco histórico, tenía un {T3["maestre"][1]} sobre 10 en Booking cuando lo revisamos '
                     'y es de los económicos con mejor nota de la ciudad.'))],
        'box_before': ('El misterio y las curiosidades de la Facultad', 'h2',
                       box('<b>¿Preparas una escapada a Córdoba?</b> Lo práctico es dormir en el casco histórico y moverse a pie.',
                           [(hotel_page(T3['maestre'][0], S_BOX), '🏨 Hotel Maestre (' + T3['maestre'][1] + ')', '', 'hotel', 'Córdoba'),
                            (M.gyg_url('Judería de Córdoba', 'es', S_BOX), '🎟️ Visitas por la Judería', ' g', 'gyg', None)])),
        'more': ('Más sobre Córdoba', MORE_CORDOBA + [('/conoce-la-facultad-de-derecho-de-cordoba/', 'La Facultad de Derecho de Córdoba')]),
    },
    'conoce-la-facultad-de-derecho-de-cordoba': {
        'after': [('está ubicada en plena ciudad, en Puerta Nueva', 'p',
                   p('Si quieres dormir cerca, en el casco histórico hay buena oferta. El ' + CO('colomera', 'H10 Palacio Colomera')
                     + f', junto a Las Tendillas, tenía un {T3["colomera"][1]} sobre 10 en Booking cuando lo revisamos, y el Hotel Maestre ({T3["maestre"][1]}) es la opción económica.')),
                  ('es uno de los lugares que tienes que visitar de forma obligada', 'p',
                   p('Para completar el día, la Mezquita queda a un paseo. Si prefieres verla con guía, hay '
                     + gyg('Mezquita de Córdoba visita guiada', 'visitas guiadas a la Mezquita de Córdoba') + ' en español casi todos los días.'))],
        'more': ('Más sobre Córdoba', MORE_CORDOBA + [('/conoce-el-misterio-de-la-facultad-de-filosofia-y-letras/', 'La Facultad de Filosofía y Letras')]),
    },
    'consejos-para-vivir-en-atenas-la-odisea-griega': {
        'relink': [('hellotickets.es', 'gyg', 'Atenas')],
        'after': [('La mejor época para encontrar casa es Septiembre', 'p',
                   p('Mientras buscas piso, lo normal es pasar las primeras semanas en un hotel o un apartamento y visitar pisos en persona. En el centro, el '
                     + A(hotel_page(T3['evripides'][0]), 'Evripides Hotel', 'hotel', 'Atenas') + f', entre Psirri y Monastiraki, tenía un {T3["evripides"][1]} sobre 10 en Booking '
                     f'cuando lo revisamos; si quieres gastar menos, el Casual Kubic, en Omonia, tenía un {T3["kubic"][1]}.'))],
        'box_before': ('Y ahora ¿dónde vivir en Atenas?', 'h2',
                       box('<b>¿Vas primero a ver cómo es Atenas?</b> Un par de semanas de prueba te ahorran firmar un mal contrato.',
                           [(M.hotel_url('Atenas', 'es', S_BOX), '🏨 Hoteles en Atenas para tus fechas', '', 'hotel', 'Atenas'),
                            (M.gyg_url('Atenas', 'es', S_BOX), '🎟️ Visitas y excursiones en Atenas', ' g', 'gyg', None)])),
        'more': ('Más sobre Atenas', [('/destinos/atenas/', 'Qué ver en Atenas: guía con ruta y presupuesto'),
                                      ('/5-lugares-historicos-imperdibles-en-atenas/', '5 lugares históricos de Atenas'),
                                      ('/el-tiempo-en-atenas-que-llevar-en-la-maleta/', 'El tiempo en Atenas y qué llevar'),
                                      ('/vuelos/a/atenas/', 'Vuelos baratos a Atenas')]),
    },
    'descubriendo-dinamarca-ruta-margarita': {
        'after': [('Una visita de 3 días es la cantidad idónea', 'p',
                   p('Para esos primeros días hay ' + city_hotels('Copenhague', 'hoteles en Copenhague de todos los precios')
                     + '; si vas en bici, pregunta antes si tienen sitio para guardarla.')),
                  ('donde se inspiró William Shakespeare para crear Hamlet', 'p',
                   p('Si no haces la ruta entera, Helsingør y Kronborg también se ven en el día desde Copenhague, en tren o en '
                     + gyg('Kronborg Helsingør desde Copenhague', 'excursión organizada a Kronborg y los castillos del norte') + '.')),
                  ('reconstrucción sobre como era la vida danesa hace 100 años', 'p',
                   p('Para dormir en Aarhus, el ' + A(hotel_page(T3['royal_aarhus'][0]), 'Hotel Royal', 'hotel', 'Aarhus')
                     + f', en el centro junto a la catedral, tenía un {T3["royal_aarhus"][1]} sobre 10 en Booking cuando lo revisamos.')),
                  ('tango para pequeños como para mayores', 'p',
                   p('Las ' + gyg('Legoland Billund', 'entradas de Legoland Billund') + ' salen más baratas compradas con antelación que en taquilla, y en temporada alta conviene llevarlas.')),
                  ('el autor de la Sirenita', 'p',
                   p('En Odense, el ' + A(hotel_page(T3['odeon'][0]), 'Hotel Odeon', 'hotel', 'Odense')
                     + f' tenía un {T3["odeon"][1]} sobre 10 en Booking cuando lo revisamos y está a un paseo del barrio de Andersen.'))],
        'box_before': ('Para continuar con la ruta, damos un pequeño salto', 'p',
                       box('<b>¿Empiezas la Ruta Margarita en Copenhague?</b> Reserva la primera base y deja el resto de noches para cuando sepas cuánto avanzas.',
                           [(M.hotel_url('Copenhague', 'es', S_BOX), '🏨 Hoteles en Copenhague para tus fechas', '', 'hotel', 'Copenhague'),
                            (M.gyg_url('Copenhague', 'es', S_BOX), '🎟️ Visitas y excursiones desde Copenhague', ' g', 'gyg', None)])),
        'more': ('Más sobre Dinamarca', [('/destinos/copenhague/', 'Qué ver en Copenhague'), ('/que-ver-en-3-dias-en-copenhague/', 'Qué ver en Copenhague en 3 días'),
                                         ('/las-ciudades-mas-bonitas-de-dinamarca/', 'Las ciudades más bonitas de Dinamarca'),
                                         ('/8-cosas-unicas-que-hacer-en-dinamarca/', '8 cosas únicas que hacer en Dinamarca'),
                                         ('/vuelos/a/copenhague/', 'Vuelos baratos a Copenhague')]),
    },
}

NOTE_2019 = (' <em ' + M.MARK + '>(fechas de la edición de 2019; mira las de este año en la web del Ayuntamiento de Córdoba)</em>')


def apply(slug, spec):
    f = os.path.join(slug, 'index.html')
    t = open(f, encoding='utf-8').read()
    if M.MARK in t:
        return 'ya'
    n = 0
    # nota de fechas caducadas (no es enlace)
    for needle, rx, _k, _q in spec.get('wrap', []):
        r = MP.para(t, needle, 'p')
        if r:
            frag = t[r[0]:r[1]]
            m = re.search(rx, frag)
            if m:
                frag = frag[:m.end()] + NOTE_2019 + frag[m.end():]
                t = t[:r[0]] + frag + t[r[1]:]
                n += 1
    # enlace de afiliado fuera de CJ -> GetYourGuide por CJ
    for dom, kind, q in spec.get('relink', []):
        def sub(m):
            return f'<a href="{M.gyg_url(q, "es", MP.S_TXT).replace("&", "&amp;")}" target="_blank" rel="sponsored nofollow noopener" {M.MARK} data-hlc="m_gyg">'
        t2 = re.sub(r'<a [^>]*href="https?://(?:www\.)?' + re.escape(dom) + r'[^"]*"[^>]*>', sub, t)
        if t2 != t:
            # WordPress partía el enlace en dos <a> seguidos: se juntan para no dejar dos afiliados en el párrafo
            t = re.sub(r'</a>(<a [^>]*data-m="1" data-hlc="m_gyg">)([^<]*)</a>', r'\2</a>', t2)
            n += 1
    for needle, tag, htm in spec.get('after', []):
        r = MP.para(t, needle, tag)
        if not r:
            print('  sin ancla', slug, needle)
            continue
        end = r[1]
        if tag == 'li':
            e2 = t.find('</ul>', end)
            end = e2 + 5 if e2 > 0 else r[1]
        t = t[:end] + htm + t[end:]
        n += 1
    if spec.get('box_before'):
        needle, tag, htm = spec['box_before']
        r = MP.para(t, needle, tag)
        if r:
            t = t[:r[0]] + htm + t[r[0]:]
            n += 1
        else:
            print('  sin ancla de caja', slug, needle)
    if spec.get('more'):
        i = t.find('Te ayudamos a ahorrar en tu viaje')
        a = t.rfind('<p', 0, i) if i > 0 else -1
        if a > 0:
            t = t[:a] + MP.more(*spec['more']) + f'<p {M.MARK} style="font-size:.85em;color:#555"><time datetime="2026-12-01">{REV_TXT}</time></p>' + t[a:]
            n += 1
        else:
            print('  sin sitio para "más"', slug)
    # dateModified y article:modified_time
    t = re.sub(r'("dateModified"\s*:\s*")[^"]+(")', r'\g<1>' + REV + r'\2', t)
    t = re.sub(r'(<meta property="article:modified_time" content=")[^"]+(")', r'\g<1>' + REV + r'\2', t)
    open(f, 'w', encoding='utf-8').write(t)
    return n


if __name__ == '__main__':
    for s, sp in POSTS.items():
        print(s, apply(s, sp))
