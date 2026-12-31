# -*- coding: utf-8 -*-
"""R51: paginas de Alemania, Austria y Zurich en aleman y de Italia en italiano, a partir de las publicadas en ingles.
La inglesa se conserva en <pagina>.en (como en Francia). Uso: deit.py <carpeta del sitio>. Idempotente (se guia por <html lang>)."""
import sys, os, re, io, json, glob, html as H, collections
D = sys.argv[1].rstrip('/') + '/'; SITE = 'https://supportnear.com/'
rd = lambda f: io.open(D + f, encoding='utf-8', newline='').read()
def wr(f, s): io.open(D + f, 'w', encoding='utf-8', newline='').write(s)
HERE = os.path.dirname(os.path.abspath(__file__))
def side(l):
    return {ln[1:].split('\t')[0]: json.loads(ln.split('\t', 1)[1]) for ln in io.open(os.path.join(HERE, '..', 'i18n_src', l + '.tsv'), encoding='utf-8') if ln[0] == '@'}['SUB']
SUBEN = json.load(io.open(os.path.join(HERE, 'sub_en_fr.json'), encoding='utf-8'))
NAMES = {'de': {'Cologne': 'Köln', 'Hanover': 'Hannover', 'Munich': 'München', 'Nuremberg': 'Nürnberg', 'Vienna': 'Wien', 'Zurich': 'Zürich', 'Milan': 'Mailand', 'Rome': 'Rom', 'Warsaw': 'Warschau', 'Prague': 'Prag', 'Geneva': 'Genf', 'Brussels': 'Brüssel', 'Strasbourg': 'Straßburg', 'Copenhagen': 'Kopenhagen', 'Genoa': 'Genua', 'Venice': 'Venedig'},
         'it': {'Genoa': 'Genova', 'Milan': 'Milano', 'Florence': 'Firenze', 'Rome': 'Roma', 'Padua': 'Padova', 'Turin': 'Torino', 'Naples': 'Napoli', 'Vienna': 'Vienna', 'Zurich': 'Zurigo', 'Zürich': 'Zurigo', 'Munich': 'Monaco di Baviera', 'Geneva': 'Ginevra', 'Marseille': 'Marsiglia', 'Nice': 'Nizza', 'Athens': 'Atene', 'Tunis': 'Tunisi'}}
LAND = {'de': {'Germany': 'Deutschland', 'Austria': 'Österreich', 'Switzerland': 'der Schweiz', 'Italy': 'Italien'}, 'it': {'Italy': 'Italia', 'Germany': 'Germania', 'Austria': 'Austria', 'Switzerland': 'Svizzera'}}
# (singular, plural) de cada recuento
THING = {
 'food banks': {'de': ('Lebensmittelausgabe', 'Lebensmittelausgaben'), 'it': ('banco alimentare o mensa', 'banchi alimentari e mense')},
 'shelters': {'de': ('Unterkunft', 'Unterkünfte'), 'it': ('dormitorio', 'dormitori')},
 'free showers': {'de': ('kostenlose Dusche oder Toilette', 'kostenlose Duschen und Toiletten'), 'it': ('doccia o bagno gratuito', 'docce e bagni gratuiti')},
 'clinics and hospitals': {'de': ('Praxis oder Klinik', 'Praxen und Krankenhäuser'), 'it': ('ambulatorio o ospedale', 'ambulatori e ospedali')},
 'social services': {'de': ('soziale Anlaufstelle', 'soziale Anlaufstellen'), 'it': ('servizio sociale', 'servizi sociali')},
 'drinking water points': {'de': ('Trinkwasserstelle', 'Trinkwasserstellen'), 'it': ('punto di acqua potabile', 'punti di acqua potabile')},
 'warm places to sit': {'de': ('Ort zum Aufwärmen', 'Orte zum Aufwärmen'), 'it': ('posto dove stare al caldo', 'posti dove stare al caldo')},
 'free clothes': {'de': ('Kleiderausgabe', 'Kleiderausgaben'), 'it': ('punto di vestiti gratis', 'punti di vestiti gratis')}}
ALIAS = {'food bank': 'food banks', 'free food place': 'food banks', 'free food places': 'food banks', 'shelter': 'shelters', 'free shower': 'free showers', 'clinic or hospital': 'clinics and hospitals', 'clinic and hospital': 'clinics and hospitals',
         'social service': 'social services', 'drinking water point': 'drinking water points', 'warm place to sit': 'warm places to sit', 'free clothes point': 'free clothes'}
HEAD = {'Food banks': 'food banks', 'Shelters': 'shelters', 'Free showers': 'free showers', 'Clinics and hospitals': 'clinics and hospitals', 'Social services': 'social services',
        'Drinking water points': 'drinking water points', 'Warm places to sit': 'warm places to sit', 'Free clothes': 'free clothes'}
HT = {'food banks': ('Kostenloses Essen und Tafeln', 'Mense e banchi alimentari'), 'shelters': ('Notschlafstellen und Unterkünfte', 'Dormitori e alloggi d’emergenza'), 'free showers': ('Kostenlose Duschen und Toiletten', 'Docce e bagni gratuiti'),
      'clinics and hospitals': ('Praxen und Krankenhäuser', 'Ambulatori e ospedali'), 'social services': ('Soziale Hilfe', 'Servizi sociali'), 'drinking water points': ('Trinkwasserstellen', 'Fontane e acqua potabile'),
      'warm places to sit': ('Orte zum Aufwärmen', 'Posti dove stare al caldo'), 'free clothes': ('Kostenlose Kleidung', 'Vestiti gratis')}
DAYS = {'de': dict(zip('Mon Tue Wed Thu Fri Sat Sun'.split(), 'Mo Di Mi Do Fr Sa So'.split())), 'it': dict(zip('Mon Tue Wed Thu Fri Sat Sun'.split(), 'lun mar mer gio ven sab dom'.split()))}
MON = {'de': dict(zip('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(), 'Jan. Feb. März Apr. Mai Juni Juli Aug. Sep. Okt. Nov. Dez.'.split())), 'it': dict(zip('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(), 'gen feb mar apr mag giu lug ago set ott nov dic'.split()))}
W = {'holidays': ('Feiertage', 'festivi'), 'closed': ('geschlossen', 'chiuso'), 'school holidays': ('Schulferien', 'vacanze scolastiche'), 'sunrise': ('Sonnenaufgang', 'alba'), 'sunset': ('Sonnenuntergang', 'tramonto'), 'week': ('Woche', 'settimana')}
X = lambda l: 0 if l == 'de' else 1
EXACT = {
 'Other free help nearby': ('Weitere kostenlose Hilfe in der Nähe', 'Altro aiuto gratuito qui vicino'), 'Address': ('Adresse', 'Indirizzo'), 'Hours': ('Öffnungszeiten', 'Orari'), 'Phone': ('Telefon', 'Telefono'), 'Call': ('Anrufen', 'Chiama'),
 'Open the map': ('Karte öffnen', 'Apri la mappa'), 'Wrong or closed? Fix it on OpenStreetMap': ('Falsch oder geschlossen? Auf OpenStreetMap korrigieren', 'Sbagliato o chiuso? Correggilo su OpenStreetMap'),
 'Guides:': ('Ratgeber:', 'Guide:'), 'How to add or correct your organisation on the map': ('So trägst du deine Organisation ein oder korrigierst sie (Englisch)', 'Come aggiungere o correggere la tua organizzazione (in inglese)'),
 'Who is behind this': ('Wer dahintersteckt', 'Chi c’è dietro'), 'No street name. Use the map.': ('Kein Straßenname. Nutze die Karte.', 'Nessuna via indicata. Usa la mappa.'), 'All cities': ('Alle Städte', 'Tutte le città'),
 'Use it with no signal': ('Ohne Netz nutzen', 'Usala senza segnale'), 'How this works': ('So funktioniert es', 'Come funziona'), 'Print a poster for this city': ('Plakat für diese Stadt drucken', 'Stampa un manifesto per questa città'),
 'The closest ones': ('Die nächsten', 'I più vicini'), 'Phone first if you can: hours change, and some places only open certain days.': ('Ruf vorher an, wenn du kannst: Öffnungszeiten ändern sich, und manche Orte öffnen nur an bestimmten Tagen.', 'Se puoi, telefona prima: gli orari cambiano e alcuni posti aprono solo in certi giorni.'),
 'We do not know the hours. Call before you go if you can.': ('Wir kennen die Öffnungszeiten nicht. Ruf vorher an, wenn du kannst.', 'Non conosciamo gli orari. Se puoi, chiama prima di andare.'),
 'Free from any phone, no credit needed. The map has the other helplines of the country.': ('Kostenlos von jedem Telefon. Weitere Hilfetelefone des Landes stehen auf der Karte.', 'Gratis da qualsiasi telefono, anche senza credito. Sulla mappa ci sono gli altri numeri di aiuto del paese.'),
 'What there is': ('Was es gibt', 'Cosa c’è'), 'Look for one thing': ('Gezielt suchen', 'Cerca una cosa'), 'The closest places with a name': ('Die nächsten Orte mit Namen', 'I luoghi con nome più vicini'),
 'Each one opens on the map with its address, hours and phone when they are known.': ('Jeder öffnet sich auf der Karte, mit Adresse, Öffnungszeiten und Telefon, soweit bekannt.', 'Ognuno si apre sulla mappa con indirizzo, orari e telefono, quando si conoscono.'),
 'Nearby cities': ('Städte in der Nähe', 'Città vicine'), 'Press kit': ('Pressemappe', 'Cartella stampa'), 'Text-only version (old phones)': ('Nur-Text-Version (alte Handys)', 'Versione solo testo (telefoni vecchi)'),
 "</> Put this city's map on your website": ('</> Karte dieser Stadt auf deiner Website', '</> Metti la mappa di questa città sul tuo sito'), 'Common questions': ('Häufige Fragen', 'Domande frequenti'),
 'Want to help? Volunteer or donate': ('Willst du helfen? Mitmachen oder spenden', 'Vuoi aiutare? Fai volontariato o dona'), 'If none of these is near you': ('Wenn nichts davon in deiner Nähe ist', 'Se nessuno è vicino a te'),
 'SupportNear: free help near you. Food, a bed, a shower, clothes, a doctor.': ('SupportNear: kostenlose Hilfe in deiner Nähe. Essen, ein Bett, eine Dusche, Kleidung, ein Arzt.', 'SupportNear: aiuto gratuito vicino a te. Cibo, un letto, una doccia, vestiti, un medico.'),
 'Free help near you': ('Kostenlose Hilfe in deiner Nähe', 'Aiuto gratuito vicino a te'), 'Food · A bed · A shower · Clothes · A doctor': ('Essen · Ein Bett · Eine Dusche · Kleidung · Ein Arzt', 'Cibo · Un letto · Una doccia · Vestiti · Un medico'),
 'Food': ('Essen', 'Cibo'), 'Shelter and beds': ('Unterkunft und Betten', 'Alloggio e letti'), 'Showers and toilets': ('Duschen und Toiletten', 'Docce e bagni'), 'Free clothes': ('Kostenlose Kleidung', 'Vestiti gratis'), 'Social help': ('Soziale Hilfe', 'Aiuto sociale'), 'Health care': ('Medizinische Hilfe', 'Cure mediche'), 'Legal aid': ('Rechtshilfe', 'Aiuto legale'),
 'Drinking water': ('Trinkwasser', 'Acqua potabile'), 'A warm place to be': ('Ein warmer Ort', 'Un posto caldo'),
 'food': ('Essen', 'cibo'), 'shelter and beds': ('Unterkunft und Betten', 'alloggio e letti'), 'showers and toilets': ('Duschen und Toiletten', 'docce e bagni'), 'free clothes': ('kostenlose Kleidung', 'vestiti gratis'), 'social help': ('soziale Hilfe', 'aiuto sociale'), 'legal aid': ('Rechtshilfe', 'aiuto legale'),
 'health care': ('medizinische Hilfe', 'cure mediche'), 'drinking water': ('Trinkwasser', 'acqua potabile'), 'a warm place to be': ('ein warmer Ort', 'un posto caldo'),
 'City': ('Stadt', 'Città'), 'Download this data (CSV, ODbL)': ('Diese Daten herunterladen (CSV, ODbL)', 'Scarica questi dati (CSV, ODbL)'),
 'Scan with your phone camera': ('Mit der Handykamera scannen', 'Inquadra con la fotocamera del telefono'), 'or type': ('oder eingeben', 'oppure scrivi'), 'Print': ('Drucken', 'Stampa'), 'Text version': ('Textversion', 'Versione testo'),
 'Beds fill up early, so call before you walk there. In most countries a place in a shelter is given by social services or an emergency social helpline, and in winter many cities open extra places when it is very cold. If you are in danger tonight, call the emergency number above.':
  ('Die Betten sind früh vergeben, ruf also an, bevor du hingehst. Einen Platz bekommst du meist direkt bei der Notschlafstelle, über das Sozialamt oder die Wohnungslosenhilfe; im Winter öffnen viele Städte zusätzliche Plätze, und oft fährt ein Kältebus. Bist du heute Nacht in Gefahr, ruf die Notrufnummer oben an.', 'I letti finiscono presto: chiama prima di andare. Di solito il posto in dormitorio si ottiene tramite i servizi sociali, un centro di ascolto o il numero dell’emergenza sociale, e d’inverno molte città aprono posti in più quando fa molto freddo. Se stanotte sei in pericolo, chiama il numero di emergenza qui sopra.'),
 'Free showers are often inside day centres for homeless people and some night shelters, even when the map does not show them. Public swimming pools and sports centres usually have showers for a small fee, and some beaches have free ones. Social services can tell you where to go.':
  ('Kostenlose Duschen gibt es oft in Tagesstätten für Wohnungslose und in manchen Notschlafstellen, auch wenn die Karte sie nicht zeigt. Schwimmbäder und Sportzentren haben meist Duschen für wenig Geld. Der Sozialdienst kann dir sagen, wohin du gehen kannst.', 'Le docce gratuite sono spesso nei centri diurni per persone senza dimora e in alcuni dormitori, anche quando la mappa non le mostra. Piscine e centri sportivi di solito hanno docce a poco prezzo e alcune spiagge ne hanno di gratuite. I servizi sociali sanno dirti dove andare.'),
 'Food banks often ask for a referral from social services, but soup kitchens, day centres and places of worship usually serve a hot meal with no papers. Ask social services or a day centre where to eat today.':
  ('Tafeln verlangen oft einen Nachweis über geringes Einkommen, aber Suppenküchen, Tagesstätten und Kirchengemeinden geben meist eine warme Mahlzeit ohne Papiere aus. Frag beim Sozialdienst oder in einer Tagesstätte, wo du heute essen kannst.', 'I banchi alimentari chiedono spesso una segnalazione dei servizi sociali, ma mense, centri diurni e parrocchie di solito danno un pasto caldo senza documenti. Chiedi ai servizi sociali o a un centro diurno dove mangiare oggi.'),
 'Cafés, restaurants and public buildings will often give you drinking water or refill a bottle if you ask. Libraries, stations, hospitals and parks often have a tap or fountain, even when the map does not show it.':
  ('Cafés, Restaurants und öffentliche Gebäude geben dir oft Trinkwasser oder füllen deine Flasche auf, wenn du fragst (viele tragen den Aufkleber „Refill“). Bibliotheken, Bahnhöfe, Krankenhäuser und Parks haben oft einen Hahn oder Brunnen, auch wenn die Karte ihn nicht zeigt.', 'Bar, ristoranti ed edifici pubblici spesso ti danno acqua potabile o riempiono la bottiglia se lo chiedi. Biblioteche, stazioni, ospedali e parchi hanno spesso un rubinetto o una fontana, anche quando la mappa non lo mostra.'),
 'Public libraries, day centres, shopping centres and many places of worship let you sit inside for free during opening hours. In winter, many cities open warm spaces or extra places when it is very cold; social services or the town hall can tell you where.':
  ('In öffentlichen Bibliotheken, Tagesstätten, Einkaufszentren und vielen Kirchen kannst du während der Öffnungszeiten kostenlos sitzen. Im Winter öffnen viele Städte Wärmestuben, wenn es sehr kalt ist; der Sozialdienst oder das Rathaus kann dir sagen, wo.', 'Biblioteche, centri diurni, centri commerciali e molte chiese ti lasciano sedere dentro gratis negli orari di apertura. D’inverno molte città aprono spazi caldi quando fa molto freddo; i servizi sociali o il Comune sanno dirti dove.'),
}
def num(l, n, t):
    t = ALIAS.get(t, t)
    if t not in THING: return None
    a = THING[t][l]; return '%s %s' % (n, a[0] if n == '1' else a[1])
def things(l, s):
    parts = re.split(r', | and (?=\d)', s); out = []
    for p in parts:
        m = re.match(r'(\d+\+?) (.+)$', p)
        r = num(l, m[1], m[2]) if m else None
        if r is None: return None
        out.append(r)
    j = ' und ' if l == 'de' else ' e '
    return out[0] if len(out) == 1 else ', '.join(out[:-1]) + j + out[-1]
class T:
    def __init__(self, l, cities):
        self.l = l; self.x = X(l); self.sub = side(l)
        self.c = NAMES[l]; self.L = LAND[l]; self.un = collections.Counter(); self.ex = {}
        en2 = {}
        for k, v in SUBEN['en'].items(): en2[v] = self.sub[k]
        for k, v in SUBEN['fr'].items(): en2.setdefault(v, self.sub[k])
        en2['Public toilets'] = 'Öffentliche Toiletten' if l == 'de' else 'Bagni pubblici'; en2['Toilettes publiques'] = en2['Public toilets']
        self.kind = en2
    def C(self, n): return self.c.get(n, n)
    def hours(self, s):
        if not re.search(r'\d:\d|24/7|closed|\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b', s): return None
        d, m = DAYS[self.l], MON[self.l]
        s = re.sub(r'\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b', lambda k: d[k[1]], s)
        s = re.sub(r'\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b', lambda k: m[k[1]] if not (self.l == 'it' and False) else k[1], s)
        for a, b in sorted(W.items(), key=lambda q: -len(q[0])): s = re.sub(r'\b%s\b' % a, b[self.x], s)
        return s.replace('24/7', 'rund um die Uhr' if self.l == 'de' else '24 ore su 24')
    def t(self, s):
        """traduce una frase (texto sin escapar) o None"""
        l, x = self.l, self.x; de = l == 'de'
        if s in EXACT: return EXACT[s][x]
        if s in self.kind: return self.kind[s]
        if s in self.L: return self.L[s] if s != 'Switzerland' or not de else 'Schweiz'
        if s in HEAD: return HT[HEAD[s]][x]
        if s in ALIAS or s in THING: return THING[ALIAS.get(s, s)][l][1]
        if s.endswith(' · SupportNear'):
            r = self.t(s[:-14]); return r and r + ' · SupportNear'
        R = lambda p: re.match(p + r'$', s, re.S)
        m = R(r'(\d+(?:\.\d+)? k?m) from the centre')
        if m: return (m[1].replace('.', ',') + (' vom Zentrum' if de else ' dal centro'))
        if R(r'\d+(?:\.\d+)? k?m'): return s.replace('.', ',')
        m = R(r'Free help in (.+?): (\d.+)')
        if m:
            q = things(l, m[2])
            if q: return (('Kostenlose Hilfe in %s: %s' if de else 'Aiuto gratuito a %s: %s') % (self.C(m[1]), q))
        m = R(r'(All free|Other free|Free) help in ([^:·]+)')
        if m:
            land = m[2] in self.L; n = self.L.get(m[2]) or self.C(m[2])
            if de: return {'All free': 'Alle kostenlose Hilfe in ', 'Other free': 'Weitere kostenlose Hilfe in ', 'Free': 'Kostenlose Hilfe in '}[m[1]] + n
            return {'All free': 'Tutto l’aiuto gratuito ', 'Other free': 'Altro aiuto gratuito ', 'Free': 'Aiuto gratuito '}[m[1]] + ('in ' if land else 'a ') + n
        m = R(r'(.+) in ([^·:]+)')
        if m and m[1] in HEAD: return HT[HEAD[m[1]]][x] + (' in ' if de else ' a ') + self.C(m[2])
        m = R(r'Volunteer or donate food in ([^·:]+)')
        if m: return ('In %s mithelfen oder Essen spenden' if de else 'Volontariato e donazioni di cibo a %s') % self.C(m[1])
        m = R(r'Emergency in (.+): call (\d+)\.?')
        if m: return ('Notruf in %s: %s.' if de else 'Emergenza in %s: chiama il %s.') % (self.L[m[1]], m[2])
        m = R(r'Emergency: (\d+)')
        if m: return ('Notruf: ' if de else 'Emergenza: ') + m[1]
        m = R(r'SupportNear · Data from OpenStreetMap, updated (\S+) ·')
        if m: return ('SupportNear · Daten von OpenStreetMap, Stand %s ·' if de else 'SupportNear · Dati di OpenStreetMap, aggiornati al %s ·') % m[1]
        m = R(r'(.+?) within (\d+) km of the centre of (.+?), ([A-Z]\w+)(, and more: clothes, social help, legal aid and health care)?\. (Address, hours and phone where they are known\. No account, works with no signal\.|From the open map, updated by volunteers, checkable one by one\.)')
        if m:
            q = things(l, m[1])
            if q:
                a = ('%s im Umkreis von %s km um das Zentrum von %s, %s' if de else '%s entro %s km dal centro di %s, %s') % (q, m[2], self.C(m[3]), self.t(m[4]))
                if m[5]: a += ', dazu Kleidung, soziale Hilfe, Rechtshilfe und medizinische Hilfe' if de else ', e anche vestiti, aiuto sociale, aiuto legale e cure mediche'
                return a + '. ' + (('Adresse, Öffnungszeiten und Telefon, soweit bekannt. Ohne Konto, geht ohne Netz.' if de else 'Indirizzo, orari e telefono, quando si conoscono. Senza account, funziona senza segnale.') if m[6][0] == 'A'
                                   else ('Aus der offenen Karte, von Freiwilligen gepflegt, einzeln nachprüfbar.' if de else 'Dalla mappa aperta, aggiornata dai volontari, verificabili uno per uno.'))
        m = R(r'(\d+\+?) places? in (.+?), ([A-Z]\w+), with address, hours and phone where they are known\. Free map, no account, works with no signal\.')
        if m: return ('%s Orte in %s, %s, mit Adresse, Öffnungszeiten und Telefon, soweit bekannt. Kostenlose Karte, ohne Konto, geht ohne Netz.' if de else '%s luoghi a %s, %s, con indirizzo, orari e telefono, quando si conoscono. Mappa gratuita, senza account, funziona senza segnale.') % (m[1], self.C(m[2]), self.t(m[3]))
        m = R(r'(\d+\+?) places? within (\d+) km of the centre of (.+?) where you can get this for free\. From the open map, updated by volunteers\. Open the map to see them all and how to walk there\.')
        if m: return ('%s Orte im Umkreis von %s km um das Zentrum von %s, an denen du das kostenlos bekommst. Aus der offenen Karte, von Freiwilligen gepflegt. Öffne die Karte, um alle und den Fußweg dorthin zu sehen.' if de else '%s luoghi entro %s km dal centro di %s dove puoi averlo gratis. Dalla mappa aperta, aggiornata dai volontari. Apri la mappa per vederli tutti e sapere come arrivarci a piedi.') % (m[1], m[2], self.C(m[3]))
        m = R(r'(\d+) food banks? and free meal places? near the centre of (.+?)\. Many look for .*')
        if m: return ('%s Lebensmittelausgaben und Suppenküchen nahe dem Zentrum von %s. Viele suchen Freiwillige zum Sortieren, Kochen oder Ausliefern und nehmen haltbare Lebensmittel an. Ruf an oder schreib vorher und frag, was gebraucht wird.' if de else '%s banchi alimentari e mense vicino al centro di %s. Molti cercano volontari per smistare, cucinare o consegnare e accettano cibo a lunga conservazione. Chiama o scrivi prima di andare e chiedi cosa serve.') % (m[1], self.C(m[2]))
        m = R(r'(\d+) more (?:are|is) on the map without a name — .*')
        if m: return ('%s weitere sind ohne Namen auf der Karte: eine öffentliche Dusche, ein Brunnen, eine Tür ohne Schild. Öffne die Karte, um zu sehen, wo sie sind.' if de else 'Altri %s sono sulla mappa senza nome: una doccia pubblica, una fontana, una porta senza insegna. Apri la mappa per vedere dove sono.') % m[1]
        m = R(r'(\d+) of the (\d+) places with a name lists? opening hours and (\d+) a phone number; check before you go\.')
        if m: return ('Von den %s Orten mit Namen haben %s Öffnungszeiten und %s eine Telefonnummer; prüf es, bevor du losgehst.' if de else 'Dei %s luoghi con nome, %s indicano gli orari e %s un telefono; controlla prima di andare.') % (m[2], m[1], m[3])
        m = R(r'Open the (?:live )?map of (.+)')
        if m: return ('Karte von %s öffnen' if de else 'Apri la mappa di %s') % self.C(m[1])
        m = R(r'All cities in (.+)')
        if m: return ('Alle Städte in ' if de else 'Tutte le città in ') + self.L[m[1]]
        m = R(r'Where can I sleep tonight in (.+)\?')
        if m: return ('Wo kann ich heute Nacht in %s schlafen?' if de else 'Dove posso dormire stanotte a %s?') % self.C(m[1])
        m = R(r'Where can I get free food in (.+)\?')
        if m: return ('Wo bekomme ich in %s kostenloses Essen?' if de else 'Dove posso mangiare gratis a %s?') % self.C(m[1])
        m = R(r'Where are there free showers and toilets in (.+)\?')
        if m: return ('Wo gibt es in %s kostenlose Duschen und Toiletten?' if de else 'Dove ci sono docce e bagni gratuiti a %s?') % self.C(m[1])
        m = R(r'The closest to the centre: (.+)\. There (?:are|is) (\d+\+?) in total on the map, within (\d+) km\.')
        if m:
            li = re.sub(r'\((\d+)\.(\d+) km\)', r'(\1,\2 km)', m[1])
            return ('Am nächsten am Zentrum: %s. Insgesamt sind es %s auf der Karte, im Umkreis von %s km.' if de else 'I più vicini al centro: %s. In totale sulla mappa sono %s, entro %s km.') % (li, m[2], m[3])
        m = R(r'SupportNear is a free map of free help in (\d+) cities across (\d+) countries, in \d+ languages\. .*')
        if m: return ('SupportNear ist eine kostenlose Karte mit kostenloser Hilfe in %s Städten und %s Ländern, in 22 Sprachen. Ohne Konto, ohne Werbung, ohne Kosten. Die Orte kommen von OpenStreetMap; wenn einer geschlossen hat, kannst du es in seinem Eintrag melden, und alle sehen es. Einmal geöffnet, funktioniert sie auch ohne Verbindung, und du kannst eine ganze Stadt herunterladen.' if de else 'SupportNear è una mappa gratuita dell’aiuto gratuito in %s città e %s paesi, in 22 lingue. Senza account, senza pubblicità, senza costi. I luoghi vengono da OpenStreetMap; se uno ha chiuso, puoi segnalarlo dalla sua scheda e lo vedono tutti. Una volta aperta funziona anche senza connessione, e puoi scaricare un’intera città.') % (m[1], m[2])
        m = R(r'Free · No account · Works with no signal · In \d+ languages')
        if m: return 'Kostenlos · Ohne Konto · Geht ohne Netz · In 22 Sprachen' if de else 'Gratis · Senza account · Funziona senza segnale · In 22 lingue'
        m = R(r'supportnear\.com — a non-profit map of free help in (\d+) cities and (\d+) countries\. Print it .*')
        if m: return ('supportnear.com – eine gemeinnützige Karte mit kostenloser Hilfe in %s Städten und %s Ländern. Druck es aus und häng es auf, wo es jemand brauchen kann.' if de else 'supportnear.com: una mappa senza scopo di lucro dell’aiuto gratuito in %s città e %s paesi. Stampala e mettila dove può servire a qualcuno.') % (m[1], m[2])
        m = R(r'Free help near you · (.+)')
        if m: return EXACT['Free help near you'][x] + ' · ' + self.C(m[1])
        m = R(r'Cities on the map in (.+?): (\d+)\.? Free food, shelter, showers and other help, city by city\.')
        if m: return ('Städte auf der Karte in %s: %s. Kostenloses Essen, Unterkunft, Duschen und weitere Hilfe, Stadt für Stadt.' if de else 'Città sulla mappa in %s: %s. Cibo gratis, alloggio, docce e altro aiuto, città per città.') % (self.L[m[1]], m[2])
        m = R(r'(\d+) of the (\d+) .*')
        m = R(r'(\d+\+?) (.+)')
        if m:
            r = num(l, m[1], m[2]) or (m[1] + ' ' + EXACT[m[2]][x] if m[2] in EXACT else None)
            if r: return r
            if m[2] in ('places', 'place'): return m[1] + ((' Orte' if m[1] != '1' else ' Ort') if de else (' luoghi' if m[1] != '1' else ' luogo'))
        if s.endswith(' ·'):
            r = self.t(s[:-2]); return r and r + ' ·'
        if s.startswith(', '):
            r = self.t(s[2:]); return r and ', ' + r
        # descripcion de ficha: «Tipo, Ciudad · calle · Hours: ... · telefono»
        for k in sorted(self.kind, key=len, reverse=True):
            if s.startswith(k + ', '):
                rest = s[len(k) + 2:]; bits = rest.split(' · '); bits[0] = self.C(bits[0]); i = 1
                h = next((j for j, b in enumerate(bits) if b.startswith('Hours: ')), None)
                if h is not None:
                    e = len(bits) - 1 if re.match(r'\+?[\d\s();/.-]{6,}$', bits[-1]) and len(bits) - 1 > h else len(bits)
                    hh = self.hours(' · '.join(bits[h:e])[7:]) or ' · '.join(bits[h:e])[7:]
                    bits[h:e] = [('Öffnungszeiten: ' if de else 'Orari: ') + hh]
                return self.kind[k] + ', ' + ' · '.join(bits)
            j = s.find(' — ' + k + ' · ')
            if j > 0: return s[:j] + ' — ' + self.kind[k] + ' · ' + self.C(s[j + len(k) + 6:])
            if s.endswith(' — ' + k): return s[:-len(k)] + self.kind[k]
        if s in self.c: return self.c[s]
        h = self.hours(s) if len(s) < 260 and re.match(r'^[\w\s:,;·–\-/()+".|’\[\]]*$', s) and not re.search(r'[a-z]{4,}', re.sub(r'holidays|closed|sunrise|sunset|week|school', '', s)) else None
        if h is None and re.search(r'\d\d:\d\d', s) and re.search(r'\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b', s) and len(s) < 400:
            h = ''.join(q if q[:1] == '"' else (self.hours(q) or q).replace(' open ', ' geöffnet ' if de else ' aperto ') for q in re.split(r'("[^"]*")', s))
        return h
    def seg(self, raw, f):
        m = re.match(r'(\s*)(.*?)(\s*)$', raw, re.S); s = H.unescape(m[2])
        if not s or s.startswith(('http', 'width=')): return raw
        r = self.t(s.replace('\u00a0', ' '))
        if r is None:
            if re.search(r'\b(the|of|and|you|free|help|with|your|are|is|places?|open|hours|call|closed|near)\b', s, re.I): self.un[s] += 1; self.ex.setdefault(s, f)
            return raw
        return m[1] + H.escape(r, quote=True).replace('&#x27;', '’') + m[3]
    def ld(self, o, k, f, names):
        if isinstance(o, dict): return {a: self.ld(b, a, f, names) for a, b in o.items()}
        if isinstance(o, list): return [self.ld(b, k, f, names) for b in o]
        if k == 'inLanguage': return self.l
        if isinstance(o, str) and k in ('name', 'description', 'text', 'headline') and o not in names:
            r = self.t(o)
            if r is None and re.search(r'\b(the|of|and|you|free|help)\b', o, re.I): self.un['LD:' + o] += 1; self.ex.setdefault('LD:' + o, f)
            return r if r is not None else o
        return o
    def page(self, h, f):
        l = self.l; names = {H.unescape(q) for q in re.findall(r'<div class="pl-h"><a[^>]*>([^<]*)</a>', h)}
        if f.startswith('s/'): names |= {H.unescape(q) for q in re.findall(r'<h1[^>]*>([^<]*)</h1>', h)}
        h = re.sub(r'<html lang="\w+"', '<html lang="%s"' % l, h, count=1)
        keep = []
        def hold(m): keep.append(m.group(0)); return '\x00%d\x00' % (len(keep) - 1)
        def ldj(m):
            try: o = json.loads(m[2])
            except Exception: return hold(m)
            keep.append(m[1] + json.dumps(self.ld(o, '', f, names), ensure_ascii=False).replace('</', '<\\/') + m[3]); return '\x00%d\x00' % (len(keep) - 1)
        h = re.sub(r'(<script type="application/ld\+json"[^>]*>)(.*?)(</script>)', ldj, h, flags=re.S)
        h = re.sub(r'(<span class="ad">)([^<]*\d\d:\d\d[^<]*)(</span>)', lambda m: m[1] + H.escape(self.t(H.unescape(m[2])) or H.unescape(m[2])) + m[3], h)
        h = re.sub(r'(<span class="ad">)([^<]*24/7[^<]*)(</span>)', lambda m: m[1] + m[2].replace('24/7', 'rund um die Uhr' if l == 'de' else '24 ore su 24') + m[3], h)
        h = re.sub(r'<script.*?</script>|<style.*?</style>|<svg.*?</svg>|<meta http-equiv[^>]*>|<span class="ad">.*?</span>|<dd class="ad">.*?</dd>', hold, h, flags=re.S)
        h = re.sub(r'(<div class="pl-h"><a[^>]*>)([^<]*)(</a>)', lambda m: m[1] + hold(re.match(r'(.*)', m[2], re.S)) + m[3], h)
        if f.startswith('s/'): h = re.sub(r'(<h1[^>]*>)([^<]*)(</h1>)', lambda m: m[1] + hold(re.match(r'(.*)', m[2], re.S)) + m[3], h)
        h = re.sub(r'(<h1>[^<]*?) <small[^>]*>[^<]*</small></h1>', r'\1</h1>', h)
        h = re.sub(r'((?:content|aria-label|title|alt)=")([^"]*)(")', lambda m: m[1] + self.seg(m[2], f) + m[3], h)
        h = re.sub(r'>([^<]+)<', lambda m: '>' + (self.seg(m[1], f) if '\x00' not in m[1] else m[1]) + '<', h)
        if l == 'de': h = re.sub(r'(<p class="note guia">)[^\n]*?</p>', r'\1Ratgeber: <a href="../blog/notschlafstellen">Notschlafstellen und kostenlose Hilfe in Deutschland, Österreich und der Schweiz</a></p>', h)
        h = h.replace('"en_US"', '"%s"' % {'de': 'de_DE', 'it': 'it_IT'}[l])
        return re.sub(r'\x00(\d+)\x00', lambda m: keep[int(m[1])], h)
FR = [("Aide gratuite près d’ici", 'Free help near you'), ('Repas · Un lit · Une douche · Vêtements · Un médecin', 'Food · A bed · A shower · Clothes · A doctor'), ('>Nourriture<', '>Food<'), ('>Hébergement<', '>Shelter and beds<'), ('>Douches<', '>Showers and toilets<'), ('>Vêtements<', '>Free clothes<'), ('>Santé<', '>Health care<'),
 ('Scanne avec l’appareil photo du téléphone', 'Scan with your phone camera'), ('ou tape', 'or type'), ('Gratuit · Sans compte · Marche sans réseau · En 20 langues', 'Free · No account · Works with no signal · In 20 languages'), ('En 22 langues', 'In 22 languages'),
 ('Suisse — urgences : appelle le ', 'Emergency in Switzerland: call '), ('Gratuit depuis n’importe quel téléphone, même sans crédit. La carte a les autres numéros d’aide du pays.', 'Free from any phone, no credit needed. The map has the other helplines of the country.'),
 ('Erreur ou fermé ? Corrige-le sur OpenStreetMap', 'Wrong or closed? Fix it on OpenStreetMap'), ('Autres aides gratuites à proximité', 'Other free help nearby'), ('Pas de nom de rue. Sers-toi de la carte.', 'No street name. Use the map.'),
 ('On ne connaît pas les horaires. Appelle avant d’y aller si tu peux, ou vas-y tôt.', 'We do not know the hours. Call before you go if you can.'), ('Qui est derrière', 'Who is behind this'), ('>Adresse<', '>Address<'), ('>Horaires<', '>Hours<'), ('>Téléphone<', '>Phone<'), ('>Appeler<', '>Call<'), ('Ouvrir la carte', 'Open the map'),
 ('Données OpenStreetMap, mises à jour le ', 'Data from OpenStreetMap, updated '), ('Horaires: ', 'Hours: '), (', Suisse', ', Switzerland'), ('Bénévolat et dons alimentaires à ', 'Volunteer or donate food in '), ('Distributions de repas à ', 'Food banks in '), ('Hébergements d’urgence à ', 'Shelters in '),
 ('Douches gratuites à ', 'Free showers in '), ('Vêtements gratuits à ', 'Free clothes in '), ('Aide gratuite à ', 'Free help in '), ('Urgences : ', 'Emergency: '), ('social-fr.jpg', 'social.jpg')]
def fr2en(h):
    for a, b in FR: h = h.replace(a, b).replace(a.replace('’', '&#x27;'), b)
    h = re.sub(r'à (\d[\d.]* k?m) du centre', r'\1 from the centre', h)
    h = re.sub(r'(\d+) lieux de distribution alimentaire près du centre de ([^.]+)\. [^<"]*', r'\1 food banks and free meal places near the centre of \2. Many look for x', h)
    h = re.sub(r'supportnear\.com — une carte à but non lucratif de l[’\'&#x27;]+aide gratuite dans (\d+) villes et (\d+) pays\.[^<]*', r'supportnear.com — a non-profit map of free help in \1 cities and \2 countries. Print it x', h)
    d = dict(lun='Mon', mar='Tue', mer='Wed', jeu='Thu', ven='Fri', sam='Sat', dim='Sun')
    h = re.sub(r'>[^<]*\d\d:\d\d[^<]*<|content="[^"]*\d\d:\d\d[^"]*"', lambda m: re.sub(r'\bfermé\b', 'closed', re.sub(r'jours fériés', 'holidays', re.sub(r'\b(lun|mar|mer|jeu|ven|sam|dim)\b', lambda k: d[k[1]], m[0]))), h)
    return re.sub(r'"inLanguage": ?"fr"', '"inLanguage": "en"', h)
NEED = r'(?:-(?:food|health|hygiene|shelter|social|warm|water|clothes|volunteer|legal))?'
def main():
    man = {}
    for c, l in (('germany', 'de'), ('austria', 'de'), ('italy', 'it')):
        for b in set(re.sub(r'-(food|health|hygiene|shelter|social|warm|water|clothes|volunteer|legal)$', '', q) for q in re.findall(r'c/([\w-]+)"', rd('country/%s.html' % c).replace('.en"', '"'))): man[b] = l
    tr = {l: T(l, None) for l in ('de', 'it')}; made = []; en = []; todo = []
    for b, l in sorted(man.items()):
        for p in glob.glob(D + 'c/%s*.html' % b):
            f = os.path.relpath(p, D)
            if re.match(r'c/%s%s(\.cartel)?\.html$' % (re.escape(b), NEED), f): todo.append((f, l))
    for p in glob.glob(D + 'c/zurich*.en.html'): todo.append((os.path.relpath(p, D), 'de'))
    enset = {f[:-5] for f, l in todo if not f.endswith(('.cartel.html', '.en.html'))}
    for f, l in todo:
        h = rd(f)
        if 'http-equiv="refresh"' in h: continue
        if f.endswith('.en.html'):                     # Zurich: la inglesa ya existe; la francesa pasa a aleman
            g = f.replace('.en.html', '.html'); base = g[:-5]
            if '<html lang="de"' in rd(g): continue
            wr(g, rel(tr[l].page(h.replace(SITE + base + '.en"', SITE + base + '"'), g), base, l, ''))
            wr(f, rel(h, base, l, '.en')); made += [g]; en += [f]; continue
        if '<html lang="en"' not in h: continue
        base = f[:-5]
        if f.endswith('.cartel.html'): wr(f, tr[l].page(h, f)); made.append(f); continue
        e = rel(h, base, l, '.en')
        e = re.sub(r'href="([\w-]+)"', lambda m: 'href="%s.en"' % m[1] if 'c/' + m[1] in enset else m[0], e)
        wr(base + '.en.html', e); en.append(base + '.en.html')
        wr(f, rel(tr[l].page(h, f), base, l, '')); made.append(f)
    for c, l in (('germany', 'de'), ('austria', 'de'), ('italy', 'it')):
        f = 'country/%s.html' % c; h = rd(f)
        if '<html lang="en"' in h: wr(f, tr[l].page(h, f)); made.append(f)
    man['zurich'] = 'de'
    for f in ('c/zurich-volunteer.html', 'c/zurich-clothes.html', 'c/zurich.cartel.html'):
        if os.path.exists(D + f) and '<html lang="fr"' in rd(f): wr(f, tr['de'].page(fr2en(rd(f)), f)); made.append(f)
    for p in glob.glob(D + 's/*.html'):
        f = os.path.relpath(p, D); h = rd(f); m = re.search(r'href="\.\./c/([\w-]+)"', h)
        if not m: continue
        b = re.sub(r'-(food|health|hygiene|shelter|social|warm|water|clothes|volunteer|legal)$', '', m[1]); l = man.get(b)
        if b == 'zurich' and '<html lang="fr"' in h: h = fr2en(h).replace('<html lang="fr"', '<html lang="en"')
        if l and re.search(r'<html lang="en"', h): wr(f, tr[l].page(h, f)); made.append(f)
    print('deit: %d traducidas, %d en ingles' % (len(made), len(en)))
    un = [(n, s, tr[l].ex[s]) for l in tr for s, n in tr[l].un.most_common()]
    print('sin traducir', len(un))
    for n, s, f in un[:int(os.environ.get('SHOW', '60'))]: print('  ', n, f, '|', s[:260])
    return made, en
def rel(h, base, l, suf):
    """canonica, og:url y hreflang de la pareja (idioma local + ingles)"""
    u = SITE + base
    h = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>' + u + suf, h, count=1); h = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>' + u + suf, h, count=1)
    alt = '<link rel="alternate" hreflang="%s" href="%s"><link rel="alternate" hreflang="en" href="%s.en"><link rel="alternate" hreflang="x-default" href="%s">' % (l, u, u, u)
    h, n = re.subn(r'(?:<link rel="alternate" hreflang="[^"]*" href="[^"]*">\s*)+', lambda m: alt + '\n', h, count=1)
    if not n: h, n = re.subn(r'(<link rel="canonical" href="[^"]*">)', lambda m: m[1] + alt, h, count=1)
    assert n == 1, base
    if suf: h = re.sub(r'(<script type="application/ld\+json"[^>]*>)(.*?)(</script>)', lambda m: m[1] + m[2].replace(u + '"', u + suf + '"') + m[3], h, flags=re.S)
    return h
if __name__ == '__main__': main()
