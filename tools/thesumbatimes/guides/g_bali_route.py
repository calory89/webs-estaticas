# -*- coding: utf-8 -*-
"""Extra material for the guide "How to get to Sumba from Bali" (content.py, slug how-to-get-to-sumba-from-bali).

Why: it is the commonest way to reach Sumba and the commonest search ("bali to sumba", "bali to sumba flight",
"how to get to sumba island from bali", "denpasar to sumba", "vuelos a sumba"), yet the page sat at positions 30 to 80
in Search Console (Dec 2026) with a short text. This adds a quick answer, a flight table generated from the flights page
data (pages_live.FLIGHTS, so both stay the same), door-to-door times, the sea route, fares and an FAQ.

Every figure comes from pages already published and sourced on the site: pages_live.FLIGHTS (checked 10 Nov 2026), the
costs guide (fares Nov 2026), the ferries guide (Waikelo-Sape reopened 24 May 2026, Pelni KM Awu calls) and the road
distances (OSRM km, our driving estimate). build.py calls extend(articles, flights_html) once, after loading content.
"""

ANSWER = {
    "en": "Fly. Bali (Denpasar, DPS) has direct flights to both Sumba airports: Batik Air daily to Tambolaka (TMC) in the west, about 1 h 15 min, plus Nam Air and Sriwijaya Air several times a week; TransNusa four times a week to Waingapu (WGP) in the east, about 1 h 25 min, plus Sriwijaya Air. One-way fares to Tambolaka were around IDR 1.2-1.4 million in November 2026. There is no direct ferry from Bali. Fly into one airport and out of the other: they are 169 km apart, 4 to 5 hours by road.",
    "es": "En avión. Desde Bali (Denpasar, DPS) hay vuelos directos a los dos aeropuertos de Sumba: Batik Air a diario a Tambolaka (TMC), en el oeste, en 1 h 15 min, y varios semanales de Nam Air y Sriwijaya Air; TransNusa cuatro veces por semana a Waingapu (WGP), en el este, en 1 h 25 min, además de Sriwijaya Air. La ida a Tambolaka costaba unos 1,2-1,4 millones de rupias en noviembre de 2026. No hay ferri directo desde Bali. Lo mejor es llegar por un aeropuerto y salir por el otro: están a 169 km, de 4 a 5 horas por carretera.",
    "id": "Naik pesawat. Dari Bali (Denpasar, DPS) ada penerbangan langsung ke dua bandara Sumba: Batik Air setiap hari ke Tambolaka (TMC) di barat, sekitar 1 jam 15 menit, ditambah Nam Air dan Sriwijaya Air beberapa kali sepekan; TransNusa empat kali sepekan ke Waingapu (WGP) di timur, sekitar 1 jam 25 menit, ditambah Sriwijaya Air. Tiket sekali jalan ke Tambolaka sekitar Rp 1,2-1,4 juta pada November 2026. Tidak ada kapal langsung dari Bali. Masuk lewat satu bandara dan pulang lewat bandara lainnya: jaraknya 169 km, 4 sampai 5 jam lewat jalan darat.",
}

FACTS = {
    "en": [["Flight time", "About 1 h 15 min to Tambolaka, 1 h 25 min to Waingapu"], ["Bali to Tambolaka (TMC)", "Batik Air daily; Nam Air and Sriwijaya Air several a week"],
           ["Bali to Waingapu (WGP)", "TransNusa 4 a week (Tue, Wed, Fri, Sat); Sriwijaya Air 2 to 3 a week"], ["One-way fare", "Around IDR 1.2-1.4 million (Nov 2026)"],
           ["Ferry from Bali", "No direct ferry; Pelni ships call a few times a month"], ["Between the two airports", "169 km by road, 4 to 5 hours"]],
    "es": [["Duración del vuelo", "Unos 1 h 15 min a Tambolaka, 1 h 25 min a Waingapu"], ["Bali-Tambolaka (TMC)", "Batik Air a diario; Nam Air y Sriwijaya Air varios a la semana"],
           ["Bali-Waingapu (WGP)", "TransNusa 4 a la semana (mar, mié, vie, sáb); Sriwijaya Air 2 o 3 a la semana"], ["Billete de ida", "Unos 1,2-1,4 millones de rupias (nov 2026)"],
           ["Ferri desde Bali", "No hay ferri directo; los barcos de Pelni hacen escala unas pocas veces al mes"], ["Entre los dos aeropuertos", "169 km por carretera, de 4 a 5 horas"]],
    "id": [["Lama terbang", "Sekitar 1 jam 15 menit ke Tambolaka, 1 jam 25 menit ke Waingapu"], ["Bali ke Tambolaka (TMC)", "Batik Air setiap hari; Nam Air dan Sriwijaya Air beberapa kali sepekan"],
           ["Bali ke Waingapu (WGP)", "TransNusa 4 kali sepekan (Selasa, Rabu, Jumat, Sabtu); Sriwijaya Air 2 sampai 3 kali sepekan"], ["Tiket sekali jalan", "Sekitar Rp 1,2-1,4 juta (Nov 2026)"],
           ["Kapal dari Bali", "Tidak ada kapal langsung; kapal Pelni singgah beberapa kali sebulan"], ["Antara dua bandara", "169 km lewat jalan, 4 sampai 5 jam"]],
}

FAQ = {
    "en": [["Is there a direct flight from Bali to Sumba?", "Yes. Bali (Denpasar, DPS) has non-stop flights to both of Sumba's airports: Batik Air flies daily to Tambolaka (TMC), and TransNusa flies four times a week to Waingapu (WGP). Nam Air and Sriwijaya Air add flights on some days. Check the airline before booking, because regional schedules change."],
           ["How long is the flight from Bali to Sumba?", "About 1 hour 15 minutes to Tambolaka and about 1 hour 25 minutes to Waingapu."],
           ["How much is a flight from Bali to Sumba?", "In November 2026 booking sites showed one-way direct fares from Bali to Tambolaka of around IDR 1.2-1.4 million (about USD 65-80), so a return is often around IDR 2.3-2.8 million per person. Prices rise in July-August and in the Pasola weeks of February-March."],
           ["Which Sumba airport should I fly into from Bali?", "Tambolaka for the west and south-west (Weekuri Lagoon, Kodi, the traditional villages, the Pasola fields); Waingapu for the east (Wairinding hill, Walakiri beach, the ikat villages). With more than four days, fly into one and out of the other."],
           ["Is there a ferry from Bali to Sumba?", "Not a direct one. Pelni passenger ships call at Benoa (Bali) and Waingapu on long loops a few times a month, and the overland route crosses Lombok and Sumbawa to Sape, then the ASDP ferry Sape to Waikelo, which takes about 8 to 9 hours. Flying is much faster."],
           ["Can I fly from abroad to Sumba in one day?", "Only if you land in Bali early: the flights to Sumba leave Bali in the morning (Batik Air at 09:10 in November 2026). Most travellers spend a night in Bali."]],
    "es": [["¿Hay vuelo directo de Bali a Sumba?", "Sí. Desde Bali (Denpasar, DPS) hay vuelos sin escalas a los dos aeropuertos de Sumba: Batik Air vuela a diario a Tambolaka (TMC) y TransNusa cuatro veces por semana a Waingapu (WGP). Nam Air y Sriwijaya Air añaden vuelos algunos días. Confírmalo con la aerolínea antes de reservar, porque los horarios regionales cambian."],
           ["¿Cuánto dura el vuelo de Bali a Sumba?", "Alrededor de 1 hora y 15 minutos a Tambolaka y de 1 hora y 25 minutos a Waingapu."],
           ["¿Cuánto cuesta el vuelo de Bali a Sumba?", "En noviembre de 2026 los buscadores mostraban vuelos directos de ida de Bali a Tambolaka por unos 1,2-1,4 millones de rupias (unos 60-70 euros), así que la ida y vuelta suele rondar 2,3-2,8 millones por persona. Los precios suben en julio y agosto y en las semanas de la Pasola, en febrero y marzo."],
           ["¿A qué aeropuerto de Sumba conviene volar desde Bali?", "A Tambolaka para el oeste y el suroeste (laguna Weekuri, Kodi, los pueblos tradicionales, los campos de la Pasola); a Waingapu para el este (colina de Wairinding, playa de Walakiri, los pueblos del ikat). Si tienes más de cuatro días, llega por uno y sal por el otro."],
           ["¿Hay ferri de Bali a Sumba?", "Directo, no. Los barcos de pasaje de Pelni hacen escala en Benoa (Bali) y en Waingapu en rutas largas unas pocas veces al mes, y por tierra hay que cruzar Lombok y Sumbawa hasta Sape y tomar allí el ferri de ASDP a Waikelo, de unas 8 o 9 horas. En avión es mucho más rápido."],
           ["¿Se puede llegar a Sumba desde el extranjero en un día?", "Solo si aterrizas pronto en Bali: los vuelos a Sumba salen de Bali por la mañana (Batik Air a las 09:10 en noviembre de 2026). La mayoría de los viajeros duerme una noche en Bali."]],
    "id": [["Apakah ada penerbangan langsung dari Bali ke Sumba?", "Ada. Dari Bali (Denpasar, DPS) ada penerbangan langsung ke dua bandara Sumba: Batik Air setiap hari ke Tambolaka (TMC), dan TransNusa empat kali sepekan ke Waingapu (WGP). Nam Air dan Sriwijaya Air menambah penerbangan di hari tertentu. Cek ke maskapai sebelum memesan, karena jadwal rute regional sering berubah."],
           ["Bali ke Sumba berapa jam naik pesawat?", "Sekitar 1 jam 15 menit ke Tambolaka dan sekitar 1 jam 25 menit ke Waingapu."],
           ["Berapa harga tiket pesawat Bali ke Sumba?", "Pada November 2026 situs pemesanan menampilkan tiket langsung sekali jalan Bali ke Tambolaka sekitar Rp 1,2-1,4 juta, sehingga pulang-pergi sering sekitar Rp 2,3-2,8 juta per orang. Harga naik pada Juli-Agustus dan pada pekan Pasola di Februari-Maret."],
           ["Sebaiknya mendarat di bandara mana dari Bali?", "Tambolaka untuk wilayah barat dan barat daya (Danau Weekuri, Kodi, kampung adat, lapangan Pasola); Waingapu untuk wilayah timur (Bukit Wairinding, Pantai Walakiri, kampung tenun ikat). Jika lebih dari empat hari, masuk lewat satu bandara dan pulang lewat yang lain."],
           ["Apakah ada kapal dari Bali ke Sumba?", "Tidak ada yang langsung. Kapal penumpang Pelni singgah di Benoa (Bali) dan Waingapu dalam rute panjang beberapa kali sebulan, sedangkan jalur darat melintasi Lombok dan Sumbawa sampai Sape, lalu kapal ASDP Sape ke Waikelo sekitar 8 sampai 9 jam. Naik pesawat jauh lebih cepat."],
           ["Bisakah tiba di Sumba dari luar negeri dalam sehari?", "Hanya jika mendarat di Bali pagi-pagi: penerbangan ke Sumba berangkat dari Bali pagi hari (Batik Air pukul 09.10 pada November 2026). Kebanyakan pelancong menginap semalam di Bali."]],
}

MORE = {
    "en": """<h2 id="bali-flights-table">Every flight from Bali to Sumba</h2>
<p>The table below is the same data as our <a href="/en/flights/">flights page</a>, where every row links to the schedule we opened.</p>
{TABLE}
<h2 id="door-to-door">Door to door: how long it really takes</h2>
<p>The flight is short; the connection is what takes time. The Bali-Tambolaka flights leave in the morning (Batik Air at 09:10 in November 2026), so if you land in Bali from abroad in the afternoon or evening, spend the night near the airport and fly on the next morning. From Tambolaka airport, Waikabubak and Weekuri Lagoon are each about an hour to an hour and a half away by car; from Waingapu airport the town is about 10 minutes and Wairinding hill 30 to 45 minutes.</p>
<h2 id="which-airport">Which airport: Tambolaka or Waingapu</h2>
<p>Choose by where you want to spend most of your days. <strong>Tambolaka</strong> is the gateway to the west and south-west: Weekuri Lagoon, Kodi, Ratenggaro and the other traditional villages, and the Pasola fields. <strong>Waingapu</strong> is the gateway to the east: the savanna hills, Walakiri beach, Tanggedu waterfall and the ikat villages. The two airports are 169 km apart by road, a drive of 4 to 5 hours, so a trip of five days or more works best <strong>in one airport and out of the other</strong>. Our <a href="/en/my-trip/">trip builder</a> compares the four airport combinations for the places you pick.</p>
<h2 id="by-sea">By sea: is there a ferry from Bali?</h2>
<p>Not a direct one. Pelni passenger ships link Benoa in Bali with Waingapu on long loops a few times a month (in July 2026, KM Awu called at Ende, Waingapu, Bima, Benoa, Surabaya and Kumai). Overland, you can cross Lombok and Sumbawa to Sape and take the ASDP car ferry from Sape to Waikelo, near Tambolaka, which reopened on 24 May 2026 and takes about 8 to 9 hours. Both take days rather than hours; see <a href="{U:ferries-to-sumba}">ferries to Sumba</a> before you plan.</p>
<h2 id="fares">What the flight costs</h2>
<p>In November 2026 booking sites showed one-way direct fares from Bali to Tambolaka of around IDR 1.2-1.4 million (about USD 65-80), so a return is often around IDR 2.3-2.8 million per person. Book early for July-August and for the Pasola weeks in February-March, and compare two one-way tickets when you fly into one airport and out of the other. Small regional planes can carry low baggage allowances (10 kg has been common on some fares). Our <a href="{U:sumba-travel-costs}">costs guide</a> has the rest of the budget.</p>""",
    "es": """<h2 id="bali-flights-table">Todos los vuelos de Bali a Sumba</h2>
<p>La tabla recoge los mismos datos que nuestra <a href="/es/flights/">página de vuelos</a>, donde cada fila enlaza al horario que consultamos.</p>
{TABLE}
<h2 id="door-to-door">Puerta a puerta: cuánto se tarda de verdad</h2>
<p>El vuelo es corto; lo que lleva tiempo es la conexión. Los vuelos de Bali a Tambolaka salen por la mañana (Batik Air a las 09:10 en noviembre de 2026), así que si llegas a Bali desde el extranjero por la tarde o la noche, duerme cerca del aeropuerto y vuela a la mañana siguiente. Desde el aeropuerto de Tambolaka, Waikabubak y la laguna Weekuri quedan a una hora u hora y media en coche; desde el de Waingapu, la ciudad está a unos 10 minutos y la colina de Wairinding a 30 o 45.</p>
<h2 id="which-airport">Qué aeropuerto: Tambolaka o Waingapu</h2>
<p>Elige según dónde vayas a pasar más días. <strong>Tambolaka</strong> es la puerta del oeste y el suroeste: la laguna Weekuri, Kodi, Ratenggaro y los demás pueblos tradicionales, y los campos de la Pasola. <strong>Waingapu</strong> es la del este: las colinas de sabana, la playa de Walakiri, la cascada de Tanggedu y los pueblos del ikat. Los dos aeropuertos están a 169 km por carretera, de 4 a 5 horas de coche, así que un viaje de cinco días o más funciona mejor <strong>llegando por uno y saliendo por el otro</strong>. Nuestro <a href="/es/my-trip/">planificador de ruta</a> compara las cuatro combinaciones de aeropuertos para los lugares que elijas.</p>
<h2 id="by-sea">Por mar: ¿hay ferri desde Bali?</h2>
<p>Directo, no. Los barcos de pasaje de Pelni unen Benoa, en Bali, con Waingapu en rutas largas unas pocas veces al mes (en julio de 2026, el KM Awu hacía escala en Ende, Waingapu, Bima, Benoa, Surabaya y Kumai). Por tierra se puede cruzar Lombok y Sumbawa hasta Sape y tomar el ferri de ASDP de Sape a Waikelo, cerca de Tambolaka, que volvió a funcionar el 24 de mayo de 2026 y tarda unas 8 o 9 horas. Las dos opciones llevan días, no horas; consulta <a href="{U:ferries-to-sumba}">ferris a Sumba</a> antes de planificar.</p>
<h2 id="fares">Cuánto cuesta el vuelo</h2>
<p>En noviembre de 2026 los buscadores mostraban vuelos directos de ida de Bali a Tambolaka por unos 1,2-1,4 millones de rupias (unos 60-70 euros), así que la ida y vuelta suele rondar 2,3-2,8 millones por persona. Reserva con antelación para julio y agosto y para las semanas de la Pasola, en febrero y marzo, y compara dos billetes de ida si llegas por un aeropuerto y sales por el otro. Los aviones regionales pequeños pueden tener franquicias de equipaje reducidas (10 kg ha sido lo habitual en algunas tarifas). En nuestra <a href="{U:sumba-travel-costs}">guía de costes</a> está el resto del presupuesto.</p>""",
    "id": """<h2 id="bali-flights-table">Semua penerbangan dari Bali ke Sumba</h2>
<p>Tabel ini memakai data yang sama dengan <a href="/id/flights/">halaman penerbangan</a> kami, dan setiap barisnya menautkan jadwal yang kami buka.</p>
{TABLE}
<h2 id="door-to-door">Dari pintu ke pintu: berapa lama sebenarnya</h2>
<p>Penerbangannya singkat; yang makan waktu adalah sambungannya. Penerbangan Bali ke Tambolaka berangkat pagi hari (Batik Air pukul 09.10 pada November 2026), jadi jika Anda tiba di Bali dari luar negeri sore atau malam hari, menginaplah di dekat bandara dan terbang keesokan paginya. Dari Bandara Tambolaka, Waikabubak dan Danau Weekuri masing-masing sekitar 1 sampai 1,5 jam naik mobil; dari Bandara Waingapu, kota hanya sekitar 10 menit dan Bukit Wairinding 30 sampai 45 menit.</p>
<h2 id="which-airport">Bandara mana: Tambolaka atau Waingapu</h2>
<p>Pilih sesuai tempat yang paling lama ingin Anda kunjungi. <strong>Tambolaka</strong> adalah pintu ke barat dan barat daya: Danau Weekuri, Kodi, Ratenggaro dan kampung adat lainnya, serta lapangan Pasola. <strong>Waingapu</strong> adalah pintu ke timur: bukit sabana, Pantai Walakiri, Air Terjun Tanggedu, dan kampung tenun ikat. Kedua bandara berjarak 169 km lewat jalan, 4 sampai 5 jam berkendara, jadi perjalanan lima hari atau lebih paling enak <strong>masuk lewat satu bandara dan pulang lewat yang lain</strong>. <a href="/id/my-trip/">Perencana rute</a> kami membandingkan empat kombinasi bandara untuk tempat yang Anda pilih.</p>
<h2 id="by-sea">Lewat laut: adakah kapal dari Bali?</h2>
<p>Tidak ada yang langsung. Kapal penumpang Pelni menghubungkan Benoa di Bali dengan Waingapu dalam rute panjang beberapa kali sebulan (pada Juli 2026, KM Awu singgah di Ende, Waingapu, Bima, Benoa, Surabaya, dan Kumai). Lewat darat, Anda bisa menyeberangi Lombok dan Sumbawa sampai Sape lalu naik kapal ASDP dari Sape ke Waikelo, dekat Tambolaka, yang kembali beroperasi pada 24 Mei 2026 dan memakan waktu sekitar 8 sampai 9 jam. Keduanya butuh berhari-hari, bukan berjam-jam; baca <a href="{U:ferries-to-sumba}">kapal feri ke Sumba</a> sebelum merencanakan.</p>
<h2 id="fares">Berapa harga tiketnya</h2>
<p>Pada November 2026 situs pemesanan menampilkan tiket langsung sekali jalan Bali ke Tambolaka sekitar Rp 1,2-1,4 juta, sehingga pulang-pergi sering sekitar Rp 2,3-2,8 juta per orang. Pesan lebih awal untuk Juli-Agustus dan pekan Pasola di Februari-Maret, dan bandingkan dua tiket sekali jalan jika masuk lewat satu bandara dan pulang lewat yang lain. Pesawat regional kecil bisa memberi jatah bagasi yang kecil (10 kg cukup umum di sebagian tarif). <a href="{U:sumba-travel-costs}">Panduan biaya</a> kami memuat sisa anggarannya.</p>""",
}

SOURCES = [("The Sumba Times, Flights to Sumba (routes checked 10 Nov 2026)", "https://thesumbatimes.com/en/flights/"),
           ("The Sumba Times, Ferries to and from Sumba", "https://thesumbatimes.com/en/getting-here/ferries-to-sumba/")]

def extend(articles, flights_table, url_for):
    """Add the material to the Bali guide. flights_table(l) returns the HTML table of the flights from Bali in language l;
    url_for(slug, l) returns the URL of another guide (None if it does not exist: the link then points to the section)."""
    import re as _re
    a = next((x for x in articles if x["slug"] == "how-to-get-to-sumba-from-bali"), None)
    if not a: return
    a["facts"] = FACTS; a["faq"] = FAQ; a["updated"] = "2026-12-07"
    a["sources"] = list(a.get("sources") or []) + [s for s in SOURCES if s not in (a.get("sources") or [])]
    for l in ("en", "es", "id"):
        c = a[l]
        if 'id="bali-flights-table"' in c["body"]: continue
        c["answer"] = ANSWER[l]
        more = MORE[l].replace("{TABLE}", flights_table(l))
        more = _re.sub(r"\{U:([a-z0-9-]+)\}", lambda m: url_for(m.group(1), l) or f"/{l}/getting-here/", more)
        c["body"] = c["body"] + "\n" + more
