"""Monetización ronda 2 (1/2-dic-2026): bloque de hoteles con las fechas del chollo en /chollos/, /en/deals/ y las ideas.

Lo llaman gen_deals (list_page de /chollos/ e ideas ES) y gen_en (/en/deals/ e ideas EN), así que sobrevive al
workflow. Reglas de Carlos: Booking por CJ (17288959) con dest_id y fechas del chollo; hlc.js cambia a trivago al
clic en los países aprobados (data-tvcity). Un enlace de afiliado por párrafo, textos distintos en cada frase,
sid hlc-ideas-texto para medir en CJ. Sin dest_id no hay frase (Booking sin dest_id falla).
Páginas sin chollos: Puente de diciembre (hasta el 8-dic-2026) propone escapadas sin avión con fechas del puente;
larga distancia enlaza las páginas de datos de rutas a Asia y Latinoamérica (enlaces internos, sin afiliado).
Idempotente: va dentro de <section class="hlc-mideas" data-m="1">.
"""
import datetime
import html as _h
import os
import sys
from urllib.parse import quote

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bk  # noqa: E402
import money as M  # noqa: E402

SID = 'hlc-ideas-texto'
MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']


def _d(s, lang):
    try:
        x = datetime.date.fromisoformat((s or '')[:10])
    except ValueError:
        return ''
    return f'{x.day} {MES[x.month - 1][:3]}' if lang == 'es' else f'{x.day} {MON[x.month - 1]}'


def _norm(x, lang):
    """Acepta un chollo de gen_deals (facts) o una fila de chollos/feed.json."""
    if 'facts' in x:
        f = x['facts']
        d_es, o_es = f.get('destino'), f.get('origen')
        o, d = o_es, d_es
        if lang == 'en':
            try:
                import gen_en as _E
                o, d = _E.names(x)
            except Exception:
                pass
        return {'o': o, 'd': d, 'd_es': d_es, 'ida': f.get('ida'), 'vuelta': f.get('vuelta'), 'price': x.get('price')}
    from en_names import city_en
    d_es = x.get('destination')
    return {'o': x.get('origin') if lang == 'es' else city_en(x.get('origin') or ''), 'd': d_es if lang == 'es' else city_en(d_es or ''),
            'd_es': d_es, 'ida': x.get('depart'), 'vuelta': x.get('return'), 'price': x.get('price_eur')}


def _hotel(city_es, city_shown, lang, ida, vuelta):
    u = M.hotel_url(city_shown or city_es, lang, SID, key=city_es)
    if not u:
        return None
    return bk.with_dates(u, ida, vuelta)


def _a(u, t, city):
    return M.link(u, _h.escape(t), 'hotel', city)


ES_T = [lambda o, d, f, a: f'Si coges el {o} → {d} ({f}), {a}: con las fechas ya puestas ves el precio real de esas noches.',
        lambda o, d, f, a: f'Para el {o} → {d}, aquí tienes {a}; así sabes cuánto sale el viaje entero antes de comprar el vuelo.',
        lambda o, d, f, a: f'¿Te cuadra el de {o} a {d}? Mira {a}, que en estas fechas lo bien situado se va pronto.']
ES_A = ['los hoteles libres en {d} para esas fechas', 'alojamiento en {d} para esas noches', 'qué hoteles quedan en {d} del {i} al {v}']
EN_T = [lambda o, d, f, a: f'If you take the {o} to {d} deal ({f}), {a}: the dates are already filled in, so you see the real price.',
        lambda o, d, f, a: f'For the {o} to {d} fare, here are {a}, so you know what the whole trip costs before you book the flight.',
        lambda o, d, f, a: f'Does the {o} to {d} deal work for you? Check {a}; well-located rooms go first on these dates.']
EN_A = ['the hotels still free in {d} for those dates', 'places to stay in {d} for those nights', 'which hotels are left in {d} from {i} to {v}']


def _deal_lines(deals, lang, maxn=3):
    seen, out = set(), []
    for x in sorted((_norm(x, lang) for x in deals), key=lambda r: r['price'] or 99999):
        if len(out) >= maxn or not x['d_es'] or x['d_es'] in seen or not x['ida']:
            continue
        u = _hotel(x['d_es'], x['d'], lang, x['ida'], x['vuelta'])
        if not u:
            continue
        seen.add(x['d_es'])
        k = len(out)
        i, v = _d(x['ida'], lang), _d(x['vuelta'] or x['ida'], lang)
        fechas = f'del {i} al {v}' if lang == 'es' else f'{i} to {v}'
        anchor = (ES_A if lang == 'es' else EN_A)[k].format(d=x['d'], i=i, v=v)
        txt = (ES_T if lang == 'es' else EN_T)[k](_h.escape(x['o'] or ''), _h.escape(x['d']), fechas, _a(u, anchor, x['d']))
        out.append(f'<p>{txt}</p>')
    return out


def _wrap(h2, body):
    return (f'<section class="sec hlc-mideas" {M.MARK} style="padding-top:10px"><h2>{h2}</h2>'
            f'<div class="txt guide">{body}</div></section>')


def puente(lang, today=None):
    today = today or datetime.date.today().isoformat()
    if lang != 'es' or today > '2026-12-08':
        return ''
    ci, co = '2026-12-05', '2026-12-08'
    lis = []
    for c, guide in (('Sevilla', '/destinos/sevilla/'), ('Málaga', '/destinos/malaga/'), ('Barcelona', '/destinos/barcelona/')):
        u = _hotel(c, c, 'es', ci, co)
        if u:
            g = f' (y <a href="{guide}">qué ver en {c}</a>)' if os.path.isfile(guide.strip('/') + '/index.html') else ''
            lis.append(f'<li>{_a(u, f"Hoteles en {c} del 5 al 8 de diciembre", c)}{g}</li>')
    colomera = bk.with_dates('https://www.kqzyfj.com/click-101900924-17288959?sid=' + SID + '&url='
                             + quote('https://www.booking.com/hotel/es/h10-palacio-colomera.html?lang=es', safe=''), ci, co)
    body = ('<p>Para el puente de 2026 (el domingo 6 es la Constitución y el martes 8 la Inmaculada) no hemos encontrado ningún vuelo que pase nuestro listón de chollo. '
            'Si te escapas en tren o en coche, Córdoba es de los destinos que más se leen en la web estos días: aquí tienes '
            '<a href="/que-hacer-en-cordoba-durante-el-puente-de-la-inmaculada/">qué hacer en Córdoba en el puente de la Inmaculada</a>.</p>'
            f'<p>Para dormir junto a Las Tendillas, donde se monta el alumbrado, el {M.link(colomera, "H10 Palacio Colomera del 5 al 8 de diciembre", "hotel", "Córdoba")} '
            'tenía un 9,2 en Booking cuando lo revisamos.</p>'
            + (f'<p>Otras ciudades con hoteles para esas noches:</p><ul>{"".join(lis)}</ul>' if lis else ''))
    return _wrap('Si este puente no vuelas', body)


def longhaul(lang):
    if lang == 'es':
        ls = [('/vuelos/asia-desde-europa/', 'Vuelos baratos a Asia desde Europa: precios de hoy'),
              ('/vuelos/latinoamerica-desde-espana/', 'Vuelos baratos a Latinoamérica desde España'),
              ('/vuelos/datos/mes-mas-barato/', 'El mes más barato para volar a cada destino')]
        h2, p = 'Mientras no hay chollo de larga distancia', 'Los chollos a otro continente duran poco. Mientras sale el siguiente, estos son los precios normales que vemos cada día, para saber qué es una buena oferta cuando aparezca:'
    else:
        ls = [('/en/flights/asia-from-europe/', 'Cheap flights to Asia from Europe: today\'s fares'),
              ('/en/flights/latin-america-from-spain/', 'Cheap flights to Latin America from Spain'),
              ('/en/flights/data/cheapest-month/', 'The cheapest month to fly to each destination')]
        h2, p = 'While there is no long-haul deal', 'Long-haul deals do not last. Until the next one lands, these are the regular fares we track every day, so you can spot a real bargain when it appears:'
    ls = [(u, t) for u, t in ls if os.path.isfile(u.strip('/') + '/index.html')]
    if not ls:
        return ''
    return _wrap(h2, f'<p>{p}</p><ul>' + ''.join(f'<li><a href="{u}">{_h.escape(t)}</a></li>' for u, t in ls) + '</ul>')


# Monetización ronda 5 (2-dic-2026): enlaces internos de las ideas de fin de semana y de presupuesto a las páginas de
# datos propios con el mismo propósito (escapadas por ciudad, menos de 50). Salen haya o no chollos ese día.
MORE = {
    'fin-de-semana': ('Escapadas de fin de semana desde tu ciudad', 'Además de los chollos, estos son los destinos a menos de 2.000 km con el precio normal de hoy:',
                      [('/vuelos/escapadas/desde-madrid/', 'Escapadas de fin de semana desde Madrid'),
                       ('/vuelos/escapadas/desde-barcelona/', 'Escapadas de fin de semana desde Barcelona'),
                       ('/vuelos/escapadas/desde-londres/', 'Escapadas de fin de semana desde Londres'),
                       ('/vuelos/escapadas/desde-dublin/', 'Escapadas de fin de semana desde Dublín')]),
    'weekend-getaways': ('Weekend breaks from your city', 'Beyond the deals, these are the destinations under 2,000 km with today\'s regular fares:',
                         [('/en/flights/weekend-breaks/from-london/', 'Weekend breaks from London'),
                          ('/en/flights/weekend-breaks/from-manchester/', 'Weekend breaks from Manchester'),
                          ('/en/flights/weekend-breaks/from-dublin/', 'Weekend breaks from Dublin'),
                          ('/en/flights/weekend-breaks/from-madrid/', 'Weekend breaks from Madrid'),
                          ('/en/flights/weekend-breaks/from-barcelona/', 'Weekend breaks from Barcelona')]),
    'menos-de-100-euros': ('Si quieres bajar de 50 €', 'Con menos presupuesto todavía, estas páginas recogen las rutas que hoy salen por menos de 50 € ida y vuelta:',
                           [('/chollos/ideas/menos-de-50-euros/', 'Chollos por menos de 50 euros ida y vuelta'),
                            ('/vuelos/menos-de-50/desde-madrid/', 'Vuelos por menos de 50 € desde Madrid'),
                            ('/vuelos/menos-de-50/desde-londres/', 'Vuelos por menos de 50 € desde Londres'),
                            ('/chollos/ideas/fin-de-semana/', 'Escapadas de fin de semana baratas')]),
    'under-100': ('Going under €50', 'On an even tighter budget, these pages list the routes going for under €50 (or £50) return today:',
                  [('/en/deals/ideas/under-50/', 'Deals under €50 return'),
                   ('/en/flights/under-50/from-london/', 'Flights under £50 from London'),
                   ('/en/flights/under-50/from-madrid/', 'Flights under €50 from Madrid'),
                   ('/en/deals/ideas/weekend-getaways/', 'Cheap weekend getaways')]),
}


def more(key, lang='es'):
    if key not in MORE:
        return ''
    h2, intro, ls = MORE[key]
    ls = [(u, t) for u, t in ls if os.path.isfile(u.strip('/') + '/index.html')]
    if not ls:
        return ''
    return (f'<section class="sec hlc-mideas-more" {M.MARK} style="padding-top:10px"><h2>{_h.escape(h2)}</h2>'
            f'<div class="txt guide"><p>{_h.escape(intro)}</p><ul>'
            + ''.join(f'<li><a href="{u}">{_h.escape(t)}</a></li>' for u, t in ls) + '</ul></div></section>')


def block(deals, lang='es', key=''):
    return _block_r2(deals, lang, key) + more(key, lang)


def _block_r2(deals, lang='es', key=''):
    """deals: los chollos de la página. key: slug de la idea ('chollos' / 'deals' para los listados)."""
    if not deals:
        if key == 'puente-diciembre-2026':
            return puente(lang)
        if key in ('larga-distancia', 'long-haul'):
            return longhaul(lang)
        return ''
    lines = _deal_lines(deals, lang)
    if not lines:
        return ''
    h2 = 'Dónde dormir con estos chollos' if lang == 'es' else 'Where to stay on these deals'
    return _wrap(h2, ''.join(lines))
