# -*- coding: utf-8 -*-
"""Titles and meta descriptions rewritten from Search Console data.

Source: Search Console, 28 days to 7 Dec 2026 (105 clicks, 11.1K impressions, average position 15.2). These pages had many
impressions in positions 5 to 12 and almost no clicks, because the title did not say what people typed. Every figure in a
description comes from the "answer" box or the text of the same guide: when the guide changes, change it here too.
Key: (English slug, language). "t" is the <title> without the brand (60 characters or fewer), "d" the meta description
(158 characters or fewer). The visible headline of the page does not change.
"""
OV = {
    # 313 impressions, position 6.4, 0 clicks: "kupang ke sumba berapa jam", "... naik kapal laut"
    ("kupang-to-sumba", "id"): {
        "t": "Kupang ke Sumba berapa jam? Pesawat dan kapal Pelni",
        "d": "Kupang ke Sumba sekitar 1 jam 15 menit naik pesawat ke Waingapu dan 1 jam sampai 1 jam 35 menit ke Tambolaka. Kapal Pelni via Ende: 16 jam atau lebih."},
    # 260 impressions, position 9.2: "singapore to sumba", "singapore to sumba flight", "how to get to sumba from singapore"
    ("singapore-to-sumba", "en"): {
        "t": "Singapore to Sumba: flights, route via Bali and travel time",
        "d": "No direct flight from Singapore to Sumba: fly to Bali (about 2 h 45 min), then to Tambolaka (about 1 h) or Waingapu. Most travellers spend a night in Bali."},
    # 195 impressions, position 10: "sumba itu ntt atau ntb", "sumba dan lombok apakah sama", "bedanya sumba dan sumbawa"
    ("where-is-sumba", "id"): {
        "t": "Sumba di mana? Masuk NTT, bukan NTB, dan beda dari Sumbawa",
        "d": "Sumba masuk Provinsi Nusa Tenggara Timur (NTT), bukan NTB. Letaknya di selatan Flores, sekitar 450 km di timur Bali. Sumbawa adalah pulau lain, di NTB."},
    # 169 impressions, position 6.1, 0 clicks: "sumba timur digunakan menjadi tempat film apa aja", "lokasi syuting marlina ..."
    ("sumba-in-films", "id"): {
        "t": "Film yang syuting di Sumba: daftar dan lokasi di Sumba Timur",
        "d": "Pendekar Tongkat Emas (2014), Marlina (2017), Susah Sinyal (2017), dan Humba Dreams (2019) syuting di Sumba, hampir semua di Sumba Timur. Ini lokasinya."},
    # 156 impressions, position 9.6: "sumba people", "sumba population", "sumba island population"
    ("sumba-facts-figures", "en"): {
        "t": "Sumba facts: people, population, area and key figures",
        "d": "About 852,832 people live on Sumba (mid-2025 estimate, BPS) in four regencies. The island is roughly twice the size of Bali. 47 figures, every one sourced."},
    # 161 impressions, position 52.7: "bali to sumba", "bali to sumba flight", "how to get to sumba island from bali"
    ("how-to-get-to-sumba-from-bali", "en"): {
        "t": "Bali to Sumba: flights, airlines and the route that works",
        "d": "From Bali (DPS): Batik Air flies daily to Tambolaka (about 1 h 15) and TransNusa four times a week to Waingapu, as of November 2026. Which airport to choose."},
    # 138 impressions, position 66.5: "sumba surf", "surfing sumba", "sumba surf spots"
    ("surfing-in-sumba", "en"): {
        "t": "Sumba surf guide: spots, seasons and what to know",
        "d": "Sumba's surf is on the south and west coasts: Pero in Kodi, Lamboya and Wanukaka in the west, Tarimbang in the east. Best from April to October; mostly reef."},
    # 214 impressions, position 9.4, 0 clicks: "isla indonesia donde esta waingapu", "waingapu"
    ("waingapu-town", "es"): {"t": "Waingapu, en la isla de Sumba (Indonesia): qué ver y hacer"},
    # 198 impressions, position 6.4: "melolo sumba timur", "melolo daerah mana"
    ("melolo-town", "id"): {"t": "Melolo, Sumba Timur: di mana letaknya dan apa yang dilihat"},
    # Indonesian place pages with the most impressions: readers add the regency or ask "di mana" ("kodi sumba barat daya",
    # "waingapu sumba timur", "waikabubak dimana", "waibakul dimana"). Same content, the title now names the regency.
    ("kodi", "id"): {"t": "Kodi, Sumba Barat Daya: kampung adat, pantai, dan Pasola"},
    ("waingapu-town", "id"): {"t": "Waingapu, Sumba Timur: letak, bandara, dan tempat wisata"},
    ("laipori-lake", "id"): {"t": "Danau Laipori, Sumba Timur: danau tenang di timur Waingapu"},
    ("wunga-village", "id"): {"t": "Kampung Wunga, Sumba Timur: kampung asal-usul di utara"},
    ("waikabubak-town", "id"): {"t": "Waikabubak, Sumba Barat: di mana letaknya dan panduan kota"},
    ("waibakul-town", "id"): {"t": "Waibakul, ibu kota Sumba Tengah: letak dan yang dilihat"},
    ("londa-lima-beach", "id"): {"t": "Pantai Londa Lima, Sumba Timur: pasir putih dekat Waingapu"},
    ("lambanapu-village", "id"): {"t": "Lambanapu, Sumba Timur: situs kubur purba, museum, dan tenun"},
    ("tambolaka-town", "id"): {"t": "Tambolaka, Sumba Barat Daya: kota bandara dan tempat menarik"},
    ("kerewe-beach", "id"): {"t": "Pantai Kerewe, Sumba Barat: ombak, pulau karst, teluk sepi"},
}

def get(slug, lang):
    return OV.get((slug, lang)) or {}

def check():
    """Lengths that the head builder would otherwise cut."""
    bad = []
    for (slug, l), o in OV.items():
        if "t" in o and len(o["t"]) > 60: bad.append((slug, l, "t", len(o["t"])))
        if "d" in o and len(o["d"]) > 158: bad.append((slug, l, "d", len(o["d"])))
        if "—" in (o.get("t", "") + o.get("d", "")) or "–" in (o.get("t", "") + o.get("d", "")): bad.append((slug, l, "dash", 0))
    return bad

if __name__ == "__main__":
    for k, o in OV.items(): print(k, {x: len(v) for x, v in o.items()})
    print("too long:", check())
