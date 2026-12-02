# s100 (Sumba 100 articles). Written 23-nov-2026 as week 1 (branch s100-ss, never published); 4 of those 9 kept here, the other 5 dropped because
# guides published on 23/25-nov already cover them. Published 2-dec-2026 as week 2 together with 5 new district guides. Plan: scratchpad s100/sumbasecrets-plan.md.
# Rules: English source, machine-translated at build time; no hotel names, no invented prices, visits or quotes, no em dashes.
# Road distances: roads.json (OpenStreetMap network routed with OSRM, 23-nov-2026; see roads_osrm.py).
# Sun, moon and Milky Way figures: astro.json (computed with PyEphem; see astro_calc.py). Climate: climate.json (ERA5 2015-2024).
# Population and area: BPS (Badan Pusat Statistik) 2020 census, as published in the Kecamatan Dalam Angka series.
import json
from guides4 import PL, GD, MAP
R = json.load(open("roads.json"))
A = json.load(open("astro.json"))
CL = json.load(open("climate.json"))
MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
NAME = {"waingapu": "Waingapu", "tambolaka": "Tambolaka", "waikabubak": "Waikabubak", "waibakul": "Waibakul", "lewa": "Lewa", "mamboro": "Mamboro",
        "melolo": "Melolo", "bondo-kodi": "Bondo Kodi", "kabukarudi": "Kabukarudi", "rambangaru": "Rambangaru", "TMC": "Tambolaka Airport", "WGP": "Waingapu Airport"}
from places import PLACES as _P
from places_mamboro import MAMBORO as _M
for _p in _P + _M: NAME[_p["s"]] = _p["en"]["n"]
PLACE_SLUGS = {p["s"] for p in _P + _M}
OSM = '<a href="https://www.openstreetmap.org/copyright" rel="nofollow">OpenStreetMap</a>'
OSRM = '<a href="https://project-osrm.org/" rel="nofollow">OSRM</a>'
def nm(s): return PL(s, NAME[s]) if s in PLACE_SLUGS else NAME[s]
def hm(km):  # planning time at 35 km/h, rounded to 15 min (same rule as the rest of the site)
    m = max(15, round(km / 35 * 60 / 15) * 15); h, mm = divmod(m, 60)
    return (f"{h} h" if h else "") + (" " if h and mm else "") + (f"{mm} min" if mm else "")
def km(key, i=0): return R[key][i][2]
def tot(key): return round(sum(x[2] for x in R[key]))
def legs(key, cum=True):
    rows, c = [], 0
    for a, b, d, _ in R[key]:
        c += d
        rows.append(f"<tr><td>{nm(a)} to {nm(b)}</td><td>{d:.0f} km</td>" + (f"<td>{c:.0f} km</td>" if cum else "") + f"<td>{hm(d)}</td></tr>")
    head = "<tr><th>Leg</th><th>Road distance</th>" + ("<th>Running total</th>" if cum else "") + "<th>Planning time</th></tr>"
    return f"<table><thead>{head}</thead><tbody>{''.join(rows)}</tbody></table>"
ROADNOTE = (f"<p><small>Road distances come from the {OSM} road network, routed with {OSRM} in November 2026. Planning times assume an average of "
            "35 km/h, which is what we use across this site; they do not include stops.</small></p>")
def sunrow(town, m): return A[town][m - 1]
WG, TB = A["Waingapu"], A["Tambolaka"]
def rain(k, m): return CL[k][m - 1][3]

def climrow(k, label):
    r = CL[k]
    return (f"<table><thead><tr><th>{label}</th>" + "".join(f"<th>{MON[x[0]-1]}</th>" for x in r) + "</tr></thead><tbody><tr><td>Rain (mm)</td>" +
            "".join(f"<td>{x[3]}</td>" for x in r) + "</tr><tr><td>Rain days</td>" + "".join(f"<td>{x[4]}</td>" for x in r) + "</tr><tr><td>Max °C</td>" +
            "".join(f"<td>{round(x[1])}</td>" for x in r) + "</tr></tbody></table>" +
            "<p><small>Monthly means 2015 to 2024 from the Open-Meteo historical weather service (ERA5 reanalysis, a weather model). A rain day is a day with at least 1 mm. Models tend to overestimate rain in dry places, so read it as the pattern rather than an exact figure.</small></p>")

GUIDES10 = []

# ---------------------------------------------------------------- 4
GUIDES10.append({"s": "wanokaka-lamboya", "img": "pasola-wanokaka",
 "t": "Wanokaka and Lamboya: West Sumba's south coast",
 "d": "The south coast below Waikabubak: Waigalli village, the Wanokaka Pasola field, Rua and Marosi beaches, with a day loop of about 100 km and district facts from BPS.",
 "faq": [["How far is Wanokaka from Waikabubak?", f"The Wanokaka Pasola field is about {km('wk_pasola'):.0f} km south of Waikabubak by road."],
         ["When is the Pasola in Wanokaka and Lamboya?", "The Pasola is held once a year, around February or March, in Kodi, Lamboya, Wanokaka and Gaura. The days are set by Marapu elders and confirmed only shortly before."],
         ["Can you swim at Marosi Beach?", "Marosi has strong currents. Swim only where local people do, never alone, and not when the surf is big."]],
 "b": f"""<p>South of Waikabubak the land drops quickly from the green hills to the sea. In about half an hour you go from the capital of West Sumba to rice fields, hilltop villages and long beaches facing the open Indian Ocean. This coast is shared by three districts: Wanokaka, Lamboya and Laboya Barat. Together they are home to about 50,000 people (2020 census) on 420 km².</p>
<p>It is best known for the Pasola, which is held on fields here every year, but it is worth the trip in any month. This page covers the villages, beaches and the loop that links them.</p>
<h2>The three districts</h2>
<table><thead><tr><th>District</th><th>Area</th><th>Population (2020 census)</th></tr></thead><tbody>
<tr><td>Lamboya</td><td>125.7 km²</td><td>22,059</td></tr>
<tr><td>Wanokaka</td><td>133.7 km²</td><td>18,811</td></tr>
<tr><td>Laboya Barat (West Laboya)</td><td>161.2 km²</td><td>8,815</td></tr></tbody></table>
<p><small>Source: <a href="https://sumbabaratkab.bps.go.id/" rel="nofollow">BPS Sumba Barat</a>, Kecamatan Dalam Angka series.</small></p>
<h2>Wanokaka: Waigalli and the Pasola field</h2>
<p>The road from Waikabubak reaches Wanokaka after about {km('wano', 2):.0f} km. {PL('waigalli-village', 'Waigalli')} is a traditional village on a hilltop, with high-roofed houses and stone tombs. A short way below it is {PL('pasola-wanokaka', 'the field where the Wanokaka Pasola is held')}. For most of the year it is simply an open field.</p>
<p>As in every village, sign the guestbook at Waigalli and leave a donation. The tombs are sacred in the Marapu religion; do not climb on them.</p>
<h2>Rua Beach</h2>
<p>{PL('rua-beach', 'Rua')}, about {km('wk_rua'):.0f} km from Waikabubak, is a pale-sand beach with clear water and few people. On calm days it is one of the nicer places to swim on this coast. Check the sea first: it is the open ocean, and the waves change quickly.</p>
<h2>Marosi Beach and Lamboya</h2>
<p>{PL('marosi-beach', 'Marosi')} is a long, wide stretch of sand on the Lamboya coast, backed by palms and fields. It feels endless and is often empty. The currents are strong, so swim only where local people swim and never alone. Bring shade: there is very little of it.</p>
<p>Kabukarudi, the administrative centre of Lamboya, is on the road back up to Waikabubak. Lamboya also holds a Pasola of its own.</p>
<h2>A day loop from Waikabubak</h2>
{legs('wano')}
<p>The loop is about {tot('wano')} km, including a short warm-up to {PL('prai-ijing', 'Prai Ijing')}, a terraced traditional village on the edge of Waikabubak. Plan a full day if you want to swim and stop in the villages. Skip Prai Ijing if you have already seen {PL('tarung-village', 'Tarung')} in town.</p>
<h2>The Pasola here</h2>
<p>The Pasola is a ritual contest in which riders throw blunt wooden spears at each other from horseback. It is held once a year, around February or March, in Kodi, Lamboya, Wanokaka and Gaura. The exact days are set by Marapu elders and confirmed only a few days ahead, so a trip built around it needs flexible dates. Watch from where local people tell you to, well away from the horses. Our {GD('pasola-dates', 'Pasola dates page')} tracks what is known about the next one.</p>
<h2>When to go</h2>
<p>The south coast follows the same seasons as the rest of West Sumba: a wet season from about December to April and a dry season from May to October. These are the figures for the south coast in our climate data:</p>
{climrow('south', 'South coast')}
<p>In the wet months the hills are green and the rice fields full, but dirt tracks to the beaches can turn to mud. The dry months are better for the beaches and the roads; the Pasola, in February or March, falls in the wet season.</p>
<h2>Surf and the open ocean</h2>
<p>This coast faces south-west into the Indian Ocean, which is why it has surf and also why it needs care. For where and when to surf, see {GD('surf-sumba', 'surfing in Sumba')}. For swimming, see {GD('swimming-safety-sumba', 'swimming safety in Sumba')}.</p>
<h2>Getting there</h2>
<p>Waikabubak is the base. It is {km('wano2'):.0f} km from Tambolaka Airport by road. For a longer stay in West Sumba, our {GD('day-trips-from-waikabubak', 'day trips from Waikabubak')} lists more places within reach.</p>
{ROADNOTE}"""})

# ---------------------------------------------------------------- 7
_sunrows = "".join(f"<tr><td>{MONL[i]}</td><td>{w[1]}</td><td>{w[2]}</td><td>{w[4]}</td><td>{w[5]}</td><td>{t[2]}</td><td>{t[4]}</td></tr>" for i, (w, t) in enumerate(zip(WG, TB)))
_az = "".join(f"<tr><td>{MONL[i]}</td><td>{w[3]}°</td><td>{w[6]}°</td></tr>" for i, w in enumerate(WG))
GUIDES10.append({"s": "sunrise-sunset-times-sumba", "img": "brotherhood-hill",
 "t": "Sunrise and sunset times in Sumba, month by month",
 "d": "Sunrise, sunset and twilight times for Waingapu and Tambolaka for every month, where on the horizon the sun rises and sets, and the best places for first and last light.",
 "faq": [["What time is sunrise in Sumba?", f"Between about {A['earliest_rise'][1][:5]} in mid-November and {A['latest_rise'][1][:5]} in mid-July in Waingapu (WITA, UTC+8). Tambolaka is about 4 minutes later."],
         ["What time is sunset in Sumba?", f"Between about {A['earliest_set'][2][:5]} in late May and {A['latest_set'][2][:5]} in late January in Waingapu. Tambolaka is about 4 minutes later."],
         ["Does Sumba change the clock for summer time?", "No. Sumba is on WITA (Central Indonesian Time, UTC+8) all year, the same as Bali."],
         ["How long is the day in Sumba?", f"Close to 12 hours all year: from about 11 h 34 min in mid-June to about 12 h 41 min in mid-December."]],
 "b": f"""<p>Near the equator the length of the day barely changes, but the exact times do, and in Sumba they move in a way that surprises people. The earliest sunrise of the year is in mid-November, not in December. The latest sunset is in late January. And the sun swings a long way along the horizon, from east-north-east in June to east-south-east in December, which changes which beaches and hills catch the light.</p>
<p>We calculated the times below for 2027 with the <a href="https://rhodesmill.org/pyephem/" rel="nofollow">PyEphem</a> astronomy library, using the standard definition of sunrise and sunset (the top of the Sun on a flat sea horizon). They repeat within a minute or two every year. You can check any date with the <a href="https://gml.noaa.gov/grad/solcalc/" rel="nofollow">NOAA solar calculator</a>.</p>
<h2>Times for the 15th of each month</h2>
<p>All times are WITA (UTC+8). Sumba does not use summer time. "First light" and "last light" are the start and end of civil twilight, when there is enough light to see without a torch.</p>
<table><thead><tr><th>Month</th><th>Waingapu first light</th><th>Waingapu sunrise</th><th>Waingapu sunset</th><th>Waingapu last light</th><th>Tambolaka sunrise</th><th>Tambolaka sunset</th></tr></thead><tbody>{_sunrows}</tbody></table>
<p>Tambolaka is about 1° of longitude west of Waingapu, so everything there happens about 4 minutes later. Waikabubak and Waibakul fall in between.</p>
<h2>A short twilight</h2>
<p>Twilight is short in the tropics. In Sumba, first light comes only about 22 minutes before sunrise, and it is dark about 22 minutes after sunset. If you want the colour before sunrise, be in place 30 minutes early. For a sunset photo, arrive at least an hour early: once the sun touches the sea, you have little time left.</p>
<h2>Where the sun rises and sets</h2>
<p>The direction changes through the year. The table gives the compass bearing of sunrise and sunset in Waingapu (90° is due east, 270° due west).</p>
<table><thead><tr><th>Month</th><th>Sunrise bearing</th><th>Sunset bearing</th></tr></thead><tbody>{_az}</tbody></table>
<p>In June and July the sun rises and sets about 23° north of due east and due west. In December and January it is about 24° south of them. Over a few months that moves the sunset point by almost 50° along the horizon, enough to put it behind a headland or a hill at one time of year and over open sea at another. When you scout a spot, check the bearing for your month.</p>
<h2>Good places for first light</h2>
<ul><li><b>{PL('brotherhood-hill', 'Brotherhood Hill')}</b>, a few minutes from Waingapu, with views across the valleys. The quickest sunrise if you are staying in town.</li>
<li><b>{PL('wairinding-hill', 'Wairinding Hill')}</b>, {km('w_wairinding'):.0f} km from Waingapu by road. Famous at sunset, quiet at dawn, and the low light picks out every fold in the grass.</li>
<li><b>{PL('mamboro-savanna', 'The Mamboro savanna')}</b> on the north coast of Central Sumba, where herds of horses and buffalo move across the hills in the early morning.</li>
<li><b>{PL('napu-valley', 'The Napu valley')}</b> in the dry north-east, for wide grass hills and a green river valley.</li></ul>
<h2>Good places for last light</h2>
<p>Our full list is in {GD('best-sunsets-in-sumba', 'the best sunsets in Sumba')}. Three that depend most on timing:</p>
<ul><li><b>{PL('walakiri-beach', 'Walakiri Beach')}</b>, east of Waingapu. The "dancing trees" only work as silhouettes if the tide is low at sunset, so you need both tables.</li>
<li><b>{PL('pero-beach', 'Pero')}</b>, on the west coast of Kodi, faces straight out to sea.</li>
<li><b>{PL('wairinding-hill', 'Wairinding Hill')}</b>: arrive an hour before sunset.</li></ul>
<h2>Planning a day around the light</h2>
<p>With sunrise around 6 and sunset around 6, you have about 12 hours of daylight all year. Long drives are best started at first light so you arrive before dark; see {GD('sumba-road-trip-west-to-east', 'the west-to-east road trip')}. In the dry season the middle of the day is hot and the light is flat, which is a good time for the road or a swim. For the night sky after the sun has gone, see {GD('sumba-stargazing', 'stargazing in Sumba')}, and for the weather, {GD('sumba-weather-by-month', 'Sumba weather by month')}.</p>"""})

# ---------------------------------------------------------------- 8
GUIDES10.append({"s": "melolo-rende-sumba", "img": "praiyawang-rende",
 "t": "Melolo and Rende: the south-east corner of East Sumba",
 "d": "Melolo, Rende and Waimarang in the south-east of Sumba: the royal village of Praiyawang, a 2,800-year-old burial site, a waterfall pool and a day loop of 170 km from Waingapu.",
 "faq": [["How far is Rende from Waingapu?", f"Praiyawang, the royal village of Rende, is about {km('w_rende'):.0f} km from Waingapu by road. Melolo is about {km('w_mel'):.0f} km."],
         ["Can I visit Rende and Waimarang in one day?", f"Yes. A loop from Waingapu through Melolo, Praiyawang and Waimarang Waterfall is about {tot('east_d3')} km and fills a day."],
         ["Can you see the archaeological sites at Melolo?", "We have not found official visitor information for the excavated burial sites. Treat them as part of the history of the area rather than as a sight with opening hours."]],
 "b": f"""<p>The road south-east from Waingapu runs for about {km('w_mel'):.0f} km through dry hills and reaches the coast at Melolo. This corner of Sumba, now the districts of Umalulu and Rindi, is home to old royal villages such as Praiyawang in Rende. It also holds one of the oldest dated human burial sites found on the island. Today it is quiet. Few visitors come this far, and most of those who do come for one day.</p>
<h2>The area in brief</h2>
<table><thead><tr><th>District</th><th>Area</th><th>Population (2020 census)</th><th>Centre</th></tr></thead><tbody>
<tr><td>Umalulu</td><td>307.9 km²</td><td>17,667</td><td>Melolo</td></tr>
<tr><td>Rindi</td><td>366.5 km²</td><td>9,628</td><td>Tanaraing</td></tr></tbody></table>
<p><small>Source: <a href="https://sumbatimurkab.bps.go.id/" rel="nofollow">BPS Sumba Timur</a>, Kecamatan Dalam Angka series. Rende lies in Rindi district.</small></p>
<h2>2,800 years of people at Melolo</h2>
<p>Archaeologists have excavated several prehistoric burial sites in East Sumba. At Lambanapu, near Waingapu, the excavation published in BRIN's journal Amerta found skeletons buried in pottery urns and directly in the ground, with pottery, beads, metal jewellery and stone tools, and showed that the site was <a href="https://ejournal.brin.go.id/amerta/article/view/3229" rel="nofollow">inhabited at least 2,000 years ago</a>.</p>
<p>In July 2024, BRIN archaeologist Retno Handini reported that the oldest date among the Sumba sites she has studied comes from Melolo, at about 2,800 years, which makes it one of the earliest signs of people living on the island; the finds there include 26 individual skeletons, according to a <a href="https://inet.detik.com/science/d-7442606/peneliti-brin-ungkap-pulau-sumba-dihuni-manusia-sejak-2-800-tahun-lalu" rel="nofollow">report of her presentation</a>. There is no site museum that we know of. The story is worth knowing because it connects the stone tombs you see today with a burial tradition that goes back thousands of years. Our {GD('sumba-history', 'short history of Sumba')} picks it up from there.</p>
<h2>Praiyawang, the royal village of Rende</h2>
<p>{PL('praiyawang-rende', 'Praiyawang')} is {R['east_d3'][1][2]:.0f} km from Melolo. It is the old royal village of Rende, famous for some of the largest carved stone tombs in Sumba and for fine ikat. The tombs stand among the high-roofed houses. See {GD('sumba-megalithic-tombs', 'megalithic tombs')} and {GD('marapu-religion-sumba', 'Marapu')} for what they mean.</p>
<p>This is a living village, not a museum. Sign the guestbook, leave a donation, and ask before photographing the tombs or anyone in the village. Our {GD('respect-etiquette', 'etiquette guide')} covers the rest.</p>
<h2>Waimarang Waterfall</h2>
<p>{PL('waimarang-waterfall', 'Waimarang')} is about {R['east_d3'][2][2]:.0f} km from Praiyawang, in the Rindi hills. The water falls into a round, jade-green pool closed in by rock walls, like a natural amphitheatre. The last part of the way is a steep walk down on loose ground. Wear proper shoes, go in the dry season, and stay away after heavy rain, when the path is slippery and the pool turns brown.</p>
<h2>The loop from Waingapu</h2>
{legs('east_d3')}
<p>About {tot('east_d3')} km in all. Leave Waingapu early, see Praiyawang in the morning and keep the afternoon for Waimarang and the swim. If you prefer, do it the other way round to have the pool earlier in the day. It also fits as the last day of our {GD('sumba-4-days-3-nights-east', 'four days in East Sumba')}.</p>
<h2>When to go</h2>
<p>East Sumba is the driest part of the island, and the south-east shares that climate. These are the ten-year averages for Waingapu, the nearest town in our climate data:</p>
{climrow('waingapu', 'Waingapu')}
<p>From May to October there is hardly any rain, and that is the season for Waimarang: the path down is dry and the pool clear. From December to March, heavy showers can make the last part of the walk dangerous.</p>
<h2>Practical notes</h2>
<ul><li><b>Supplies.</b> Melolo is the last real town on this route. Fill up with fuel and cash in Waingapu.</li>
<li><b>Ikat.</b> Rende and the villages around it weave some of the finest ikat in Sumba. Buy directly from weavers when you can; see {GD('sumba-ikat-weaving', 'our ikat guide')}.</li>
<li><b>Going further.</b> The south coast at {PL('tarimbang-bay', 'Tarimbang')} is reached by a different road from Waingapu, not from here.</li></ul>
{ROADNOTE}"""})

# ---------------------------------------------------------------- 9
GUIDES10.append({"s": "wunga-napu-haharu", "img": "napu-valley",
 "t": "Wunga and Napu: the dry north-east of Sumba",
 "d": "Haharu, the emptiest district of East Sumba: the Napu valley, Wunga, called the first village of Sumba, and the Puru Kambera coast, with distances from Waingapu and what to bring.",
 "faq": [["How far is Wunga from Waingapu?", f"About {km('w_wunga'):.0f} km by road, via the coast road past Puru Kambera."],
         ["Why is Wunga important?", "The anthropologist Makoto Koike, who studied Wunga for his doctorate in the 1980s, called it the first village in Sumba, a place wrapped in myth. Treat it as a sacred, living village."],
         ["Do I need a guide for Wunga and Napu?", "For Wunga, yes: go with a local guide who can introduce you to the village. Napu can be reached by road, but a driver who knows the area makes the day much easier."]],
 "b": f"""<p>Haharu, in the north-east of Sumba, is the emptiest district of East Sumba. It covers 601.5 km² and had 6,248 inhabitants at the 2020 census, according to <a href="https://sumbatimurkab.bps.go.id/" rel="nofollow">BPS Sumba Timur</a>. That is about 10 people per km². The land is grass, rock and dry riverbeds, and the coast looks north across the Sumba Strait.</p>
<p>It is also home to Wunga, a village with a special place in Sumbanese tradition. For a day trip from Waingapu, few places give you as strong a sense of how big and empty Sumba can be.</p>
<h2>Getting there from Waingapu</h2>
{legs('wunga')}
<p>The coast road from Waingapu passes {PL('puru-kambera', 'Puru Kambera')} after {km('wunga', 0):.0f} km and then enters Haharu. Rambangaru is the administrative centre of the district. The total distance to Wunga is about {tot('wunga')} km. That is under two hours of driving at our planning speed, but the road gets slower towards the end, so allow more.</p>
<h2>The Napu valley</h2>
<p>{PL('napu-valley', 'Napu')} is a village above a green river valley, surrounded by wide grass hills. In the dry months the grass on the hills turns gold while the river valley stays greener. The light is at its best early in the morning and late in the afternoon. Bring water and sun protection: there is almost no shade.</p>
<h2>Wunga, "the first village in Sumba"</h2>
<p>{PL('wunga-village', 'Wunga')} is a traditional village close to Napu. The Japanese anthropologist Makoto Koike, whose doctoral fieldwork there ran from December 1985 to June 1988, called it "the first village in Sumba", a place full of myth, in an <a href="https://crcs.ugm.ac.id/?p=1424" rel="nofollow">interview with Gadjah Mada University's CRCS</a>. His research covered the village's myths, marriage rules and religious life, which gives an idea of how much of the old Marapu world is still kept here.</p>
<p>Go with a local guide who can introduce you. The usual rules for {GD('traditional-villages-sumba', 'traditional villages')} apply: sign the guestbook, leave a donation, ask before taking photos and do not climb on the stone tombs. Find out before you go whether a ceremony is taking place; on those days, visitors may not be welcome.</p>
<h2>Puru Kambera on the way</h2>
<p>{PL('puru-kambera', 'Puru Kambera')} is where the savanna runs straight down to a long beach. Horses belonging to local families graze among the trees; keep your distance from them. On calm days it is one of the better places to swim in East Sumba, and a good stop on the way back. See {GD('swimming-safety-sumba', 'swimming safety in Sumba')}.</p>
<h2>When to go</h2>
<p>We do not have a climate series for Haharu itself. Waingapu, about 60 km away on the same dry side of the island, gives the pattern:</p>
{climrow('waingapu', 'Waingapu')}
<p>Come between May and October if you want gold grass, dusty tracks and clear evenings. In the rainy months, mainly December to March, the hills turn green and the valley floor is at its best, but river crossings can be harder and some tracks are slow.</p>
<h2>What to bring</h2>
<ul><li><b>Fuel and cash from Waingapu.</b> OpenStreetMap shows no fuel station or ATM in Haharu.</li>
<li><b>Water and food</b> for the day. Shops are few and small.</li>
<li><b>Sun protection.</b> This is one of the driest parts of the island; see {GD('sumba-weather-by-month', 'Sumba weather by month')} for the seasons.</li>
<li><b>Offline maps.</b> Mobile coverage is patchy. Save offline maps on your phone before you leave town, and look at our {MAP} while you still have signal.</li></ul>
<h2>Combine it with</h2>
<p>Haharu fits well with a day at {PL('tanggedu-waterfall', 'Tanggedu')}, which is inland from Puru Kambera, or with our {GD('kanatang-sumba', 'Kanatang guide')}, which covers the coast between Waingapu and Puru Kambera. If you are heading west along the north coast, see the {GD('sumba-north-coast', 'north coast guide')}.</p>
{ROADNOTE}"""})


# ================================================================ 2-dec-2026: five new district guides (s100 week 2)
# Facts: BPS district tables (Kecamatan Dalam Angka 2024, as tabulated on Wikipedia), OSRM road distances (roads.json),
# OpenStreetMap services (osm_services.json, 18-nov-2026), ERA5 climate (climate.json) and the named sources below.
def SRC(*links): return "<h2>Sources</h2><ul class=\"src\">" + "".join(f'<li><a href="{u}" rel="noopener nofollow" target="_blank">{t}</a></li>' for t, u in links) + "</ul>"
BPS_ST = ("BPS Sumba Timur, Kecamatan Dalam Angka 2024 (district areas and census figures)", "https://sumbatimurkab.bps.go.id/")
BPS_STG = ("BPS Sumba Tengah, Kecamatan Dalam Angka 2024 (district areas and census figures)", "https://sumbatengahkab.bps.go.id/")
WIKI_ST = ("Wikipedia: East Sumba Regency, district table compiled from the BPS series", "https://en.wikipedia.org/wiki/East_Sumba_Regency")
WIKI_STG = ("Wikipedia: Central Sumba Regency, district table compiled from the BPS series", "https://en.wikipedia.org/wiki/Central_Sumba_Regency")
OSMS = ("OpenStreetMap: fuel stations, ATMs and health posts, extracted 18 November 2026", "https://www.openstreetmap.org/copyright")
ERA5 = ("Open-Meteo historical weather API, ERA5 reanalysis 2015 to 2024", "https://open-meteo.com/en/docs/historical-weather-api")

# ---------------------------------------------------------------- 10
GUIDES10.append({"s": "tarimbang-sumba", "img": "wanggameti",
 "t": "Tarimbang and Tabundung: East Sumba's south coast",
 "d": f"How to reach Tarimbang Bay ({km('w_tarim'):.0f} km from Waingapu), what the Tabundung coast and the Wanggameti highlands behind it offer, the islands off Karera, and what to carry.",
 "faq": [["How far is Tarimbang from Waingapu?", f"About {km('w_tarim'):.0f} km by road on the OpenStreetMap network, which is close to the 87 km that detik gives. Plan on about {hm(km('w_tarim'))} without stops."],
         ["Which district is Tarimbang in?", "Tabundung, one of the 22 districts of East Sumba. Its administrative centre is Malahar."],
         ["Is there fuel or an ATM at Tarimbang?", "OpenStreetMap shows neither. The nearest mapped fuel station is in Lewa, about 30 km away in a straight line and much further by road, and the nearest ATMs are in Waingapu. Fill up and take cash before you leave town."],
         ["Can I combine Tarimbang with Wanggameti?", f"Only with time. By road the two are about {km('tarim_wang'):.0f} km apart, longer than the drive from Waingapu to either of them, so most people treat them as separate trips."]],
 "b": f"""<p>Tarimbang is the end of a long road. From Waingapu the route climbs south over the hills, drops through dry valleys and comes out on a wide bay facing the Indian Ocean, {km('w_tarim'):.0f} km later. There is no town at the end, only a village, a beach and a reef break that draws surfers. For most visitors it is a two-night trip at least, because the drive alone fills half a day.</p>
<p>This guide covers the bay, the district it belongs to, the highlands of Wanggameti behind it and the small islands further east along the coast. For the drive itself, step by step, see our {GD('waingapu-to-tarimbang-bay', 'Waingapu to Tarimbang route')}.</p>
<h2>Tabundung in numbers</h2>
<table><thead><tr><th>District</th><th>Area</th><th>Population (2020 census)</th><th>Mid-2024 estimate</th><th>Centre</th></tr></thead><tbody>
<tr><td>Tabundung</td><td>514.4 km²</td><td>9,051</td><td>9,782</td><td>Malahar</td></tr>
<tr><td>Pinupahar</td><td>246.6 km²</td><td>6,855</td><td>7,340</td><td>Tawui</td></tr>
<tr><td>Karera</td><td>334.6 km²</td><td>7,668</td><td>8,104</td><td>Nggongi</td></tr></tbody></table>
<p>Tabundung has about 18 people per km². Waingapu town has close to 500. That gap is the main thing to understand about the south coast: distances are long, villages are small and services are few.</p>
<h2>The bay</h2>
<p>{PL('tarimbang-bay', 'Tarimbang Bay')} is a broad curve of pale sand with green hills behind it. The surf breaks over a reef at one end of the bay, which is what brought the first visitors here. On days when the swell is small, the inside of the bay is calmer, but this is still the open ocean: check with people in the village before you swim, and read our notes on {GD('swimming-safety-sumba', 'swimming safety in Sumba')}. For the surf season and the other breaks on the island, see {GD('surf-sumba', 'surfing in Sumba')}.</p>
<p>The village is not set up for tourism in the way Bali beaches are. If you plan to stay, arrange a bed before you leave Waingapu; as everywhere on this site, we do not list or rate places to stay.</p>
<h2>Getting there</h2>
<table><thead><tr><th>Route</th><th>Road distance</th><th>Planning time</th></tr></thead><tbody>
<tr><td>Waingapu to Tarimbang Bay</td><td>{km('w_tarim'):.0f} km</td><td>{hm(km('w_tarim'))}</td></tr>
<tr><td>Lewa to Tarimbang Bay</td><td>{km('lewa_tarim'):.0f} km</td><td>{hm(km('lewa_tarim'))}</td></tr>
<tr><td>Tarimbang Bay to Wanggameti</td><td>{km('tarim_wang'):.0f} km</td><td>{hm(km('tarim_wang'))}</td></tr></tbody></table>
<p>Our planning time uses an average of 35 km/h. On this road that is a fair figure in the dry season and an optimistic one after rain, when the unsealed sections slow everything down. A driver who knows the road, ideally with a high-clearance vehicle, is the sensible choice; see {GD('hire-a-driver-sumba', 'hiring a driver')}. If you come from the west of the island, the road from Lewa is the shorter way in.</p>
<h2>Before you leave town</h2>
<ul><li><b>Fuel.</b> The nearest fuel station mapped on OpenStreetMap is in Lewa. There is none in Tabundung.</li>
<li><b>Cash.</b> OpenStreetMap shows no ATM on the south coast. The nearest are in Waingapu, so bring enough rupiah for the whole stay.</li>
<li><b>Health.</b> The nearest community health centres (puskesmas) mapped are about 30 km away in a straight line, and the regency hospital is in Waingapu. Carry a basic first-aid kit, and see {GD('hospitals-clinics-sumba', 'hospitals and clinics in Sumba')}.</li>
<li><b>Signal.</b> Coverage on the road is patchy. Save offline maps and look at our {MAP} before you go.</li></ul>
<h2>Wanggameti, the highlands behind the coast</h2>
<p>North-east of the coast the land rises to {PL('wanggameti', 'Wanggameti')}, the highest part of Sumba. The forest there is protected as Laiwangi Wanggameti National Park, created in 1998 with an area of about 470 km². It shelters most of the forest types found on the island and birds that live nowhere else, among them the Sumba hornbill, the Sumba green pigeon and the citron-crested cockatoo. Our guide to {GD('sumba-national-parks-birds', 'national parks and birds')} covers the park in more detail.</p>
<p>Wanggameti is reached by its own road from Waingapu, about {km('w_wang'):.0f} km. It is a separate trip from Tarimbang, and one to do with a local guide.</p>
<h2>The islands off Karera</h2>
<p>East along the south coast, Karera district also takes in a handful of islands. The largest are Salura (also written Halura), Manggudu and Koatak. Salura is inhabited and has its own primary school, listed in the national school register. We know of no scheduled public boat and have no verified information on crossings. Treat it as an expedition, not a day trip, and arrange it locally.</p>
<h2>When to go</h2>
<p>We have no weather series for Tarimbang itself. The nearest in our data is the south coast series, which shows the wet months clearly:</p>
{climrow('south', 'South coast')}
<p>From May to October the road is at its best and the swell from the southern ocean is most reliable. From December to March, rain makes the unsealed sections slow and sometimes impassable after storms. If you only have a few days in Sumba, the dry season is the time to try it.</p>
<h2>Is it worth the drive?</h2>
<p>If you want a beach you can reach before lunch, no. {PL('walakiri-beach', 'Walakiri')} and {PL('puru-kambera', 'Puru Kambera')} are both under an hour from Waingapu. Tarimbang is for people who want to stop somewhere for a few days, surf, walk and be a long way from anything. Pair it with a night or two in Waingapu at each end; our {GD('day-trips-from-waingapu', 'day trips from Waingapu')} lists what else is in reach.</p>
{ROADNOTE}
""" + SRC(BPS_ST, WIKI_ST,
 ("detik Bali: Pantai Tarimbang Sumba Timur (location in Tabundung, distance from Waingapu)", "https://www.detik.com/bali/wisata/d-7492895/pantai-tarimbang-sumba-timur-destinasi-wisata-yang-wajib-dikunjungi"),
 ("Wikipedia: Laiwangi Wanggameti National Park (area, year established, species)", "https://en.wikipedia.org/wiki/Laiwangi_Wanggameti_National_Park"),
 ("Kemendikdasmen school register: SD Inpres Pulau Salura", "https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/50303914"),
 OSMS, ERA5)})

# ---------------------------------------------------------------- 11
GUIDES10.append({"s": "kanatang-sumba", "img": "tanggedu-waterfall",
 "t": "Kanatang: Tanggedu canyon and the coast west of Waingapu",
 "d": f"Kanatang district between Waingapu and Haharu: the Tanggedu river canyon, Londa Lima beach and Puru Kambera, as a {tot('kanatang')} km day loop with road distances, the walk in and what to bring.",
 "faq": [["Where is Tanggedu Waterfall?", "In the village of Tanggedu, Kanatang district, East Sumba, about 46 km from Waingapu according to Good News From Indonesia. Our road routing gives about 48 km to the area of the falls."],
         ["How long is the walk to Tanggedu?", "From the village it is close to 3 km on foot or by motorbike taxi (ojek), over a bridge and across savanna, and then down a flight of steps to the water."],
         ["Can I see Tanggedu, Londa Lima and Puru Kambera in one day?", f"Yes. The loop from Waingapu is about {tot('kanatang')} km. Start early so the walk to Tanggedu is done before the midday heat."]],
 "b": f"""<p>Drive west out of Waingapu along the coast and within a quarter of an hour the town is gone. The road runs past {PL('londa-lima-beach', 'Londa Lima')}, climbs into grass hills and enters Kanatang, a district of 279 km² and about 10,000 people. Its best-known sight is not on the coast at all. It is inland, where the Tanggedu river has cut a narrow gorge through the rock and left a chain of turquoise pools.</p>
<p>Kanatang sits between Waingapu and Haharu, the empty north-east covered in our {GD('wunga-napu-haharu', 'Wunga and Napu guide')}. This page treats it as one day out of Waingapu.</p>
<h2>The district in brief</h2>
<table><thead><tr><th>District</th><th>Area</th><th>Population (2020 census)</th><th>Mid-2024 estimate</th><th>Centre</th></tr></thead><tbody>
<tr><td>Kanatang</td><td>279.4 km²</td><td>10,271</td><td>11,399</td><td>Temu</td></tr>
<tr><td>Kota Waingapu (for comparison)</td><td>73.8 km²</td><td>35,856</td><td>37,526</td><td>Waingapu</td></tr></tbody></table>
<h2>The loop</h2>
{legs('kanatang')}
<p>About {tot('kanatang')} km. You can do it in either direction. Going to Tanggedu first gets the walk done in the cooler morning and leaves the beaches for the afternoon, when the light on the coast is better.</p>
<h2>Tanggedu: the walk and the pools</h2>
<p>{PL('tanggedu-waterfall', 'Tanggedu')} is not one big waterfall. The river runs through a slot of pale rock, dropping over small steps into pools that are a strong blue-green when the water is clear. Indonesian travel writers call it the "Grand Canyon" of East Sumba, which overstates the size but gets the shape right.</p>
<p>The road ends at Tanggedu village. From there, according to Good News From Indonesia, it is close to 3 km to the falls, on foot or on the back of an ojek: over a bridge, across open savanna and then down steps into the gorge. Allow at least two hours for the walk there and back plus time in the water.</p>
<ul><li><b>Go in the dry season.</b> After heavy rain the river runs brown and fast, and the rocks are slippery. Do not enter the canyon if the water is rising.</li>
<li><b>Shoes you can wade in.</b> Much of the exploring is in the water.</li>
<li><b>A local guide.</b> People in the village can show you the way down and tell you whether conditions are safe that day.</li>
<li><b>Water and sun cover.</b> The savanna part of the walk has no shade.</li></ul>
<h2>Londa Lima: the beach close to town</h2>
<p>{PL('londa-lima-beach', 'Londa Lima')} is {km('w_londa'):.0f} km from Waingapu, the nearest real beach to town. Families come here at weekends and in the late afternoon, and on most days the water is calm. It is a good last stop on the way home, or a quick swim on the morning you fly out of Waingapu.</p>
<h2>Puru Kambera: where the savanna meets the sea</h2>
<p>Further along the coast, {PL('puru-kambera', 'Puru Kambera')} is a long beach backed by grassland and scattered trees, with horses grazing near the sand. It is {km('kanatang', 2):.0f} km from the Tanggedu area by road. The horses belong to local families, so keep your distance and do not feed them. For more on why horses matter so much here, see {GD('sumba-horses', 'Sumba horses')}.</p>
<h2>Services along the way</h2>
<p>Everything you need is in Waingapu. On OpenStreetMap, the nearest fuel stations and ATMs to Tanggedu are about 20 km away in a straight line, in and around Waingapu, and the nearest community health centre (puskesmas) is about 15 km away. Leave town with a full tank, cash and water. See {GD('fuel-stations-sumba', 'fuel stations in Sumba')} and {GD('atm-locations-sumba', 'ATMs in Sumba')} for the island-wide picture.</p>
<h2>When to go</h2>
<p>Kanatang shares the dry climate of Waingapu, the nearest series in our data:</p>
{climrow('waingapu', 'Waingapu')}
<p>The dry months, roughly May to October, are the right time for Tanggedu: the water is clearer and the path is firm. In the wet season the hills are green and beautiful, but the canyon can be dangerous and the pools murky.</p>
<h2>Respect in the villages</h2>
<p>Kanatang is farming and herding country, not a resort coast. Ask before photographing people or houses, dress modestly away from the beach and pay any village fee or parking charge without argument. Our {GD('respect-etiquette', 'etiquette guide')} explains the customs that apply across Sumba.</p>
{ROADNOTE}
""" + SRC(BPS_ST, WIKI_ST,
 ("Good News From Indonesia: Air Terjun Tanggedu (village, district, distance, the walk in)", "https://www.goodnewsfromindonesia.id/2024/02/07/air-terjun-tanggedu-pesona-alam-kelas-dunia-di-sumba-timur"),
 OSMS, ERA5)})

# ---------------------------------------------------------------- 12
GUIDES10.append({"s": "umbu-ratu-nggay", "img": "gallubakul-tomb",
 "t": "Umbu Ratu Nggay: the quiet east of Central Sumba",
 "d": f"Central Sumba's largest district: Harunda Waterfall, Pahar beach at Lenang with its salt makers, the tall clan houses of Deri Kambajawa, and a {tot('urn')} km loop from Waibakul.",
 "faq": [["Where is Umbu Ratu Nggay?", "In the east of Central Sumba regency, between Waibakul and the border with East Sumba, reaching north to the coast at Lenang. Its administrative centre is Lendi Wacu."],
         ["How far is Harunda Waterfall from Waibakul?", f"About {km('wb_harunda'):.0f} km by road on the OpenStreetMap network, then a walk of about 300 metres up a rocky riverbed."],
         ["Can you swim at Pahar beach (Lenang)?", "The sea there is usually calm enough to swim and snorkel. As anywhere, ask in the village first and do not swim alone."],
         ["Is there an ATM in Umbu Ratu Nggay?", "OpenStreetMap shows none. The nearest mapped ATM is in Waibakul (Anakalang), so bring cash."]],
 "b": f"""<p>Most people cross Central Sumba on the main road without stopping, on their way between Waingapu and the west. North and east of that road lies Umbu Ratu Nggay, the biggest district of the regency at 620 km², with a waterfall in a rocky riverbed, a white-sand beach where salt is still made by hand and some of the tallest clan houses on the island. Hardly anyone goes. That is the reason to.</p>
<h2>A district that was split in two</h2>
<p>Umbu Ratu Nggay had 16,306 inhabitants at the 2020 census. Since then a group of its villages has been made into a new district, Umbu Ratu Nggay Tengah (Central Umbu Ratu Nggay), so the 2024 estimate for the old district is lower. The figures below are from BPS:</p>
<table><thead><tr><th>District</th><th>Area</th><th>Mid-2024 estimate</th><th>Centre</th></tr></thead><tbody>
<tr><td>Umbu Ratu Nggay</td><td>619.73 km²</td><td>12,261</td><td>Lendi Wacu</td></tr>
<tr><td>Umbu Ratu Nggay Tengah</td><td>217.11 km²</td><td>8,588</td><td>Bolubokat</td></tr>
<tr><td>Umbu Ratu Nggay Barat</td><td>244.44 km²</td><td>20,192</td><td>Maderi</td></tr></tbody></table>
<p>Signposts and maps may use either name for the same village, depending on when they were made.</p>
<h2>The loop from Waibakul</h2>
{legs('urn')}
<p>About {tot('urn')} km, which fills a long day. The roads beyond the main highway are narrower and slower than our planning speed suggests, so start early. If you only have half a day, pick either Harunda or Lenang, not both.</p>
<h2>Deri Kambajawa: towers of thatch</h2>
<p>{PL('deri-kambajawa', 'Deri Kambajawa')} is only {km('wb_deri'):.0f} km east of Waibakul, in the Umbu Pabal customary area. Its clan houses rise in tall, narrow roofs that reach up to about 30 metres, among the highest in Sumba. The village is remote in spirit if not in distance: it is not set up for tourism, and you should go with a local guide who can introduce you. Sign the guestbook, leave a small donation and ask before taking photographs. Our page on {GD('sumba-traditional-houses', 'Sumba traditional houses')} explains what the high roof means.</p>
<h2>Harunda Waterfall</h2>
<p>{PL('harunda-waterfall', 'Harunda')} drops about 20 metres in the village of Soru. From the road it is a walk of about 300 metres up a rocky riverbed, easy in the dry season and harder when the river is up. Sandals with good grip are better than trainers here. The pool at the bottom is small, and the setting, a green notch in dry hills, is the point of the visit.</p>
<h2>Pahar beach at Lenang</h2>
<p>On the north coast, {PL('lenang-beach', 'Pahar beach at Lenang')} is a stretch of white sand with clear blue-green water, mangroves and coconut palms. The sea is usually calm enough to swim and snorkel. Villagers here still make salt the traditional way. If you would like to watch, ask in the village first. Bring water and shade, because there are no facilities to speak of.</p>
<p>Lenang is closer to the Mamboro coast than to Waibakul, so it also fits into a day on the {GD('sumba-north-coast', 'north coast')} or from {PL('mamboro-savanna', 'Mamboro')}.</p>
<h2>Over the border: Kolam Jodoh</h2>
<p>Just across the regency line, in Lewa Tidahu, {PL('kolam-jodoh-waterfall', 'Kolam Jodoh')} is a small stepped waterfall above a clear pool. It is {km('wb_kolam'):.0f} km from Waibakul, so it belongs to a different day; our {GD('lewa-sumba', 'Lewa guide')} covers it.</p>
<h2>Supplies and safety</h2>
<ul><li><b>Fuel.</b> The nearest stations mapped on OpenStreetMap are in Anakalang near Waibakul and in Lewa. Fill up before you leave the main road.</li>
<li><b>Cash.</b> No ATM is mapped in the district. Take enough for village donations, food and fuel.</li>
<li><b>Health.</b> Puskesmas Lendiwacu, at the district centre, is the health post closest to Harunda. The nearest hospitals are near Waibakul.</li>
<li><b>Mobile signal</b> is weak away from the main road. Download offline maps and check our {MAP} before you set off.</li></ul>
<h2>When to go</h2>
<p>We do not have a weather series for this district. Waingapu, the nearest town in our data on the same dry eastern side, gives the pattern:</p>
{climrow('waingapu', 'Waingapu')}
<p>Come in the dry months for Harunda and the dirt roads. The beach at Lenang is good for most of the year on calm days.</p>
<h2>Where it fits in a trip</h2>
<p>Waibakul is the natural base, and it is on the main road between the two airports. Our {GD('day-trips-from-waibakul', 'day trips from Waibakul')} and the {GD('central-sumba-guide', 'Central Sumba guide')} list what else is within reach, including {GD('anakalang-guide', 'the megalithic tombs of Anakalang')}.</p>
{ROADNOTE}
""" + SRC(BPS_STG, WIKI_STG, OSMS, ERA5)})

# ---------------------------------------------------------------- 13
GUIDES10.append({"s": "maloba-konda-beaches", "img": "lapopu-waterfall",
 "t": "Maloba and Konda: Central Sumba's south coast",
 "d": f"The south coast of Central Sumba: Maloba's firm white sand and the grave of Appu Ladu, black-sand Konda at the river mouth, a {tot('south_c')} km loop from Waibakul and Lapopu Waterfall on the way.",
 "faq": [["How far is Maloba beach from Waibakul?", f"About {km('wb_maloba'):.0f} km by road on the OpenStreetMap network, roughly {hm(km('wb_maloba'))} of driving."],
         ["Which district are Maloba and Konda in?", "Katikutana Selatan (also written Katiku Tana Selatan), Central Sumba. The village is called Konda Maloba."],
         ["Is Konda beach really black sand?", "Yes. Konda, at the mouth of the Konda river, has dark sand, which is unusual on an island known for white beaches."],
         ["Can you swim at Maloba?", "Sometimes. Waves on the south coast change quickly, so ask people on the beach before going in, and stay out when the surf is big."]],
 "b": f"""<p>Central Sumba reaches from the north coast at Mamboro to the Indian Ocean in the south, and most visitors only ever see the north. From Waibakul a road runs south for about {km('wb_maloba'):.0f} km, out of the rice country and down to the Indian Ocean at Maloba. Five kilometres further east, the Konda river reaches the sea over a beach of black sand. Together they make an easy half-day from the main road, or a full day with a waterfall on the way.</p>
<h2>Katikutana Selatan</h2>
<p>Both beaches belong to the village of Konda Maloba in Katikutana Selatan district, as the national school register records for the village primary school, SD Negeri Pantai Maloba.</p>
<table><thead><tr><th>District</th><th>Area</th><th>Population (2020 census)</th><th>Mid-2024 estimate</th><th>Centre</th></tr></thead><tbody>
<tr><td>Katikutana Selatan</td><td>317.46 km²</td><td>14,755</td><td>16,777</td><td>Waikabeti</td></tr>
<tr><td>Katikutana (Anakalang)</td><td>64.88 km²</td><td>13,837</td><td>15,524</td><td>Anakalang</td></tr></tbody></table>
<p><small>Source: BPS Sumba Tengah, Kecamatan Dalam Angka 2024.</small></p>
<h2>The loop</h2>
{legs('south_c')}
<p>About {tot('south_c')} km from Waibakul and back. The short coastal leg between the two beaches is slow, so the planning time there is generous.</p>
<h2>Maloba</h2>
<p>{PL('maloba-beach', 'Maloba')} is a wide beach of white sand firm enough to walk along easily. A coral outcrop on the shore holds the grave of Appu Ladu, who local tradition says was the first settler here. Treat it as a sacred place: do not climb on it or sit on it, and ask before photographing it. Next to Maloba, Aili beach has coral rocks along the shore, good for poking around at low tide.</p>
<p>There is no lifeguard and no beach club. Bring water, food and something for shade.</p>
<h2>Konda</h2>
<p>{PL('konda-beach', 'Konda')} sits at the mouth of the Konda river, and its sand is dark, unusual on an island of white beaches. Fishermen work from the beach, surfers come for the waves when the swell is right, and the islet of Pulau Konda sits just offshore. It is a working beach, so keep clear of boats and nets, and swim only on calm days. For surf on the rest of the island, see {GD('surf-sumba', 'surfing in Sumba')}.</p>
<h2>On the way: Lapopu and Matayangu</h2>
<p>If you come from the west, or are happy with a longer day, two waterfalls lie on the edge of Matalawa National Park, which straddles the border of West and Central Sumba.</p>
<ul><li><b>{PL('lapopu-waterfall', 'Lapopu')}</b>, about {km('wb_lap'):.0f} km from Waibakul, is one of the tallest waterfalls on the island, falling over a series of rock terraces into clear pools. Best from April to July, when there is still water but the access road is dry. A small park fee is collected at the entrance.</li>
<li><b>{PL('matayangu-waterfall', 'Matayangu')}</b> is reached only on foot through the forest and is a sacred place for local people. Go with a guide and plan a separate morning for it.</li></ul>
<p>Our {GD('sumba-waterfalls', 'Sumba waterfalls guide')} compares them with the others on the island.</p>
<h2>Fuel, cash and help</h2>
<p>The south coast has none of the three. On OpenStreetMap the nearest fuel station and ATM are about 20 km away in a straight line, in Anakalang near Waibakul, and the nearest hospital is about 17 km away. Leave Waibakul with fuel, cash and drinking water.</p>
<h2>When to go</h2>
<p>These are the figures for the south coast in our climate data:</p>
{climrow('south', 'South coast')}
<p>The dry months, May to October, bring the calmest roads and the most reliable surf. In the wet season the hinterland turns green, but the side roads can turn to mud.</p>
<h2>Fitting it in</h2>
<p>Waibakul is the base: it is {km('tmc_wb'):.0f} km from Tambolaka Airport on the main road. For more within reach, see {GD('day-trips-from-waibakul', 'day trips from Waibakul')}, {GD('beaches-central-sumba', 'beaches of Central Sumba')} and, for the east of the same regency, {GD('umbu-ratu-nggay', 'Umbu Ratu Nggay')}.</p>
{ROADNOTE}
""" + SRC(BPS_STG, WIKI_STG,
 ("Daftar Sekolah (from the national school register): SD Negeri Pantai Maloba, village Konda Maloba, district Katiku Tana Selatan", "https://daftarsekolah.net/sekolah/365075/sd-negeri-pantai-maloba"),
 OSMS, ERA5)})

# ---------------------------------------------------------------- 14
CL.update({k: v for k, v in json.load(open("climate_extra.json")).items() if k != "source"})
GUIDES10.append({"s": "lewa-sumba", "img": "wairinding-hill",
 "t": "Lewa: the halfway town on Sumba's main road",
 "d": f"Lewa, halfway between Waingapu and Waibakul: fuel and a health centre, Wairinding Hill, Kolam Jodoh waterfall {km('lewa_kolam'):.0f} km away and the road to Tarimbang.",
 "faq": [["How far is Lewa from Waingapu?", f"About {km('w_lewa'):.0f} km by road, and about {km('lewa_wb'):.0f} km on to Waibakul, according to OpenStreetMap routing."],
         ["Is there an ATM in Lewa?", "OpenStreetMap shows none. The nearest mapped ATMs are in Anakalang (near Waibakul) and Waingapu, so bring cash for the day."],
         ["Is there fuel in Lewa?", "Yes. OpenStreetMap shows a fuel station in Lewa, the only one on the main road between Waingapu and Anakalang."],
         ["Is Lewa cooler than Waingapu?", "A little. In weather-model data for 2015 to 2024, daytime highs in Lewa are about 1 to 4 °C lower than in Waingapu, and nights are about 4 °C cooler. Lewa also gets more rain from June to November."]],
 "b": f"""<p>Lewa is the place where drivers stop. It sits on the main road across Sumba, {km('w_lewa'):.0f} km from Waingapu and {km('lewa_wb'):.0f} km from Waibakul, up in the hills where the dry eastern grassland starts to give way to greener country. It has a fuel station and a health centre, and very little else for visitors. But it is the junction for some of the best things in the middle of the island, and many trips pass through it twice.</p>
<h2>Lewa and its neighbour</h2>
<table><thead><tr><th>District</th><th>Area</th><th>Population (2020 census)</th><th>Mid-2024 estimate</th><th>Centre</th></tr></thead><tbody>
<tr><td>Lewa</td><td>281.1 km²</td><td>15,404</td><td>15,944</td><td>Pamati Karata</td></tr>
<tr><td>Lewa Tidahu</td><td>322.1 km²</td><td>6,826</td><td>7,454</td><td>Laikeri</td></tr></tbody></table>
<p>The town on the main road, Lewa Paku, is the urban ward (kelurahan) of Lewa district. Lewa Tidahu, to the south and west, is the district where Kolam Jodoh is.</p>
<h2>What Lewa has</h2>
<ul><li><b>Fuel.</b> OpenStreetMap shows a fuel station in town. It is the only one mapped on the main road between Waingapu and Anakalang, so fill up here whichever way you are going. More in {GD('fuel-stations-sumba', 'fuel stations in Sumba')}.</li>
<li><b>Health.</b> Puskesmas Lewa, the community health centre, is in town. For anything serious, the hospitals are in Waingapu and near Waibakul; see {GD('hospitals-clinics-sumba', 'hospitals and clinics')}.</li>
<li><b>Cash.</b> No ATM is mapped. The nearest are about 35 km away in Anakalang and in Waingapu.</li></ul>
<h2>A day along the road</h2>
{legs('lewa')}
<p>This is the drive from Waingapu to Waibakul with two stops added: Wairinding Hill on the way up and a side trip to Kolam Jodoh. About {tot('lewa')} km in all. Without the side trip it is about {km('w_lewa') + km('lewa_wb'):.0f} km.</p>
<h2>Wairinding Hill</h2>
<p>{PL('wairinding-hill', 'Wairinding')}, {km('w_wairinding'):.0f} km out of Waingapu, is one of the best-known views in East Sumba: rolling grass hills that turn gold in the dry season. It is right by the road, so it costs you nothing but time. Late afternoon has the best light, which suits the trip from Waibakul to Waingapu better than the other way.</p>
<h2>Kolam Jodoh</h2>
<p>{PL('kolam-jodoh-waterfall', 'Kolam Jodoh')}, at Umamanu in Lewa Tidahu, is a small stepped waterfall that pours into a clear pool ringed by greenery. Local people call it Pandjilu Watu, the water jar. The name used on signs means Lovers' Pool, after a legend that couples who visit together get their wishes. A short walk through farmland leads there from the road. Bring a towel and sandals with grip for the wet rocks.</p>
<h2>The road south to Tarimbang</h2>
<p>A road leaves Lewa for the south coast and {PL('tarimbang-bay', 'Tarimbang Bay')}, {km('lewa_tarim'):.0f} km away. If you are coming from the west it is the shorter way to Tarimbang; from Waingapu there is a direct road. Our {GD('tarimbang-sumba', 'Tarimbang and Tabundung guide')} covers the coast and what to carry.</p>
<h2>The weather in Lewa</h2>
<p>The weather model places Lewa at about 500 metres, and the difference shows. These are monthly means for Lewa itself for 2015 to 2024:</p>
{climrow('lewa', 'Lewa')}
<p>Compare Waingapu on the coast:</p>
{climrow('waingapu', 'Waingapu')}
<p>Lewa's afternoons are 1 to 4 °C cooler than Waingapu's, and its nights drop below 19 °C in July and August, against about 22 °C on the coast. From June to November it also gets more rain and more rain days than Waingapu. Bring a light layer if you stay overnight.</p>
<h2>Between east and west</h2>
<p>Lewa is a good place to decide how to split your time. East of here are the savanna, the royal villages and the dry coasts; west are the rice fields, megaliths and the big villages of {GD('anakalang-guide', 'Anakalang')} and beyond. Our {GD('east-vs-west-sumba', 'East vs West Sumba')} comparison and the {GD('sumba-road-trip-west-to-east', 'west-to-east road trip')} help with that choice.</p>
{ROADNOTE}
""" + SRC(BPS_ST, WIKI_ST, OSMS,
 ("Open-Meteo historical weather API, ERA5 reanalysis 2015 to 2024 for Lewa (-9.70, 119.88) and Waingapu", "https://open-meteo.com/en/docs/historical-weather-api"))})
