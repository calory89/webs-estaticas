# -*- coding: utf-8 -*-
"""Sumba Photo of the Year 2027 (/LANG/photo-of-the-year/): reader photo contest run by The Sumba Times, prize sponsored by Eco Beach City.
Entries: photos go to the private Supabase storage bucket tst-photo-contest (path entries/<uuid>/<n>.<ext>), one row per entry in
public.tst_photo_entries (insert-only for anon). Decided by Carlos on 2-dec-2026: prize for two, entries close 31 Oct 2027, winner 1 Dec 2027,
entry by web form plus #SumbaPhotoOfTheYear on Instagram (@thesumbatimes)."""
import html, json
def esc(s): return html.escape(str(s), quote=True)

HERO = ("belgian-ambassador-sumba-hospitality-foundation-10th-graduation-tambolaka-2026", "Weekuri lagoon, Southwest Sumba. Photo: Zahrasrtn (CC BY-SA 4.0)")
TAG = "#SumbaPhotoOfTheYear"; IG = "@thesumbatimes"; IGURL = "https://www.instagram.com/thesumbatimes/"

T = {
"en": {"title": "Sumba Photo of the Year 2027: win a trip for two", "h1": "Sumba Photo of the Year 2027", "kicker": "Reader contest",
 "desc": "Send your best photo of Sumba and win a trip for two: return flights from Bali, airport transfers and 3 nights in a villa. Free to enter until 31 October 2027.",
 "lead": "Send us your best photo of Sumba. The best one wins a trip for two back to the island: return flights from Bali, airport transfers and three nights in a villa. Entry is free and open until 31 October 2027.",
 "prize_h": "The prize", "prize": ["Return economy flights Bali (Denpasar) to Sumba for two people", "Airport transfers on Sumba", "Three nights for two in a villa at Eco Beach City, Sumba"],
 "sponsor": "The prize is sponsored by Eco Beach City, the publisher of The Sumba Times. The editors of The Sumba Times choose the winner.",
 "dates_h": "Key dates", "dates": [("Now", "Entries open"), ("Every month", "One finalist published in The Sumba Times"), ("31 October 2027", "Entries close at 23:59 Sumba time (WITA)"), ("1 December 2027", "Winner announced in The Sumba Times")],
 "how_h": "How to enter", "how": ["Pick up to 5 photos you took on Sumba. Old photos count too.", "Fill in the form below and upload them.", f"Optional: share your photo on Instagram with {TAG} and tag {IG}."],
 "want_h": "What we are looking for", "want": "Photos that show the Sumba you saw: coast and savannah, villages and markets, horses, weaving, people at work, everyday life. Phone or camera, both are welcome; we judge the photo, not the equipment.",
 "form_h": "Send your photos", "f_name": "Your name (as it should appear with the photo)", "f_email": "Email", "f_ig": "Instagram (optional)", "f_country": "Country (optional)",
 "f_files": "Photos (up to 5, JPG, PNG, WEBP or HEIC, max 20 MB each)", "f_title": "Title of your photo (optional)", "f_loc": "Where on Sumba was it taken?", "f_when": "When (optional, for example July 2025)",
 "f_story": "The story behind it (optional)", "f_age": "I am 18 or older.", "f_rules": "I took these photos myself, I accept the rules below and anyone recognisable in them agreed to be photographed.",
 "f_nl": "Send me The Sumba Times newsletter.", "f_send": "Send my entry", "busy": "Uploading, please keep this page open…", "ok": "Thank you! Your entry has arrived. We will write to you if your photo is chosen as a finalist.",
 "err": "Something went wrong. Please try again, or email your photos to ", "err_files": "Please choose between 1 and 5 image files of 20 MB or less.",
 "respect_h": "Respect first", "respect": ["Ask before you photograph people, and show them the photo.", "In traditional villages, follow what your hosts and guide tell you.", "Sacred ceremonies are not for cameras unless the community says yes.", "Fly drones only where it is allowed and never over villages without permission."],
 "rules_h": "Rules", "rules": [
  ("Organiser", "The contest is run by The Sumba Times, which is published by Eco Beach City. Eco Beach City sponsors the prize."),
  ("Dates", "Entries are accepted from 2 December 2026 until 31 October 2027 at 23:59 Sumba time (WITA). The winner is announced on 1 December 2027."),
  ("Who can enter", "Anyone aged 18 or older, from any country. Staff of The Sumba Times and Eco Beach City and their families may enter but cannot win."),
  ("Your photos", "Up to 5 photos per person, taken on Sumba, at any date. They must be your own work. Normal editing (exposure, colour, cropping) is fine; composites and images made or changed with generative AI are not accepted. No watermarks or borders."),
  ("People and places", "People who can be recognised must have agreed to be photographed. Photos of sacred ceremonies need the permission of the community. Photos that harm or disturb people, animals or places are not accepted."),
  ("Judging", "Each month the editors of The Sumba Times pick one finalist and publish it with the photographer's name. After entries close, the editors choose the Photo of the Year from the finalists for impact, what it says about Sumba and quality. Their decision is final."),
  ("The prize", "Return economy flights between Bali (Denpasar) and Sumba for two people, airport transfers on Sumba and three nights for two in a villa at Eco Beach City. Travel dates are agreed with the sponsor, subject to availability, within 12 months of the announcement. Travel to and from Bali, visas, insurance, meals and personal expenses are not included. The prize cannot be exchanged for cash."),
  ("Copyright", "You keep the copyright of your photos. By entering you allow The Sumba Times, its media partner Sumba Secrets and the prize sponsor Eco Beach City to publish your entries, always with your name, on their websites, social media and newsletters to present the contest and Sumba. Your photos are never sold."),
  ("Winner", "The winner is contacted by email and must reply within 14 days; otherwise the prize goes to the next finalist."),
  ("Your data", "We use your name and email only to run the contest and to contact you, and send the newsletter only if you ticked the box. To delete your entry or data, write to [MAIL].")],
 "partners": "Media partner: Sumba Secrets", "crumb": "Photo of the Year"},
"es": {"title": "Sumba Photo of the Year 2027: gana un viaje para dos", "h1": "Sumba Photo of the Year 2027", "kicker": "Concurso para lectores",
 "desc": "Envía tu mejor foto de Sumba y gana un viaje para dos: vuelos de ida y vuelta desde Bali, traslados y 3 noches en una villa. Gratis hasta el 31 de octubre de 2027.",
 "lead": "Mándanos tu mejor foto de Sumba. La mejor gana un viaje para dos a la isla: vuelos de ida y vuelta desde Bali, traslados desde el aeropuerto y tres noches en una villa. Participar es gratis y el plazo está abierto hasta el 31 de octubre de 2027.",
 "prize_h": "El premio", "prize": ["Vuelos de ida y vuelta en turista Bali (Denpasar)-Sumba para dos personas", "Traslados desde y hasta el aeropuerto en Sumba", "Tres noches para dos en una villa de Eco Beach City, en Sumba"],
 "sponsor": "El premio lo patrocina Eco Beach City, editora de The Sumba Times. El ganador lo eligen los editores de The Sumba Times.",
 "dates_h": "Fechas clave", "dates": [("Ya", "Se abre el plazo"), ("Cada mes", "Una finalista publicada en The Sumba Times"), ("31 de octubre de 2027", "Cierre del plazo a las 23:59, hora de Sumba (WITA)"), ("1 de diciembre de 2027", "Se anuncia el ganador en The Sumba Times")],
 "how_h": "Cómo participar", "how": ["Elige hasta 5 fotos que hayas hecho en Sumba. Valen también fotos antiguas.", "Rellena el formulario de abajo y súbelas.", f"Opcional: comparte tu foto en Instagram con {TAG} y etiqueta a {IG}."],
 "want_h": "Qué buscamos", "want": "Fotos que muestren la Sumba que viste: costa y sabana, pueblos y mercados, caballos, tejidos, gente trabajando, la vida de cada día. Con móvil o con cámara: juzgamos la foto, no el equipo.",
 "form_h": "Envía tus fotos", "f_name": "Tu nombre (tal como quieres que aparezca con la foto)", "f_email": "Email", "f_ig": "Instagram (opcional)", "f_country": "País (opcional)",
 "f_files": "Fotos (hasta 5, JPG, PNG, WEBP o HEIC, máximo 20 MB cada una)", "f_title": "Título de tu foto (opcional)", "f_loc": "¿En qué lugar de Sumba la hiciste?", "f_when": "Cuándo (opcional, por ejemplo julio de 2025)",
 "f_story": "La historia detrás de la foto (opcional)", "f_age": "Tengo 18 años o más.", "f_rules": "Las fotos son mías, acepto las bases de abajo y las personas reconocibles aceptaron ser fotografiadas.",
 "f_nl": "Quiero recibir la newsletter de The Sumba Times.", "f_send": "Enviar mi participación", "busy": "Subiendo, no cierres esta página…", "ok": "¡Gracias! Hemos recibido tu participación. Te escribiremos si tu foto sale elegida como finalista.",
 "err": "Algo ha fallado. Inténtalo de nuevo o envía tus fotos por email a ", "err_files": "Elige entre 1 y 5 imágenes de 20 MB o menos.",
 "respect_h": "Primero, el respeto", "respect": ["Pide permiso antes de fotografiar a alguien y enséñale la foto.", "En los pueblos tradicionales, sigue lo que te digan tus anfitriones y tu guía.", "Las ceremonias sagradas no son para la cámara salvo que la comunidad diga que sí.", "Vuela drones solo donde esté permitido y nunca sobre pueblos sin permiso."],
 "rules_h": "Bases", "rules": [
  ("Organizador", "El concurso lo organiza The Sumba Times, que edita Eco Beach City. Eco Beach City patrocina el premio."),
  ("Fechas", "Se aceptan participaciones desde el 2 de diciembre de 2026 hasta el 31 de octubre de 2027 a las 23:59, hora de Sumba (WITA). El ganador se anuncia el 1 de diciembre de 2027."),
  ("Quién puede participar", "Cualquier persona de 18 años o más, de cualquier país. El personal de The Sumba Times y de Eco Beach City y sus familias pueden participar, pero no pueden ganar."),
  ("Tus fotos", "Hasta 5 fotos por persona, hechas en Sumba, en cualquier fecha. Deben ser obra tuya. Se admite la edición normal (exposición, color, recorte); no se aceptan montajes ni imágenes creadas o cambiadas con IA generativa. Sin marcas de agua ni marcos."),
  ("Personas y lugares", "Las personas reconocibles deben haber aceptado ser fotografiadas. Las fotos de ceremonias sagradas necesitan el permiso de la comunidad. No se aceptan fotos que dañen o molesten a personas, animales o lugares."),
  ("Jurado", "Cada mes los editores de The Sumba Times eligen una finalista y la publican con el nombre de su autor. Al cerrar el plazo, los editores eligen la Foto del Año entre las finalistas por su impacto, lo que cuenta de Sumba y su calidad. Su decisión es definitiva."),
  ("El premio", "Vuelos de ida y vuelta en turista entre Bali (Denpasar) y Sumba para dos personas, traslados desde el aeropuerto en Sumba y tres noches para dos en una villa de Eco Beach City. Las fechas del viaje se acuerdan con el patrocinador, según disponibilidad, dentro de los 12 meses siguientes al anuncio. No incluye el viaje hasta Bali, visados, seguros, comidas ni gastos personales. El premio no se puede cambiar por dinero."),
  ("Derechos", "Conservas los derechos de autor de tus fotos. Al participar permites a The Sumba Times, a su medio colaborador Sumba Secrets y al patrocinador Eco Beach City publicar tus fotos, siempre con tu nombre, en sus webs, redes sociales y newsletters para presentar el concurso y Sumba. Tus fotos nunca se venden."),
  ("Ganador", "Contactamos al ganador por email y debe responder en 14 días; si no, el premio pasa a la siguiente finalista."),
  ("Tus datos", "Usamos tu nombre y tu email solo para gestionar el concurso y contactarte, y solo te enviamos la newsletter si marcaste la casilla. Para borrar tu participación o tus datos, escribe a [MAIL].")],
 "partners": "Medio colaborador: Sumba Secrets", "crumb": "Foto del Año"},
"id": {"title": "Sumba Photo of the Year 2027: menangkan perjalanan untuk dua orang", "h1": "Sumba Photo of the Year 2027", "kicker": "Lomba untuk pembaca",
 "desc": "Kirim foto Sumba terbaik Anda dan menangkan perjalanan untuk dua orang: tiket pesawat pulang pergi dari Bali, antar-jemput bandara, dan 3 malam di vila. Gratis sampai 31 Oktober 2027.",
 "lead": "Kirimkan foto Sumba terbaik Anda. Foto terbaik memenangkan perjalanan untuk dua orang ke pulau ini: tiket pesawat pulang pergi dari Bali, antar-jemput bandara, dan tiga malam di sebuah vila. Pendaftaran gratis dan dibuka sampai 31 Oktober 2027.",
 "prize_h": "Hadiahnya", "prize": ["Tiket pesawat ekonomi pulang pergi Bali (Denpasar)-Sumba untuk dua orang", "Antar-jemput bandara di Sumba", "Tiga malam untuk dua orang di vila Eco Beach City, Sumba"],
 "sponsor": "Hadiah disponsori oleh Eco Beach City, penerbit The Sumba Times. Pemenang dipilih oleh redaksi The Sumba Times.",
 "dates_h": "Tanggal penting", "dates": [("Sekarang", "Pendaftaran dibuka"), ("Setiap bulan", "Satu finalis dimuat di The Sumba Times"), ("31 Oktober 2027", "Pendaftaran ditutup pukul 23.59 WITA"), ("1 Desember 2027", "Pemenang diumumkan di The Sumba Times")],
 "how_h": "Cara ikut", "how": ["Pilih hingga 5 foto yang Anda ambil di Sumba. Foto lama juga boleh.", "Isi formulir di bawah dan unggah fotonya.", f"Opsional: bagikan foto Anda di Instagram dengan {TAG} dan tandai {IG}."],
 "want_h": "Foto yang kami cari", "want": "Foto yang menunjukkan Sumba yang Anda lihat: pantai dan sabana, kampung dan pasar, kuda, tenun, orang bekerja, kehidupan sehari-hari. Kamera ponsel atau kamera biasa sama-sama boleh; yang kami nilai fotonya, bukan alatnya.",
 "form_h": "Kirim foto Anda", "f_name": "Nama Anda (seperti yang akan dicantumkan bersama foto)", "f_email": "Email", "f_ig": "Instagram (opsional)", "f_country": "Negara (opsional)",
 "f_files": "Foto (hingga 5, JPG, PNG, WEBP atau HEIC, maks. 20 MB per foto)", "f_title": "Judul foto (opsional)", "f_loc": "Di mana di Sumba foto ini diambil?", "f_when": "Kapan (opsional, misalnya Juli 2025)",
 "f_story": "Cerita di balik foto (opsional)", "f_age": "Saya berusia 18 tahun atau lebih.", "f_rules": "Foto ini saya ambil sendiri, saya menerima aturan di bawah, dan orang yang terlihat jelas sudah setuju difoto.",
 "f_nl": "Kirimi saya newsletter The Sumba Times.", "f_send": "Kirim foto saya", "busy": "Sedang mengunggah, jangan tutup halaman ini…", "ok": "Terima kasih! Kiriman Anda sudah kami terima. Kami akan menghubungi Anda jika foto Anda terpilih sebagai finalis.",
 "err": "Terjadi kesalahan. Silakan coba lagi, atau kirim foto Anda lewat email ke ", "err_files": "Pilih 1 sampai 5 file gambar, masing-masing maksimal 20 MB.",
 "respect_h": "Hormati dulu", "respect": ["Minta izin sebelum memotret orang, dan tunjukkan fotonya.", "Di kampung adat, ikuti arahan tuan rumah dan pemandu Anda.", "Upacara sakral bukan untuk kamera, kecuali komunitas mengizinkan.", "Terbangkan drone hanya di tempat yang diizinkan dan jangan di atas kampung tanpa izin."],
 "rules_h": "Aturan", "rules": [
  ("Penyelenggara", "Lomba ini diselenggarakan oleh The Sumba Times, yang diterbitkan oleh Eco Beach City. Eco Beach City mensponsori hadiahnya."),
  ("Tanggal", "Kiriman diterima mulai 2 Desember 2026 sampai 31 Oktober 2027 pukul 23.59 WITA. Pemenang diumumkan pada 1 Desember 2027."),
  ("Siapa yang boleh ikut", "Siapa saja berusia 18 tahun ke atas, dari negara mana pun. Staf The Sumba Times dan Eco Beach City beserta keluarganya boleh ikut tetapi tidak bisa menang."),
  ("Foto Anda", "Maksimal 5 foto per orang, diambil di Sumba, kapan saja. Foto harus karya Anda sendiri. Penyuntingan biasa (pencahayaan, warna, potong) boleh; foto gabungan dan gambar yang dibuat atau diubah dengan AI generatif tidak diterima. Tanpa tanda air atau bingkai."),
  ("Orang dan tempat", "Orang yang terlihat jelas harus sudah setuju difoto. Foto upacara sakral memerlukan izin komunitas. Foto yang merugikan atau mengganggu orang, hewan, atau tempat tidak diterima."),
  ("Penjurian", "Setiap bulan redaksi The Sumba Times memilih satu finalis dan memuatnya dengan nama fotografernya. Setelah pendaftaran ditutup, redaksi memilih Foto Terbaik Tahun Ini dari para finalis berdasarkan kesan, cerita tentang Sumba, dan kualitas. Keputusan redaksi bersifat final."),
  ("Hadiah", "Tiket pesawat ekonomi pulang pergi antara Bali (Denpasar) dan Sumba untuk dua orang, antar-jemput bandara di Sumba, dan tiga malam untuk dua orang di vila Eco Beach City. Tanggal perjalanan disepakati dengan sponsor, sesuai ketersediaan, dalam 12 bulan setelah pengumuman. Perjalanan ke dan dari Bali, visa, asuransi, makan, dan pengeluaran pribadi tidak termasuk. Hadiah tidak dapat ditukar dengan uang."),
  ("Hak cipta", "Hak cipta foto tetap milik Anda. Dengan ikut, Anda mengizinkan The Sumba Times, mitra medianya Sumba Secrets, dan sponsor hadiah Eco Beach City memuat foto Anda, selalu dengan nama Anda, di situs web, media sosial, dan newsletter mereka untuk memperkenalkan lomba ini dan Sumba. Foto Anda tidak pernah dijual."),
  ("Pemenang", "Pemenang dihubungi lewat email dan harus membalas dalam 14 hari; jika tidak, hadiah diberikan kepada finalis berikutnya."),
  ("Data Anda", "Nama dan email Anda hanya kami gunakan untuk menjalankan lomba dan menghubungi Anda, dan newsletter hanya dikirim jika Anda mencentang kotaknya. Untuk menghapus kiriman atau data Anda, kirim email ke [MAIL].")],
 "partners": "Mitra media: Sumba Secrets", "crumb": "Foto Terbaik Tahun Ini"}}

SITEMAP = ["/{l}/photo-of-the-year/"]
FOOTER = [("/{l}/photo-of-the-year/", {"en": "Photo of the Year", "es": "Foto del Año", "id": "Foto Terbaik"})]
CSS = """
.poy .poyh{margin:6px 0 4px}.poy .poyh img{width:100%;height:auto;display:block}.poy .cap{font:13px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:var(--muted);margin:4px 0 14px}
.poy .prize{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--ink);padding:14px 18px;margin:18px 0}.poy .prize ul{margin:.3em 0 .6em;padding-left:1.2em;font:17px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}.poy .prize p{font:14px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:var(--muted);margin:0}
.poy h2{border-top:3px solid var(--ink);padding-top:8px;margin:28px 0 .4em}.poy .dl{display:grid;grid-template-columns:minmax(120px,190px) 1fr;gap:6px 16px;font:16px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}.poy .dl b{color:var(--accent)}
.poy ol,.poy .rs{font:16px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}.poy .rules h3{font:700 15px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:14px 0 2px}.poy .rules p{font:15px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:0}
.poyf{display:grid;gap:12px;font:15px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:var(--card);border:1px solid var(--line);padding:16px}.poyf label{display:grid;gap:4px;font-weight:600}.poyf input[type=text],.poyf input[type=email],.poyf textarea,.poyf input[type=file]{font:16px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:9px;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:4px;width:100%;box-sizing:border-box}
.poyf .ck{display:flex;gap:8px;align-items:flex-start;font-weight:400}.poyf .ck input{margin-top:3px;width:18px;height:18px;flex:none}.poyf button{font:700 16px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:var(--ink);color:var(--bg);border:0;padding:13px 18px;border-radius:4px;cursor:pointer;min-height:48px}.poyf button[disabled]{opacity:.6}.poyf .msg{min-height:1.4em;font-weight:600}.poyf .hp{position:absolute;left:-9999px}
.poy .tag{font:15px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:var(--muted)}
"""

def form_js(l, SB, KEY, contact):
    t = T[l]
    return ("<script>(function(){var f=document.getElementById('poyf');if(!f)return;var m=f.querySelector('.msg'),b=f.querySelector('button');"
            "function uid(){try{return crypto.randomUUID()}catch(e){return Date.now().toString(36)+Math.random().toString(36).slice(2)}}"
            f"var SB='{SB}',K='{KEY}',H={{'apikey':K,'Authorization':'Bearer '+K}};"
            "f.addEventListener('submit',function(e){e.preventDefault();if(f.hp.value)return;var fs=Array.prototype.slice.call(f.photos.files||[]);"
            "var ok=fs.length>0&&fs.length<=5&&fs.every(function(x){return x.size<=20971520&&/^image\\/(jpeg|png|webp|heic|heif)$/.test(x.type||'image/jpeg')});"
            f"if(!ok){{m.textContent={json.dumps(t['err_files'], ensure_ascii=False)};return}}"
            f"b.disabled=true;m.textContent={json.dumps(t['busy'], ensure_ascii=False)};var id=uid(),paths=[];"
            "var up=fs.reduce(function(p,x,i){return p.then(function(){var ext=((x.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,''))||'jpg';var path='entries/'+id+'/'+(i+1)+'.'+ext;"
            "var h=Object.assign({'Content-Type':x.type||'image/jpeg','x-upsert':'false'},H);return fetch(SB+'/storage/v1/object/tst-photo-contest/'+path,{method:'POST',headers:h,body:x}).then(function(r){if(!r.ok)throw 0;paths.push(path)})})},Promise.resolve());"
            "up.then(function(){var v=function(n){var s=(f[n].value||'').trim();return s||null};"
            f"return fetch(SB+'/rest/v1/tst_photo_entries',{{method:'POST',headers:Object.assign({{'Content-Type':'application/json','Prefer':'return=minimal'}},H),body:JSON.stringify({{name:v('name'),email:v('email'),instagram:v('ig'),country:v('country'),title:v('ptitle'),location:v('loc'),taken_on:v('when'),story:v('story'),photo_paths:paths,lang:'{l}',age_ok:f.age.checked,rules_ok:f.rules.checked,newsletter:f.nl.checked,status:'new'}})}})}})"
            ".then(function(r){if(!r.ok)throw 0;"
            f"m.textContent={json.dumps(t['ok'], ensure_ascii=False)};f.reset();try{{clarity('event','photo_contest_entry')}}catch(_){{}}"
            "}).catch(function(){m.textContent="+json.dumps(t['err'] + contact, ensure_ascii=False)+"}).then(function(){b.disabled=false})})})();</script>")

def build(g):
    for l in g["LANGS"]:
        t = T[l]; c = g["CONTACT"]; tpl = "/{l}/photo-of-the-year/"
        body = f'<div class="poy"><p class="dek">{esc(t["lead"])}</p>'
        body += f'<div class="poyh"><img src="/img/{HERO[0]}-1280.webp" width="1280" height="853" alt="{esc(HERO[1].split(". Photo")[0])}" loading="eager"></div><p class="cap">{esc(HERO[1])}</p>'
        body += f'<section class="prize"><h2 style="border:0;padding:0;margin:0 0 .2em">{esc(t["prize_h"])}</h2><ul>' + "".join(f"<li>{esc(x)}</li>" for x in t["prize"]) + f'</ul><p>{esc(t["sponsor"])}</p></section>'
        body += f'<h2 id="dates">{esc(t["dates_h"])}</h2><div class="dl">' + "".join(f"<b>{esc(a)}</b><span>{esc(b)}</span>" for a, b in t["dates"]) + "</div>"
        body += f'<h2 id="how">{esc(t["how_h"])}</h2><ol>' + "".join(f"<li>{esc(x)}</li>" for x in t["how"]) + "</ol>"
        body += f'<h2 id="look">{esc(t["want_h"])}</h2><p class="rs">{esc(t["want"])}</p>'
        body += f'<h2 id="enter">{esc(t["form_h"])}</h2>'
        body += (f'<form id="poyf" class="poyf" novalidate><input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">'
                 f'<label>{esc(t["f_name"])}<input type="text" name="name" required maxlength="120" autocomplete="name"></label>'
                 f'<label>{esc(t["f_email"])}<input type="email" name="email" required maxlength="200" autocomplete="email"></label>'
                 f'<label>{esc(t["f_ig"])}<input type="text" name="ig" maxlength="60" placeholder="@"></label>'
                 f'<label>{esc(t["f_country"])}<input type="text" name="country" maxlength="80" autocomplete="country-name"></label>'
                 f'<label>{esc(t["f_files"])}<input type="file" name="photos" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple required></label>'
                 f'<label>{esc(t["f_title"])}<input type="text" name="ptitle" maxlength="140"></label>'
                 f'<label>{esc(t["f_loc"])}<input type="text" name="loc" required maxlength="160"></label>'
                 f'<label>{esc(t["f_when"])}<input type="text" name="when" maxlength="40"></label>'
                 f'<label>{esc(t["f_story"])}<textarea name="story" rows="3" maxlength="1200"></textarea></label>'
                 f'<label class="ck"><input type="checkbox" name="age" required><span>{esc(t["f_age"])}</span></label>'
                 f'<label class="ck"><input type="checkbox" name="rules" required><span>{esc(t["f_rules"])}</span></label>'
                 f'<label class="ck"><input type="checkbox" name="nl"><span>{esc(t["f_nl"])}</span></label>'
                 f'<button type="submit">{esc(t["f_send"])}</button><p class="msg" role="status" aria-live="polite"></p></form>')
        body += f'<p class="tag">{TAG} · <a href="{IGURL}" rel="noopener">{IG}</a> · <a href="https://sumbasecrets.com/" rel="noopener">{esc(t["partners"])}</a></p>'
        body += f'<h2 id="respect">{esc(t["respect_h"])}</h2><ul class="rs">' + "".join(f"<li>{esc(x)}</li>" for x in t["respect"]) + "</ul>"
        body += f'<h2 id="rules">{esc(t["rules_h"])}</h2><div class="rules">' + "".join(f'<h3>{esc(h)}</h3><p>{esc(p).replace("[MAIL]", f"""<a href="mailto:{c}">{c}</a>""")}</p>' for h, p in t["rules"]) + "</div></div>"
        ld = [{"@context": "https://schema.org", "@type": "Event", "name": t["h1"], "description": t["desc"], "inLanguage": l,
               "startDate": "2026-12-02", "endDate": "2027-10-31", "eventStatus": "https://schema.org/EventScheduled",
               "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode", "location": {"@type": "VirtualLocation", "url": g["BASE"] + tpl.format(l=l)},
               "image": g["BASE"] + f"/img/{HERO[0]}-1280.webp", "isAccessibleForFree": True,
               "organizer": {"@type": "NewsMediaOrganization", "name": "The Sumba Times", "url": g["BASE"]}}]
        g["pages_hubs"]._page(g, l, tpl, t["title"], t["desc"], t["h1"], [(g["X"][l]["home"], f"/{l}/")], body, ld, kicker=t["kicker"],
                              tail=form_js(l, g["SB_URL"], g["SB_ANON"], c))
