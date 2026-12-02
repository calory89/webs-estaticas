#!/usr/bin/env python3
"""Monetización ronda 10 (2-dic-2026): posts antiguos del tramo 136-150 de GSC (4 nov-1 dic) y de sus destinos.

- "Pueblos en Inglaterra para una escapada romántica" (puesto 138): excursiones a los Cotswolds y a Stratford por
  GetYourGuide, The Z Hotel Bath (top3hotels), "Más sobre Inglaterra" y dos erratas de nombre ("Stranford" es
  Stratford-upon-Avon; "Golden Hill" es Gold Hill, en Shaftesbury).
- "12 planes para hacer gratis en Toronto" (destino de Toronto EN, 148): paseos en barco por el puerto, Pantages junto al
  Eaton Centre (top3hotels), nota de que el horario gratis del MOCA es del post original, "Más sobre Toronto".
- "Toronto, una ciudad imperdible": entrada de la CN Tower y barco de Niágara por GetYourGuide, SoHo Hotel en el
  Entertainment District, nota de que Greyhound ya no opera en Canadá (cerró sus rutas en 2021).
- "14 lugares imperdibles en San Telmo" (destino de las rutas a Buenos Aires, 136 y 144): Tanguero (top3hotels), cenas
  con tango, recorridos a pie por San Telmo, caja de reserva, "Más sobre Buenos Aires" y dateModified (no tenía).
- "Bruselas se mueve al ritmo de la cerveza" (destino del chollo Zaragoza-Bruselas, 150): rutas de cerveza por
  GetYourGuide, Ibis Brussels City Centre (top3hotels), "Más sobre Bruselas" y el dato falso de que Bélgica es el primer
  productor de cerveza del mundo (no lo es; es uno de los países con más tradición y variedad).

Mismo método que money_posts_r2/r8/r9. Idempotente (data-m="1"). Uso: python3 _hlc/tools/money_posts_r10.py (desde la raíz)
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import money_posts_r2 as R2  # noqa: E402

MP, M = R2.MP, R2.M
p, gyg, hotel_page, A, city_hotels = MP.p, MP.gyg, MP.hotel_page, MP.A, MP.city_hotels
REV = '2026-12-02T02:50:00+00:00'
R2.REV = REV
ING = 'pueblos-en-inglaterra-para-una-escapada-romantica'
TOG = '12-planes-para-hacer-gratis-en-toronto'
TOI = 'toronto-una-ciudad-imperdible'
STE = '14-lugares-imperdibles-en-san-telmo'
BEE = 'bruselas-se-mueve-al-ritmo-de-la-cerveza'
REV_TXT = {
    ING: 'Revisado el 2 de diciembre de 2026: enlaces y los nombres de Stratford-upon-Avon y Gold Hill.',
    TOG: 'Enlaces revisados el 2 de diciembre de 2026; horarios y precios son de la versión original del post.',
    TOI: 'Revisado el 2 de diciembre de 2026: enlaces y cómo llegar a Niágara en autobús.',
    STE: 'Enlaces revisados el 2 de diciembre de 2026; horarios de la versión original del post.',
    BEE: 'Revisado el 2 de diciembre de 2026: enlaces y el dato de la producción de cerveza.',
}

ZBATH = 'https://www.booking.com/hotel/gb/z-bath.html'
PANTAGES = 'https://www.booking.com/hotel/ca/pantages-suites-spa.html'
SOHO = 'https://www.booking.com/hotel/ca/soho-metropolitan.html'
TANGUERO = 'https://www.booking.com/hotel/ar/tanguero-boutique-antique.html'
IBIS = 'https://www.booking.com/hotel/be/ibisstcatherine.html'


def T3(url, text, city):
    return A(hotel_page(url), text, 'hotel', city)


def box(title, items):
    # <div role="note"> y no <aside> dentro de <article> (axe: landmark-complementary-is-top-level, ronda 3)
    return MP.box(title, items).replace('<aside ', '<div role="note" ', 1).replace('</aside>', '</div>')


POSTS = {
    ING: {
        'after': [
            ('Al mejor estilo de los Cotswolds está Bibury', 'p',
             p('Bourton-on-the-Water y Bibury están en los Cotswolds, a unos 20 minutos en coche una de otra y a unas dos horas de Londres. '
               'Sin coche, lo más práctico son las ' + gyg('excursión Cotswolds desde Londres', 'excursiones de un día a los Cotswolds desde Londres')
               + ', que suelen parar en los dos.')),
            ('Si eres fan de William Shakespeare', 'p',
             p('Desde Londres se llega en tren en unas dos horas. Si quieres verlo en el día, hay '
               + gyg('Stratford-upon-Avon Oxford Cotswolds excursión desde Londres', 'excursiones que combinan Stratford, Oxford y los Cotswolds') + '.')),
            ('pueden ir a los baños romanos', 'p',
             p('Para quedaros a dormir en Bath, el ' + T3(ZBATH, 'The Z Hotel Bath', 'Bath') + ' tenía un 8,2 en Booking y salía por unos 75 € '
               'la noche cuando lo revisamos en top3hotels.com; para una noche especial, el Royal Crescent Hotel & Spa llegaba al 9,3.')),
        ],
        'more': ('Más sobre Inglaterra', [('/destinos/londres/', 'Qué ver en Londres: guía, dónde dormir y presupuesto'),
                                          ('/oxford-la-ciudad-sonada/', 'Oxford, la ciudad soñada'),
                                          ('/bienvenidos-a-liverpool/', 'Bienvenidos a Liverpool'),
                                          ('/vuelos/a/londres/', 'Vuelos baratos a Londres: precios de hoy')]),
    },
    TOG: {
        'after': [
            ('El Lago Ontario es uno de los íconos de Toronto', 'p',
             p('Desde el Harbourfront salen los ferris a las islas, unos 9 dólares canadienses ida y vuelta, y también '
               + gyg('crucero puerto Toronto islas', 'paseos en barco por el puerto') + ' de una hora si quieres ver el skyline desde el agua.')),
            ('Si hay algo que disfrutamos en unas vacaciones', 'p',
             p('A una calle del Eaton Centre, el ' + T3(PANTAGES, 'Pantages Hotel Toronto Centre', 'Toronto') + ' tenía un 8,8 en Booking y salía '
               'por unos 183 € la noche cuando lo revisamos en top3hotels.com.')),
        ],
        'more': ('Más sobre Toronto', [('/destinos/toronto/', 'Qué ver en Toronto en 4 días'),
                                       ('/toronto-una-ciudad-imperdible/', 'Toronto, una ciudad imperdible')]),
    },
    TOI: {
        'after': [
            ('Esta torre de comunicaciones es sin duda un icono', 'p',
             p('La entrada general ronda los 45-50 dólares canadienses. Con ' + gyg('CN Tower entrada', 'la entrada comprada online')
               + ' eliges hora y te ahorras la cola de la taquilla; mejor un rato antes del atardecer, para verla de día y de noche.')),
            ('Para llegar a las cataratas puedes hacerlo', 'p',
             p('Ojo: Greyhound dejó de operar en Canadá en 2021. Hoy los autobuses a Niágara son de FlixBus y Megabus, y el GO Train tarda unas dos horas. '
               'Ya allí, el ' + gyg('Niagara City Cruises barco cataratas', 'barco hasta la base de las cataratas') + ' es lo más espectacular.')),
            ('Como estamos hablando de una ciudad que esta repleta de cultura', 'p',
             p('Para dormir en el mismo Entertainment District, el ' + T3(SOHO, 'SoHo Hotel Toronto', 'Toronto') + ' tenía un 9 en Booking cuando lo '
               'revisamos en top3hotels.com (unos 339 € la noche); para gastar menos, el Pantages, junto a Yonge-Dundas, rondaba los 183 € con un 8,8.')),
        ],
        'more': ('Más sobre Toronto', [('/destinos/toronto/', 'Qué ver en Toronto en 4 días'),
                                       ('/12-planes-para-hacer-gratis-en-toronto/', '12 planes para hacer gratis en Toronto')]),
    },
    STE: {
        'after': [
            ('Al recorrer San Telmo se encuentran múltiples espacios', 'p',
             p('Para dormir cerca, en el centro, el ' + T3(TANGUERO, 'Tanguero Hotel Boutique Antique', 'Buenos Aires') + ' tenía un 9,3 en Booking '
               'y salía por unos 80 € la noche cuando lo revisamos en top3hotels.com.')),
            ('El nombre de “El Viejo Almacén” surge', 'p',
             p('Si quieres ir a un espectáculo, mira antes las ' + gyg('cena show de tango Buenos Aires San Telmo', 'cenas con show de tango')
               + '; si prefieres algo más de barrio, en <a href="/destinos/buenos-aires/">la guía de Buenos Aires</a> te contamos qué milongas dan clase a principiantes.')),
            ('Todos los domingos la Plaza Dorrego se llena', 'p',
             p('Hay ' + gyg('San Telmo tour a pie', 'recorridos a pie por San Telmo') + ', y el domingo es el mejor día para hacerlos, con la feria montada.')),
        ],
        'box_before': ('Parque Lezama', 'h2',
                       box('<b>¿Ya tienes fechas para Buenos Aires?</b> San Telmo y el centro son buenas bases para recorrer el barrio a pie.',
                           [(M.hotel_url('Buenos Aires', 'es', MP.S_BOX), '🏨 Hoteles en Buenos Aires para tus fechas', '', 'hotel', 'Buenos Aires'),
                            (M.gyg_url('Buenos Aires', 'es', MP.S_BOX), '🎟️ Visitas y excursiones en Buenos Aires', ' g', 'gyg', None)])),
        'more': ('Más sobre Buenos Aires', [('/destinos/buenos-aires/', 'Qué hacer en Buenos Aires en 4 días: qué ver y cuánto cuesta'),
                                            ('/las-cinco-plazas-de-buenos-aires-mas-bonitas/', 'Las cinco plazas más bonitas de Buenos Aires'),
                                            ('/cinco-cosas-gratis-en-buenos-aires/', 'Cinco cosas gratis que hacer en Buenos Aires'),
                                            ('/vuelos/a/buenos-aires/', 'Vuelos baratos a Buenos Aires: precios de hoy')]),
    },
    BEE: {
        'after': [
            ('Tip: Incluso hay tours en los que te llevan', 'p',
             p('Si quieres hacerlo con guía, hay ' + gyg('Bruselas tour cerveza cata', 'rutas de cerveza con cata por el centro de Bruselas')
               + ' que pasan por varias cervecerías en una tarde.')),
            (', lo podrás encontrar en un callejón', 'p',
             p('Para dormir a un paseo, en Sainte-Catherine, el ' + T3(IBIS, 'Ibis Brussels City Centre', 'Bruselas') + ' tenía un 8,1 en Booking y salía '
               'por unos 139 € la noche cuando lo revisamos en top3hotels.com.')),
        ],
        'more': ('Más sobre Bruselas', [('/destinos/bruselas/', 'Qué ver en Bruselas en 3 días'),
                                        ('/destinos/brujas/', 'Qué ver en Brujas'),
                                        ('/vuelos/a/bruselas/', 'Vuelos baratos a Bruselas: precios de hoy')]),
    },
}

FIXES = [
    (ING, '>Stranford</p>', '>Stratford-upon-Avon</p>'),
    (ING, 'se encuentra Stranford</strong> el pueblo', 'se encuentra Stratford-upon-Avon</strong>, el pueblo'),
    (ING, '<strong>Golden Hill</strong></p>', '<strong>Gold Hill (Shaftesbury)</strong></p>'),
    (ING, 'deben ir hasta Golden Hill, </strong>', 'deben ir hasta Gold Hill, en Shaftesbury, </strong>'),
    (TOG, 'Gratis los domingos desde las 11 de la mañana hasta las 18:00 horas, así es',
     'Gratis los domingos desde las 11 de la mañana hasta las 18:00 horas (dato del post original: mira horario y precio en su web antes de ir), así es'),
    (BEE, '<b>Bélgica </b>es el primer país productor de cervezas y como no serlo si se producen más de 600 tipos de diferentes',
     '<b>Bélgica </b>es uno de los países con más tradición cervecera del mundo, y se nota: se producen más de 600 tipos diferentes'),
    (BEE, 'abrierta', 'abierta'),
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
