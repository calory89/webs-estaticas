# 7-dic-2026 · Native Indonesian versions (not machine translated) of five high-volume guides (#14, #22 of the 50 list).
# build.py uses these instead of the machine translation for "id". Fees only with a named source and date; road km from OSRM.
from guides4 import PL, GD
from guides7 import SRC_ID

S = {
 "kemenpar_wairinding": ("Indonesia Travel: Bukit Wairinding", "https://www.indonesia.travel/gb-en/destination/bali-nusa-tenggara/east-nusa-tenggara/bukit-wairinding/"),
 "hipwee_weekuri": ("Hipwee: Danau Weekuri", "https://www.hipwee.com/travel/danau-weekuri-kepingan-surga-yang-tertinggal-di-sumba-airnya-biru-tosca-dan-sebening-kaca/"),
 "hipwee_walakiri": ("Hipwee: Pantai Walakiri", "https://www.hipwee.com/travel/pantai-walakiri/"),
 "gnfi_walakiri": ("Good News From Indonesia: senja di Pantai Walakiri", "https://www.goodnewsfromindonesia.id/indonesiana/wisata/menjemput-senja-di-atas-ombak-pantai-walakiri"),
 "gnfi_lapopu": ("Good News From Indonesia: Air Terjun Lapopu (2020)", "https://www.goodnewsfromindonesia.id/2020/03/20/pesona-keindahan-air-terjun-lapopu-sumba"),
 "metro_tanggedu": ("Metro TV: Air Terjun Tanggedu (Desember 2025)", "https://www.metrotvnews.com/read/K5nCR8pp-air-terjun-tanggedu-surga-di-sumba-timur-tiket-cuma-rp5-ribu"),
 "jpnn_mandorak": ("JPNN: Pantai Mandorak", "https://www.jpnn.com/news/mandorak-pantai-nan-indah-serasa-milik-pribadi"),
 "detik_ratenggaro": ("detikBali: tarif sewa kuda di Ratenggaro", "https://www.detik.com/bali/nusra/d-7922336/youtuber-dipalak-di-ratenggaro-tarif-sewa-kuda-naik-sepihak-usulan-perdes"),
 "kompas_praiijing": ("Kompas.com: Prai Ijing (September 2026)", "https://lestari.kompas.com/read/2026/09/14/190453486/belajar-dari-prai-ijing-kala-keterlibatan-komunitas-jadi-kunci-berdayanya?page=all"),
 "gnfi_praiijing": ("Good News From Indonesia: rumah adat Praijing", "https://www.goodnewsfromindonesia.id/2020/10/09/filosofi-tiang-rumah-adat-praijing-di-sumba-barat"),
}
def src(*k): return SRC_ID(*[S[x] for x in k])
OSRM = "Jarak jalan dihitung dengan rute OpenStreetMap; waktu tempuh adalah perkiraan kami (sekitar 35 km/jam ditambah waktu berhenti)."

IDN = {
"free-things-to-do-sumba": {
 "t": "Wisata gratis dan murah di Sumba",
 "d": "Wisata gratis dan hampir gratis di Sumba: bukit sabana tanpa tiket, pantai, sunset, pasar dan kampung adat dengan sumbangan sukarela, lengkap dengan sumber.",
 "b": """<p>Transportasi di Sumba memang mahal, tetapi banyak tempat terbaiknya gratis atau hampir gratis. Biasanya yang perlu dibayar hanya parkir atau sumbangan sukarela kepada warga. Siapkan uang tunai pecahan kecil.</p>
<h2>Gratis</h2><ul><li><b>""" + PL("wairinding-hill", "Bukit Wairinding") + """</b>: menurut Indonesia Travel tidak ada biaya masuk. Warga menawarkan sewa kain tenun dan kuda untuk berfoto; tanyakan harganya dulu.</li><li><b>""" + PL("walakiri-beach", "Pantai Walakiri") + """</b>: Hipwee menulis tidak ada tiket masuk; siapkan uang parkir. Datang pukul 16.00 sampai 17.00 untuk sunset dengan pohon bakau yang 'menari' (Good News From Indonesia).</li><li><b>Sunset</b> di pantai barat dan bukit-bukit di timur; lihat """ + GD("best-sunsets-in-sumba", "tempat sunset terbaik") + """.</li><li><b>Pasar pagi</b> di kota-kota Sumba; lihat """ + GD("sumba-markets", "pasar di Sumba") + """.</li><li><b>Melihat kuda</b> di sabana dan pantai; lihat """ + GD("sumba-horses", "kuda Sumba") + """.</li></ul>
<h2>Cukup parkir atau sumbangan</h2><ul><li><b>""" + PL("weekuri-lagoon", "Danau Weekuri") + """</b>: tidak ada tiket resmi menurut Hipwee; biasanya parkir atau sumbangan, dan sepakati dulu jika ada yang menawarkan diri menjadi pemandu.</li><li><b>Kampung adat</b> seperti """ + PL("ratenggaro", "Ratenggaro") + """, """ + PL("tarung-village", "Tarung") + """ dan """ + PL("prailiu-village", "Prailiu") + """: isi buku tamu dan beri sumbangan kepada keluarga yang menerima.</li><li><b>""" + PL("lapopu-waterfall", "Air Terjun Lapopu") + """</b>: Rp 5.000 untuk wisatawan nusantara menurut Good News From Indonesia (2020); tarif bisa berubah.</li><li><b>""" + PL("tanggedu-waterfall", "Air Terjun Tanggedu") + """</b>: Rp 5.000 sampai 10.000 ditambah parkir menurut Metro TV (Desember 2025).</li></ul>
<h2>Supaya tetap hemat</h2><p>Kelompokkan tempat yang berdekatan di hari yang sama dengan """ + '<a href="/{l}/map/">peta interaktif</a>' + """, berbagi mobil dan makan di warung lokal. Baca juga """ + GD("sumba-on-a-budget", "liburan hemat ke Sumba") + """ dan """ + GD("biaya-liburan-ke-sumba", "biaya liburan ke Sumba") + """.</p>""" + src("kemenpar_wairinding", "hipwee_walakiri", "gnfi_walakiri", "hipwee_weekuri", "gnfi_lapopu", "metro_tanggedu"),
 "faq": [["Tempat wisata apa yang gratis di Sumba?", "Bukit Wairinding tidak memungut biaya masuk menurut Indonesia Travel, dan Pantai Walakiri tidak bertiket menurut Hipwee. Sunset, sabana dan pasar juga gratis."],
         ["Berapa tiket masuk Air Terjun Lapopu?", "Good News From Indonesia (2020) menyebut Rp 5.000 untuk wisatawan nusantara, dibayar di pos jaga taman nasional. Tarif bisa berubah."]]},
"itinerary-1-day": {
 "t": "Itinerary Sumba 1 hari dari Tambolaka",
 "d": "Rute sehari dari Bandara Tambolaka: Danau Weekuri, Pantai Mandorak, Kampung Ratenggaro dan sunset di Pantai Pero, lengkap dengan jarak dan waktu tempuh.",
 "b": """<p>Satu hari memang singkat untuk Sumba, tetapi dari Bandara Tambolaka Anda bisa melihat tiga ikon Sumba Barat Daya. Total rutenya sekitar 115 km. """ + OSRM + """</p>
<h2>Pagi: Danau Weekuri</h2><p>Dari Bandara Tambolaka ke """ + PL("weekuri-lagoon", "Danau Weekuri") + """ sekitar 41 km, kurang lebih 1 jam 15 menit. Berenanglah di air toska sebelum ramai. Tidak ada tiket resmi menurut Hipwee; siapkan uang parkir.</p>
<h2>Menjelang siang: Pantai Mandorak</h2><p>""" + PL("mandorak-beach", "Pantai Mandorak") + """ hanya sekitar 2 km dari Weekuri, di Desa Kalena Rongo, Kodi Utara (JPNN): teluk kecil di antara dua tebing karang. Ombak bisa keras; berenang hanya saat laut tenang.</p>
<h2>Siang: Kampung Adat Ratenggaro</h2><p>Lanjut ke """ + PL("ratenggaro", "Ratenggaro") + """, sekitar 22 km atau 45 menit, dengan rumah adat beratap menara dan kubur batu di tepi laut. Isi buku tamu dan beri sumbangan. Sepakati harga sebelum menyewa kuda atau kain untuk berfoto: detikBali pernah memberitakan tarif sewa kuda yang dinaikkan sepihak. Baca """ + GD("respect-etiquette", "etika berkunjung") + """.</p>
<h2>Sore: sunset di Pantai Pero</h2><p>Akhiri hari di """ + PL("pero-beach", "Pantai Pero") + """, sekitar 7 km dari Ratenggaro, lalu kembali ke Tambolaka (sekitar 44 km, 1 jam 30 menit).</p>
<h2>Tips</h2><ul><li>Sewa mobil dengan sopir; lihat """ + GD("hire-a-driver-sumba", "menyewa sopir") + """.</li><li>Bawa uang tunai, air minum, baju renang dan sepatu air.</li><li>Punya waktu lebih? Coba """ + GD("sumba-3-days-2-nights", "Sumba 3 hari 2 malam") + """ atau """ + GD("itinerary-2-days", "2 hari") + """.</li></ul>""" + src("hipwee_weekuri", "jpnn_mandorak", "detik_ratenggaro"),
 "faq": [["Apa saja yang bisa dikunjungi dalam satu hari di Sumba?", "Dari Tambolaka: Danau Weekuri, Pantai Mandorak, Kampung Ratenggaro dan sunset di Pantai Pero, total sekitar 115 km."],
         ["Berapa lama dari Bandara Tambolaka ke Danau Weekuri?", "Sekitar 41 km lewat jalan, kurang lebih 1 jam 15 menit menurut perkiraan kami."]]},
"best-beaches-in-sumba": {
 "t": "Pantai terbaik di Sumba (dengan peta)",
 "d": "Daftar pantai terbaik di Sumba: laguna, pantai sunset, pantai selancar dan pantai sepi di keempat kabupaten, dengan tips keselamatan, tiket dan cara ke sana.",
 "b": """<p>Garis pantai Sumba panjangnya ratusan kilometer dan sebagian besar masih sepi. Secara umum ada tiga jenis: pantai selatan dan barat yang liar dengan ombak besar, pantai utara yang lebih tenang dan kering, serta pantai timur dengan hutan bakau. Semuanya ada di """ + '<a href="/{l}/map/">peta interaktif</a>' + """ kami.</p>
<h2>Sumba Barat Daya</h2><h3>Danau Weekuri</h3><p>""" + PL("weekuri-lagoon", "Weekuri") + """ sebenarnya laguna air asin di balik tembok karang, tempat berenang favorit di Sumba. Tidak ada tiket resmi menurut Hipwee; ramai saat akhir pekan.</p>
<h3>Pantai Mandorak</h3><p>""" + PL("mandorak-beach", "Mandorak") + """ adalah teluk pasir putih kecil di antara tebing karang, di Desa Kalena Rongo, sekitar 41 km dari Tambolaka (JPNN).</p>
<h3>Pantai Pero</h3><p>""" + PL("pero-beach", "Pero") + """ adalah kampung nelayan dengan sunset menghadap laut lepas.</p>
<h3>Watu Maladong</h3><p>""" + PL("watu-maladong", "Watu Maladong") + """ terpencil, dengan batu-batu karang besar, dicapai lewat jalan panjang yang rusak di bagian akhir.</p>
<h2>Sumba Barat</h2><h3>Pantai Marosi</h3><p>""" + PL("marosi-beach", "Marosi") + """ adalah pantai pasir panjang di pesisir selatan Lamboya, dikenal peselancar. Berenang hanya saat laut tenang.</p>
<h3>Pantai Rua</h3><p>""" + PL("rua-beach", "Rua") + """ berpasir terang dengan air jernih, salah satu yang lebih nyaman untuk berenang di pesisir ini saat laut tenang.</p>
<h2>Sumba Tengah</h2><h3>Pantai Kapulit dan Mananga</h3><p>Di pesisir utara yang tenang, """ + PL("kapulit-beach", "Kapulit") + """ luas dan putih dengan ombak kecil. """ + PL("mananga-beach", "Mananga") + """ dicapai dengan perahu menyeberangi laguna kecil, tempat nelayan Mamboro mendaratkan tangkapan.</p>
<h3>Pantai Karendi dan Lenang</h3><p>""" + PL("karendi-beach", "Karendi") + """ punya dua muara sungai dan meriam Jepang tua; ada buaya di sungai payau yang dilewati, jadi tetap di jalur. """ + PL("lenang-beach", "Lenang") + """ memadukan air biru kehijauan, bakau dan pembuatan garam tradisional.</p>
<h3>Maloba dan Konda</h3><p>Di pesisir selatan, """ + PL("maloba-beach", "Maloba") + """ berpasir putih padat, dan """ + PL("konda-beach", "Konda") + """ adalah pantai pasir hitam yang langka.</p>
<h2>Sumba Timur</h2><h3>Pantai Walakiri</h3><p>""" + PL("walakiri-beach", "Walakiri") + """ terkenal dengan pohon bakau yang 'menari' saat sunset. Tidak ada tiket menurut Hipwee; datang pukul 16.00 sampai 17.00 (Good News From Indonesia).</p>
<h3>Puru Kambera</h3><p>""" + PL("puru-kambera", "Puru Kambera") + """ memadukan pantai panjang dengan sabana dan kuda yang merumput.</p>
<h3>Londa Lima dan Padadita</h3><p>""" + PL("londa-lima-beach", "Londa Lima") + """ mudah dicapai dari Waingapu; """ + PL("padadita-beach", "Padadita") + """ adalah pantai kota, paling indah saat sore.</p>
<h3>Tarimbang</h3><p>""" + PL("tarimbang-bay", "Tarimbang") + """ adalah teluk selancar terpencil di pesisir selatan Sumba Timur.</p>
<h2>Keselamatan di pantai</h2><ul><li>Tidak ada penjaga pantai. Tanyakan arus kepada warga sebelum berenang.</li><li>Karang dangkal: berselancar hanya jika berpengalaman.</li><li>Bawa air dan peneduh; kebanyakan pantai tidak ada warung.</li><li>Hormati tempat sakral seperti kubur dan sesaji di tepi pantai.</li><li>Bawa pulang sampah Anda.</li></ul>
<h2>Pilih sesuai keinginan</h2><ul><li><b>Sunset:</b> Walakiri, Pero; lihat """ + GD("best-sunsets-in-sumba", "tempat sunset terbaik") + """.</li><li><b>Selancar:</b> Marosi, Tarimbang; lihat """ + GD("surf-sumba", "selancar di Sumba") + """.</li><li><b>Sepi:</b> pesisir utara seperti Kapulit dan Mananga.</li><li><b>Tebing dan pemandangan:</b> Mandorak dan Watu Maladong.</li></ul>""" + src("hipwee_weekuri", "jpnn_mandorak", "hipwee_walakiri", "gnfi_walakiri"),
 "faq": [["Pantai apa yang paling indah di Sumba?", "Tergantung selera: Danau Weekuri untuk air toska yang tenang, Mandorak untuk tebing, Walakiri untuk sunset, Pero untuk suasana kampung nelayan dan Marosi untuk ombak besar."],
         ["Apakah aman berenang di pantai Sumba?", "Pesisir utara biasanya tenang. Pesisir selatan dan barat menghadap Samudra Hindia dengan arus kuat, jadi berenang hanya saat laut tenang dan tanyakan warga dulu. Tidak ada penjaga pantai."],
         ["Pantai mana yang terbaik untuk sunset?", "Pero, Mandorak dan Walakiri adalah pilihan klasik."]]},
"sumba-waterfalls": {
 "t": "Air terjun di Sumba: panduan lengkap dan tiket masuk",
 "d": "Lapopu, Tanggedu, Waimarang, Matayangu, Weekacura, Harunda dan Kolam Jodoh: semua air terjun di Sumba, tiket masuk bersumber, cara ke sana dan musim terbaik.",
 "b": """<p>Sumba pulau yang kering, sehingga air terjunnya terasa istimewa. Kebanyakan berada di lembah berhutan atau ngarai dan perlu berjalan kaki. Semuanya ada di """ + '<a href="/{l}/map/">peta interaktif</a>' + """ kami.</p>
<h2>Sumba Barat dan Sumba Barat Daya</h2><h3>Lapopu</h3><p>""" + PL("lapopu-waterfall", "Lapopu") + """ mengalir di tangga-tangga batu lebar di dalam Taman Nasional Matalawa. Menurut Good News From Indonesia (2020), pengunjung mendaftar di pos jaga dan membayar Rp 5.000 untuk wisatawan nusantara. Jaraknya sekitar 23 km lewat jalan dari Waikabubak.</p>
<h3>Weekacura</h3><p>""" + PL("weekacura-waterfall", "Weekacura") + """ adalah deretan air terjun rendah di tengah sawah dekat Tambolaka. Berjalanlah hati-hati di pematang.</p>
<h2>Sumba Tengah</h2><h3>Matayangu</h3><p>""" + PL("matayangu-waterfall", "Matayangu") + """ tersembunyi di hutan taman nasional dan dicapai lewat jalur trekking; sebaiknya dengan pemandu lokal.</p>
<h3>Harunda</h3><p>""" + PL("harunda-waterfall", "Harunda") + """ setinggi sekitar 20 meter, dicapai dengan menyusuri dasar sungai berbatu.</p>
<h2>Sumba Timur</h2><h3>Tanggedu</h3><p>Di """ + PL("tanggedu-waterfall", "Tanggedu") + """ sungai membentuk ngarai sempit dengan kolam-kolam toska. Metro TV (Desember 2025) menyebut tiket Rp 5.000 sampai 10.000 dan parkir Rp 5.000 sampai 10.000, dengan jarak sekitar 50 km dari Waingapu.</p>
<h3>Waimarang</h3><p>""" + PL("waimarang-waterfall", "Waimarang") + """ jatuh ke kolam hijau yang dalam dikelilingi hutan; jalur turunnya curam.</p>
<h3>Kolam Jodoh</h3><p>""" + PL("kolam-jodoh-waterfall", "Kolam Jodoh") + """ adalah air terjun bertingkat kecil dengan kolam jernih di dekat Lewa.</p>
<h2>Kapan sebaiknya datang</h2><p>Debit air paling besar saat dan sesudah musim hujan, kira-kira Desember sampai April, dan paling kecil pada September dan Oktober. Saat kemarau airnya lebih jernih dan jalurnya lebih mudah.</p>
<h2>Keselamatan</h2><ul><li>Batu licin: pakai sandal yang mencengkeram.</li><li>Jangan berenang setelah hujan deras karena air bisa naik cepat.</li><li>Bawa air minum dan uang tunai untuk tiket dan parkir.</li><li>Jangan meninggalkan sampah.</li></ul>""" + src("gnfi_lapopu", "metro_tanggedu"),
 "faq": [["Air terjun apa yang terbaik di Sumba?", "Lapopu paling terkenal, Tanggedu paling unik dengan kolam-kolam di ngarai, dan Waimarang paling fotogenik."],
         ["Berapa tiket masuk air terjun di Sumba?", "Lapopu Rp 5.000 untuk wisatawan nusantara (Good News From Indonesia, 2020); Tanggedu Rp 5.000 sampai 10.000 plus parkir (Metro TV, Desember 2025). Tarif bisa berubah."],
         ["Kapan waktu terbaik melihat air terjun di Sumba?", "Akhir musim hujan sampai pertengahan kemarau, kira-kira April sampai Juli: air masih banyak, jalur kering dan air jernih."]]},
"traditional-villages-sumba": {
 "t": "Kampung adat di Sumba: daftar dan etika berkunjung",
 "d": "Ratenggaro, Wainyapu, Tarung, Prai Ijing, Pasunga, Prailiu dan Rende: apa yang dilihat di kampung adat Sumba, biayanya dan cara berkunjung dengan hormat.",
 "b": """<p>Tidak ada kampung lain di Indonesia yang persis seperti kampung adat Sumba: deretan rumah beratap menara menghadap halaman dengan kubur batu raksasa. Kampung ini dihuni dan menjadi pusat kepercayaan Marapu yang masih hidup, jadi datanglah dengan rasa ingin tahu dan hormat.</p>
<h2>Yang akan Anda lihat</h2><ul><li><b>Rumah adat:</b> berbentuk panggung, dengan ternak di bawah, keluarga di tengah dan atap tinggi yang sakral di atas, tempat menyimpan pusaka.</li><li><b>Kubur batu:</b> lempengan batu besar yang dulu ditarik ratusan orang, menandai makam leluhur di tengah kampung.</li><li><b>Tanduk kerbau dan rahang babi</b> yang digantung di rumah sebagai catatan upacara.</li></ul>
<h2>Kampung yang layak dikunjungi</h2><h3>Ratenggaro (Sumba Barat Daya)</h3><p>""" + PL("ratenggaro", "Ratenggaro") + """ punya atap tertinggi di Sumba dan berada di tepi laut, berhadapan dengan """ + PL("wainyapu", "Wainyapu") + """ di seberang muara. detikBali pernah memberitakan pengunjung yang dimintai uang berlebihan dan tarif sewa kuda yang dinaikkan sepihak, sehingga muncul usulan peraturan desa. Sepakati harga sebelum berfoto dengan kuda atau kain.</p>
<h3>Tarung dan Waitabar (Sumba Barat)</h3><p>""" + PL("tarung-village", "Tarung") + """ berada di atas bukit di tengah Kota Waikabubak, bisa dicapai jalan kaki. Lihat juga """ + GD("villages-around-waikabubak", "kampung adat di sekitar Waikabubak") + """.</p>
<h3>Prai Ijing (Sumba Barat)</h3><p>""" + PL("prai-ijing", "Prai Ijing") + """ di Desa Tebara, sekitar 3 km dari Waikabubak (Good News From Indonesia), dikelola Pokdarwis. Kompas.com (September 2026) menyebut paket kunjungan Rp 250.000 per orang dan paket 6 sampai 8 jam Rp 430.000 per orang.</p>
<h3>Waigalli (Sumba Barat)</h3><p>""" + PL("waigalli-village", "Waigalli") + """ menghadap Wanokaka, dekat lapangan Pasola.</p>
<h3>Pasunga dan Gallubakul (Sumba Tengah)</h3><p>Anakalang punya kubur batu megalitik terbaik: """ + PL("pasunga-village", "Pasunga") + """ di tepi jalan utama dan """ + PL("gallubakul-tomb", "Gallubakul") + """, dengan lempengan batu yang disebut beratnya sekitar 70 ton.</p>
<h3>Prailiu dan Rende (Sumba Timur)</h3><p>""" + PL("prailiu-village", "Prailiu") + """ dekat Waingapu dan """ + PL("praiyawang-rende", "Praiyawang di Rende") + """ adalah pusat tenun ikat dan tradisi bangsawan Sumba Timur.</p>
<h3>Wunga (Sumba Timur)</h3><p>""" + PL("wunga-village", "Wunga") + """ di pesisir utara, menurut tradisi lisan tempat leluhur pertama mendarat.</p>
<h2>Etika berkunjung</h2><ul><li>Datang bersama pemandu lokal atau sopir yang bisa memperkenalkan Anda.</li><li>Isi buku tamu dan beri sumbangan sukarela.</li><li>Minta izin sebelum memotret orang, bagian dalam rumah atau benda sakral.</li><li>Jangan duduk atau naik ke atas kubur batu.</li><li>Berpakaian sopan, menutup bahu dan lutut.</li><li>Beli kerajinan langsung dari pembuatnya, jangan memberi uang kepada anak-anak.</li><li>Jika ada upacara atau pemakaman, tanyakan dulu apakah pengunjung boleh mendekat.</li></ul>
<p>Baca juga """ + GD("respect-etiquette", "etika di Sumba") + """ dan """ + GD("marapu-religion-sumba", "tentang Marapu") + """.</p>""" + src("detik_ratenggaro", "gnfi_praiijing", "kompas_praiijing"),
 "faq": [["Apakah harus bayar untuk masuk kampung adat di Sumba?", "Biasanya pengunjung mengisi buku tamu dan memberi sumbangan sukarela. Prai Ijing punya paket Pokdarwis, Rp 250.000 dan Rp 430.000 per orang menurut Kompas.com (2026)."],
         ["Bolehkah memotret di kampung adat?", "Minta izin dulu, terutama untuk memotret orang dan benda sakral. Sepakati harga sebelum menyewa kuda atau kain untuk berfoto."],
         ["Mengapa atap rumah adat Sumba tinggi?", "Atap tinggi adalah bagian sakral rumah, tempat menyimpan pusaka dan persembahan bagi leluhur, sesuai kepercayaan Marapu."]]},
}
