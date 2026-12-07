# -*- coding: utf-8 -*-
"""Reader experience layer (7 Dec 2026). No account, no cookies, nothing sent to third parties.
Site-wide (js(l) is appended to the shared footer script, CSS to the stylesheet):
  - page-to-page view transitions, reading progress bar with minutes left on articles
  - instant search palette ("/" or Ctrl/Cmd+K, or the Search link in the header) over /LANG/search.json, with tools and recently viewed pages
  - bottom bar on phones (Today, Places, Tools, My trip, Search) that hides while reading down
  - photo zoom, copy-link on every h2 of an article, recently viewed pages (localStorage only)
Pages:
  /LANG/my-trip/   trip builder: pick places, best order by road km from the airport you land at, legs, days, both-airport comparison,
                   map, share link, Google Maps and GPX export. Road km from pages_geo (OSRM); times at 34 to 42 km/h like the rest of the site.
  /LANG/compare/   two or three places side by side (type, regency, entrance fee, best time, km from each airport, km between them)
Helpers for build.py and pages_geo: home_map(g, l) (interactive island map on the front page), trip_button(g, a, l).
Data for the tools: /data/app-LANG.json (written here; same numbers as /data/sumba-places.csv)."""
import html, json
import pages_hubs, pages_geo, pages_tools

def esc(s): return html.escape(str(s), quote=True)
def _j(o): return json.dumps(o, ensure_ascii=False, separators=(",", ":"))
COL = {"beach": "#1f7a8c", "water": "#2a6fdb", "village": "#a3271c", "view": "#c77d1a", "nature": "#3d7a3a", "town": "#555"}

S = {
 "en": {"search_ph": "Search places, guides and news", "tools": "Tools", "recent": "Recently viewed", "nores": "Nothing found. Try another word.", "close": "Close", "hint": "↑ ↓ to move · Enter to open · Esc to close",
        "b_today": "Today", "b_places": "Places", "b_tools": "Tools", "b_trip": "My trip", "b_search": "Search", "left": "min left", "copied": "Link copied", "copy_h": "Copy link to this section", "pk_done": "{n} of {t} packed", "share": "Share", "shared": "Link copied", "cont": "Continue where you left off", "cont_x": "Close", "rv_h": "You looked at recently", "pk_reset": "Clear ticks", "pk_hint": "Tick what is already in your bag. Saved on this device only.", "zoom": "Enlarge photo",
        "add": "Add to my trip", "added": "In my trip ✓", "open_trip": "Open my trip", "cmp": "Compare with another place",
        "t_title": "Sumba trip builder: plan your route between places", "t_h1": "My trip: build your route around Sumba", "t_desc": "Pick the places you want to see in Sumba and get the best order by road, the kilometres and driving time of each leg, the days you need and which airport to land at. Free, no account.",
        "t_lead": "Choose places, tell us where you land and where you leave, and the planner orders the stops to keep the driving short. Everything stays in your browser.",
        "t_add": "Add a place", "t_addbtn": "Add", "t_start": "I land at", "t_end": "I leave from", "t_opt": "Best order", "t_clear": "Clear", "t_empty": "Your trip is empty. Add places above, or press “Add to my trip” on any place page.",
        "t_saved": "Add my saved places", "t_leg": "Leg", "t_total": "Total: {k} km by road, about {t} of driving.", "t_days": "Rough guide: {d} days, at no more than {s} stops and {h} hours of driving a day.",
        "t_air": "Landing at {a} and leaving from {b} would be {k} km: {x} km shorter.", "t_air_ok": "Of the four airport combinations, this one is the shortest.", "t_share": "Copy link to this trip", "t_gmaps": "Open in Google Maps", "t_gpx": "Download GPX", "t_print": "Print",
        "t_up": "Move up", "t_down": "Move down", "t_rm": "Remove", "t_note": "Road distances were calculated with OSRM on OpenStreetMap roads. Driving times are our estimate at an average of 34 to 42 km/h. The order is the shortest we find by road, not a judgement about what to see first: check opening days, tides and ceremonies on each place page.",
        "t_from": "from the previous stop", "t_same": "Same airport", "t_suggest": "Popular first picks",
        "c_title": "Compare places in Sumba side by side", "c_h1": "Compare places in Sumba", "c_desc": "Put two or three beaches, waterfalls, villages or viewpoints of Sumba side by side: entrance fee, best time, distance from each airport and distance between them.",
        "c_lead": "Choose two or three places. The table reads the facts from each place page.", "c_pick": "Place", "c_type": "Type", "c_reg": "Regency", "c_entry": "Entrance fee", "c_best": "Best time", "c_between": "Road distance between them", "c_page": "Full guide", "c_none": "Choose at least two places.",
        "m_h": "Explore the island", "m_p": "{n} places with their own guide. Tap a dot, or filter by type.", "m_all": "All", "m_build": "Build my trip", "m_cmp": "Compare places", "m_from": "{k} km from {h}", "crumb_t": "My trip", "crumb_c": "Compare"},
 "es": {"search_ph": "Busca lugares, guías y noticias", "tools": "Herramientas", "recent": "Visto hace poco", "nores": "No hay resultados. Prueba con otra palabra.", "close": "Cerrar", "hint": "↑ ↓ para moverte · Intro para abrir · Esc para cerrar",
        "b_today": "Hoy", "b_places": "Lugares", "b_tools": "Útiles", "b_trip": "Mi viaje", "b_search": "Buscar", "left": "min restantes", "copied": "Enlace copiado", "copy_h": "Copiar el enlace a este apartado", "pk_done": "{n} de {t} en la maleta", "share": "Compartir", "shared": "Enlace copiado", "cont": "Seguir donde lo dejaste", "cont_x": "Cerrar", "rv_h": "Lo último que miraste", "pk_reset": "Borrar marcas", "pk_hint": "Marca lo que ya tienes en la maleta. Se guarda solo en este dispositivo.", "zoom": "Ampliar la foto",
        "add": "Añadir a mi viaje", "added": "En mi viaje ✓", "open_trip": "Abrir mi viaje", "cmp": "Comparar con otro lugar",
        "t_title": "Planificador de ruta por Sumba: organiza tu viaje entre lugares", "t_h1": "Mi viaje: monta tu ruta por Sumba", "t_desc": "Elige los lugares que quieres ver en Sumba y obtén el mejor orden por carretera, los kilómetros y el tiempo de cada tramo, los días que necesitas y en qué aeropuerto aterrizar. Gratis y sin cuenta.",
        "t_lead": "Elige lugares, dinos dónde aterrizas y desde dónde te vas, y el planificador ordena las paradas para conducir lo menos posible. Todo se queda en tu navegador.",
        "t_add": "Añadir un lugar", "t_addbtn": "Añadir", "t_start": "Aterrizo en", "t_end": "Me voy desde", "t_opt": "Mejor orden", "t_clear": "Vaciar", "t_empty": "Tu viaje está vacío. Añade lugares arriba o pulsa «Añadir a mi viaje» en cualquier ficha.",
        "t_saved": "Añadir mis lugares guardados", "t_leg": "Tramo", "t_total": "Total: {k} km por carretera, unos {t} al volante.", "t_days": "Orientación: {d} días, con un máximo de {s} paradas y {h} horas de coche al día.",
        "t_air": "Aterrizando en el {a} y saliendo desde el {b} serían {k} km: {x} km menos.", "t_air_ok": "De las cuatro combinaciones de aeropuertos, esta es la más corta.", "t_share": "Copiar el enlace de este viaje", "t_gmaps": "Abrir en Google Maps", "t_gpx": "Descargar GPX", "t_print": "Imprimir",
        "t_up": "Subir", "t_down": "Bajar", "t_rm": "Quitar", "t_note": "Las distancias por carretera se calcularon con OSRM sobre las carreteras de OpenStreetMap. Los tiempos son nuestra estimación a una media de 34 a 42 km/h. El orden es el más corto que encontramos por carretera, no una opinión sobre qué ver primero: revisa en cada ficha los días de apertura, las mareas y las ceremonias.",
        "t_from": "desde la parada anterior", "t_same": "El mismo aeropuerto", "t_suggest": "Para empezar",
        "c_title": "Comparar lugares de Sumba uno al lado del otro", "c_h1": "Comparar lugares de Sumba", "c_desc": "Pon dos o tres playas, cascadas, aldeas o miradores de Sumba uno al lado del otro: entrada, mejor momento, distancia desde cada aeropuerto y distancia entre ellos.",
        "c_lead": "Elige dos o tres lugares. La tabla lee los datos de cada ficha.", "c_pick": "Lugar", "c_type": "Tipo", "c_reg": "Regencia", "c_entry": "Entrada", "c_best": "Mejor momento", "c_between": "Distancia por carretera entre ellos", "c_page": "Ficha completa", "c_none": "Elige al menos dos lugares.",
        "m_h": "Explora la isla", "m_p": "{n} lugares con ficha propia. Toca un punto o filtra por tipo.", "m_all": "Todos", "m_build": "Montar mi viaje", "m_cmp": "Comparar lugares", "m_from": "a {k} km del {h}", "crumb_t": "Mi viaje", "crumb_c": "Comparar"},
 "id": {"search_ph": "Cari tempat, panduan, dan berita", "tools": "Alat bantu", "recent": "Baru dilihat", "nores": "Tidak ada hasil. Coba kata lain.", "close": "Tutup", "hint": "↑ ↓ untuk berpindah · Enter untuk membuka · Esc untuk menutup",
        "b_today": "Hari ini", "b_places": "Tempat", "b_tools": "Alat", "b_trip": "Rencana", "b_search": "Cari", "left": "menit lagi", "copied": "Tautan disalin", "copy_h": "Salin tautan ke bagian ini", "pk_done": "{n} dari {t} sudah dikemas", "share": "Bagikan", "shared": "Tautan disalin", "cont": "Lanjutkan bacaan terakhir", "cont_x": "Tutup", "rv_h": "Terakhir Anda lihat", "pk_reset": "Hapus centang", "pk_hint": "Centang yang sudah masuk tas. Tersimpan hanya di perangkat ini.", "zoom": "Perbesar foto",
        "add": "Tambahkan ke rencana saya", "added": "Ada di rencana ✓", "open_trip": "Buka rencana saya", "cmp": "Bandingkan dengan tempat lain",
        "t_title": "Perencana rute Sumba: susun perjalanan antartempat wisata", "t_h1": "Rencana saya: susun rute keliling Sumba", "t_desc": "Pilih tempat yang ingin dikunjungi di Sumba dan dapatkan urutan terbaik lewat jalan darat, jarak dan waktu tiap ruas, jumlah hari yang dibutuhkan, dan bandara tempat mendarat. Gratis, tanpa akun.",
        "t_lead": "Pilih tempat, tentukan bandara kedatangan dan kepulangan, lalu perencana mengurutkan persinggahan agar waktu berkendara sesingkat mungkin. Semua data tersimpan di peramban Anda.",
        "t_add": "Tambah tempat", "t_addbtn": "Tambah", "t_start": "Saya mendarat di", "t_end": "Saya pulang dari", "t_opt": "Urutan terbaik", "t_clear": "Kosongkan", "t_empty": "Rencana Anda masih kosong. Tambahkan tempat di atas atau tekan “Tambahkan ke rencana saya” di halaman tempat mana pun.",
        "t_saved": "Tambahkan tempat yang saya simpan", "t_leg": "Ruas", "t_total": "Total: {k} km lewat jalan darat, sekitar {t} berkendara.", "t_days": "Perkiraan kasar: {d} hari, dengan paling banyak {s} persinggahan dan {h} jam berkendara per hari.",
        "t_air": "Mendarat di {a} dan pulang dari {b} menjadi {k} km: lebih pendek {x} km.", "t_air_ok": "Dari empat kombinasi bandara, inilah yang terpendek.", "t_share": "Salin tautan rencana ini", "t_gmaps": "Buka di Google Maps", "t_gpx": "Unduh GPX", "t_print": "Cetak",
        "t_up": "Naikkan", "t_down": "Turunkan", "t_rm": "Hapus", "t_note": "Jarak lewat jalan dihitung dengan OSRM di atas data jalan OpenStreetMap. Waktu tempuh adalah perkiraan kami dengan kecepatan rata-rata 34 sampai 42 km/jam. Urutannya adalah yang terpendek lewat jalan, bukan penilaian tentang mana yang harus dilihat lebih dulu: periksa hari buka, pasang surut, dan upacara di halaman tiap tempat.",
        "t_from": "dari persinggahan sebelumnya", "t_same": "Bandara yang sama", "t_suggest": "Pilihan awal",
        "c_title": "Bandingkan tempat wisata di Sumba secara berdampingan", "c_h1": "Bandingkan tempat wisata di Sumba", "c_desc": "Sandingkan dua atau tiga pantai, air terjun, kampung adat, atau bukit di Sumba: tiket masuk, waktu terbaik, jarak dari tiap bandara, dan jarak di antaranya.",
        "c_lead": "Pilih dua atau tiga tempat. Tabel ini membaca data dari halaman tiap tempat.", "c_pick": "Tempat", "c_type": "Jenis", "c_reg": "Kabupaten", "c_entry": "Tiket masuk", "c_best": "Waktu terbaik", "c_between": "Jarak lewat jalan di antaranya", "c_page": "Panduan lengkap", "c_none": "Pilih sedikitnya dua tempat.",
        "m_h": "Jelajahi pulau", "m_p": "{n} tempat dengan panduan sendiri. Ketuk titik atau saring menurut jenis.", "m_all": "Semua", "m_build": "Susun rencana saya", "m_cmp": "Bandingkan tempat", "m_from": "{k} km dari {h}", "crumb_t": "Rencana saya", "crumb_c": "Bandingkan"},
}
SITEMAP = ["/{l}/my-trip/", "/{l}/compare/"]
FOOTER = [("/{l}/my-trip/", {"en": "My trip", "es": "Mi viaje", "id": "Rencana saya"}), ("/{l}/compare/", {"en": "Compare places", "es": "Comparar lugares", "id": "Bandingkan tempat"})]
SUGGEST = ["weekuri-lagoon", "ratenggaro-village", "wairinding-hill", "walakiri-beach", "tanggedu-waterfall", "praijing-village"]

CSS = """
@view-transition{navigation:auto}::view-transition-old(root),::view-transition-new(root){animation-duration:.18s}
@media (prefers-reduced-motion:reduce){::view-transition-old(root),::view-transition-new(root){animation:none}}
#rp{position:fixed;left:0;top:0;height:3px;width:0;background:var(--red);z-index:80;transition:width .1s linear}#rpl{position:fixed;right:10px;top:8px;z-index:79;font:600 11.5px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:var(--ink);color:var(--bg);border-radius:20px;padding:3px 9px;opacity:0;transition:opacity .2s;pointer-events:none}#rpl.on{opacity:.92}
.cp[hidden]{display:none}.cp{position:fixed;inset:0;z-index:95;background:rgba(20,18,15,.55);display:flex;justify-content:center;align-items:flex-start;padding:8vh 14px 14px}
.cp-b{background:var(--bg);color:var(--ink);width:min(680px,100%);max-height:80vh;border-radius:12px;box-shadow:0 24px 70px rgba(0,0,0,.4);display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--line);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
.cp-i{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--line);padding:6px 12px}.cp-i input{flex:1;font:18px/1.3 inherit;font-family:inherit;border:0;outline:0;background:none;color:inherit;padding:12px 4px;min-width:0}.cp-i button{font:13px inherit;font-family:inherit;border:1px solid var(--line);background:none;color:inherit;border-radius:6px;padding:5px 9px;cursor:pointer}
.cp-r{overflow:auto;padding:6px 6px 10px}.cp-r h3{font:700 11.5px -apple-system,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:10px 10px 4px}.cp-r a{display:block;padding:9px 10px;border-radius:8px;text-decoration:none;color:inherit}.cp-r a b{display:block;font-size:15.5px;line-height:1.3}.cp-r a span{display:block;font-size:13px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cp-r a.on,.cp-r a:hover{background:color-mix(in srgb,var(--accent) 14%,var(--bg))}
.cp-h{border-top:1px solid var(--line);font:12px -apple-system,sans-serif;color:var(--muted);padding:7px 14px}.cp-e{padding:18px 14px;color:var(--muted);font-size:15px}
.bb{display:none}
@media(max-width:700px){.bb{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;background:var(--bg);border-top:1px solid var(--line);padding:4px 4px calc(4px + env(safe-area-inset-bottom));transition:transform .22s;box-shadow:0 -6px 18px rgba(0,0,0,.08)}.bb.hide{transform:translateY(110%)}
.bb a,.bb button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;font:600 11px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:var(--ink);text-decoration:none;background:none;border:0;padding:6px 2px;min-height:48px;cursor:pointer}.bb svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.bb .on{color:var(--red)}
body{padding-bottom:calc(62px + env(safe-area-inset-bottom))}.sa{bottom:calc(72px + env(safe-area-inset-bottom))!important}.cp{padding:0}.cp-b{width:100%;max-height:100vh;height:100%;border-radius:0;border:0}.cp-h{display:none}#rpl{top:auto;bottom:calc(70px + env(safe-area-inset-bottom));right:auto;left:10px}}
@media print{.bb,#rp,#rpl,.cp,.lbx{display:none!important}}
.ha{opacity:0;margin-left:8px;font:400 .6em -apple-system,sans-serif;text-decoration:none;color:var(--muted);border:0;background:none;cursor:pointer;vertical-align:middle;padding:2px 4px}h2:hover .ha,.ha:focus-visible{opacity:1}@media(hover:none){.ha{opacity:.55}}
.lbx{position:fixed;inset:0;z-index:96;background:rgba(10,9,8,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;cursor:zoom-out}.lbx img{max-width:100%;max-height:86vh;object-fit:contain}.lbx p{color:#eee;font:13.5px/1.4 -apple-system,sans-serif;margin:10px 0 0;max-width:900px;text-align:center}article figure picture img{cursor:zoom-in}
.tst{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:var(--ink);color:var(--bg);font:600 14px -apple-system,sans-serif;border-radius:22px;padding:8px 16px;z-index:97;opacity:0;transition:opacity .2s;pointer-events:none}.tst.on{opacity:.95}
.gbox .tripb{display:flex;flex-wrap:wrap;gap:10px;margin:4px 0 14px}.tbtn{font:600 15px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;border:1.5px solid var(--ink);background:var(--ink);color:var(--bg);border-radius:6px;padding:9px 16px;cursor:pointer;text-decoration:none;display:inline-block}.tbtn.o{background:none;color:var(--ink)}.tbtn.in{background:none;color:var(--ink);border-style:dashed}
.xmap{margin:34px 0 0;border-top:3px solid var(--ink);padding-top:10px}.xmap h2{font-size:26px;margin:.1em 0 .2em}.xmap>p{font:15.5px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:var(--muted);margin:0 0 10px}
.xchips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.xchips button{font:600 13.5px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:20px;padding:6px 13px;cursor:pointer;min-height:32px}.xchips button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}.xchips i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}
.xwrap{position:relative}.xwrap svg a circle{transition:r .12s}.xwrap svg a:hover circle,.xwrap svg a:focus circle{r:9}.xwrap svg a.off{display:none}
.xtip{position:absolute;z-index:3;background:var(--ink);color:var(--bg);font:13.5px/1.35 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;border-radius:8px;padding:7px 10px;pointer-events:none;transform:translate(-50%,-115%);white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.25)}.xtip b{display:block;font-size:14.5px}.xtip[hidden]{display:none}
.xacts{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 0}
.trip label{display:inline-block;margin:0 12px 10px 0;font:600 13.5px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}.trip select,.trip input[list]{display:block;font:16px -apple-system,sans-serif;padding:8px;margin-top:3px;max-width:100%;min-width:13em;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink)}
.trip .row{display:flex;flex-wrap:wrap;align-items:flex-end;gap:4px 10px}.trip .row .tbtn{margin-bottom:10px}
.hub ol.trl{list-style:none;padding:0;margin:12px 0;columns:1;column-count:1;display:block}.trl li{display:grid;grid-template-columns:34px 1fr auto;gap:4px 10px;align-items:center;border-bottom:1px solid var(--line);padding:10px 0;font:16px/1.35 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}.trl li.hub{color:var(--muted)}.trl .n{width:28px;height:28px;border-radius:50%;background:var(--red);color:#fff;font:700 13px -apple-system,sans-serif;display:flex;align-items:center;justify-content:center}.trl li.hub .n{background:var(--muted)}
.trl small{display:block;color:var(--muted);font-size:13.5px}.trl a{font-weight:700;text-decoration:none}.trl .act button{font:15px -apple-system,sans-serif;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:6px;width:34px;height:34px;cursor:pointer;margin-left:3px}
.tsum{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--red);border-radius:0;padding:12px 16px;font:16px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:12px 0}.tsum b{display:block;font-size:17.5px}.tsum p{margin:4px 0 0}
.tact{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}.tsug{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}.tsug button{font:14px -apple-system,sans-serif;border:1px dashed var(--muted);background:none;color:var(--ink);border-radius:20px;padding:6px 12px;cursor:pointer}
.cmp select{font:16px -apple-system,sans-serif;padding:8px;max-width:100%;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);margin:0 8px 10px 0}.cmp table{width:100%;border-collapse:collapse;font:15px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin-top:8px}.cmp th,.cmp td{border-bottom:1px solid var(--line);padding:9px 8px;text-align:left;vertical-align:top}.cmp thead th{font-size:17px}.cmp tbody th{font-size:12.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);width:9em}
@media(max-width:700px){.gtab td:first-child,.gtab th:first-child,.cmp tbody th{position:sticky;left:0;background:var(--bg);z-index:1}.cmp{overflow-x:auto}.cmp table{min-width:520px}}
.pk{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;border-top:2px solid var(--ink);border-bottom:1px solid var(--line);padding:10px 0;margin:26px 0 4px;font:15px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;position:sticky;top:0;background:var(--bg);z-index:2}.pk b{font-size:16px;font-variant-numeric:tabular-nums}.pk span{color:var(--muted);flex:1 1 220px}.pk button{font:600 13.5px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:6px;padding:6px 12px;cursor:pointer;min-height:32px}
@media(min-width:701px){.pk{top:50px}}@media(max-width:700px){.pk span{display:none}.pk{justify-content:space-between}}ul.pk-ul{padding-left:0}.pk-li{list-style:none;position:relative;padding-left:36px;cursor:pointer}.pk-li a{cursor:pointer}.pk-c{position:absolute;left:0;top:.12em;width:24px;height:24px;margin:0;accent-color:var(--red);cursor:pointer}.pk-on{color:var(--muted);text-decoration:line-through;text-decoration-color:var(--line)}
.rt-share{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 14px;border:1px solid var(--line);border-radius:999px;background:var(--card,var(--bg));color:var(--ink);font:600 14px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;cursor:pointer}.rt-share svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2}
.cont{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:4px;background:var(--ink);color:var(--bg);border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.25);font:600 14px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:4px 4px 4px 16px;max-width:calc(100vw - 32px)}.cont[hidden]{display:none}.cont a{color:inherit;text-decoration:none;padding:8px 6px;white-space:nowrap}.cont button{background:none;border:0;color:inherit;opacity:.75;font:inherit;cursor:pointer;min-width:36px;min-height:36px;border-radius:50%}
@media(max-width:700px){.cont{bottom:76px}}@media print{.cont,.rt-share{display:none!important}}
.rvx{margin:26px 0 0;border-top:2px solid var(--ink);padding-top:6px}.rvx[hidden]{display:none}.rvx h2{font:700 13px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;letter-spacing:.06em;text-transform:uppercase;margin:4px 0 6px}.rvx ul{list-style:none;padding:0;margin:0;columns:2;column-gap:28px}.rvx li{break-inside:avoid;border-bottom:1px solid var(--line);padding:8px 0}.rvx a{text-decoration:none;font-weight:600}@media(max-width:640px){.rvx ul{columns:1}}.rail .rvx ul,.side .rvx ul{columns:1}
@media print{.pk{position:static}.pk span,.pk button{display:none}.pk-on{text-decoration:none;color:inherit}}
"""

ICON = {"today": '<svg viewBox="0 0 24 24"><path d="M4 5h16v15H4zM4 9h16M8 3v4M16 3v4"/></svg>', "places": '<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 12 3.5 6.5 6.5 0 0 1 18.5 10c0 4.800-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/></svg>',
        "tools": '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.500 7.500h7M8.500 12h2M13.500 12h2M8.500 16h2M13.500 16h2"/></svg>', "trip": '<svg viewBox="0 0 24 24"><circle cx="6" cy="18" r="2.200"/><circle cx="18" cy="6" r="2.200"/><path d="M8 18h6a3.500 3.500 0 0 0 0-7h-4a3.500 3.500 0 0 1 0-7h6"/></svg>',
        "search": '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></svg>'}

SHARE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/></svg>'
def share_button(l):
    """Share button for the article toolbar (hidden until the script runs)."""
    return f'<button type="button" class="rt-share" hidden>{SHARE_SVG}<span>{S[l]["share"]}</span></button>'
def recent_box():
    """Empty box filled in the browser with the pages this reader opened last (localStorage st-rv); stays hidden otherwise."""
    return '<section class="rvx" data-rv data-block="recent" hidden></section>'

def chrome_html(l):
    """Markup that every page needs for the palette and the phone bar (goes into the shared footer HTML)."""
    t = S[l]
    return (f'<div id="rp" aria-hidden="true"></div><div id="rpl" aria-hidden="true"></div>'
            f'<div class="cp" id="cp" hidden role="dialog" aria-modal="true" aria-label="{t["search_ph"]}"><div class="cp-b"><div class="cp-i">{ICON["search"].replace("<svg ", "<svg width=20 height=20 fill=none stroke=currentColor stroke-width=1.800 ")}'
            f'<input id="cpq" type="search" autocomplete="off" spellcheck="false" placeholder="{t["search_ph"]}" aria-label="{t["search_ph"]}"><button type="button" id="cpx">{t["close"]}</button></div><div class="cp-r" id="cpr"></div><div class="cp-h">{t["hint"]}</div></div></div>'
            f'<nav class="bb" id="bb" aria-label="{t["tools"]}" data-block="bottombar"><a href="/{l}/" data-k="home">{ICON["today"]}<span>{t["b_today"]}</span></a><a href="/{l}/map/" data-k="map">{ICON["places"]}<span>{t["b_places"]}</span></a>'
            f'<a href="/{l}/tools/" data-k="tools">{ICON["tools"]}<span>{t["b_tools"]}</span></a><a href="/{l}/my-trip/" data-k="my-trip">{ICON["trip"]}<span>{t["b_trip"]}</span></a><button type="button" id="bbs">{ICON["search"]}<span>{t["b_search"]}</span></button></nav>'
            f'<div class="tst" id="tst" role="status" aria-live="polite"></div>')

_JS = r"""<script>(function(){var L='__L__',T=__T__,TOOLS=__TOOLS__;
function $(i){return document.getElementById(i)}function ev(o){try{window.stEv&&window.stEv(o)}catch(e){}}
function toast(m){var t=$('tst');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},1700)}window.stToast=toast;
function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
/* recently viewed (this browser only) */
var RV=[];try{RV=JSON.parse(localStorage.getItem('st-rv')||'[]')}catch(e){}
try{var art=document.querySelector('main article h1,main .hub h1');if(art&&!/\/(search|saved|my-trip|404)/.test(location.pathname)&&location.pathname.split('/').length>3){var me={u:location.pathname,t:art.textContent.trim().slice(0,90)};RV=[me].concat(RV.filter(function(x){return x.u!==me.u})).slice(0,8);localStorage.setItem('st-rv',JSON.stringify(RV))}}catch(e){}
/* search palette */
var cp=$('cp'),q=$('cpq'),r=$('cpr'),IX=null,sel=-1,lastF=null;
function row(u,t,d){var a=document.createElement('a');a.href=u;var b=document.createElement('b');b.textContent=t;a.appendChild(b);if(d){var s=document.createElement('span');s.textContent=d;a.appendChild(s)}return a}
function head(t){var h=document.createElement('h3');h.textContent=t;return h}
function home(){r.innerHTML='';var rv=RV.filter(function(x){return x.u!==location.pathname}).slice(0,5);if(rv.length){r.appendChild(head(T.recent));rv.forEach(function(x){r.appendChild(row(x.u,x.t))})}r.appendChild(head(T.tools));TOOLS.forEach(function(x){r.appendChild(row(x[0],x[1],x[2]))});sel=-1}
function lev1(a,b){if(a===b)return true;var la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;var i=0;while(i<la&&i<lb&&a[i]===b[i])i++;var ra=a.slice(i),rb=b.slice(i);if(la===lb)return ra.slice(1)===rb.slice(1);return la>lb?ra.slice(1)===rb:ra===rb.slice(1)}
function run(){var v=norm(q.value.trim());if(v.length<2){home();return}
(IX?Promise.resolve(IX):fetch('/'+L+'/search.json').then(function(x){return x.json()}).then(function(j){j.forEach(function(a){a._t=norm(a.t);a._h=norm(a.t+' '+a.d);a._w=a._t.split(/[^a-z0-9]+/)});IX=j;return j})).then(function(ix){if(norm(q.value.trim())!==v)return;
var ws=v.split(/\s+/).filter(function(w){return w.length>1});var out=ix.map(function(a){var sc=0;ws.forEach(function(w){if(a._t.indexOf(w)===0)sc+=6;else if(a._t.indexOf(w)>-1)sc+=4;else if(a._h.indexOf(w)>-1)sc+=1;else if(w.length>=5&&a._w.some(function(x){return x.length>=4&&lev1(x,w)}))sc+=2});return [sc,a]}).filter(function(z){return z[0]>0}).sort(function(a,b){return b[0]-a[0]}).slice(0,24);
r.innerHTML='';TOOLS.filter(function(x){return norm(x[1]+' '+x[2]).indexOf(v)>-1}).slice(0,3).forEach(function(x){r.appendChild(row(x[0],x[1],x[2]))});
if(!out.length&&!r.children.length){var p=document.createElement('div');p.className='cp-e';p.textContent=T.nores;r.appendChild(p)}
var g={},o=[];out.forEach(function(z){var k=z[1].s;if(!g[k]){g[k]=[];o.push(k)}g[k].push(z[1])});o.forEach(function(k){r.appendChild(head(k));g[k].forEach(function(a){r.appendChild(row(a.u,a.t,a.d))})});
var all=row('/'+L+'/search/?q='+encodeURIComponent(q.value.trim()),'→ '+q.value.trim(),'');r.appendChild(all);sel=-1;
clearTimeout(run.t);run.t=setTimeout(function(){ev({k:'q',q:v,n:out.length})},1800)}).catch(function(){})}
function open(){if(!cp||!cp.hidden)return;lastF=document.activeElement;cp.hidden=false;document.documentElement.style.overflow='hidden';q.value='';home();setTimeout(function(){q.focus()},30);ev({k:'b',b:'palette'})}
function close(){if(!cp||cp.hidden)return;cp.hidden=true;document.documentElement.style.overflow='';if(lastF&&lastF.focus)lastF.focus()}
window.stSearch=open;
if(cp){q.addEventListener('input',function(){clearTimeout(q.t);q.t=setTimeout(run,120)});$('cpx').onclick=close;cp.addEventListener('click',function(e){if(e.target===cp)close()});
q.addEventListener('keydown',function(e){var as=r.querySelectorAll('a');if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!as.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+as.length)%as.length;as.forEach(function(a,i){a.classList.toggle('on',i===sel)});as[sel].scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){e.preventDefault();var a=as[sel]||as[0];if(a)location.href=a.href}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){close();var lb=document.querySelector('.lbx');if(lb)lb.remove();return}var tg=(e.target.tagName||'').toLowerCase();var typing=tg==='input'||tg==='textarea'||tg==='select'||e.target.isContentEditable;if((e.key==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!typing&&!e.metaKey&&!e.ctrlKey)){e.preventDefault();open()}});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.bar a[href$="/search/"],#bbs,#stks');if(a&&!e.metaKey&&!e.ctrlKey){e.preventDefault();open()}})}
/* phone bar: mark the current tab, hide while reading down */
var bb=$('bb');if(bb){var seg=location.pathname.split('/')[2]||'home';bb.querySelectorAll('a').forEach(function(a){var k=a.dataset.k;if(k===seg||(k==='home'&&!location.pathname.split('/')[2])||(k==='map'&&/^(places|map|attractions|best|near|distances)$/.test(seg)))a.classList.add('on')});
var ly=window.scrollY,tk=false;addEventListener('scroll',function(){if(tk)return;tk=true;requestAnimationFrame(function(){var y=window.scrollY;if(Math.abs(y-ly)>12){bb.classList.toggle('hide',y>ly&&y>220);ly=y}tk=false})},{passive:true})}
var stk=$('stk');if(stk){var tk3=false;addEventListener('scroll',function(){if(tk3)return;tk3=true;requestAnimationFrame(function(){var on=window.scrollY>330;if(on!==stk.classList.contains('on')){stk.classList.toggle('on',on);stk.setAttribute('aria-hidden',on?'false':'true');stk.querySelectorAll('a,button').forEach(function(e){e.tabIndex=on?0:-1})}tk3=false})},{passive:true})}
/* reading progress on articles */
var body=document.querySelector('article .body,article.nar .body,main article');var rp=$('rp'),rl=$('rpl');
if(body&&rp&&document.querySelector('main article')){var words=(body.innerText||'').split(/\s+/).length;if(words>350){var tk2=false;addEventListener('scroll',function(){if(tk2)return;tk2=true;requestAnimationFrame(function(){var b=body.getBoundingClientRect(),tot=b.height-innerHeight*.6,done=Math.min(1,Math.max(0,-b.top/Math.max(1,tot)));rp.style.width=(done*100)+'%';var m=Math.ceil(words*(1-done)/220);if(done>.03&&done<.97){rl.textContent=m+' '+T.left;rl.classList.add('on')}else rl.classList.remove('on');tk2=false})},{passive:true})}}
/* copy link on h2 of articles and hub pages */
document.querySelectorAll('main article h2[id],main .hub h2[id]').forEach(function(h){var b=document.createElement('button');b.type='button';b.className='ha';b.textContent='#';b.title=T.copy_h;b.setAttribute('aria-label',T.copy_h);b.onclick=function(){var u=location.origin+location.pathname+'#'+h.id;if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){toast(T.copied)});history.replaceState(null,'','#'+h.id)};h.appendChild(b)});
/* photo zoom */
document.addEventListener('click',function(e){var im=e.target.closest&&e.target.closest('article figure picture img');if(!im)return;var d=document.createElement('div');d.className='lbx';d.setAttribute('role','dialog');d.setAttribute('aria-label',T.zoom);var i=document.createElement('img');i.src=(im.currentSrc||im.src).replace(/-640\./,'-1280.');i.alt=im.alt;d.appendChild(i);var fc=im.closest('figure').querySelector('figcaption');if(fc){var p=document.createElement('p');p.textContent=fc.textContent;d.appendChild(p)}d.onclick=function(){d.remove()};document.body.appendChild(d);ev({k:'b',b:'zoom'})});
/* add to my trip buttons */
function trip(){try{var t=JSON.parse(localStorage.getItem('st-trip')||'{}');if(!Array.isArray(t.p))t.p=[];return t}catch(e){return {p:[]}}}
document.querySelectorAll('.tbtn[data-slug]').forEach(function(b){var s=b.dataset.slug;function paint(){var has=trip().p.indexOf(s)>-1;b.classList.toggle('in',has);b.textContent=has?T.added:T.add}paint();b.onclick=function(){var t=trip(),i=t.p.indexOf(s);if(i>-1)t.p.splice(i,1);else t.p.push(s);try{localStorage.setItem('st-trip',JSON.stringify(t))}catch(e){}paint();ev({k:'b',b:'tripadd'})}});
/* packing checklist on the packing guide (ticks stay in this browser) */
if(/\/(sumba-packing-list|que-llevar-a-sumba|daftar-bawaan-ke-sumba)\/$/.test(location.pathname)){var pb=document.querySelector('article .body');var lis=pb?[].filter.call(pb.querySelectorAll('ul>li'),function(li){return !li.closest('nav,aside,table,[data-block],.toc,.sub')}):[];
if(lis.length>5){var PK={};try{PK=JSON.parse(localStorage.getItem('st-pack')||'{}')||{}}catch(e){}
var pk=document.createElement('div');pk.className='pk';var pc=document.createElement('b'),ph=document.createElement('span'),pr=document.createElement('button');pr.type='button';pr.textContent=T.pk_reset;ph.textContent=T.pk_hint;pk.appendChild(pc);pk.appendChild(ph);pk.appendChild(pr);pk.setAttribute('role','status');
function hk(x){var h=5381;for(var i=0;i<x.length;i++)h=((h<<5)+h+x.charCodeAt(i))|0;return 'k'+(h>>>0).toString(36)}
function pkp(){var n=lis.filter(function(li){return li.classList.contains('pk-on')}).length;pc.textContent=T.pk_done.replace('{n}',n).replace('{t}',lis.length);pr.hidden=!n}
var sent=false;lis.forEach(function(li){var tx=li.textContent.trim(),k=hk(tx.slice(0,70)),c=document.createElement('input');c.type='checkbox';c.className='pk-c';c.checked=!!PK[k];c.setAttribute('aria-label',tx.slice(0,90));li.classList.add('pk-li');li.parentNode.classList.add('pk-ul');li.classList.toggle('pk-on',c.checked);li.insertBefore(c,li.firstChild);
function set(){li.classList.toggle('pk-on',c.checked);if(c.checked)PK[k]=1;else delete PK[k];try{localStorage.setItem('st-pack',JSON.stringify(PK))}catch(e){}pkp();if(!sent){sent=true;ev({k:'b',b:'packtick'})}}
c.addEventListener('change',set);li.addEventListener('click',function(e){if(e.target.closest('a,input'))return;c.checked=!c.checked;set()})});
pr.onclick=function(){PK={};try{localStorage.removeItem('st-pack')}catch(e){}lis.forEach(function(li){li.classList.remove('pk-on');li.firstChild.checked=false});pkp()};
var an=lis[0].parentNode,h=an.previousElementSibling;while(h&&h.tagName!=='H2')h=h.previousElementSibling;(h||an).parentNode.insertBefore(pk,h||an);pkp();var rl0=$('rpl');if(rl0)rl0.style.display='none'}}
/* share: native sheet on phones, otherwise copy the link */
document.querySelectorAll('.rt-share').forEach(function(b){b.hidden=false;b.onclick=function(){var u=location.origin+location.pathname,t=document.title;if(navigator.share){navigator.share({title:t,url:u}).catch(function(){});ev({k:'b',b:'share'})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){toast(T.shared)});ev({k:'b',b:'sharecopy'})}}});
/* continue reading: remember how far each long article was read (this browser only), offer to jump back */
(function(){var art=document.querySelector('main article .body');if(!art||(art.innerText||'').split(/\s+/).length<600)return;var K='st-pos',P={};try{P=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}var me=location.pathname,old=P[me];
 if(old&&old.y>900&&!location.hash&&window.scrollY<200){var c=document.createElement('div');c.className='cont';c.setAttribute('role','status');var a=document.createElement('a');a.href='#';a.textContent=T.cont+' ↓';var x=document.createElement('button');x.type='button';x.setAttribute('aria-label',T.cont_x);x.textContent='×';c.appendChild(a);c.appendChild(x);document.body.appendChild(c);
  a.onclick=function(e){e.preventDefault();window.scrollTo({top:old.y-80,behavior:'smooth'});c.remove();ev({k:'b',b:'contread'})};x.onclick=function(){c.remove()};setTimeout(function(){if(c.parentNode)c.remove()},12000)}
 var tk4=false,save=function(){var y=Math.round(window.scrollY),h=document.documentElement.scrollHeight;var done=y>h-window.innerHeight*1.6;P[me]={y:done?0:y,t:Date.now()};var ks=Object.keys(P).sort(function(a,b){return P[b].t-P[a].t}).slice(0,30),o={};ks.forEach(function(k){if(P[k].y)o[k]=P[k]});P=o;try{localStorage.setItem(K,JSON.stringify(P))}catch(e){}};
 addEventListener('scroll',function(){if(tk4)return;tk4=true;setTimeout(function(){save();tk4=false},1500)},{passive:true})})();
/* recently viewed on the front page and the 404 page */
document.querySelectorAll('[data-rv]').forEach(function(box){var list=RV.filter(function(x){return x.u!==location.pathname&&x.u.indexOf('/'+L+'/')===0}).slice(0,6);if(list.length<2)return;var h=document.createElement('h2');h.textContent=T.rv_h;var ul=document.createElement('ul');list.forEach(function(x){var li=document.createElement('li'),a=document.createElement('a');a.href=x.u;a.textContent=x.t;li.appendChild(a);ul.appendChild(li)});box.replaceChildren(h,ul);box.hidden=false;box.addEventListener('click',function(e){if(e.target.closest('a'))ev({k:'b',b:'recent'})})});
/* front page map */
var xm=document.querySelector('.xwrap');if(xm){var tip=xm.querySelector('.xtip');function show(a){var c=a.querySelector('circle'),bx=xm.getBoundingClientRect(),cb=c.getBoundingClientRect();tip.innerHTML='';var b=document.createElement('b');b.textContent=a.dataset.n;tip.appendChild(b);tip.appendChild(document.createTextNode(a.dataset.d));tip.style.left=Math.min(bx.width-90,Math.max(90,cb.left-bx.left+cb.width/2))+'px';tip.style.top=(cb.top-bx.top)+'px';tip.hidden=false}
xm.querySelectorAll('svg a').forEach(function(a){a.addEventListener('mouseenter',function(){show(a)});a.addEventListener('focus',function(){show(a)});a.addEventListener('mouseleave',function(){tip.hidden=true});a.addEventListener('blur',function(){tip.hidden=true})});
document.querySelectorAll('.xchips button').forEach(function(b){b.onclick=function(){document.querySelectorAll('.xchips button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});var k=b.dataset.k;xm.querySelectorAll('svg a').forEach(function(a){a.classList.toggle('off',!!k&&a.dataset.k!==k)});tip.hidden=true}})}
})()</script>"""

def js(l):
    t = S[l]
    tools = [[u.format(l=l), d[l][0], d[l][1]] for u, d in pages_tools.TOOLS] + [[f"/{l}/start/", {"en": "Start here", "es": "Empieza aquí", "id": "Mulai di sini"}[l], ""]]
    keys = ("recent", "tools", "nores", "left", "copied", "copy_h", "zoom", "add", "added", "pk_done", "pk_reset", "pk_hint", "share", "shared", "cont", "cont_x", "rv_h")
    return _JS.replace("__L__", l).replace("__T__", _j({k: t[k] for k in keys})).replace("__TOOLS__", _j(tools))

# ---------- data shared by the tools ----------
def _typ(g, a): return g["ptype"]({"name": a["places"][0]["name"], "url": a})
def app_data(g, l):
    rows = pages_geo._place_rows(g); hubs = ["tmc", "wgp"]; keep = [pages_geo.IDX[h] for h in hubs] + [i for i, _ in rows]
    P = [{"s": h, "n": pages_geo.HUB[h][l], "x": pages_geo.PTS[pages_geo.IDX[h]]["lon"], "y": pages_geo.PTS[pages_geo.IDX[h]]["lat"], "hub": 1} for h in hubs]
    for i, a in rows:
        p = pages_geo.PTS[i]
        P.append({"s": a["slug"], "n": pages_hubs.pname(a, l), "x": p["lon"], "y": p["lat"], "u": g["url_of"](a, l), "k": _typ(g, a), "kt": g["PTYPES"][_typ(g, a)][1][l], "r": pages_hubs.area_l(a, l),
                  "e": pages_tools.fact(a, l, pages_tools.ENTRY_K[l]), "b": pages_tools.fact(a, l, pages_tools.BEST_K[l])})
    return {"p": P, "km": [[pages_geo.km(a, b) for b in keep] for a in keep], "v": [pages_geo.V_FAST, pages_geo.V_SLOW], "box": [pages_geo.LON0, pages_geo.LON1, pages_geo.LAT0, pages_geo.LAT1, pages_geo.W, pages_geo.H], "date": pages_geo.FETCHED}

def trip_button(g, a, l):
    if pages_geo._place_idx(a) is None: return ""
    t = S[l]
    return f'<div class="tripb" data-block="tripbtn"><button type="button" class="tbtn" data-slug="{a["slug"]}">{t["add"]}</button><a class="tbtn o" href="/{l}/my-trip/">{t["open_trip"]}</a><a class="tbtn o" href="/{l}/compare/?a={a["slug"]}">{t["cmp"]}</a></div>'

def home_map(g, l):
    t = S[l]; rows = pages_geo._place_rows(g); n = len(rows)
    dots = ""
    for i, a in rows:
        p = pages_geo.PTS[i]; x, y = pages_geo.xy(p["lon"], p["lat"]); k = _typ(g, a); h = 0 if pages_geo.km(i, 0) <= pages_geo.km(i, 1) else 1
        d = g["PTYPES"][k][1][l] + " · " + t["m_from"].format(k=pages_geo.num(pages_geo.km(i, h), l), h=pages_geo.HUB["tmc" if h == 0 else "wgp"][l])
        nm = pages_hubs.pname(a, l)
        dots += f'<a href="{g["url_of"](a, l)}" data-k="{k}" data-n="{esc(nm)}" data-d="{esc(d)}" aria-label="{esc(nm)}: {esc(d)}"><circle cx="{x:g}" cy="{y:g}" r="6.500" fill="{COL.get(k, "#555")}" stroke="#fff" stroke-width="1.200"/></a>'
    labels = "".join('<text x="{:g}" y="{:g}" text-anchor="{}" font-size="13" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" fill="currentColor" paint-order="stroke" stroke="var(--bg,#fff)" stroke-width="3">{}</text>'.format(
        pages_geo.xy(lon, lat)[0] + {"start": 8, "end": -8, "middle": 0}[an], pages_geo.xy(lon, lat)[1] + (-9 if an == "middle" else 4), an, esc(tx)) for lon, lat, tx, an in pages_geo.town_labels(l))
    svg = f'<svg class="lmap" viewBox="0 0 {pages_geo.W} {pages_geo.H}" role="group" aria-label="{esc(t["m_h"])}" xmlns="http://www.w3.org/2000/svg">{pages_geo.base_svg()}{labels}{dots}</svg>'
    present = []
    for i, a in rows:
        if _typ(g, a) not in present: present.append(_typ(g, a))
    chips = f'<button type="button" data-k="" aria-pressed="true">{t["m_all"]} ({n})</button>' + "".join(f'<button type="button" data-k="{k}" aria-pressed="false"><i style="background:{COL.get(k, "#555")}"></i>{esc(g["PTYPES"][k][1][l])}</button>' for k in COL if k in present)
    return (f'<section class="xmap" data-block="homemap"><h2>{t["m_h"]}</h2><p>{t["m_p"].format(n=n)}</p><div class="xchips">{chips}</div><div class="xwrap">{svg}<div class="xtip" hidden></div></div>'
            f'<div class="xacts"><a class="tbtn" href="/{l}/my-trip/">{t["m_build"]} →</a><a class="tbtn o" href="/{l}/compare/">{t["m_cmp"]}</a><a class="tbtn o" href="/{l}/map/">{pages_geo.P[l]["m_h1"]}</a></div></section>')

_TRIP_JS = r"""<script>(function(){var D=__D__,T=__T__,L='__L__';var P=D.p,KM=D.km,ix={};P.forEach(function(p,i){ix[p.s]=i});
function $(i){return document.getElementById(i)}function num(x){var s=(x<20&&x!==Math.round(x))?x.toFixed(1):String(Math.round(x));return L==='en'?s:s.replace('.',',')}
function d(m){if(m<60)return m+' '+T.min;var h=Math.floor(m/60),r=m%60;return h+' '+T.h+(r?' '+r+' '+T.min:'')}function r5(x){return Math.max(5,Math.round(x/5)*5)}
function tt(k){var lo=r5(k/D.v[0]*60),hi=r5(k/D.v[1]*60);return lo===hi?d(lo):d(lo)+T.to+d(hi)}
var st={p:[],s:'tmc',e:'tmc'};try{var o=JSON.parse(localStorage.getItem('st-trip')||'{}');if(Array.isArray(o.p))st.p=o.p.filter(function(s){return ix[s]>1});if(o.s)st.s=o.s;if(o.e)st.e=o.e}catch(e){}
var qs=new URLSearchParams(location.search);if(qs.get('p')){st.p=qs.get('p').split(',').filter(function(s){return ix[s]>1});if(ix[qs.get('s')]<2)st.s=qs.get('s');if(ix[qs.get('e')]<2)st.e=qs.get('e')}
function save(){try{localStorage.setItem('st-trip',JSON.stringify(st))}catch(e){}}
function len(order,s,e){var t=0,prev=ix[s];order.forEach(function(x){t+=KM[prev][ix[x]];prev=ix[x]});return t+KM[prev][ix[e]]}
function best(list,s,e){if(list.length<2)return list.slice();var left=list.slice(),out=[],cur=ix[s];while(left.length){var bi=0,bd=1e9;left.forEach(function(x,i){var k=KM[cur][ix[x]];if(k<bd){bd=k;bi=i}});cur=ix[left[bi]];out.push(left.splice(bi,1)[0])}
var imp=true,g=0;while(imp&&g++<60){imp=false;for(var i=0;i<out.length-1;i++)for(var j=i+1;j<out.length;j++){var c=out.slice(0,i).concat(out.slice(i,j+1).reverse(),out.slice(j+1));if(len(c,s,e)<len(out,s,e)-0.05){out=c;imp=true}}}return out}
function xy(p){return [(p.x-D.box[0])/(D.box[1]-D.box[0])*D.box[4],(D.box[3]-p.y)/(D.box[3]-D.box[2])*D.box[5]]}
function draw(){var g=$('tmg');if(!g)return;var pts=[P[ix[st.s]]].concat(st.p.map(function(s){return P[ix[s]]}),[P[ix[st.e]]]);var h='<polyline points="'+pts.map(function(p){return xy(p).map(function(v){return v.toFixed(1)}).join(',')}).join(' ')+'" fill="none" stroke="#a3271c" stroke-width="2.400" stroke-linejoin="round" stroke-dasharray="1 0"/>';
pts.forEach(function(p,i){var c=xy(p),hub=i===0||i===pts.length-1;h+='<circle cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" r="'+(hub?6:9)+'" fill="'+(hub?'#555':'#a3271c')+'" stroke="#fff" stroke-width="1.200"/>'+(hub?'':'<text x="'+c[0].toFixed(1)+'" y="'+(c[1]+4).toFixed(1)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="sans-serif">'+i+'</text>')});g.innerHTML=h}
function render(){var ul=$('tl'),sum=$('tsum');ul.innerHTML='';$('ts').value=st.s;$('te').value=st.e;var empty=!st.p.length;$('tempty').hidden=!empty;$('tout').hidden=empty;if(empty){draw();return}
var prev=ix[st.s],tot=0;function li(cls,n,html,small,act){var e=document.createElement('li');if(cls)e.className=cls;e.innerHTML='<span class="n">'+n+'</span><div>'+html+(small?'<small>'+small+'</small>':'')+'</div>'+(act||'<span></span>');ul.appendChild(e);return e}
li('hub','✈','<b>'+P[ix[st.s]].n+'</b>','');
st.p.forEach(function(s,i){var p=P[ix[s]],k=KM[prev][ix[s]];tot+=k;prev=ix[s];var e=li('',i+1,'<a href="'+p.u+'">'+p.n+'</a>',p.kt+' · '+num(k)+' km, '+tt(k)+' '+T.from,'<span class="act"><button type="button" data-a="u" data-i="'+i+'" aria-label="'+T.up+'" title="'+T.up+'">↑</button><button type="button" data-a="d" data-i="'+i+'" aria-label="'+T.down+'" title="'+T.down+'">↓</button><button type="button" data-a="x" data-i="'+i+'" aria-label="'+T.rm+'" title="'+T.rm+'">×</button></span>')});
var kl=KM[prev][ix[st.e]];tot+=kl;li('hub','✈','<b>'+P[ix[st.e]].n+'</b>',num(kl)+' km, '+tt(kl)+' '+T.from);
/* days: at most 4 stops and 5 h (slow estimate) of driving a day */
var days=1,stops=0,mins=0,pv=ix[st.s];st.p.forEach(function(s){var m=KM[pv][ix[s]]/D.v[1]*60;if(stops>=4||mins+m>300){days++;stops=0;mins=0}stops++;mins+=m;pv=ix[s]});if(mins+KM[pv][ix[st.e]]/D.v[1]*60>300&&stops>0)days++;
var h='<b>'+T.total.replace('{k}',num(tot)).replace('{t}',tt(tot))+'</b><p>'+T.days.replace('{d}',days).replace('{s}',4).replace('{h}',5)+'</p>';
var combos=[['tmc','tmc'],['tmc','wgp'],['wgp','tmc'],['wgp','wgp']],bc=null,bk=1e9;combos.forEach(function(c){var k=len(best(st.p,c[0],c[1]),c[0],c[1]);if(k<bk-0.05){bk=k;bc=c}});
var cur=len(best(st.p,st.s,st.e),st.s,st.e);if(bc&&(bc[0]!==st.s||bc[1]!==st.e)&&cur-bk>=5)h+='<p>'+T.air.replace('{a}',P[ix[bc[0]]].n).replace('{b}',P[ix[bc[1]]].n).replace('{k}',num(bk)).replace('{x}',num(cur-bk))+' <button type="button" class="tbtn o" id="tsw" style="padding:4px 10px;font-size:13.5px">'+T.use+'</button></p>';else h+='<p>'+T.air_ok+'</p>';
sum.innerHTML=h;var sw=$('tsw');if(sw)sw.onclick=function(){st.s=bc[0];st.e=bc[1];st.p=best(st.p,st.s,st.e);save();render()};draw()}
function add(s){if(ix[s]>1&&st.p.indexOf(s)<0){st.p.push(s);save();render();if(window.stEv)stEv({k:'b',b:'tripadd'})}}
$('tl').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var i=+b.dataset.i,a=b.dataset.a;if(a==='x')st.p.splice(i,1);else{var j=a==='u'?i-1:i+1;if(j<0||j>=st.p.length)return;var t=st.p[i];st.p[i]=st.p[j];st.p[j]=t}save();render()});
$('ta').onclick=function(){var v=$('tq').value.trim().toLowerCase();var m=P.filter(function(p){return !p.hub&&p.n.toLowerCase()===v})[0]||P.filter(function(p){return !p.hub&&v.length>2&&p.n.toLowerCase().indexOf(v)>-1})[0];if(m){add(m.s);$('tq').value=''}};
$('tq').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();$('ta').click()}});$('tq').addEventListener('change',function(){$('ta').click()});
$('ts').onchange=function(){st.s=this.value;save();render()};$('te').onchange=function(){st.e=this.value;save();render()};
$('topt').onclick=function(){st.p=best(st.p,st.s,st.e);save();render()};$('tclr').onclick=function(){st.p=[];save();render()};
$('tsv').onclick=function(){try{var a=JSON.parse(localStorage.getItem('st-saved')||'[]');a.forEach(function(x){var m=P.filter(function(p){return p.u===x.u})[0];if(m&&st.p.indexOf(m.s)<0)st.p.push(m.s)});save();render()}catch(e){}};
document.querySelectorAll('.tsug button').forEach(function(b){b.onclick=function(){add(b.dataset.s)}});
$('tshare').onclick=function(){var u=location.origin+location.pathname+'?p='+st.p.join(',')+'&s='+st.s+'&e='+st.e;if(navigator.share)navigator.share({title:document.title,url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){window.stToast&&stToast(T.copied)})};
$('tgm').onclick=function(){var pts=[P[ix[st.s]]].concat(st.p.map(function(s){return P[ix[s]]}),[P[ix[st.e]]]);var w=pts.slice(1,-1).slice(0,9).map(function(p){return p.y+','+p.x}).join('|');window.open('https://www.google.com/maps/dir/?api=1&travelmode=driving&origin='+pts[0].y+','+pts[0].x+'&destination='+pts[pts.length-1].y+','+pts[pts.length-1].x+(w?'&waypoints='+encodeURIComponent(w):''),'_blank','noopener')};
$('tgpx').onclick=function(){var pts=[P[ix[st.s]]].concat(st.p.map(function(s){return P[ix[s]]}),[P[ix[st.e]]]);function x(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}var g='<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="The Sumba Times" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>Sumba trip</name><link href="https://thesumbatimes.com/'+L+'/my-trip/"/></metadata>\n'+pts.map(function(p){return '<wpt lat="'+p.y+'" lon="'+p.x+'"><name>'+x(p.n)+'</name></wpt>'}).join('\n')+'\n<rte><name>Sumba trip</name>'+pts.map(function(p){return '<rtept lat="'+p.y+'" lon="'+p.x+'"><name>'+x(p.n)+'</name></rtept>'}).join('')+'</rte></gpx>';var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([g],{type:'application/gpx+xml'}));a.download='sumba-trip.gpx';a.click()};
$('tprint').onclick=function(){print()};render()})()</script>"""

def _trip(g, l):
    t = S[l]; tpl = "/{l}/my-trip/"; D = app_data(g, l)
    opts = "".join(f'<option value="{esc(p["n"])}">{esc(p["kt"])} · {esc(p["r"])}</option>' for p in sorted(D["p"][2:], key=lambda p: p["n"].lower()))
    hubs = "".join(f'<option value="{h}">{esc(pages_geo.HUB[h][l])}</option>' for h in ("tmc", "wgp"))
    by = {p["s"]: p for p in D["p"]}
    sug = "".join(f'<button type="button" data-s="{s}">+ {esc(by[s]["n"])}</button>' for s in SUGGEST if s in by)
    svg = f'<svg class="lmap" viewBox="0 0 {pages_geo.W} {pages_geo.H}" role="img" aria-label="{esc(t["t_h1"])}" xmlns="http://www.w3.org/2000/svg">{pages_geo.base_svg()}<g id="tmg"></g></svg>'
    body = (f'<p class="dek">{esc(t["t_lead"])}</p><div class="trip" data-block="tripbuilder"><div class="row"><label>{t["t_add"]}<input list="tpl" id="tq" autocomplete="off"></label><datalist id="tpl">{opts}</datalist><button type="button" class="tbtn" id="ta">{t["t_addbtn"]}</button></div>'
            f'<div class="tsug" aria-label="{esc(t["t_suggest"])}">{sug}</div><div class="row"><label>{t["t_start"]}<select id="ts">{hubs}</select></label><label>{t["t_end"]}<select id="te">{hubs}</select></label></div>'
            f'<div class="tact"><button type="button" class="tbtn" id="topt">{t["t_opt"]}</button><button type="button" class="tbtn o" id="tsv">{t["t_saved"]}</button><button type="button" class="tbtn o" id="tclr">{t["t_clear"]}</button></div>'
            f'<p id="tempty">{esc(t["t_empty"])}</p><div id="tout" hidden><ol class="trl" id="tl"></ol><div class="tsum" id="tsum" aria-live="polite"></div>'
            f'<div class="tact"><button type="button" class="tbtn o" id="tshare">{t["t_share"]}</button><button type="button" class="tbtn o" id="tgm">{t["t_gmaps"]}</button><button type="button" class="tbtn o" id="tgpx">{t["t_gpx"]}</button><button type="button" class="tbtn o" id="tprint">{t["t_print"]}</button></div></div>'
            f'<figure class="gfig">{svg}<figcaption>© OpenStreetMap, OSRM. The Sumba Times.</figcaption></figure></div>'
            f'<p class="gnote">{esc(t["t_note"])} <a href="/{l}/distances/">{pages_geo.P[l]["d_h1"]}</a> · <a href="/{l}/attractions/">{pages_tools.S[l]["a_h1"]}</a> · <a href="/{l}/compare/">{t["c_h1"]}</a></p>')
    s_ = pages_geo.S[l]
    T = {"min": s_["min"], "h": s_["h"], "to": {"en": " to ", "es": " a ", "id": " sampai "}[l], "from": t["t_from"], "up": t["t_up"], "down": t["t_down"], "rm": t["t_rm"], "total": t["t_total"], "days": t["t_days"], "air": t["t_air"], "air_ok": t["t_air_ok"],
         "copied": t["copied"], "use": {"en": "Use it", "es": "Usarla", "id": "Pakai"}[l]}
    js_ = _TRIP_JS.replace("__D__", _j(D)).replace("__T__", _j(T)).replace("__L__", l)
    url = pages_hubs.BASE + tpl.format(l=l)
    pages_hubs._page(g, l, tpl, t["t_title"], t["t_desc"], t["t_h1"], [(g["X"][l]["home"], f"/{l}/"), (pages_tools.S[l]["crumb"], f"/{l}/tools/")], body, [pages_geo.webapp(t["t_h1"], t["t_desc"], url, l)], pages_tools.S[l]["kicker"], js_)

_CMP_JS = r"""<script>(function(){var D=__D__,T=__T__,L='__L__';var P=D.p,ix={};P.forEach(function(p,i){ix[p.s]=i});
function num(x){var s=(x<20&&x!==Math.round(x))?x.toFixed(1):String(Math.round(x));return L==='en'?s:s.replace('.',',')}function d(m){if(m<60)return m+' '+T.min;var h=Math.floor(m/60),r=m%60;return h+' '+T.h+(r?' '+r+' '+T.min:'')}function r5(x){return Math.max(5,Math.round(x/5)*5)}
function tt(k){var lo=r5(k/D.v[0]*60),hi=r5(k/D.v[1]*60);return lo===hi?d(lo):d(lo)+T.to+d(hi)}
var sels=[].slice.call(document.querySelectorAll('.cmp select')),out=document.getElementById('cout');var qs=new URLSearchParams(location.search);['a','b','c'].forEach(function(k,i){if(ix[qs.get(k)]>1)sels[i].value=qs.get(k)});
function esc(s){var e=document.createElement('i');e.textContent=s||'';return e.innerHTML}
function render(){var c=sels.map(function(s){return s.value}).filter(function(v,i,a){return v&&a.indexOf(v)===i}).map(function(s){return P[ix[s]]});if(c.length<2){out.innerHTML='<p>'+T.none+'</p>';return}
function row(h,f){return '<tr><th scope="row">'+h+'</th>'+c.map(function(p){return '<td>'+f(p)+'</td>'}).join('')+'</tr>'}
var h='<table><thead><tr><th></th>'+c.map(function(p){return '<th scope="col"><a href="'+p.u+'">'+esc(p.n)+'</a></th>'}).join('')+'</tr></thead><tbody>'+row(T.type,function(p){return esc(p.kt)})+row(T.reg,function(p){return esc(p.r)})+row(T.entry,function(p){return esc(p.e)||'·'})+row(T.best,function(p){return esc(p.b)||'·'})
+row(esc(P[0].n),function(p){var k=D.km[0][ix[p.s]];return num(k)+' km<br><small>'+tt(k)+'</small>'})+row(esc(P[1].n),function(p){var k=D.km[1][ix[p.s]];return num(k)+' km<br><small>'+tt(k)+'</small>'})
+row(T.between,function(p){return c.filter(function(o){return o!==p}).map(function(o){var k=D.km[ix[p.s]][ix[o.s]];return '→ '+esc(o.n)+': '+num(k)+' km, '+tt(k)}).join('<br>')})+row(T.page,function(p){return '<a href="'+p.u+'">'+T.page+' →</a>'})+'</tbody></table>';out.innerHTML=h;
history.replaceState(null,'','?'+c.map(function(p,i){return 'abc'[i]+'='+p.s}).join('&'));if(window.stEv)stEv({k:'b',b:'compare'})}
sels.forEach(function(s){s.onchange=render});render()})()</script>"""

def _compare(g, l):
    t = S[l]; tpl = "/{l}/compare/"; D = app_data(g, l)
    opts = '<option value="">·</option>' + "".join(f'<option value="{p["s"]}">{esc(p["n"])}</option>' for p in sorted(D["p"][2:], key=lambda p: p["n"].lower()))
    sel = "".join(f'<select aria-label="{t["c_pick"]} {i + 1}">{opts}</select>' for i in range(3))
    body = f'<p class="dek">{esc(t["c_lead"])}</p><div class="cmp" data-block="comparetool">{sel}<div id="cout" aria-live="polite"><p>{t["c_none"]}</p></div></div><p class="gnote">{esc(pages_geo.S[l]["note"].format(d=pages_geo.fdate(g, l)))} <a href="/{l}/attractions/">{pages_tools.S[l]["a_h1"]}</a> · <a href="/{l}/my-trip/">{t["t_h1"]}</a></p>'
    s_ = pages_geo.S[l]
    T = {"min": s_["min"], "h": s_["h"], "to": {"en": " to ", "es": " a ", "id": " sampai "}[l], "type": t["c_type"], "reg": t["c_reg"], "entry": t["c_entry"], "best": t["c_best"], "between": t["c_between"], "page": t["c_page"], "none": t["c_none"]}
    js_ = _CMP_JS.replace("__D__", _j(D)).replace("__T__", _j(T)).replace("__L__", l)
    pages_hubs._page(g, l, tpl, t["c_title"], t["c_desc"], t["c_h1"], [(g["X"][l]["home"], f"/{l}/"), (pages_tools.S[l]["crumb"], f"/{l}/tools/")], body, [pages_geo.webapp(t["c_h1"], t["c_desc"], pages_hubs.BASE + tpl.format(l=l), l)], pages_tools.S[l]["kicker"], js_)

def build(g):
    for l in g["LANGS"]:
        g["write"](f"/data/app-{l}.json", _j(app_data(g, l)))
        _trip(g, l); _compare(g, l)
