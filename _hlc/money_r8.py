"""Monetización ronda 8 (2-dic-2026): guías de los puestos 106-120 de clics en GSC (3-30 nov) y sus versiones ES/EN.

Tramo (todas guías EN con 1 clic): Kyoto, La Habana (/en/destinations/havana/), Las Vegas, Ljubljana, Manila, Menorca,
Mexico City, Milan, Naples, New Delhi, Orlando, Oslo, Prague, Quito y Santiago. Las Vegas, New Delhi, Oslo y Prague ya
las hizo la ronda 7 y Nápoles la ronda 6, así que aquí van las otras 10, ES y EN: Kioto, La Habana, Liubliana, Manila,
Menorca, Ciudad de México, Milán, Orlando, Quito y Santiago de Chile.

Mismo formato que money_r3/r6/r7: WRAP (envolver una frase de la guía) y ADD (frase al final de un párrafo o punto de
lista). Hoteles: ficha concreta de _hlc/top3.json (top3hotels.com) con su nota "cuando lo revisamos". La Habana y
Menorca no tienen dest_id ni hoteles en top3.json: solo GetYourGuide. Actividades: GetYourGuide solo donde la guía dice
que conviene reservar o ir con guía. Un afiliado por párrafo como mucho (R3.wrap y R3.add lo comprueban). Idempotente.
Las anclas se escapan aquí (re.escape) y las de ADD se buscan en el texto sin etiquetas.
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
HOPINN = BK + 'jp/hop-inn-kyoto-shijo-omiya.html'
TOJI = BK + 'jp/comfort-kyoto-toji.html'
SOWAKA = BK + 'jp/sowaka-jing-du-shi.html'
ZLATA = BK + 'si/zlata-ladjica-boutique-ljubljana.html'
ATELIER = BK + 'si/atelier.html'
REDPLANET = BK + 'ph/red-planet-binondo.html'
GHYATT = BK + 'ph/grand-hyatt-manila.html'
WESTSIDE = BK + 'ph/grand-westside-paranaque-city-metro-manila2.html'
CANADA = BK + 'mx/canada.html'
CASTELLO = BK + 'it/milano-castello.html'
ICON = BK + 'us/allure-resort-orlando.html'
CHAKANA = BK + 'ec/la-chakana-boutique.html'
JWQ = BK + 'ec/jw-marriott-quito.html'
CANCILLER = BK + 'cl/tulip-inn-presidente-santiago.html'
APT = BK + 'cl/apt-apartments.html'

WRAP = {
    ('es', 'kioto'): [_w('Una ceremonia del té con explicación en inglés', 'ceremonia del té Kioto')],
    ('en', 'kyoto'): [_w('Book a tea ceremony or a calligraphy session', 'Kyoto tea ceremony')],
    ('es', 'la-habana'): [_w('Un paseo en coche clásico descapotable', 'paseo en coche clásico descapotable La Habana')],
    ('en', 'havana'): [_w('Take a ride in a convertible classic car', 'Havana classic convertible car tour')],
    ('es', 'liubliana'): [_w('Barco por el Ljubljanica', 'paseo en barco río Ljubljanica Liubliana')],
    ('en', 'ljubljana'): [_w('Wine tasting', 'Ljubljana Slovenian wine tasting')],
    ('es', 'manila'): [_w('Bici de bambú por Intramuros', 'Intramuros tour en bici de bambú Bambike')],
    ('en', 'manila'): [_w('Cycle Intramuros on a bamboo bike', 'Intramuros bamboo bike tour Bambike')],
    ('es', 'menorca'): [_w('Paseo en barco por el puerto de Maó', 'paseo en barco puerto de Mahón fondo de cristal')],
    ('en', 'menorca'): [_w('Take a boat trip along the south coast', 'Menorca south coast boat trip coves')],
    ('es', 'ciudad-de-mexico'): [_w('reserva con antelación', 'Museo Frida Kahlo Casa Azul entrada')],
    ('en', 'mexico-city'): [_w('Book tickets online days ahead', 'Frida Kahlo Museum Casa Azul tickets')],
    ('es', 'milan'): [_w('Resérvala en cuanto cierres el vuelo', 'Última Cena Leonardo entrada visita guiada')],
    ('en', 'milan'): [_w('book as soon as your flights are fixed', 'Last Supper Leonardo tickets guided tour'),
                      _w('go up to the roof', 'Duomo Milan rooftop terraces ticket')],
    ('en', 'quito'): [_w('Take a chocolate tasting', 'Quito chocolate tasting')],
    ('en', 'santiago'): [_w('Take a cooking class or market tour', 'Santiago Chile cooking class market tour')],
}

ADD = {
    ('es', 'kioto'): [
        _e('nara', 'Y la escapada clásica: Nara en el día',
           lambda: ' Si prefieres ir con guía, hay ' + _g('Nara excursión desde Kioto', 'es', 'excursiones a Nara con salida desde Kioto') + '.'),
        _e('toji', 'Estación de Kioto: lo más práctico',
           lambda: ' Al sur de la estación, junto al templo Toji, el ' + _h('toji', 'es', TOJI, 'Comfort Hotel ERA Kyoto Toji', 'Kioto')
           + ' tenía un 9,1 en Booking y salía por unos 141 € la noche cuando lo revisamos.'),
        _e('hopinn', 'Kawaramachi y Shijo: el centro vivo',
           lambda: ' Algo más al oeste, en Shijo Omiya, el ' + _h('hopinn', 'es', HOPINN, 'Hop Inn Kyoto Shijo Omiya', 'Kioto')
           + ' tenía un 8,4 y rondaba los 92 €.'),
        _e('sowaka', 'Gion y Higashiyama: lo mejor para ambiente',
           lambda: ' Si es una noche especial, el ' + _h('sowaka', 'es', SOWAKA, 'Sowaka', 'Kioto')
           + ', en una casa de té reformada de Higashiyama, era el mejor valorado que revisamos (9,7).'),
    ],
    ('en', 'kyoto'): [
        _e('nishiki', 'Browse Nishiki Market',
           lambda: ' If you want someone to explain what you are eating, there are '
           + _g('Nishiki Market food tour Kyoto', 'en', 'small-group food walks through Nishiki') + '.'),
        _e('gion', 'Gion and Hanamikoji: the old geisha quarter',
           lambda: ' For the history without the photo scrum, '
           + _g('Gion evening walking tour licensed guide', 'en', 'an evening walk with a local guide') + ' is the respectful way to do it.'),
        _e('hopinn', 'On a tight budget, hostels and capsule-style places',
           lambda: ' One step up, ' + _h('hopinn', 'en', HOPINN, 'Hop Inn Kyoto Shijo Omiya', 'Kioto')
           + ' scored 8.4 on Booking at about €92 a night when we checked; south of the station, Comfort Hotel ERA Kyoto Toji had 9.1.'),
    ],
    ('es', 'la-habana'): [
        _e('vieja', 'Plaza Vieja y Plaza de la Catedral',
           lambda: ' Si quieres que te la cuenten, hay ' + _g('La Habana Vieja visita guiada a pie', 'es', 'visitas guiadas a pie por La Habana Vieja') + '.'),
        _e('hemingway', 'Si te gusta Hemingway, hay dos paradas clásicas',
           lambda: ' Para no organizar el taxi hasta San Francisco de Paula, hay '
           + _g('Finca Vigía Hemingway tour La Habana', 'es', 'rutas de Hemingway que incluyen la Finca Vigía') + '.'),
        _e('vinales', 'Con un quinto día, la excursión a Viñales',
           lambda: ' Se puede ' + _g('Viñales excursión desde La Habana', 'es', 'contratar el día en Viñales con transporte desde La Habana')
           + ' o ir por libre en Viazul.'),
    ],
    ('en', 'havana'): [
        _e('vieja', 'Plaza Vieja and Plaza de la Catedral (Habana Vieja)',
           lambda: ' If you would rather have it explained, there are ' + _g('Old Havana walking tour', 'en', 'walking tours of Habana Vieja') + '.'),
        _e('salsa', 'Music is the real nightlife',
           lambda: ' To join in rather than watch, ' + _g('salsa class Havana', 'en', 'a salsa class') + ' early in the trip helps.'),
        _e('vinales', 'If you have an extra day, go to Viñales',
           lambda: ' You can also ' + _g('Viñales day trip from Havana', 'en', 'book Viñales as a day trip with transport')
           + ' if you would rather not sort out the bus.'),
    ],
    ('es', 'liubliana'): [
        _e('zlata', 'Centro histórico (Stari trg, Mestni trg)',
           lambda: ' Junto al río, el ' + _h('zlata', 'es', ZLATA, 'Zlata Ladjica Boutique Hotel', 'Liubliana')
           + ' tenía un 9,7 en Booking cuando lo revisamos; es de los caros.'),
        _e('atelier', 'Centro norte (Miklošičeva',
           lambda: ' En el centro, el ' + _h('atelier', 'es', ATELIER, 'Atelier Hotel', 'Liubliana')
           + ' tenía un 8,9 y salía por unos 98 € la noche.'),
        _e('postojna', 'Cuevas de Postojna y castillo de Predjama',
           lambda: ' La ' + _g('Cuevas de Postojna y castillo de Predjama entrada', 'es', 'entrada combinada se compra online')
           + ' y en verano conviene hacerlo con días.'),
    ],
    ('en', 'ljubljana'): [
        _e('zlata', 'Old Town (Stari trg, Mestni trg)',
           lambda: ' By the river, ' + _h('zlata', 'en', ZLATA, 'Zlata Ladjica Boutique Hotel', 'Liubliana')
           + ' scored 9.7 on Booking when we checked, at a price to match.'),
        _e('atelier', 'Center (around Prešeren Square',
           lambda: ' In the centre, ' + _h('atelier', 'en', ATELIER, 'Atelier Hotel', 'Liubliana')
           + ' scored 8.9 at about €98 a night when we checked.'),
        _e('postojna', 'Postojna Cave and Predjama Castle',
           lambda: ' Buy the ' + _g('Postojna Cave Predjama Castle combined ticket', 'en', 'combined ticket online') + ' in summer.'),
    ],
    ('es', 'manila'): [
        _e('redplanet', 'Intramuros y Ermita: perfecto si lo tuyo',
           lambda: ' Al otro lado del río, en Binondo, el ' + _h('redplanet', 'es', REDPLANET, 'Red Planet Manila Binondo', 'Manila')
           + ' tenía un 8,2 en Booking y salía por unos 28 € la noche cuando lo revisamos.'),
        _e('hyatt', 'BGC: la zona más limpia y moderna',
           lambda: ' Allí, el ' + _h('hyatt', 'es', GHYATT, 'Grand Hyatt Manila', 'Manila') + ' era el mejor valorado que revisamos (9,2).'),
        _e('taal', 'Tagaytay y volcán Taal',
           lambda: ' Sin coche, lo cómodo es ' + _g('Tagaytay volcán Taal excursión desde Manila', 'es', 'una excursión de día a Tagaytay y el Taal') + '.'),
        _e('buceo', 'La mejor época es de diciembre a febrero',
           lambda: ' Si después vas a bucear, en <a href="/los-mejores-escenarios-para-bucear-en-filipinas/">los mejores sitios para '
           'bucear en Filipinas</a> tienes Puerto Galera y Anilao, los más cercanos a Manila.'),
    ],
    ('en', 'manila'): [
        _e('redplanet', 'Ermita and Malate: close to Intramuros',
           lambda: ' Just across the river in Binondo, ' + _h('redplanet', 'en', REDPLANET, 'Red Planet Manila Binondo', 'Manila')
           + ' scored 8.2 on Booking at about €28 a night when we checked.'),
        _e('hyatt', 'BGC (Bonifacio Global City)',
           lambda: ' The best rated we found there was ' + _h('hyatt', 'en', GHYATT, 'Grand Hyatt Manila', 'Manila') + ', with 9.2.'),
        _e('westside', 'Pasay and Entertainment City',
           lambda: ' For a night before a flight, ' + _h('westside', 'en', WESTSIDE, 'Grand Westside Manila Bay', 'Manila')
           + ' scored 8.5 at about €65.'),
        _e('taal', 'Tagaytay and Taal Volcano',
           lambda: ' Without a car, ' + _g('Tagaytay Taal Volcano day trip from Manila', 'en', 'a day tour') + ' saves you the bus changes.'),
    ],
    ('es', 'menorca'): [
        _e('barco', 'Vuelta en barco por la costa sur',
           lambda: ' En julio y agosto conviene ' + _g('excursión en barco costa sur Menorca calas', 'es', 'reservar la salida') + ' con un par de días.'),
        _e('colom', "Illa d'en Colom y el Parque Natural",
           lambda: ' Hay ' + _g("kayak Illa d'en Colom Es Grau", 'es', 'salidas guiadas en kayak desde Es Grau') + ' si no has remado nunca.'),
    ],
    ('en', 'menorca'): [
        _e('kayak', 'Kayak or snorkel. Fornells bay',
           lambda: ' You can ' + _g('Menorca sea kayak caves tour', 'en', 'book the guided cave trips online') + '.'),
        _e('colom', "S'Albufera des Grau Natural Park",
           lambda: ' There are ' + _g("Illa d'en Colom kayak Es Grau", 'en', 'guided kayak trips from Es Grau') + ' if you have never paddled.'),
    ],
    ('es', 'ciudad-de-mexico'): [
        _e('xochi', 'Xochimilco: los canales y las trajineras',
           lambda: ' Si no tienes grupo, hay ' + _g('Xochimilco Coyoacán excursión', 'es', 'excursiones que combinan Xochimilco y Coyoacán') + '.'),
        _e('lucha', 'Una noche de lucha libre en la Arena México',
           lambda: ' Si no quieres ir por tu cuenta, hay ' + _g('lucha libre Arena México', 'es', 'salidas en grupo con la entrada incluida') + '.'),
        _e('canada', 'Cómodo para ver lo básico andando y con hostales',
           lambda: ' De los que revisamos en top3hotels.com, el ' + _h('canada', 'es', CANADA, 'Hotel Canada Central', 'Ciudad de México')
           + ', a dos calles del Zócalo, tenía un 9,3 en Booking y salía por unos 80 € la noche.'),
    ],
    ('en', 'mexico-city'): [
        _e('teo', 'Teotihuacán. Technically a day trip',
           lambda: ' Going early helps: ' + _g('Teotihuacan early morning tour from Mexico City', 'en', 'early tours from the city')
           + ' get there before the heat and the coaches.'),
        _e('lucha', 'Catch a lucha libre night at Arena México',
           lambda: ' If you would rather not go alone, there are ' + _g('lucha libre Arena Mexico tour', 'en', 'group nights with tickets included') + '.'),
        _e('canada', 'Centro Histórico: Handy for the big sights',
           lambda: ' Two blocks from the Zócalo, ' + _h('canada', 'en', CANADA, 'Hotel Canada Central', 'Ciudad de México')
           + ' scored 9.3 on Booking at about €80 a night when we checked.'),
    ],
    ('es', 'milan'): [
        _e('duomo', 'El Duomo y sus terrazas',
           lambda: ' Con ' + _g('Duomo de Milán terrazas entrada', 'es', 'la entrada a las terrazas comprada antes') + ' te ahorras la cola de la taquilla.'),
        _e('castello', 'Centro y Brera: cómodo pero caro',
           lambda: ' Entre el Castello y Brera, el ' + _h('castello', 'es', CASTELLO, 'Hotel Milano Castello', 'Milán')
           + ' tenía un 9,3 en Booking cuando lo revisamos.'),
        _e('como', 'Tres días es lo ideal',
           lambda: ' Para el lago de Como hay ' + _g('lago de Como excursión desde Milán', 'es', 'excursiones de día desde Milán')
           + ', aunque en tren por libre también se hace bien.'),
    ],
    ('en', 'milan'): [
        _e('castello', 'Brera: the prettiest area',
           lambda: ' Between the Castello and Brera, ' + _h('castello', 'en', CASTELLO, 'Hotel Milano Castello', 'Milán')
           + ' scored 9.3 on Booking when we checked.'),
        _e('como', 'Take a day trip to Lake Como',
           lambda: ' If you want the boat and the villas sorted for you, there are ' + _g('Lake Como day trip from Milan', 'en', 'day trips from Milan') + '.'),
    ],
    ('es', 'orlando'): [
        _e('ksc', 'Está a una hora en coche, pero lo incluimos aquí',
           lambda: ' Sin coche, hay ' + _g('Kennedy Space Center excursión desde Orlando con transporte', 'es', 'excursiones desde Orlando con transporte y entrada') + '.'),
        _e('universal', 'Para muchos, el mejor parque de Orlando para adultos',
           lambda: ' Las ' + _g('Universal Orlando entradas', 'es', 'entradas de Universal') + ' salen más baratas por día cuantos más días compras.'),
        _e('icon', 'La zona más práctica si no te importa la estética',
           lambda: ' Aquí, el ' + _h('icon', 'es', ICON, 'Holiday Inn Orlando International Dr-ICON', 'Orlando')
           + ' tenía un 8,7 en Booking y salía por unos 93 € la noche cuando lo revisamos.'),
    ],
    ('en', 'orlando'): [
        _e('ksc', 'Technically an hour east, but too good to leave off',
           lambda: ' Without a car, ' + _g('Kennedy Space Center tour from Orlando with transport', 'en', 'tours from Orlando with transport and entry') + ' are the easy option.'),
        _e('universal', 'These two parks sit side by side',
           lambda: ' ' + _g('Universal Orlando tickets', 'en', 'Universal tickets') + ' get cheaper per day the more days you buy.'),
        _e('icon', 'International Drive: central between both resorts',
           lambda: ' On I-Drive, ' + _h('icon', 'en', ICON, 'Holiday Inn Orlando International Dr-ICON', 'Orlando')
           + ' scored 8.7 on Booking at about €93 a night when we checked.'),
        _e('kayak', 'Kayak a spring run',
           lambda: ' If it is your first time, ' + _g('Wekiva River kayak tour Orlando', 'en', 'a guided kayak trip') + ' handles the rental and the shuttle.'),
    ],
    ('es', 'quito'): [
        _e('mitad', 'El monumento a la línea ecuatorial',
           lambda: ' Hay ' + _g('Mitad del Mundo Museo Intiñán excursión desde Quito', 'es', 'excursiones que juntan el monumento y el Museo Intiñán') + '.'),
        _e('chakana', 'Centro Histórico: ideal para estancias cortas',
           lambda: ' De los que revisamos en top3hotels.com, el ' + _h('chakana', 'es', CHAKANA, 'Chakana Hotel Boutique Centro', 'Quito')
           + ' tenía un 9,3 en Booking y salía por unos 48 € la noche.'),
        _e('jw', 'La Mariscal: la zona mochilera',
           lambda: ' En el borde de La Mariscal, en la avenida Orellana, el ' + _h('jw', 'es', JWQ, 'JW Marriott Quito', 'Quito')
           + ' tenía un 9,3.'),
        _e('otavalo', 'Otavalo: el mercado indígena',
           lambda: ' Si no quieres depender del bus, hay ' + _g('Otavalo excursión desde Quito', 'es', 'excursiones de día a Otavalo') + '.'),
    ],
    ('en', 'quito'): [
        _e('mitad', 'The equator monument sits about 25 km north',
           lambda: ' There are ' + _g('Mitad del Mundo Intiñan tour from Quito', 'en', 'half-day tours that cover both') + '.'),
        _e('chakana', 'Centro Histórico (Old Town): Best for first-timers',
           lambda: ' In the Old Town, ' + _h('chakana', 'en', CHAKANA, 'Chakana Hotel Boutique Centro', 'Quito')
           + ' scored 9.3 on Booking at about €48 a night when we checked.'),
        _e('jw', 'La Mariscal: Best for budget backpackers',
           lambda: ' On its edge, on Avenida Orellana, ' + _h('jw', 'en', JWQ, 'JW Marriott Quito', 'Quito') + ' scored 9.3.'),
        _e('otavalo', 'Otavalo: about 2 hours north by bus',
           lambda: ' To skip the bus, ' + _g('Otavalo day trip from Quito', 'en', 'book a day tour') + '.'),
    ],
    ('es', 'santiago-de-chile'): [
        _e('vina', 'Visitar una viña sin salir de la ciudad',
           lambda: ' Si quieres ver varias en un día, hay ' + _g('tour viñas Valle del Maipo desde Santiago', 'es', 'tours por las viñas del Maipo') + ' con transporte.'),
        _e('canciller', 'Providencia: residencial, seguro',
           lambda: ' Aquí, el ' + _h('canciller', 'es', CANCILLER, 'Hotel Canciller', 'Santiago de Chile')
           + ' tenía un 8,2 en Booking y salía por unos 60 € la noche cuando lo revisamos.'),
        _e('apt', 'Las Condes y Vitacura: zona financiera',
           lambda: ' Si buscas apartamento, el ' + _h('apt', 'es', APT, 'APT Serviced Apartments', 'Santiago de Chile')
           + ' tenía un 9,2 por unos 66 €.'),
        _e('valpo', 'Valparaíso: la mejor escapada',
           lambda: ' También hay ' + _g('Valparaíso Viña del Mar excursión desde Santiago', 'es', 'excursiones de día a Valparaíso y Viña del Mar') + '.'),
    ],
    ('en', 'santiago'): [
        _e('canciller', 'Providencia: leafy, safe',
           lambda: ' There, ' + _h('canciller', 'en', CANCILLER, 'Hotel Canciller', 'Santiago de Chile')
           + ' scored 8.2 on Booking at about €60 a night when we checked.'),
        _e('apt', 'Las Condes / El Golf',
           lambda: ' For an apartment, ' + _h('apt', 'en', APT, 'APT Serviced Apartments', 'Santiago de Chile') + ' had 9.2 at about €66.'),
        _e('maipo', 'The Maipo Valley is reachable by metro',
           lambda: ' If you would rather not juggle metro and taxis, ' + _g('Maipo Valley wine tour from Santiago', 'en', 'small-group Maipo wine tours') + ' include transport.'),
        _e('cajon', 'The Cajón del Maipo is a mountain canyon',
           lambda: ' Without a car, ' + _g('Cajón del Maipo Embalse El Yeso tour', 'en', 'a day tour') + ' is the easy way in.'),
    ],
}

PAGE = {}

# Para que R3.wrap / R3.add (que ya llama money.guide al regenerar) encuentren las entradas de esta ronda
R3.WRAP.update({k: R3.WRAP.get(k, []) + [e for e in v if e not in R3.WRAP.get(k, [])] for k, v in WRAP.items()})
R3.ADD.update({k: R3.ADD.get(k, []) + [e for e in v if e[0] not in [x[0] for x in R3.ADD.get(k, [])]] for k, v in ADD.items()})

GUIDES = [('destinos/kioto', 'Kioto', 'es', None, 'kioto'), ('en/destinations/kyoto', 'Kyoto', 'en', 'Kioto', 'kyoto'),
          ('destinos/la-habana', 'La Habana', 'es', None, 'la-habana'), ('en/destinations/havana', 'Havana', 'en', 'La Habana', 'havana'),
          ('destinos/liubliana', 'Liubliana', 'es', None, 'liubliana'), ('en/destinations/ljubljana', 'Ljubljana', 'en', 'Liubliana', 'ljubljana'),
          ('destinos/manila', 'Manila', 'es', None, 'manila'), ('en/destinations/manila', 'Manila', 'en', 'Manila', 'manila'),
          ('destinos/menorca', 'Menorca', 'es', None, 'menorca'), ('en/destinations/menorca', 'Menorca', 'en', 'Menorca', 'menorca'),
          ('destinos/ciudad-de-mexico', 'Ciudad de México', 'es', None, 'ciudad-de-mexico'),
          ('en/destinations/mexico-city', 'Mexico City', 'en', 'Ciudad de México', 'mexico-city'),
          ('destinos/milan', 'Milán', 'es', None, 'milan'), ('en/destinations/milan', 'Milan', 'en', 'Milán', 'milan'),
          ('destinos/orlando', 'Orlando', 'es', None, 'orlando'), ('en/destinations/orlando', 'Orlando', 'en', 'Orlando', 'orlando'),
          ('destinos/quito', 'Quito', 'es', None, 'quito'), ('en/destinations/quito', 'Quito', 'en', 'Quito', 'quito'),
          ('destinos/santiago-de-chile', 'Santiago de Chile', 'es', None, 'santiago-de-chile'),
          ('en/destinations/santiago', 'Santiago', 'en', 'Santiago de Chile', 'santiago')]


def apply(page, lang, slug):
    return R3.apply(page, lang, slug)
