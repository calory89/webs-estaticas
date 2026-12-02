"""Monetización ronda 7 (2-dic-2026): guías de los destinos de los puestos 91-105 de clics en GSC (4 nov-1 dic).

Tramo: ruta Sevilla-Múnich (91.º), Edimburgo (92.º), Las Vegas EN (93.º), Prague EN (94.º), hub EN desde Múnich (95.º),
hub desde Bilbao (96.º), hub EN a Estambul (97.º), ruta EN Dublín-Bali (98.º), Bologna EN (99.º), Wroclaw EN (100.º,
ya hecha en la ronda 3), ruta Bilbao-Ámsterdam (101.º), Oslo EN (102.º), Warsaw EN (103.º, ya hecha en la ronda 2),
New Delhi EN (104.º) y Gdansk EN (105.º). Hubs y rutas ya llevan hotel con dest_id, top3hotels, GetYourGuide y traslado
(rondas 1-4), así que aquí se trabajan las guías de sus destinos, ES y EN: Múnich, Edimburgo, Las Vegas, Praga, Bilbao,
Estambul, Bali, Bolonia, Ámsterdam, Oslo, Nueva Delhi y Gdansk.

Mismo formato que money_r3/r5/r6: WRAP (envolver una frase de la guía) y ADD (frase al final de un párrafo o punto de
lista). Hoteles: ficha concreta de _hlc/top3.json (top3hotels.com) con su nota "cuando lo revisamos", o búsqueda de
Booking con dest_id cuando la guía recomienda un barrio. Actividades: GetYourGuide solo donde la guía dice que conviene
reservar o ir con guía. Un afiliado por párrafo como mucho (R3.wrap y R3.add lo comprueban). Idempotente.
Las anclas de ADD se buscan en el texto sin etiquetas y se escapan aquí (re.escape).
"""
import re

import money as M
import money_r3 as R3

_h = R3._h
BK = 'https://www.booking.com/hotel/'


def _g(q, lang, text):
    return M.link(M.gyg_url(q, lang), text, 'gyg')


def _b(city, lang, text):
    return M.link(M.hotel_url(city, lang), text, 'hotel', city)


def _e(key, anchor, make):
    return (key, re.escape(anchor), make)


WRAP = {
    ('es', 'bilbao'): [(r'compra online y entra a primera hora', 'gyg', 'Museo Guggenheim Bilbao entrada')],
    ('en', 'bilbao'): [(r'book a morning slot', 'gyg', 'Guggenheim Museum Bilbao ticket'),
                       (r'pintxo classes', 'gyg', 'Bilbao pintxo cooking class')],
    ('en', 'las-vegas'): [(r'Book ahead, as slots sell out', 'gyg', 'Neon Museum Las Vegas tickets')],
    ('en', 'new-delhi'): [(r'A guided walk', 'gyg', 'Old Delhi food walk Chandni Chowk')],
}

ADD = {
    ('es', 'munich'): [
        _e('dachau', 'Memorial del campo de concentración de Dachau',
           lambda: ' Si prefieres que alguien te dé el contexto, hay ' + _g('Dachau memorial visita guiada desde Múnich', 'es',
                                                                         'visitas guiadas al memorial con salida desde Múnich') + '.'),
        _e('harrys', 'Alrededor de la estación central (Hauptbahnhof)',
           lambda: ' Si no te importa coger el metro, en Moosach el ' + _h('harrys', 'es', BK + 'de/harrys-home-munchen.html',
                                                                          "harry's home München", 'Múnich')
           + ' tenía un 8,6 en Booking cuando lo revisamos.'),
    ],
    ('en', 'munich'): [
        _e('dachau', 'Dachau Memorial Site. A sober half-day trip',
           lambda: " If you'd rather have someone explain it, there are " + _g('Dachau Memorial guided tour from Munich', 'en',
                                                                             'guided visits from Munich') + '.'),
        _e('maximilian', 'Altstadt. Walkable and expensive.',
           lambda: ' In the old town itself, ' + _h('maximilian', 'en', BK + 'de/maximilian-munich.html',
                                                    'MAXIMILIAN Munich Apartments & Hotel', 'Múnich')
           + ' scored 8.9 on Booking when we checked.'),
    ],
    ('es', 'praga'): [
        _e('castillo', 'Castillo de Praga. Más que un castillo',
           lambda: ' Si quieres entender lo que ves, hay ' + _g('Castillo de Praga visita guiada en español', 'es',
                                                                'visitas guiadas en español por el recinto') + '.'),
        _e('pubs', 'haz una ruta por pubs checos',
           lambda: ' Si no sabes por dónde empezar, hay ' + _g('ruta de cerveza checa Praga', 'es',
                                                               'rutas de cervecerías con un guía de la ciudad') + '.'),
        _e('royalpost', 'Malá Strana: tranquilo y bonito',
           lambda: ' Allí, el ' + _h('royalpost', 'es', BK + 'cz/old-royal-post-apartments.html', 'Old Royal Post Boutique Hotel', 'Praga')
           + ' tenía un 9,6 en Booking y salía por unos 82 € la noche cuando lo revisamos.'),
        _e('vinohrady', 'Vinohrady: residencial, con parques',
           lambda: ' Para ver qué queda libre, mira ' + _b('Praga', 'es', 'hoteles en Praga para tus fechas')
           + ' y busca por Praga 2, que es Vinohrady.'),
    ],
    ('en', 'prague'): [
        _e('castle', 'Prague Castle and St Vitus Cathedral',
           lambda: ' To make sense of the complex, ' + _g('Prague Castle guided tour', 'en', 'a guided tour of the castle') + ' helps.'),
        _e('concert', 'Catch a classical concert at the Municipal House',
           lambda: ' Seats for ' + _g('Prague classical concert Municipal House Rudolfinum', 'en', 'evening concerts in both halls')
           + ' can be booked online.'),
        _e('royalpost', 'Malá Strana: Quiet and beautiful',
           lambda: ' There, ' + _h('royalpost', 'en', BK + 'cz/old-royal-post-apartments.html', 'Old Royal Post Boutique Hotel', 'Praga')
           + ' scored 9.6 on Booking at about €82 a night when we checked.'),
        _e('vinohrady', 'Vinohrady: Leafy, residential',
           lambda: ' To compare what is free, see ' + _b('Praga', 'en', 'Prague hotels for your dates') + ' and look for Prague 2.'),
    ],
    ('es', 'las-vegas'): [
        _e('neon', 'The Neon Museum. Es un cementerio',
           lambda: ' Si te interesa la historia de cada cartel, hay ' + _g('Neon Museum Las Vegas visita guiada', 'es',
                                                                            'visitas guiadas al anochecer') + '.'),
        _e('show', 'Si te apetece un espectáculo',
           lambda: ' Las entradas de ' + _g('Cirque du Soleil Las Vegas entradas', 'es', 'los espectáculos del Cirque du Soleil')
           + ' se pueden comprar online antes de ir.'),
        _e('carriage', 'Strip centro (Bellagio, Caesars',
           lambda: ' Sin casino y detrás del Cosmopolitan, ' + _h('carriage', 'es', BK + 'us/the-carriage-house.html', 'The Carriage House', 'Las Vegas')
           + ' tenía un 9,0 en Booking y salía por unos 83 € la noche cuando lo revisamos.'),
        _e('stripsur', 'Strip sur (Luxor, Excalibur',
           lambda: ' Para comparar, mira ' + _b('Las Vegas', 'es', 'qué cuestan esas noches los hoteles del Strip')
           + ' y suma la resort fee al precio final.'),
    ],
    ('en', 'las-vegas'): [
        _e('redrock', 'About 30 minutes west of the Strip, a scenic loop',
           lambda: ' Without a car, ' + _g('Red Rock Canyon tour from Las Vegas', 'en', 'small-group Red Rock tours')
           + ' usually pick up on the Strip.'),
        _e('carriage', 'The most convenient base for first-timers',
           lambda: ' Behind the Cosmopolitan and without a casino, ' + _h('carriage', 'en', BK + 'us/the-carriage-house.html',
                                                                           'The Carriage House', 'Las Vegas')
           + ' scored 9.0 on Booking at about €83 a night when we checked.'),
    ],
    ('es', 'edimburgo'): [
        _e('castillo', 'Castillo de Edimburgo: es el sitio obvio',
           lambda: ' Compra ' + _g('Castillo de Edimburgo entrada', 'es', 'la entrada con hora') + ' y ve en la primera franja.'),
        _e('highlands', 'Si te sobra un día, hay excursiones fáciles en tren',
           lambda: ' Si eliges las Highlands, compara ' + _g('excursión Highlands lago Ness desde Edimburgo', 'es',
                                                             'las excursiones al lago Ness y Glencoe') + ' por horas de autobús, no solo por precio.'),
        _e('ibis', 'New Town: elegante y más tranquilo',
           lambda: ' En St Andrew Square, el ' + _h('ibis', 'es', BK + 'gb/ibis-edinburgh-centre-st-andrew-square.html',
                                                    'ibis Styles Edinburgh St Andrew Square', 'Edimburgo')
           + ' tenía un 8,8 en Booking cuando lo revisamos.'),
    ],
    ('en', 'edinburgh'): [
        _e('castle', 'It sits on an extinct volcano',
           lambda: ' Book ' + _g('Edinburgh Castle tickets', 'en', 'a timed entry') + ' for the first slot of the day.'),
        _e('highlands', 'Take a day trip to St Andrews, Stirling',
           lambda: ' For the Highlands, ' + _g('Loch Ness Glencoe Highlands day tour from Edinburgh', 'en', 'Loch Ness and Glencoe coach tours')
           + ' make a long but easy day.'),
        _e('britannia', 'Visit the Royal Yacht Britannia in Leith',
           lambda: ' ' + _g('Royal Yacht Britannia tickets', 'en', 'Tickets are cheaper bought ahead') + ' in summer.'),
        _e('ibis', 'The Georgian streets are elegant, calm and central',
           lambda: ' On St Andrew Square, ' + _h('ibis', 'en', BK + 'gb/ibis-edinburgh-centre-st-andrew-square.html',
                                                 'ibis Styles Edinburgh St Andrew Square', 'Edimburgo')
           + ' scored 8.8 on Booking when we checked.'),
    ],
    ('es', 'bilbao'): [
        _e('tayko', 'Casco Viejo: para primeras visitas',
           lambda: ' Dentro de las Siete Calles, el ' + _h('tayko', 'es', BK + 'es/tayko-bilbao.html', 'Hotel Tayko', 'Bilbao')
           + ' tenía un 9,2 en Booking cuando lo revisamos.'),
        _e('domine', 'Abando y Ensanche: la zona más cómoda',
           lambda: ' Frente al Guggenheim, ' + _h('domine', 'es', BK + 'es/gran-hotel-domine-bilbao.html', 'The Artist Grand Hotel of Art', 'Bilbao')
           + ' (el antiguo Gran Hotel Domine) tenía un 9,3.'),
        _e('gaztelu', 'San Juan de Gaztelugatxe: la ermita',
           lambda: ' Si no quieres depender del autobús, hay ' + _g('San Juan de Gaztelugatxe excursión desde Bilbao', 'es',
                                                                    'excursiones de medio día desde Bilbao') + '.'),
    ],
    ('en', 'bilbao'): [
        _e('tayko', 'Casco Viejo: for atmosphere and pintxos',
           lambda: ' In the Seven Streets, ' + _h('tayko', 'en', BK + 'es/tayko-bilbao.html', 'Hotel Tayko', 'Bilbao')
           + ' scored 9.2 on Booking when we checked.'),
        _e('domine', 'Abando / Ensanche: central, elegant',
           lambda: ' Facing the Guggenheim, ' + _h('domine', 'en', BK + 'es/gran-hotel-domine-bilbao.html', 'The Artist Grand Hotel of Art', 'Bilbao')
           + ' (formerly the Gran Hotel Domine) scored 9.3.'),
        _e('gaztelu', 'A tiny hermitage on a rocky islet',
           lambda: ' Without a car, there are ' + _g('San Juan de Gaztelugatxe tour from Bilbao', 'en', 'half-day tours from Bilbao') + '.'),
    ],
    ('es', 'estambul'): [
        _e('topkapi', 'Palacio de Topkapı. Residencia',
           lambda: ' Si vas a hacerlo con guía, hay ' + _g('Topkapi Santa Sofía visita guiada en español', 'es',
                                                           'visitas en español que juntan Topkapı y Santa Sofía') + '.'),
        _e('dolmabahce', 'Palacio de Dolmabahçe. El palacio',
           lambda: ' Puedes ' + _g('Palacio Dolmabahce entrada visita guiada', 'es', 'reservar la visita') + ' para no esperar el turno.'),
        _e('hamam', 'Un hamam tradicional es otra cita obligada',
           lambda: ' En los históricos conviene ' + _g('hamam Cemberlitas Estambul', 'es', 'reservar hora') + ' en temporada alta.'),
        _e('karakoy', 'Karaköy y Gálata. Mi recomendación',
           lambda: ' Para ver precios, mira ' + _b('Estambul', 'es', 'hoteles en Estambul para tus fechas') + ' y filtra por Beyoğlu, que incluye Karaköy y Gálata.'),
    ],
    ('en', 'istanbul'): [
        _e('topkapi', 'Give it half a day. The Harem section',
           lambda: ' If you want the stories behind the rooms, ' + _g('Topkapi Palace guided tour', 'en', 'a guided Topkapı visit') + ' is worth it.'),
        _e('dolmabahce', 'The 19th-century Ottoman showpiece',
           lambda: ' You can ' + _g('Dolmabahce Palace tickets guided tour', 'en', 'book the tour slot') + ' in advance.'),
        _e('hammam', 'Visit a hammam. Çemberlitaş',
           lambda: ' In high season it pays to ' + _g('Cemberlitas hammam Istanbul', 'en', 'book a time') + '.'),
        _e('oldharbour', 'Closest to the big sights, quiet at night',
           lambda: ' In the old city, ' + _h('oldharbour', 'en', BK + 'tr/old-harbour-istanbul.html', 'Old Harbour Hotel', 'Estambul')
           + ' scored 9.2 on Booking at about €49 a night when we checked.'),
    ],
    ('es', 'bali'): [
        _e('batur', 'Monte Batur al amanecer',
           lambda: ' La mayoría va con ' + _g('Monte Batur trekking amanecer', 'es', 'una excursión que incluye recogida en el hotel y guía') + '.'),
        _e('penida', 'Nusa Penida: isla a la que se llega',
           lambda: ' Si vas solo un día, hay ' + _g('Nusa Penida excursión de un día desde Bali', 'es', 'excursiones con barco y conductor incluidos') + '.'),
        _e('cocina', 'Una clase de cocina balinesa en Ubud',
           lambda: ' Hay ' + _g('clase de cocina balinesa Ubud', 'es', 'clases de medio día con visita al mercado') + '.'),
        _e('jimbaran', 'Uluwatu: acantilados y olas',
           lambda: ' Algo más al norte, en la bahía de Jimbaran, el ' + _h('jimbaran', 'es', BK + 'id/intercontinental-bali-resort.html',
                                                                         'InterContinental Bali Resort', 'Bali')
           + ' tenía un 9,1 en Booking y salía por unos 149 € la noche cuando lo revisamos.'),
    ],
    ('en', 'bali'): [
        _e('batur', 'Mount Batur. A pre-dawn hike',
           lambda: ' Most people go on ' + _g('Mount Batur sunrise trek', 'en', 'a tour with hotel pickup and a local guide') + '.'),
        _e('penida', 'Nusa Penida. A boat ride from Sanur',
           lambda: ' For a single day, ' + _g('Nusa Penida day trip from Bali', 'en', 'tours with boat and driver included') + ' save a lot of hassle.'),
        _e('cooking', 'Cooking classes are worth a morning',
           lambda: ' ' + _g('Balinese cooking class Ubud', 'en', 'Half-day classes in Ubud') + ' usually include the market.'),
        _e('jimbaran', 'Uluwatu: cliffs, surf and clifftop resorts',
           lambda: ' A little north, on Jimbaran Bay, ' + _h('jimbaran', 'en', BK + 'id/intercontinental-bali-resort.html',
                                                            'InterContinental Bali Resort', 'Bali')
           + ' scored 9.1 on Booking at about €149 a night when we checked.'),
    ],
    ('es', 'bolonia'): [
        _e('quadri', 'Quadrilatero: el entramado de callejas',
           lambda: ' Si quieres ir con alguien que sepa qué pedir, hay ' + _g('tour gastronómico Bolonia Quadrilatero', 'es',
                                                                               'rutas gastronómicas por el Quadrilatero') + '.'),
        _e('stefano', 'Santo Stefano y San Vitale: tranquilo',
           lambda: ' Para ver qué queda libre, mira ' + _b('Bolonia', 'es', 'hoteles en Bolonia para tus fechas') + ' y busca cerca de Strada Maggiore.'),
        _e('brun', 'Porta Saragozza: más residencial',
           lambda: ' En esa zona, el ' + _h('brun', 'es', BK + 'it/brun-bologna.html', 'Hotel Brun', 'Bolonia')
           + ' tenía un 9,3 en Booking cuando lo revisamos.'),
    ],
    ('en', 'bologna'): [
        _e('quadri', 'This tangle of lanes east of Piazza Maggiore',
           lambda: ' To know what to order, ' + _g('Bologna food tour Quadrilatero', 'en', 'a food walk through the Quadrilatero') + ' helps.'),
        _e('pasta', 'Take a pasta class. Learning to roll sfoglia',
           lambda: ' There are ' + _g('Bologna pasta making class', 'en', 'small-group pasta classes') + ' in the centre most days.'),
        _e('almarossa', 'The most convenient base, with the highest prices',
           lambda: ' In the centre, ' + _h('almarossa', 'en', BK + 'it/almarossa.html', 'Almarossa', 'Bolonia')
           + ' scored 8.9 on Booking when we checked.'),
    ],
    ('es', 'amsterdam'): [
        _e('rijks', 'Rijksmuseum: La Ronda de Noche',
           lambda: ' Las entradas son con hora: ' + _g('Rijksmuseum entrada', 'es', 'cómprala antes') + ' si vas en fin de semana.'),
        _e('zaanse', 'Para salir de la ciudad, Haarlem queda',
           lambda: ' Si quieres juntar Zaanse Schans con Volendam en una mañana, hay ' + _g('Zaanse Schans Volendam Marken excursión', 'es',
                                                                                          'excursiones con salida desde Ámsterdam') + '.'),
        _e('touristinn', 'Centro y canales: lo más cómodo',
           lambda: ' A cinco minutos de la estación Centraal, el ' + _h('touristinn', 'es', BK + 'nl/hostel-tourist-inn.html', 'Tourist Inn Hotel', 'Ámsterdam')
           + ' tenía un 8,8 en Booking cuando lo revisamos.'),
        _e('pijp', 'De Pijp: mi elección para una primera visita',
           lambda: ' Para comparar, mira ' + _b('Ámsterdam', 'es', 'hoteles en Ámsterdam para tus fechas') + ' y busca por De Pijp.'),
        _e('post', 'Anillo de canales (Grachtengordel)',
           lambda: ' Tienes más paseos por los canales en <a href="/amsterdam-una-ciudad-entre-canales/">Ámsterdam, una ciudad entre canales</a>.'),
    ],
    ('en', 'amsterdam'): [
        _e('rijks', "Rijksmuseum. Rembrandt's Night Watch",
           lambda: ' Entry is by time slot, so ' + _g('Rijksmuseum tickets', 'en', 'book it ahead') + ' at weekends.'),
        _e('cruise', 'A canal cruise is touristy but genuinely useful',
           lambda: ' ' + _g('Amsterdam small boat canal cruise', 'en', 'Small open-boat cruises') + ' are the nicer option.'),
        _e('pijp', 'De Pijp: lively, full of restaurants',
           lambda: ' To compare, see ' + _b('Ámsterdam', 'en', 'Amsterdam hotels for your dates') + ' and search around De Pijp.'),
    ],
    ('es', 'oslo'): [
        _e('bygdoy', 'Península de Bygdøy',
           lambda: ' Si vas a encadenar varios museos, echa cuentas con ' + _g('Oslo Pass', 'es', 'el Oslo Pass') + ', que también cubre el transporte.'),
        _e('fiordo', 'Lo más oslense que puedes hacer es salir al fiordo',
           lambda: ' Si prefieres un barco con explicaciones, hay ' + _g('crucero fiordo de Oslo', 'es', 'cruceros cortos por el fiordo')
           + ' desde el muelle del Ayuntamiento.'),
        _e('scandic', 'El centro, alrededor de la estación central',
           lambda: ' En pleno centro, el ' + _h('scandic', 'es', BK + 'no/scandic-grensen.html', 'Scandic Go, Grensen 20', 'Oslo')
           + ' tenía un 8,1 en Booking y salía por unos 122 € la noche cuando lo revisamos.'),
        _e('lokka', 'Grünerløkka es mi barrio favorito',
           lambda: ' Para ver qué queda libre, mira ' + _b('Oslo', 'es', 'hoteles en Oslo para tus fechas') + '.'),
    ],
    ('en', 'oslo'): [
        _e('bygdoy', 'Bygdøy peninsula: Home to the Fram Museum',
           lambda: ' If you plan several museums, ' + _g('Oslo Pass', 'en', 'the Oslo Pass') + ' also covers public transport.'),
        _e('fjord', 'Take a ferry to the fjord islands',
           lambda: ' If you would rather sit back with commentary, ' + _g('Oslo fjord cruise', 'en', 'short fjord cruises')
           + ' leave from the City Hall pier.'),
        _e('scandic', 'Sentrum and around Oslo S',
           lambda: ' Right in the centre, ' + _h('scandic', 'en', BK + 'no/scandic-grensen.html', 'Scandic Go, Grensen 20', 'Oslo')
           + ' scored 8.1 on Booking at about €122 a night when we checked.'),
        _e('frogner', 'Frogner and Majorstuen: Quiet',
           lambda: ' To see what is free, check ' + _b('Oslo', 'en', 'Oslo hotels for your dates') + '.'),
    ],
    ('es', 'nueva-delhi'): [
        _e('cocina', 'Clase de cocina: muchas familias ofrecen clases',
           lambda: ' Hay ' + _g('clase de cocina en casa Delhi', 'es', 'clases en casas de familia') + ' que se reservan online.'),
        _e('ajanta', 'Paharganj: lo más barato',
           lambda: ' Si te quedas aquí por la estación, el ' + _h('ajanta', 'es', BK + 'in/ajanta-new-delhi.html', 'Hotel Ajanta', 'Nueva Delhi')
           + ' tenía un 8,8 en Booking y salía por unos 41 € la noche cuando lo revisamos.'),
        _e('taj', 'Zona diplomática y Lodhi Road',
           lambda: ' El clásico es el ' + _h('taj', 'es', BK + 'in/the-taj-mahal-new-delhi.html', 'Taj Mahal Hotel', 'Nueva Delhi')
           + ', en Mansingh Road, que tenía un 9,4 en Booking.'),
    ],
    ('en', 'new-delhi'): [
        _e('agra', 'Agra (Taj Mahal): the obvious one',
           lambda: ' If you would rather not deal with tickets and transfers, ' + _g('Taj Mahal day trip from Delhi by train', 'en',
                                                                                    'day trips from Delhi by train') + ' handle both.'),
        _e('ajanta', 'Paharganj: next to New Delhi railway station',
           lambda: ' If you stay here for the station, ' + _h('ajanta', 'en', BK + 'in/ajanta-new-delhi.html', 'Hotel Ajanta', 'Nueva Delhi')
           + ' scored 8.8 on Booking at about €41 a night when we checked.'),
        _e('belwood', 'Aerocity: international chain hotels',
           lambda: ' For a cheaper night before an early flight, ' + _h('belwood', 'en', BK + 'in/rahul-inn-new-delhi2.html',
                                                                         'Hotel Belwood', 'Nueva Delhi') + ' scored 9.0 on Booking when we checked.'),
    ],
    ('es', 'gdansk'): [
        _e('museo', 'Para nosotros, el motivo principal para venir a Gdansk',
           lambda: ' Compra ' + _g('Museo de la Segunda Guerra Mundial Gdansk entrada', 'es', 'la entrada con hora') + ' en verano.'),
        _e('galeon', 'Navegar en un galeón turístico hasta Westerplatte',
           lambda: ' Puedes ' + _g('galeón Westerplatte Gdansk crucero', 'es', 'reservar el barco') + ' para la salida que te cuadre.'),
        _e('bonum', 'Główne Miasto (centro histórico)',
           lambda: ' Junto a Santa María, el ' + _h('bonum', 'es', BK + 'pl/aureusgdansk.html', 'Hotel Bonum Old Town', 'Gdansk')
           + ' tenía un 8,8 en Booking y salía por unos 43 € la noche cuando lo revisamos.'),
        _e('cloud', 'Isla de los Graneros y Ołowianka',
           lambda: ' Allí, ' + _h('cloud', 'es', BK + 'pl/motel-one-gdansk.html', 'The Cloud One Gdansk', 'Gdansk')
           + ' (de Motel One) tenía un 9,2 por unos 63 €.'),
    ],
    ('en', 'gdansk'): [
        _e('museum', 'The best museum in Gdansk and one of the strongest',
           lambda: ' In summer, ' + _g('Museum of the Second World War Gdansk tickets', 'en', 'book a timed ticket') + '.'),
        _e('boat', 'Take a boat on the Motława',
           lambda: ' You can ' + _g('Gdansk galleon cruise Westerplatte', 'en', 'book the galleon') + ' ahead in high season.'),
        _e('bonum', 'Main Town (Główne Miasto): for first-timers',
           lambda: ' Near St Mary’s, ' + _h('bonum', 'en', BK + 'pl/aureusgdansk.html', 'Hotel Bonum Old Town', 'Gdansk')
           + ' scored 8.8 on Booking at about €43 a night when we checked.'),
        _e('podewils', 'Granary Island and the riverfront',
           lambda: ' Facing the Crane, ' + _h('podewils', 'en', BK + 'pl/gdansk_podewils.html', 'Podewils Old Town', 'Gdansk')
           + ' scored 9.2 on Booking when we checked.'),
    ],
}

PAGE = {}

# Para que R3.wrap / R3.add (que ya llama money.guide al regenerar) encuentren las entradas de esta ronda
R3.WRAP.update({k: R3.WRAP.get(k, []) + [e for e in v if e not in R3.WRAP.get(k, [])] for k, v in WRAP.items()})
R3.ADD.update({k: R3.ADD.get(k, []) + [e for e in v if e[0] not in [x[0] for x in R3.ADD.get(k, [])]] for k, v in ADD.items()})

GUIDES = [('destinos/munich', 'Múnich', 'es', None, 'munich'), ('en/destinations/munich', 'Munich', 'en', 'Múnich', 'munich'),
          ('destinos/praga', 'Praga', 'es', None, 'praga'), ('en/destinations/prague', 'Prague', 'en', 'Praga', 'prague'),
          ('destinos/las-vegas', 'Las Vegas', 'es', None, 'las-vegas'), ('en/destinations/las-vegas', 'Las Vegas', 'en', 'Las Vegas', 'las-vegas'),
          ('destinos/edimburgo', 'Edimburgo', 'es', None, 'edimburgo'), ('en/destinations/edinburgh', 'Edinburgh', 'en', 'Edimburgo', 'edinburgh'),
          ('destinos/bilbao', 'Bilbao', 'es', None, 'bilbao'), ('en/destinations/bilbao', 'Bilbao', 'en', 'Bilbao', 'bilbao'),
          ('destinos/estambul', 'Estambul', 'es', None, 'estambul'), ('en/destinations/istanbul', 'Istanbul', 'en', 'Estambul', 'istanbul'),
          ('destinos/bali', 'Bali', 'es', None, 'bali'), ('en/destinations/bali', 'Bali', 'en', 'Bali', 'bali'),
          ('destinos/bolonia', 'Bolonia', 'es', None, 'bolonia'), ('en/destinations/bologna', 'Bologna', 'en', 'Bolonia', 'bologna'),
          ('destinos/amsterdam', 'Ámsterdam', 'es', None, 'amsterdam'), ('en/destinations/amsterdam', 'Amsterdam', 'en', 'Ámsterdam', 'amsterdam'),
          ('destinos/oslo', 'Oslo', 'es', None, 'oslo'), ('en/destinations/oslo', 'Oslo', 'en', 'Oslo', 'oslo'),
          ('destinos/nueva-delhi', 'Nueva Delhi', 'es', None, 'nueva-delhi'), ('en/destinations/new-delhi', 'New Delhi', 'en', 'Nueva Delhi', 'new-delhi'),
          ('destinos/gdansk', 'Gdansk', 'es', None, 'gdansk'), ('en/destinations/gdansk', 'Gdansk', 'en', 'Gdansk', 'gdansk')]


def apply(page, lang, slug):
    return R3.apply(page, lang, slug)
