#!/usr/bin/env python3
"""Monetización ronda 9 (2-dic-2026): posts antiguos indexados del tramo 121-135 de GSC (4 nov-1 dic) y de sus destinos.

- "Siente la llamada del postureo en Valladolid" (puesto 121, parques de Valladolid): hotel en el Paseo de Zorrilla
  (top3hotels), visitas guiadas por el centro, "Más sobre Valladolid" con los otros posts de la ciudad y el título sin
  las mayúsculas raras de WordPress ("Siente LA Llamada Del Postureo EN Valladolid").
- "La misteriosa Rumanía" (destino de Bucharest EN, 124): Booking Bucarest con dest_id, Parlamento y Bran por GetYourGuide,
  "Más sobre Rumanía" y la errata "Budacarest".
- "Nepal: más allá del Monte Everest" (destino de Kathmandu EN, 133): Hotel Yambu en Thamel (top3hotels), Bhaktapur y
  Patan y el vuelo panorámico por GetYourGuide, enlace a la guía de Katmandú.
- "5 lugares históricos imperdibles en Atenas" (destino de Athens EN, 130): Acrópolis por GetYourGuide, Booking Atenas en
  Plaka y la errata del Partenón ("columnas de madera revestidas de marfil y oro": son de mármol).

Mismo método que money_posts_r2/r8 (párrafo nuevo donde el lector decide, "Más sobre X", fecha de revisión que dice qué
se ha revisado, dateModified). Idempotente (data-m="1"). Uso: python3 _hlc/tools/money_posts_r9.py  (desde la raíz)
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import money_posts_r2 as R2  # noqa: E402

MP, M = R2.MP, R2.M
p, gyg, hotel_page, A, city_hotels = MP.p, MP.gyg, MP.hotel_page, MP.A, MP.city_hotels
REV = '2026-12-02T02:15:00+00:00'
R2.REV = REV
VLL = 'siente-la-llamada-del-postureo-en-valladolid'
ROM = 'la-misteriosa-rumania'
NEP = 'nepal-mas-alla-del-monte-everest'
ATH = '5-lugares-historicos-imperdibles-en-atenas'
REV_TXT = {
    VLL: 'Enlaces revisados el 2 de diciembre de 2026; direcciones y horarios son de la versión original del post.',
    ROM: 'Enlaces revisados el 2 de diciembre de 2026.',
    NEP: 'Enlaces revisados el 2 de diciembre de 2026.',
    ATH: 'Revisado el 2 de diciembre de 2026: enlaces y el dato de las columnas del Partenón.',
}

DORMA = 'https://www.booking.com/hotel/es/silkenjuandeaustria.html'
YAMBU = 'https://www.booking.com/hotel/np/yambu.html'


def T3(url, text, city, sid=MP.S_TXT):
    return A(hotel_page(url, sid), text, 'hotel', city)


POSTS = {
    VLL: {
        'after': [
            ('Debemos empezar por el corazón de la Capital de Valladolid', 'p',
             p('Si vienes a pasar la noche, en el mismo Paseo de Zorrilla, algo más al sur, el '
               + T3(DORMA, 'Dorma Juan de Austria', 'Valladolid') + ' tenía un 8,7 en Booking y salía por unos 71 € la noche '
               'cuando lo revisamos en top3hotels.com; en pleno centro, el Hotel Colón Plaza llegaba al 9,5.')),
            ('Ahora la pregunta es', 'p',
             p('Si sumas una mañana de centro histórico a los parques, hay '
               + gyg('visita guiada Valladolid centro histórico', 'visitas guiadas por Valladolid') + ', que suelen pasar por la Plaza Mayor y la catedral.')),
        ],
        'more': ('Más sobre Valladolid', [('/que-tres-museos-visitar-en-valladolid-culltura-y-diversion-van-de-la-mano/', 'Tres museos que visitar en Valladolid'),
                                          ('/pueblos-con-encanto-en-valladolid/', 'Pueblos con encanto en Valladolid'),
                                          ('/bares-de-conciertos-geniales-en-valladolid/', 'Bares de conciertos en Valladolid'),
                                          ('/hoteles-fantasticos-en-valladolid/', 'Hoteles en Valladolid')]),
    },
    ROM: {
        'after': [
            ('La capital de Rumania es el centro del teatro', 'p',
             p('Para dormir, lo más cómodo es el casco viejo o la zona de Calea Victoriei; mira '
               + city_hotels('Bucarest', 'los hoteles de Bucarest para tus fechas') + ' antes de cerrar el vuelo, que suele ser barato.')),
            ('Esta ciudad posee ciertas edificaciones que son un sueño', 'p',
             p('El Parlamento solo se visita con guía y hay que llevar el DNI o el pasaporte. Las '
               + gyg('Palacio del Parlamento Bucarest visita guiada entrada', 'visitas guiadas con entrada') + ' se reservan online y en verano se agotan.')),
            ('Aquí puedes visitar el Santuario del Oso Pardo', 'p',
             p('Si vas sin coche desde Bucarest, hay ' + gyg('castillo de Bran y Brașov excursión desde Bucarest',
                                                           'excursiones de un día a Bran y Brașov') + '; algunas paran también en el castillo de Peleș.')),
        ],
        'more': ('Más sobre Rumanía', [('/destinos/bucarest/', 'Qué ver en Bucarest en 3 días'), ('/vuelos/a/bucarest/', 'Vuelos baratos a Bucarest')]),
    },
    NEP: {
        'after': [
            ('A frente está el antiguo ', 'p',
             p('Para dormir en Thamel, el ' + T3(YAMBU, 'Hotel Yambu Kathmandu', 'Katmandú') + ' tenía un 9 en Booking y salía por unos '
               '19 € la noche cuando lo revisamos en top3hotels.com.')),
            ('Si en Katmandú como notaste hay mucho por ver', 'p',
             p('Patan está a 15 minutos en taxi y Bhaktapur a menos de una hora. Si prefieres ir con guía titulado, hay '
               + gyg('Bhaktapur Patan excursión guiada desde Katmandú', 'excursiones de un día a Bhaktapur y Patan') + '.')),
            ('Sí, no podemos evitarlo, el ', 'p',
             p('Si no vas a hacer trekking, los ' + gyg('vuelo panorámico Everest desde Katmandú', 'vuelos panorámicos de una hora desde Katmandú')
               + ' pasan junto al Everest al amanecer. Resérvalo para el principio del viaje: con nubes los cancelan.')),
        ],
        'more': ('Más sobre Nepal', [('/destinos/katmandu/', 'Qué ver en Katmandú en 4 días')]),
    },
    ATH: {
        'after': [
            ('Todo viaje a Atenas tiene que comenzar por una visita a la Acrópolis', 'p',
             p('Llega a la apertura o a última hora: a mediodía en verano hay cola y mucho calor. Si quieres que te lo expliquen, hay '
               + gyg('Acrópolis visita guiada en español entrada', 'visitas guiadas a la Acrópolis en español') + '.')),
            ('Un barrio histórico y comercial de Atenas', 'p',
             p('Plaka es lo más céntrico para dormir, pero también lo más ruidoso; Koukaki, al otro lado de la Acrópolis, es más tranquilo. Mira '
               + city_hotels('Atenas', 'los hoteles de Atenas para tus fechas') + '.')),
        ],
        'more': ('Más sobre Atenas', [('/destinos/atenas/', 'Qué ver en Atenas en 3 días'),
                                      ('/el-tiempo-en-atenas-que-llevar-en-la-maleta/', 'El tiempo en Atenas: qué llevar en la maleta'),
                                      ('/vuelos/a/atenas/', 'Vuelos baratos a Atenas')]),
    },
}

FIXES = [
    (VLL, 'Siente LA Llamada Del Postureo EN Valladolid', 'Siente la llamada del postureo en Valladolid'),
    (ROM, 'Budacarest', 'Bucarest'),
    (ATH, 'Conformado por 46 columnas de madera revestidas de marfil y oro, que aún',
     'Conformado por 46 columnas exteriores de mármol del Pentélico, que aún'),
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


def fixes():
    n = 0
    for slug, old, new in FIXES:
        f = os.path.join(slug, 'index.html')
        t = open(f, encoding='utf-8').read()
        if old in t:
            n += t.count(old)
            open(f, 'w', encoding='utf-8').write(t.replace(old, new))
    return n


if __name__ == '__main__':
    for s, sp in POSTS.items():
        print(s, R2.apply(s, sp), 'fecha:', fix_rev(s))
    print('erratas', fixes())
