#!/usr/bin/env python3
"""Monetización ronda 4 (1/2-dic-2026): posts antiguos de los puestos 54-60 de clics en GSC (3-30 nov).
La Habana menos turística, Maimónides (Córdoba), hamburguesas por países, Anillo Verde de Vitoria, 10 lugares para nadar
en aguas cristalinas y 28 lugares gratis en Boston. Mismo método que money_posts_r2/r3: enlaces de afiliado (Booking y
GetYourGuide por CJ) en la frase donde el lector decide o en un párrafo nuevo con datos de nuestras guías y de
top3hotels.com, caja ligera solo en posts largos, "Más sobre X", notas de datos caducados, fecha de revisión y dateModified.
Idempotente (data-m="1"). Uso: python3 _hlc/tools/money_posts_r4.py  (desde la raíz de la rama)
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import money_posts_r2 as R2  # noqa: E402

MP, M = R2.MP, R2.M
A, p, box, gyg, city_hotels, hotel_page = MP.A, MP.p, MP.box, MP.gyg, MP.city_hotels, MP.hotel_page
R2.REV = '2026-12-01T23:59:00+00:00'
S_BOX = MP.S_BOX


def T3(url, text, city):
    return A(hotel_page(url), text, 'hotel', city)


def note(txt):
    return f' <em {M.MARK}>({txt})</em>'


POSTS = {
    'lugares-menos-turisticos-de-la-habana': {
        'after': [
            ('Una visita al aire libre donde te quedarás ensimismado', 'p',
             p('Fusterlandia queda en Jaimanitas, lejos del centro, así que lo normal es ir en taxi o juntarla en la misma mañana con Finca Vigía, '
               'como proponemos en el día 4 de nuestra <a href="/destinos/la-habana/">guía de La Habana</a>. Si no quieres negociar el taxi, hay '
               + gyg('Fusterlandia Hemingway La Habana', 'excursiones que juntan Fusterlandia y la casa de Hemingway') + ' con recogida en el hotel.')),
            ('En el caso de que quieras alquilar un coche clásico', 'p',
             p('El paseo en descapotable suele durar una hora y sale del Parque Central o de la zona del Capitolio. Para no regatear en la calle, puedes ver '
               + gyg('coche clásico La Habana', 'paseos en coche clásico por La Habana') + ' con el precio cerrado antes de ir.')),
        ],
        'more': ('Más sobre La Habana', [('/destinos/la-habana/', 'Qué ver en La Habana en 4 días: ruta, barrios y presupuesto'),
                                         ('/que-ver-en-la-habana-en-3-dias/', 'Qué ver en La Habana en 3 días'),
                                         ('/que-ver-en-la-habana-10-imprescindibles/', 'Qué ver en La Habana: 10 imprescindibles'),
                                         ('/rutas-para-correr-en-la-habana/', 'Rutas para correr en La Habana')]),
    },
    'maimonides-un-ilustre-cordobes': {
        'after': [
            ('Quieras o no, tienes que visitar la estatua de Maimónides', 'p',
             p('La estatua está en la pequeña plaza de Tiberíades, en la Judería, a un par de minutos de la Sinagoga y de la calle Judíos. '
               'Si quieres que te cuenten la historia de la Córdoba judía con calma, hay ' + gyg('Judería Córdoba visita guiada', 'visitas guiadas por la Judería')
               + ' que pasan por la estatua y la Sinagoga.')),
            ('Creas o no en estas tradiciones', 'p',
             p('Para tenerlo todo a mano, lo mejor es dormir dentro del casco histórico. De los hoteles que revisamos en top3hotels.com, el '
               + T3('https://www.booking.com/hotel/es/maestre.html', 'Hotel Maestre', 'Córdoba') + ' era la opción económica mejor valorada (8,5) '
               'y el H10 Palacio Colomera, la de mejor calidad-precio (9,2), los dos a un paseo de la Judería.')),
        ],
        'more': ('Más sobre Córdoba', R2.MORE_CORDOBA + [('/que-hacer-en-cordoba-durante-el-puente-de-la-inmaculada/', 'Qué hacer en Córdoba en el puente de la Inmaculada')]),
    },
    'paises-en-los-que-se-comen-las-mejores-hamburguesas': {
        'after': [
            ('muy neoyorquino.', 'p',
             p('Si vas a Nueva York con hambre de algo más que hamburguesas, en nuestra <a href="/destinos/nueva-york/">guía de Nueva York en 5 días</a> '
               'tienes los barrios y los precios, y también hay ' + gyg('tour gastronómico Nueva York', 'tours gastronómicos por Nueva York') + ' por Greenwich Village o Chinatown.')),
        ],
        'more': ('Guías de las ciudades de este post', [('/destinos/nueva-york/', 'Qué ver en Nueva York en 5 días'),
                                                        ('/destinos/berlin/', 'Qué ver en Berlín'),
                                                        ('/destinos/tokio/', 'Qué ver en Tokio'),
                                                        ('/destinos/londres/', 'Qué ver en Londres en 4 días'),
                                                        ('/destinos/buenos-aires/', 'Qué ver en Buenos Aires'),
                                                        ('/destinos/ciudad-de-mexico/', 'Qué ver en Ciudad de México'),
                                                        ('/destinos/marrakech/', 'Qué ver en Marrakech en 3 días')]),
    },
    'vitoria-gasteiz-el-anillo-verde-itinerarios-por-la-naturaleza': {
        'after': [
            ('Es un lugar ideal para salir a pasear o a correr, este espacio consta', 'p',
             p('Si vienes a Vitoria a caminar el anillo, el norte de la ciudad te deja este tramo del Zadorra a mano. El '
               + T3('https://www.booking.com/hotel/es/boulevard-vitoria-gasteiz.html', 'Sercotel Boulevard', 'Vitoria-Gasteiz')
               + ', en Zaramaga, era la opción económica mejor valorada de Vitoria (8,5) cuando lo revisamos en top3hotels.com.')),
            ('Lo que hace algunos años era una', 'p',
             p('Para quien prefiera apartamento, el Kora Green City, un aparthotel con certificado Passivhaus, tenía un 9,1 de nota cuando lo revisamos; '
               'en nuestro post de <a href="/donde-alojarse-vitoria/">dónde alojarse en Vitoria</a> tienes las zonas comparadas.')),
            ('Así que ya sabes, una vez hayas disfrutado', 'p',
             p('Si es tu primera vez en la ciudad, una ' + gyg('Vitoria-Gasteiz visita guiada Casco Viejo', 'visita guiada por el Casco Medieval')
               + ' es la forma más rápida de entender la almendra medieval antes de salir al anillo.')),
        ],
        'more': ('Más sobre Vitoria-Gasteiz', [('/que-ver-en-vitoria/', 'Qué ver en Vitoria-Gasteiz'),
                                               ('/visitar-vitoria-un-dia/', 'Qué hacer en Vitoria-Gasteiz en un día'),
                                               ('/vitoria-ruta-murales/', 'Ruta de los murales de Vitoria'),
                                               ('/como-llegar-vitoria-primer-paso-viaje-pais-vasco/', 'Cómo llegar a Vitoria-Gasteiz')]),
    },
    '10-lugares-para-nadar-en-aguas-cristalinas': {
        'after': [
            ('Playa Blanca:</strong> El caribe', 'li',
             p('Playa Blanca está en Barú, a una hora por carretera de Cartagena de Indias; ve entre semana y temprano, antes de que lleguen las lanchas, '
               'como contamos en la <a href="/destinos/cartagena/">guía de Cartagena</a>. Si no quieres ir por tu cuenta, hay '
               + gyg('Playa Blanca Barú desde Cartagena', 'excursiones a Playa Blanca y las Islas del Rosario') + ' desde la ciudad.')),
            ('Las maldivas:</strong> Hace algunos posts', 'li',
             p('Hoy Maldivas no es solo resort: en las islas locales hay guesthouses de 50 a 120 € la noche en doble, según nuestra '
               '<a href="/destinos/maldivas/">guía de Maldivas en 7 días</a>. Puedes comparar ' + city_hotels('Maldivas', 'guesthouses y resorts en Maldivas para tus fechas') + '.')),
        ],
        'more': ('Guías para nadar en estos sitios', [('/destinos/maldivas/', 'Qué ver y hacer en Maldivas en 7 días'),
                                                      ('/destinos/cartagena/', 'Qué ver en Cartagena de Indias en 4 días'),
                                                      ('/destinos/kuala-lumpur/', 'Qué ver en Kuala Lumpur (para seguir a Borneo)'),
                                                      ('/destinos/la-habana/', 'Qué ver en La Habana'),
                                                      ('/vuelos/a/maldivas/', 'Vuelos baratos a Maldivas: precios de hoy')]),
    },
    '28-lugares-gratis-para-visitar-en-boston': {
        'after': [
            ('Se trata de un recorrido muy especial en el que hay de todo', 'p',
             p('Seguir la línea roja es gratis; si prefieres que te lo cuenten, hay ' + gyg('Freedom Trail visita guiada Boston', 'visitas guiadas por el Freedom Trail')
               + ' de unas dos horas que hacen el tramo del centro.')),
            ('Aunque técnicamente Cambridge es otra ciudad', 'p',
             p('Donde Boston no es low cost es en el hotel: en nuestra <a href="/destinos/boston/">guía de Boston</a> verás que un hotel normal no baja de 200 € '
               'la noche en temporada. Downtown y el Financial District son prácticos para el Freedom Trail; mira '
               + city_hotels('Boston', 'hoteles en Boston para tus fechas') + ' con tiempo, porque en septiembre y octubre se llenan.')),
        ],
        'more': ('Más sobre Boston', [('/destinos/boston/', 'Qué ver en Boston en 3 días: ruta y presupuesto'),
                                      ('/que-y-donde-comer-en-boston/', 'Qué y dónde comer en Boston'),
                                      ('/destinos/nueva-york/', 'Nueva York, a unas 4 horas en tren o bus')]),
    },
}

# notas de datos caducados (texto, no enlaces): (post, frase exacta tras la que va la nota, nota)
NOTES = [
    ('lugares-menos-turisticos-de-la-habana', 'PRECIO: 5 CUC',
     'precio de 2019: el CUC desapareció en 2021 y hoy se paga en pesos cubanos o en divisas; mira el precio actual antes de ir'),
    ('28-lugares-gratis-para-visitar-en-boston', 'una donación de dos dólares</strong>',
     'dato de 2016: comprueba en la web de la cervecería si el tour sigue siendo con donación'),
    ('28-lugares-gratis-para-visitar-en-boston', 'TD Banknorth Garden',
     'hoy se llama TD Garden'),
]

# Vitoria: dos líneas de la lista de WordPress decían una cosa y enlazaban otra (un "descuento de Airbnb" que llevaba a
# Booking y un "seguro de viaje" que llevaba a GetYourGuide). Se quitan: enlace engañoso, sin valor para el lector.
VITORIA_BAD = [r'<p[^>]*>(?:(?!</p>).)*?Consigue 25€ de descuento(?:(?!</p>).)*?</p>', r'<p[^>]*>(?:(?!</p>).)*?<strong>seguro de viaje</strong>(?:(?!</p>).)*?</p>']


def notes():
    n = 0
    for slug, needle, txt in NOTES:
        f = os.path.join(slug, 'index.html')
        t = open(f, encoding='utf-8').read()
        i = t.find(needle)
        if i < 0 or txt[:30] in t:
            continue
        j = i + len(needle)
        t = t[:j] + note(txt) + t[j:]
        open(f, 'w', encoding='utf-8').write(t)
        n += 1
    return n


def vitoria():
    f = 'vitoria-gasteiz-el-anillo-verde-itinerarios-por-la-naturaleza/index.html'
    t = open(f, encoding='utf-8').read()
    n = 0
    for rx in VITORIA_BAD:
        for tag in ('p', 'li'):
            t2 = re.sub(rx.replace('<p', '<' + tag).replace('</p>', '</' + tag + '>'), '', t, count=1, flags=re.S)
            if t2 != t:
                t, n = t2, n + 1
                break
    open(f, 'w', encoding='utf-8').write(t)
    return n


def after_ol(slug, needle, paras):
    """La lista de este post es un <ol>: R2.apply busca </ul> y acabaría dentro del bloque "más". Va tras el </ol>."""
    f = os.path.join(slug, 'index.html')
    t = open(f, encoding='utf-8').read()
    if M.MARK in t:
        return
    i = t.find(needle)
    j = t.find('</ol>', i) if i >= 0 else -1
    if j < 0:
        print('  sin ancla', slug, needle)
        return
    t = t[:j + 5] + ''.join(paras) + t[j + 5:]
    open(f, 'w', encoding='utf-8').write(t.replace(M.MARK, 'data-m-tmp="1"'))


if __name__ == '__main__':
    sp = POSTS['10-lugares-para-nadar-en-aguas-cristalinas']
    after_ol('10-lugares-para-nadar-en-aguas-cristalinas', 'Belo Sur Mer', [h for _n, _t, h in reversed(sp.pop('after'))])
    for s, sp in POSTS.items():
        print(s, R2.apply(s, sp))
    f = '10-lugares-para-nadar-en-aguas-cristalinas/index.html'
    t = open(f, encoding='utf-8').read()
    open(f, 'w', encoding='utf-8').write(t.replace('data-m-tmp="1"', M.MARK))
    print('notas', notes())
    print('vitoria lista', vitoria())
