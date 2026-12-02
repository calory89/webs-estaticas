"""Monetización ronda 6 (2-dic-2026): guías de los puestos 76-90 de clics en GSC (3-30 nov) y sus versiones ES/EN.

Guías del tramo: Palermo (78.º), Berlin EN (82.º), Santo Domingo (83.º), Phuket (88.º) y Taipei EN (89.º), cada una con
su versión del otro idioma. Más las guías del destino de los hubs y rutas del tramo: Nápoles (hub 76.º), Ciudad del Cabo
(hub 77.º), Zúrich (ruta Madrid-Zúrich 79.º), Brujas (rutas Barcelona-Brujas 80.º y Valencia-Brujas 86.º) y Roma
(hub 85.º). Mismo formato que money_r3/money_r5: WRAP (envolver una frase de la guía con GetYourGuide) y ADD (frase que
se añade al final de un párrafo: hoteles concretos de _hlc/top3.json con su nota "cuando lo revisamos", o visitas que
la guía da por hecho). Solo donde la guía dice que conviene reservar o habla de dónde dormir; un afiliado por párrafo
como mucho (R3.wrap y R3.add lo comprueban). Idempotente (data-m="1" / data-m3="clave").
"""
import money as M
import money_r3 as R3

_h = R3._h


def _g(q, lang, text):
    return M.link(M.gyg_url(q, lang), text, 'gyg')


BK = 'https://www.booking.com/hotel/'

WRAP = {
    ('es', 'palermo'): [(r'Reserva online y ve a primera hora', 'gyg', 'Capilla Palatina Palacio de los Normandos entrada'),
                        (r'Se visita por dentro con guía', 'gyg', 'Teatro Massimo visita guiada')],
    ('en', 'palermo'): [(r'Book ahead in high season', 'gyg', 'Cappella Palatina Palazzo dei Normanni tickets'),
                        (r'The guided visit is short and decent', 'gyg', 'Teatro Massimo guided tour')],
    ('en', 'berlin'): [(r'such as Potsdam with its Sanssouci Palace', 'gyg', 'Potsdam Sanssouci day trip from Berlin')],
    ('es', 'santo-domingo'): [(r'Una clase de bachata o merengue', 'gyg', 'clase de bachata Santo Domingo')],
    ('en', 'santo-domingo'): [(r'Take a merengue or bachata class', 'gyg', 'bachata class Santo Domingo')],
    ('es', 'phuket'): [(r'Se visita en excursión de día completo', 'gyg', 'Bahía de Phang Nga excursión desde Phuket'),
                       (r'Funcionan mejor en excursión temprana', 'gyg', 'Islas Phi Phi excursión temprana desde Phuket'),
                       (r'Phuket Elephant Sanctuary', 'gyg', 'Phuket Elephant Sanctuary')],
    ('en', 'phuket'): [(r'usually visited by boat or kayak', 'gyg', 'Phang Nga Bay sea kayak tour'),
                       (r'Choose a small-group departure', 'gyg', 'Phi Phi Islands small group speedboat'),
                       (r'Take a Thai cooking class', 'gyg', 'Phuket Thai cooking class market tour')],
    ('en', 'taipei'): [(r'Take a cooking class', 'gyg', 'Taipei cooking class xiaolongbao')],
    ('es', 'napoles'): [(r'Reserva con antelación, porque el aforo es pequeño', 'gyg', 'Capilla Sansevero Cristo velado entrada'),
                        (r'Pompeya, Herculano', 'gyg', 'Pompeya excursión desde Nápoles')],
    ('en', 'naples'): [(r"Book ahead, as it's small and sells out", 'gyg', 'Sansevero Chapel Veiled Christ tickets'),
                       (r'A guided walk through the Greek and Roman cisterns', 'gyg', 'Napoli Sotterranea guided tour')],
    ('es', 'roma'): [(r'Reserva con antelación y entra a primera hora', 'gyg', 'Coliseo Foro Romano Palatino entrada'),
                     (r'Los Museos Vaticanos y la Capilla Sixtina piden reserva', 'gyg', 'Museos Vaticanos Capilla Sixtina entrada'),
                     (r'hay que reservar con días de margen', 'gyg', 'Galería Borghese entrada')],
    ('en', 'rome'): [(r'Book ahead online', 'gyg', 'Colosseum Roman Forum Palatine tickets'),
                     (r'Book a timed slot', 'gyg', 'Vatican Museums Sistine Chapel tickets'),
                     (r'reservation is compulsory', 'gyg', 'Borghese Gallery tickets')],
    ('es', 'ciudad-del-cabo'): [(r'Reserva con antelación, porque el', 'gyg', 'Robben Island ferry entrada'),
                                (r'Se sube en teleférico', 'gyg', 'Table Mountain teleférico entrada')],
    ('en', 'cape-town'): [(r'Book several days ahead', 'gyg', 'Robben Island tickets ferry')],
    ('es', 'zurich'): [(r'Excursión al Rheinfall', 'gyg', 'cataratas del Rin excursión desde Zúrich'),
                       (r'Casa del chocolate de Lindt', 'gyg', 'Lindt Home of Chocolate entrada')],
    ('es', 'brujas'): [(r'reserva la franja online', 'gyg', 'Campanario de Brujas entrada')],
    ('en', 'bruges'): [(r'De Halve Maan brewery', 'gyg', 'De Halve Maan brewery tour Bruges')],
}

ADD = {
    ('es', 'palermo'): [
        ('tonic', r'Politeama y Libertà: zona moderna',
         lambda: ' Aquí, el ' + _h('tonic', 'es', BK + 'it/tonic.html', 'Hotel Tonic', 'Palermo')
         + ' tenía un 8,2 en Booking y salía por unos 58 € la noche cuando lo revisamos.'),
        ('monreale', r'Es excursión de media jornada',
         lambda: ' Si prefieres ir con guía, hay ' + _g('Monreale excursión desde Palermo', 'es', 'visitas a Monreale con salida desde Palermo') + '.'),
    ],
    ('en', 'palermo'): [
        ('balsamo', r'Splurge: historic palazzo hotels',
         lambda: ' In the Kalsa, ' + _h('balsamo', 'en', BK + 'it/palazzo-balsamo-boutique.html', 'Palazzo Balsamo Boutique Hotel', 'Palermo')
         + ' scored 9.6 on Booking at about €220 a night when we checked.'),
        ('streetfood', r'Ballarò is the oldest and the most lived-in',
         lambda: ' If you want someone to tell you what to order, there are '
         + _g('Palermo street food tour Ballarò', 'en', 'street food walks through Ballarò and the Capo') + '.'),
    ],
    ('es', 'berlin'): [
        ('museos', r'Isla de los Museos: cinco museos',
         lambda: ' Si vas a entrar en más de uno, mira '
         + _g('Isla de los Museos pase Berlín', 'es', 'el pase de la Isla de los Museos') + ' antes de comprar entradas sueltas.'),
        ('ibis', r'Friedrichshain: ambiente joven',
         lambda: ' Junto a Alexanderplatz, el ' + _h('ibis', 'es', BK + 'de/ibis-budget-berlin-alexanderplatz.html', 'ibis budget Berlin Alexanderplatz', 'Berlín')
         + ' tenía un 8,0 en Booking y salía por unos 89 € la noche cuando lo revisamos.'),
        ('wilmina', r'Charlottenburg: el Berlín del Oeste',
         lambda: ' Si te encaja, el ' + _h('wilmina', 'es', BK + 'de/wilmina.html', 'Wilmina Hotel', 'Berlín')
         + ', en una antigua cárcel de mujeres, tenía un 9,4.'),
    ],
    ('en', 'berlin'): [
        ('museums', r'Five museums on a small island in the Spree',
         lambda: ' If you plan to see more than one, '
         + _g('Museum Island pass Berlin', 'en', 'the Museum Island pass') + ' usually beats single tickets.'),
        ('locke', r'Friedrichshain is younger, louder',
         lambda: ' By the river there, ' + _h('locke', 'en', BK + 'de/locke-at-east-side-gallery.html', 'Locke at East Side Gallery', 'Berlín')
         + ' scored 8.9 on Booking at about €125 a night when we checked.'),
    ],
    ('es', 'santo-domingo'): [
        ('class', r'Zona Colonial: la mejor opción para una primera visita',
         lambda: ' De los que revisamos en top3hotels.com, el ' + _h('class', 'es', BK + 'do/class-colonial.html', 'Hotel Class Colonial', 'Santo Domingo')
         + ' tenía un 8,6 en Booking y salía por unos 56 € la noche.'),
        ('damas', r'La primera calle empedrada de América',
         lambda: ' Si prefieres que te la cuenten, hay '
         + _g('Zona Colonial Santo Domingo visita guiada a pie', 'es', 'visitas guiadas a pie por la Zona Colonial') + ' con precio cerrado.'),
    ],
    ('en', 'santo-domingo'): [
        ('villa', r'Zona Colonial\. Best for first-timers',
         lambda: ' At the top end, ' + _h('villa', 'en', BK + 'do/villa-colonial.html', 'Hotel Villa Colonial', 'Santo Domingo')
         + ' scored 9.5 on Booking when we checked; ' + 'for less, Hotel Class Colonial had 8.6 at about €56.'),
        ('damas', r'This is the first paved street in the Americas',
         lambda: ' If you would rather have it explained, there are '
         + _g('Colonial Zone Santo Domingo walking tour', 'en', 'licensed walking tours of the Zona Colonial') + ' at a fixed price.'),
    ],
    ('en', 'phuket'): [
        ('onon', r'Old Town: No beach, but the best food',
         lambda: ' In the old town, ' + _h('onon', 'en', BK + 'th/the-memory-at-on-on.html', 'The Memory at On On Hotel', 'Phuket')
         + ' scored 9.3 on Booking at about €76 a night when we checked.'),
    ],
    ('es', 'taipei'): [
        ('101', r'El rascacielos que define la ciudad, con mirador en la planta 89',
         lambda: ' Si vas a subir, con ' + _g('Taipei 101 mirador entrada', 'es', 'la entrada del mirador comprada antes') + ' te saltas parte de la cola.'),
        ('yehliu', r'Yehliu Geopark: formaciones rocosas',
         lambda: ' Si no quieres ir en bus, hay '
         + _g('Yehliu Jiufen Shifen excursión desde Taipéi', 'es', 'excursiones que juntan Yehliu, Jiufen y Shifen en un día') + '.'),
        ('mayfull', r'Ximending: para viajeros jóvenes',
         lambda: ' Un poco más al norte, en Zhongshan, el ' + _h('mayfull', 'es', BK + 'tw/tai-bei-mei-fu-da-fan-dian-grand-mayfull-taipei.html', 'Grand Mayfull Taipei', 'Taipéi')
         + ' tenía un 9,4 en Booking cuando lo revisamos.'),
    ],
    ('en', 'taipei'): [
        ('queens', r'Taipei Main Station: best for transport',
         lambda: ' Just north of the station in Datong, ' + _h('queens', 'en', BK + 'tw/queens-hotel-ii.html', 'Queens Hotel II', 'Taipéi')
         + ' scored 8.3 on Booking at about €42 a night when we checked.'),
    ],
    ('en', 'naples'): [
        ('nettuno', r'Centro Storico: the most atmospheric option',
         lambda: ' In the old centre, ' + _h('nettuno', 'en', BK + 'it/nettuno.html', 'Hotel Nettuno', 'Nápoles')
         + ' scored 8.1 on Booking at about €82 a night when we checked.'),
    ],
    ('es', 'ciudad-del-cabo'): [
        ('rose', r'Los hostales y habitaciones sencillas rondan precios bajos',
         lambda: ' En Bo-Kaap, a un paseo del centro, el ' + _h('rose', 'es', BK + 'za/urban-elephant-the-rose.html', 'Urban Elephant The Rose', 'Ciudad del Cabo')
         + ' tenía un 8,9 en Booking y salía por unos 112 € la noche cuando lo revisamos.'),
    ],
    ('en', 'cape-town'): [
        ('rose', r'Bo-Kaap\. The brightly painted houses',
         lambda: ' To sleep there, ' + _h('rose', 'en', BK + 'za/urban-elephant-the-rose.html', 'Urban Elephant Hotels, The Rose', 'Ciudad del Cabo')
         + ' scored 8.9 on Booking at about €112 a night when we checked.'),
    ],
    ('en', 'zurich'): [
        ('motelone', r'Seefeld and Enge: Calmer, near the lake',
         lambda: ' In Enge, ' + _h('motelone', 'en', BK + 'ch/motel-one-zurich.html', 'Motel One Zürich', 'Zúrich')
         + ' scored 8.4 on Booking when we checked, at about 210 euros a night.'),
    ],
    ('es', 'brujas'): [
        ('flanders', r'Brujas es cara para dormir',
         lambda: ' Dentro del anillo, el ' + _h('flanders', 'es', BK + 'be/flandershotelbrugge.html', 'Flanders Hotel', 'Brujas')
         + ' tenía un 8,6 en Booking y salía por unos 130 € la noche cuando lo revisamos.'),
    ],
    ('en', 'bruges'): [
        ('terbrughe', r'Mid-range: guesthouses and boutique hotels cost around 110 to 180',
         lambda: ' On the canal, ' + _h('terbrughe', 'en', BK + 'be/terbrughe.html', 'Canal View Hotel Ter Brughe', 'Brujas')
         + ' scored 9.0 on Booking at about €138 a night when we checked.'),
    ],
}

PAGE = {}

# Para que R3.wrap / R3.add (que ya llama money.guide al regenerar) encuentren las entradas de esta ronda
R3.WRAP.update({k: R3.WRAP.get(k, []) + [e for e in v if e not in R3.WRAP.get(k, [])] for k, v in WRAP.items()})
R3.ADD.update({k: R3.ADD.get(k, []) + [e for e in v if e[0] not in [x[0] for x in R3.ADD.get(k, [])]] for k, v in ADD.items()})

GUIDES = [('destinos/palermo', 'Palermo', 'es', None, 'palermo'), ('en/destinations/palermo', 'Palermo', 'en', 'Palermo', 'palermo'),
          ('destinos/berlin', 'Berlín', 'es', None, 'berlin'), ('en/destinations/berlin', 'Berlin', 'en', 'Berlín', 'berlin'),
          ('destinos/santo-domingo', 'Santo Domingo', 'es', None, 'santo-domingo'),
          ('en/destinations/santo-domingo', 'Santo Domingo', 'en', 'Santo Domingo', 'santo-domingo'),
          ('destinos/phuket', 'Phuket', 'es', None, 'phuket'), ('en/destinations/phuket', 'Phuket', 'en', 'Phuket', 'phuket'),
          ('destinos/taipei', 'Taipéi', 'es', None, 'taipei'), ('en/destinations/taipei', 'Taipei', 'en', 'Taipéi', 'taipei'),
          ('destinos/napoles', 'Nápoles', 'es', None, 'napoles'), ('en/destinations/naples', 'Naples', 'en', 'Nápoles', 'naples'),
          ('destinos/roma', 'Roma', 'es', None, 'roma'), ('en/destinations/rome', 'Rome', 'en', 'Roma', 'rome'),
          ('destinos/ciudad-del-cabo', 'Ciudad del Cabo', 'es', None, 'ciudad-del-cabo'),
          ('en/destinations/cape-town', 'Cape Town', 'en', 'Ciudad del Cabo', 'cape-town'),
          ('destinos/zurich', 'Zúrich', 'es', None, 'zurich'), ('en/destinations/zurich', 'Zurich', 'en', 'Zúrich', 'zurich'),
          ('destinos/brujas', 'Brujas', 'es', None, 'brujas'), ('en/destinations/bruges', 'Bruges', 'en', 'Brujas', 'bruges')]


def apply(page, lang, slug):
    return R3.apply(page, lang, slug)
