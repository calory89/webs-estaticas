#!/usr/bin/env python3
"""Monetización ronda 6 (2-dic-2026): post antiguo de los puestos 76-90 de clics en GSC (3-30 nov) y los posts de su
mismo destino. "Dónde salir de fiesta en Oviedo" (84.º, 104 impr., pos. 11,3) y los otros 3 posts indexados de Oviedo
(Santa María del Naranco y los 20 lugares de la Ciudad Vieja I y II), que no se enlazaban entre sí.

Oviedo no tiene dest_id en booking_dest.json, así que no hay enlace de ciudad: se nombran hoteles concretos de
_hlc/top3.json (top3hotels.com) con su nota "cuando lo revisamos". Mismo método que money_posts_r2/r5 (párrafo nuevo
donde el lector decide, caja ligera solo en el post largo, "Más sobre Oviedo", fecha de revisión y dateModified).
La fecha de revisión dice lo que se ha revisado: los bares y precios son de la versión original de 2019.
Idempotente (data-m="1"). Uso: python3 _hlc/tools/money_posts_r6.py  (desde la raíz de la rama)
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import money_posts_r2 as R2  # noqa: E402

MP, M = R2.MP, R2.M
p, gyg, hotel_page, A = MP.p, MP.gyg, MP.hotel_page, MP.A
REV = '2026-12-02T01:00:00+00:00'
R2.REV = REV
R2.REV_TXT = 'Enlaces y alojamiento revisados el 2 de diciembre de 2026; los bares, horarios y precios son de la versión original de 2019.'
S_BOX = MP.S_BOX

FRUELA = 'https://www.booking.com/hotel/es/fruela.html'
EXE = 'https://www.booking.com/hotel/es/exe-oviedo-centro.html'
RECONQUISTA = 'https://www.booking.com/hotel/es/eurostars-hotel-de-la-reconquista.html'


def T3(url, text, sid=MP.S_TXT):
    return A(hotel_page(url, sid), text, 'hotel', 'Oviedo')


def box(title, items):
    return MP.box(title, items).replace('<aside ', '<div role="note" ', 1).replace('</aside>', '</div>')


NOCHE = '/salir-de-noche-por-oviedo/'
NARANCO = '/descubre-en-oviedo-santa-maria-de-naranco/'
L20A = '/los-20-lugares-que-no-te-puedes-perder-de-oviedo-uvieu-ciudad-vieja-i/'
L20B = '/los-20-lugares-que-no-te-puedes-perder-de-oviedo-uvieu-ciudad-vieja-ii/'


def more(skip):
    ls = [(NOCHE, 'Dónde salir de fiesta en Oviedo: vida nocturna y bares'),
          (L20A, 'Los 20 lugares de Oviedo que no te puedes perder (I)'),
          (L20B, 'Los 20 lugares de Oviedo que no te puedes perder (II)'),
          (NARANCO, 'Santa María del Naranco: cómo llegar y visita')]
    return ('Más sobre Oviedo', [x for x in ls if x[0] != skip])


POSTS = {
    'salir-de-noche-por-oviedo': {
        'after': [
            ('exploraremos los bares más típicos', 'p',
             p('<strong>En corto:</strong> la noche de Oviedo cabe en el casco antiguo y se hace andando. Se empieza con sidra o cañas '
               'en la plaza del Paraguas y la plaza del Sol, se sigue por el “triángulo de las Bermudas” y la calle Mon, y quien '
               'aguanta acaba en las discotecas de la Corrada del Obispo. Jueves y viernes son los días fuertes.')),
            ('Es oficialmente de noche y las calles', 'p',
             p('Si vienes a salir, duerme en el centro y volverás andando. De los hoteles que revisamos en top3hotels.com, el '
               + T3(FRUELA, 'Hotel Fruela') + ' tenía un 8,8 en Booking y salía por unos 59 € la noche; el Eurostars Hotel de la '
               'Reconquista, en el antiguo hospicio junto al Campo de San Francisco, era el mejor valorado (9,1) y rondaba los 125 €.')),
            ('Suele ser la última parada', 'p',
             p('Si al día siguiente te quedan fuerzas, sube al Naranco a ver Santa María y San Miguel de Lillo, el prerrománico que da '
               'fama a la ciudad (te lo contamos en <a href="' + NARANCO + '">nuestro post del Naranco</a>), o apúntate a una de las '
               + gyg('Oviedo visita guiada casco antiguo', 'visitas guiadas por el casco antiguo de Oviedo') + ' para ver de día lo que has recorrido de noche.')),
        ],
        'box_before': ('>6. El Diario Roma<', 'h2',
                       box('<b>¿Vas a pasar el fin de semana en Oviedo?</b> Todo lo de este post queda a menos de diez minutos andando del casco antiguo.',
                           [(hotel_page(EXE, S_BOX), '🏨 Exe Oviedo Centro (8,8): precio para tus fechas', '', 'hotel', 'Oviedo'),
                            (M.gyg_url('Oviedo', 'es', S_BOX), '🎟️ Visitas y excursiones en Oviedo', ' g', 'gyg', None)])),
        'more': more(NOCHE),
    },
    'descubre-en-oviedo-santa-maria-de-naranco': {
        'after': [
            ('la calle Uría servía de columna vertebral', 'p',
             p('Para dormir, lo más práctico es el centro, cerca de la calle Uría. De los hoteles que revisamos en top3hotels.com, el '
               + T3(EXE, 'Exe Oviedo Centro') + ' tenía un 8,8 en Booking y salía por unos 79 € la noche cuando lo revisamos.')),
        ],
        'more': more(NARANCO),
    },
    'los-20-lugares-que-no-te-puedes-perder-de-oviedo-uvieu-ciudad-vieja-i': {
        'after': [
            ('Si queremos ubicarnos sin problema', 'p',
             p('Si prefieres que te lo cuenten, hay ' + gyg('Oviedo visita guiada casco antiguo', 'visitas guiadas por el casco antiguo')
               + ' que pasan por la catedral, el Fontán y buena parte de los lugares de esta lista.')),
            ('Este parque es uno de los emblemas', 'p',
             p('Pegado al parque está el Eurostars Hotel de la Reconquista, en el antiguo hospicio del siglo XVIII: '
               + T3(RECONQUISTA, 'el hotel de la Reconquista') + ' tenía un 9,1 en Booking cuando lo revisamos en top3hotels.com.')),
        ],
        'more': more(L20A),
    },
    'los-20-lugares-que-no-te-puedes-perder-de-oviedo-uvieu-ciudad-vieja-ii': {
        'after': [
            ('Calle arriba se encuentra nuestro destino', 'p',
             p('Si te quedas a salir, en <a href="' + NOCHE + '">dónde salir de fiesta en Oviedo</a> tienes la ruta de bares desde la '
               'plaza del Paraguas hasta las discotecas de esta misma corrada.')),
        ],
        'more': more(L20B),
    },
}

NOTES = [
    ('descubre-en-oviedo-santa-maria-de-naranco', 'El precio de la entrada con guía es de 3€',
     'precio de 2019; compruébalo antes de ir'),
]


def date_mod(slug):
    f = os.path.join(slug, 'index.html')
    t = open(f, encoding='utf-8').read()
    if '"dateModified"' in t:
        return 0
    t2 = re.sub(r'("datePublished"\s*:\s*"[^"]+")', r'\1,"dateModified":"' + REV + '"', t)
    if t2 != t:
        open(f, 'w', encoding='utf-8').write(t2)
        return 1
    return 0


def notes():
    n = 0
    for slug, needle, txt in NOTES:
        f = os.path.join(slug, 'index.html')
        t = open(f, encoding='utf-8').read()
        i = t.find(needle)
        if i < 0 or txt in t:
            continue
        j = i + len(needle)
        t = t[:j] + f' <em {M.MARK}>({txt})</em>' + t[j:]
        open(f, 'w', encoding='utf-8').write(t)
        n += 1
    return n


if __name__ == '__main__':
    for s, sp in POSTS.items():
        print(s, R2.apply(s, sp), 'dateModified nuevo:', date_mod(s))
    print('notas', notes())
