"""Monetización ronda 9 (2-dic-2026): guías de los puestos 121-135 de clics en GSC (4 nov-1 dic) y sus versiones ES/EN.

Tramo: post de parques de Valladolid (121), /vuelos/desde/lisboa/ (122), Milan EN (123, ya en r8), Bucharest EN (124),
Bari and Puglia EN (125), /en/flights/to/cyprus/ (126), /page/131/ (127), /vuelos/santiago-de-compostela-brujas/ (128),
/chollos/desde/espana/sevilla/ (129), Athens EN (130), Hamburg EN (131, ya en r3), Cadiz EN (132), Kathmandu EN (133),
Quito EN (134, ya en r8) y /chollos/desde/espana/valencia/ (135). Los hubs y listados ya tienen sus bloques de hotel
(money_r4, money_desde_r6). Aquí van las guías de Bucarest, Bari y Puglia, Atenas, Cádiz y Katmandú, ES y EN.

Mismo formato que money_r3/r6/r7/r8: WRAP (envolver una frase de la guía) y ADD (frase al final de un párrafo o punto de
lista). Hoteles: ficha concreta de _hlc/top3.json (top3hotels.com) con su nota y precio "cuando lo revisamos"; Bari,
Cádiz y Katmandú no tienen dest_id en booking_dest.json. Actividades: GetYourGuide solo donde la guía ya habla de
reservar, ir con guía, una clase o una excursión. Un afiliado por párrafo como mucho (R3.wrap y R3.add lo comprueban).
Enlaces internos de las guías ES a sus posts antiguos indexados (Rumanía, Atenas, Nepal). Idempotente.
"""
import re

import money as M
import money_r3 as R3

_h = R3._h
BK = 'https://www.booking.com/hotel/'


def _g(q, lang, text):
    return M.link(M.gyg_url(q, lang), text, 'gyg')


def _e(key, anchor, make):
    return (key, re.escape(anchor), make)


def _w(anchor, q):
    return (re.escape(anchor), 'gyg', q)


# Hoteles de _hlc/top3.json (nota de Booking y precio por noche cuando se revisaron)
RHUM = BK + 'ro/old-town-courtyard-by-rh-reserve.html'      # 8,1 · 49 € · casco viejo
CORINTHIA = BK + 'ro/corinthia-bucharest.html'              # 9,7 · 399 € · Sector 5, junto a Cișmigiu
ADRIA = BK + 'it/adria-bari.html'                           # 8,7 · 123 € · centro de Bari
EVRIPIDES = BK + 'gr/evripides.html'                        # 9,0 · 78 € · centro (Psyrri)
CONVENTO = BK + 'es/boutique-convento-ca-diz.html'          # 9,0 · 132 € · casco antiguo
CALETAQE = BK + 'es/la-caleta-qe-hotels.html'               # 8,7 · 64 € · casco antiguo
YAMBU = BK + 'np/yambu.html'                                # 9,0 · 19 € · Thamel

RUMANIA = '/la-misteriosa-rumania/'
ATENAS5 = '/5-lugares-historicos-imperdibles-en-atenas/'
NEPAL = '/nepal-mas-alla-del-monte-everest/'

WRAP = {
    ('es', 'bucarest'): [_w('hay que reservar con antelación', 'Palacio del Parlamento Bucarest visita guiada entrada')],
    ('en', 'bucharest'): [_w('Book ahead, especially in summer', 'Palace of the Parliament Bucharest guided tour ticket')],
    ('es', 'bari'): [_w('muchas hacen catas por 15-25 €', 'cata de aceite masseria Puglia')],
    ('en', 'bari-and-puglia'): [_w('Several cooking schools in Bari and the Valle d\'Itria', 'Bari orecchiette pasta making class'),
                                _w('Tastings near Ostuni and Fasano', 'Puglia olive oil tasting masseria')],
    ('en', 'athens'): [_w('Book your ticket online', 'Acropolis ticket guided tour'),
                       _w('Do a food walk around the Central Market', 'Athens food tour Central Market')],
    ('en', 'cadiz'): [_w('Lessons cost about €30-40', 'Cadiz surf lesson')],
    ('es', 'katmandu'): [_w('Hay varias en Thamel', 'clase de cocina momos Katmandú')],
    ('en', 'kathmandu'): [_w('Several in Thamel and Patan run 2-3 hours', 'Kathmandu momo cooking class')],
}

ADD = {
    ('es', 'bucarest'): [
        _e('bran', 'Y si dispones de un día extra, haz una escapada a Brașov',
           lambda: ' Si prefieres no depender del tren, hay ' + _g('castillo de Bran y Brașov excursión desde Bucarest', 'es',
                                                                  'excursiones de un día a Bran y Brașov desde Bucarest')
           + '. Y en <a href="' + RUMANIA + '">La misteriosa Rumanía</a> tienes más sobre Brașov y Transilvania.'),
        _e('rhum', 'Centrul Vechi: lo más cómodo para moverse a pie',
           lambda: ' Dentro del casco viejo, el ' + _h('rhum', 'es', RHUM, 'RHUM B07 Old Town Courtyard', 'Bucarest')
           + ' tenía un 8,1 en Booking y salía por unos 49 € la noche cuando lo revisamos.'),
        _e('corinthia', 'Cișmigiu y Universitate: ambiente local',
           lambda: ' Para una noche especial, junto a Cișmigiu está el '
           + _h('corinthia', 'es', CORINTHIA, 'Corinthia Grand Hotel du Boulevard', 'Bucarest')
           + ', el mejor valorado que revisamos (9,7), aunque pasa de los 390 € la noche.'),
    ],
    ('en', 'bucharest'): [
        _e('sinaia', 'Day trip to Sinaia and Peleș Castle',
           lambda: ' If you would rather not juggle trains, ' + _g('Peles Castle and Bran Castle day trip from Bucharest', 'en',
                                                                 'small-group day trips to Peleș and Bran') + ' leave from the centre.'),
        _e('rhum', 'Old Town (Lipscani). Best for first-timers',
           lambda: ' Inside the Old Town, ' + _h('rhum', 'en', RHUM, 'RHUM B07 Old Town Courtyard', 'Bucarest')
           + ' scored 8.1 on Booking at about €49 a night when we checked.'),
        _e('corinthia', 'Calea Victoriei and Universitate. A good compromise',
           lambda: ' For a splurge by Cișmigiu Gardens, ' + _h('corinthia', 'en', CORINTHIA, 'Corinthia Grand Hotel du Boulevard', 'Bucarest')
           + ' was the best-rated hotel we checked (9.7), at around €400 a night.'),
    ],
    ('es', 'bari'): [
        _e('adria', 'Murattiano (Bari): el centro moderno',
           lambda: ' A dos calles de la estación, el ' + _h('adria', 'es', ADRIA, 'Hotel Adria', 'Bari')
           + ' tenía un 8,7 en Booking cuando lo revisamos; el Hotel Moderno, también en el Murattiano, llegaba al 9,3.'),
        _e('alb', 'El pueblo de los trulli, casas cónicas de piedra seca',
           lambda: ' Si no quieres depender de los horarios de Ferrovie del Sud Est, hay '
           + _g('Alberobello excursión desde Bari', 'es', 'excursiones de un día a Alberobello desde Bari') + '.'),
        _e('polig', 'El pueblo colgado sobre acantilados',
           lambda: ' Desde el puerto salen ' + _g('paseo en barco cuevas Polignano a Mare', 'es', 'paseos en barco por las cuevas del acantilado')
           + ', la mejor forma de ver el pueblo desde abajo.'),
    ],
    ('en', 'bari-and-puglia'): [
        _e('adria', 'Murat (Bari): the grid of streets around Via Sparano',
           lambda: ' Two streets from the station, ' + _h('adria', 'en', ADRIA, 'Hotel Adria', 'Bari')
           + ' scored 8.7 on Booking when we checked; Hotel Moderno, also in Murat, had 9.3.'),
        _e('alb', 'Alberobello is the town of trulli',
           lambda: ' If the Sud Est timetable puts you off, ' + _g('Alberobello day trip from Bari', 'en', 'day trips from Bari')
           + ' include transport.'),
        _e('polig', 'Polignano is a small town built on limestone cliffs',
           lambda: ' Boats leave from the harbour for ' + _g('Polignano a Mare boat tour sea caves', 'en', 'trips along the cliffs and sea caves')
           + ', the best view of the town.'),
    ],
    ('es', 'atenas'): [
        _e('acro', 'La Acrópolis y el Partenón. Es obligatoria',
           lambda: ' Si quieres que te expliquen lo que ves, hay ' + _g('Acrópolis visita guiada en español entrada', 'es',
                                                                       'visitas guiadas a la Acrópolis en español') + '.'),
        _e('agora', 'Ágora antigua. Mucha gente se la salta',
           lambda: ' La historia de cada yacimiento la contamos en <a href="' + ATENAS5 + '">5 lugares históricos imperdibles en Atenas</a>.'),
        _e('sunion', 'Con un día extra, hay dos escapadas fáciles',
           lambda: ' Si no te apetece el autobús, hay ' + _g('cabo Sunión atardecer excursión desde Atenas', 'es',
                                                            'excursiones al cabo Sunión al atardecer con transporte') + '.'),
        _e('egina', 'Tres días es lo razonable. Con dos vas con prisa',
           lambda: ' Para ver varias islas en un día, hay ' + _g('crucero Egina Poros Hidra desde Atenas', 'es',
                                                                 'cruceros de un día por Egina, Poros e Hidra desde El Pireo') + '.'),
        _e('evrip', 'Psyrri y Thissio: ambiente nocturno',
           lambda: ' En Psyrri, el ' + _h('evrip', 'es', EVRIPIDES, 'Evripides Hotel', 'Atenas')
           + ' tenía un 9 en Booking y salía por unos 78 € la noche cuando lo revisamos.'),
    ],
    ('en', 'athens'): [
        _e('delphi', "Two days works if you're rushing",
           lambda: ' Delphi is a long way by bus, so ' + _g('Delphi day trip from Athens', 'en', 'a guided day trip with transport')
           + ' saves a lot of hassle.'),
        _e('evrip', 'Psyrri: For people who want nightlife',
           lambda: ' On the edge of Psyrri, ' + _h('evrip', 'en', EVRIPIDES, 'Evripides Hotel', 'Atenas')
           + ' scored 9 on Booking at about €78 a night when we checked.'),
    ],
    ('es', 'cadiz'): [
        _e('convento', 'Casco antiguo (Mina, San Antonio, Catedral)',
           lambda: ' Dentro del casco, el ' + _h('convento', 'es', CONVENTO, 'Hotel Boutique Convento Cádiz', 'Cádiz')
           + ' tenía un 9 en Booking y salía por unos 132 € la noche cuando lo revisamos.'),
        _e('caletaqe', 'Nuestro consejo: si no vas en coche, duerme en el casco antiguo',
           lambda: ' Para gastar menos, el ' + _h('caletaqe', 'es', CALETAQE, 'La Caleta QE Hotels', 'Cádiz')
           + ' tenía un 8,7 por unos 64 €; si es una escapada especial, el Áurea Casa Palacio Sagasta llegaba al 9,3.'),
        _e('jerez', 'Jerez de la Frontera: tren de Cercanías',
           lambda: ' Para entrar en una bodega, hay ' + _g('visita bodega Jerez de la Frontera cata', 'es', 'visitas con cata en las bodegas de Jerez') + '.'),
    ],
    ('en', 'cadiz'): [
        _e('convento', 'Old town (Casco Antiguo, around San Francisco and Plaza de Mina)',
           lambda: ' In the old town, ' + _h('convento', 'en', CONVENTO, 'Hotel Boutique Convento Cádiz', 'Cádiz')
           + ' scored 9 on Booking at about €132 a night when we checked.'),
        _e('caletaqe', 'Our tip: book anything in the old town early',
           lambda: ' On a budget, ' + _h('caletaqe', 'en', CALETAQE, 'La Caleta QE Hotels', 'Cádiz')
           + ' had 8.7 at about €64; for a treat, Áurea Casa Palacio Sagasta had 9.3.'),
        _e('puerto', 'El Puerto de Santa María: 30 minutes by catamaran',
           lambda: ' You can ' + _g('bodega tour El Puerto de Santa María sherry tasting', 'en', 'book a bodega visit with tasting') + ' before you cross.'),
    ],
    ('es', 'katmandu'): [
        _e('everest', 'Volar sobre el Everest',
           lambda: ' Si te decides, ' + _g('vuelo panorámico Everest desde Katmandú', 'es', 'resérvalo para uno de los primeros días')
           + ': si lo cancelan, te queda margen para repetir.'),
        _e('yambu', 'Thamel: para primer viaje, mochileros',
           lambda: ' En Thamel, el ' + _h('yambu', 'es', YAMBU, 'Hotel Yambu Kathmandu', 'Katmandú')
           + ' tenía un 9 en Booking y salía por unos 19 € la noche cuando lo revisamos; el Kathmandu Eco Hotel, al lado, también tenía un 9.'),
        _e('bhakta', 'Bhaktapur: 40-60 minutos en taxi',
           lambda: ' Si prefieres ir con guía titulado y transporte, hay ' + _g('Bhaktapur Patan excursión guiada desde Katmandú', 'es',
                                                                              'excursiones de un día a Bhaktapur y Patan') + '.'),
        _e('nepal', 'Nagarkot: mirador del Himalaya',
           lambda: ' Si vas a seguir hacia Pokhara o Chitwan, en <a href="' + NEPAL + '">Nepal, más allá del Everest</a> tienes ideas para el resto del país.'),
    ],
    ('en', 'kathmandu'): [
        _e('everest', 'Take a mountain flight',
           lambda: ' If you go for it, ' + _g('Everest mountain flight Kathmandu', 'en', 'book it for early in your trip')
           + ', so a cloudy cancellation leaves you days to rebook.'),
        _e('yambu', 'Thamel: the backpacker district',
           lambda: ' In Thamel, ' + _h('yambu', 'en', YAMBU, 'Hotel Yambu Kathmandu', 'Katmandú')
           + ' scored 9 on Booking at about €19 a night when we checked; Kathmandu Eco Hotel nearby also had 9.'),
        _e('bhakta', 'Bhaktapur and Changu Narayan: 30-45 minutes',
           lambda: ' With a licensed guide and transport, ' + _g('Bhaktapur Changu Narayan day tour from Kathmandu', 'en', 'a day tour')
           + ' covers both.'),
    ],
}

PAGE = {}

# Para que R3.wrap / R3.add (que ya llama money.guide al regenerar) encuentren las entradas de esta ronda
R3.WRAP.update({k: R3.WRAP.get(k, []) + [e for e in v if e not in R3.WRAP.get(k, [])] for k, v in WRAP.items()})
R3.ADD.update({k: R3.ADD.get(k, []) + [e for e in v if e[0] not in [x[0] for x in R3.ADD.get(k, [])]] for k, v in ADD.items()})

GUIDES = [('destinos/bucarest', 'Bucarest', 'es', None, 'bucarest'), ('en/destinations/bucharest', 'Bucharest', 'en', 'Bucarest', 'bucharest'),
          ('destinos/bari', 'Bari y Puglia', 'es', None, 'bari'),
          ('en/destinations/bari-and-puglia', 'Bari and Puglia', 'en', 'Bari', 'bari-and-puglia'),
          ('destinos/atenas', 'Atenas', 'es', None, 'atenas'), ('en/destinations/athens', 'Athens', 'en', 'Atenas', 'athens'),
          ('destinos/cadiz', 'Cádiz', 'es', None, 'cadiz'), ('en/destinations/cadiz', 'Cadiz', 'en', 'Cádiz', 'cadiz'),
          ('destinos/katmandu', 'Katmandú', 'es', None, 'katmandu'),
          ('en/destinations/kathmandu', 'Kathmandu', 'en', 'Katmandú', 'kathmandu')]


def apply(page, lang, slug):
    return R3.apply(page, lang, slug)
