"""Monetización ronda 4 (1/2-dic-2026): hubs de precios (puestos 46-53 de clics en GSC 3-30 nov: /en/flights/from/berlin,
/from/lisbon, /to/bangkok, /to/dubai, /to/seoul, /to/tenerife, /to/tokyo y sus versiones ES).

- dest_block(): bloque "Dónde dormir en X" / "Where to stay in X" de los hubs /vuelos/a/ y /en/flights/to/, tras la
  tabla de precios. Tres párrafos cortos con un solo enlace cada uno: el hotel de mejor calidad-precio de top3hotels.com
  (ficha de Booking por CJ, con su nota y precio "cuando lo revisamos"), la búsqueda de Booking de la ciudad con dest_id
  (con las fechas del vuelo más barato si aún no han pasado) y GetYourGuide. Nada inventado: los datos salen de
  _hlc/top3.json y de booking_dest.json; sin dest_id no hay enlace de ciudad.
- orig_line(): frase de hotel en el destino más barato con dest_id en los hubs /vuelos/desde/ y /en/flights/from/.
- sid propios para medir en CJ: hlc-hub-texto-hotel, hlc-hub-texto-gyg, hlc-hub-desde-hotel.
Lo llaman gen_prices.dest_page y orig_page (sobrevive al workflow) y tools/money_hubs_r4.py en las páginas ya hechas.
Bloques entre <!--hlc-m4--> y <!--/hlc-m4--> (idempotente).
"""
import datetime
import html as _h
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bk  # noqa: E402
import money as M  # noqa: E402
import money_r3 as M3  # noqa: E402
import top3 as T3  # noqa: E402

S_HOTEL, S_GYG, S_ORIG = 'hlc-hub-texto-hotel', 'hlc-hub-texto-gyg', 'hlc-hub-desde-hotel'
A, Z = '<!--hlc-m4-->', '<!--/hlc-m4-->'
MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']


def _future(d):
    d = (d or '')[:10]
    return d if re.match(r'\d{4}-\d{2}-\d{2}$', d) and d > datetime.date.today().isoformat() else None


def _fd(d, en):
    y, m, dd = d.split('-')
    return f'{int(dd)} {MON[int(m) - 1]}' if en else f'{int(dd)} de {MES[int(m) - 1]}'


def _a(href, text, kind, city=None):
    return M.link(href, text, kind, city)


def _city_url(city, key, en, sid, ci=None, co=None):
    u = M.hotel_url(city, 'en' if en else 'es', sid, key)
    if u and ci:
        u = bk.with_dates(u, ci, co)
    return u


def dest_block(name, key, en, ll=None, ci=None, co=None):
    """name: nombre que ve el lector; key: nombre en español (clave de booking_dest.json); ll: (lat, lng, names, weak)."""
    ci = _future(ci)
    co = _future(co) if ci else None
    e = _h.escape
    ps = []
    c = None
    if ll:
        try:
            c = T3.find(*ll)
        except Exception:
            c = None
    v = next((h for h in (c[6] if c else []) if h[1] == 'v'), None)
    if v and v[7]:
        hn, area, score, nightly = v[0], v[2], v[3], v[6]
        area = area if area and not re.search(r'\d', area) else ''
        link = _a(M3.hotel_page(v[7], 'en' if en else 'es', S_HOTEL), e(hn), 'hotel', name)
        if en:
            ps.append(f'Of the hotels in {e(name)} we have checked on top3hotels.com, the best value is {link}'
                      + (f' ({e(area)})' if area else '') + f', with a guest score of {score}'
                      + (f' and rooms from about €{nightly} a night when we checked' if nightly else '') + '.')
        else:
            ps.append(f'De los hoteles de {e(name)} que hemos revisado en top3hotels.com, el de mejor relación calidad-precio es {link}'
                      + (f' ({e(area)})' if area else '') + f', con un {str(score).replace(".", ",")} de nota de huéspedes'
                      + (f' y habitaciones desde unos {nightly} € la noche cuando lo revisamos' if nightly else '') + '.')
    cu = _city_url(name, key, en, S_HOTEL, ci, co)
    if cu:
        if en:
            t = f'hotels in {e(name)} from {_fd(ci, True)} to {_fd(co, True)}' if ci and co else f'hotels in {e(name)} for your dates'
            ps.append(f'Already found a cheap flight? Look at {_a(cu, t, "hotel", name)} before you pay for it: '
                      'a cheap fare with an expensive room is no longer a deal.')
        else:
            t = f'hoteles en {e(name)} del {_fd(ci, False)} al {_fd(co, False)}' if ci and co else f'hoteles en {e(name)} para tus fechas'
            ps.append(f'¿Ya tienes el vuelo barato? Mira {_a(cu, t, "hotel", name)} antes de pagarlo: '
                      'con el vuelo barato y el hotel caro, el chollo se queda en nada.')
    if not ps:
        return ''
    g = M.gyg_url(key if not en else name, 'en' if en else 'es', S_GYG)
    if en:
        ps.append(f'Timed museum entries and day trips sell out first in high season: here are {_a(g, "tours and tickets in " + e(name), "gyg")} with their prices.')
        h2 = f'Where to stay in {e(name)}'
    else:
        ps.append(f'Las entradas con hora y las excursiones de un día son lo primero que se agota en temporada alta: aquí tienes {_a(g, "visitas y entradas en " + e(name), "gyg")} con sus precios.')
        h2 = f'Dónde dormir en {e(name)}'
    return A + f'<h2>{h2}</h2><div class="txt guide">' + ''.join(f'<p>{p}</p>' for p in ps) + '</div>' + Z


def orig_line(cands, en):
    """cands: [(nombre visible, clave ES, precio, ida, vuelta)] por precio. Frase con el primero que tenga dest_id."""
    e = _h.escape
    for name, key, price, ci, co in cands[:4]:
        ci = _future(ci)
        co = _future(co) if ci else None
        u = _city_url(name, key, en, S_ORIG, ci, co)
        if not u:
            continue
        if en:
            t = f'hotels in {e(name)} for those dates' if ci else f'hotels in {e(name)} for your dates'
            s = f'Going for {e(name)} at €{price}? Before you book the flight, check {_a(u, t, "hotel", name)}' + (f' ({_fd(ci, True)} to {_fd(co, True)}).' if ci and co else '.')
        else:
            t = f'hoteles en {e(name)} para esas fechas' if ci else f'hoteles en {e(name)} para tus fechas'
            s = f'¿Te vale {e(name)} por {price} €? Antes de reservar el vuelo, mira {_a(u, t, "hotel", name)}' + (f' (del {_fd(ci, False)} al {_fd(co, False)}).' if ci and co else '.')
        return A + f'<p style="max-width:820px">{s}</p>' + Z
    return ''
