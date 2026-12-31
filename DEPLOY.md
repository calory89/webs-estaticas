# Cómo se publica SupportNear (desde el 27-oct-2026)

Raiola ya no existe para SupportNear y el servidor Netcup tampoco la sirve.
La web vive en **Cloudflare Pages**, proyecto `web-nomagua`, repo
`calory89/webs-estaticas`, rama **`pub/_wp`**, carpeta **`_s/supportnear.com/`**.
El `_worker.js` de esa rama enruta por dominio (comparte rama con nomagua,
persohna, libro.carlosdeory, etc.): **solo se toca `_s/supportnear.com/`**.

El código fuente está en la rama **`src/supportnear`** del mismo repo.

## Cambiar la app (código, textos, estilo) sin tocar los datos

```bash
python3 build_snapshot.py      # index.template.html + snapshot_live.json + d/ -> index.html, l/*.json
python3 tests/smoke.py http://127.0.0.1:8951/       # con `python3 serve.py` (puerto 8899) o similar
AXE_DIR=<carpeta con node_modules/axe-core> python3 tests/features.py http://127.0.0.1:8951/
```

`snapshot_live.json` se saca de la web publicada (`tools/snap.js index.html snapshot_live.json`)
y `d/` se copia de la web: así el build sale idéntico byte a byte en los datos.
`build.py` mete una **CSP** (Content-Security-Policy) con la huella sha256 de cada
`<script>` en línea: no añadir `onclick="..."` ni scripts de otros dominios sin
añadirlos a `_csp()` en `build.py`.

## Subir

No hay contraseñas ni FTP. Se usa el workflow `patch-pub` de `webs-estaticas`
(rama `main`, `workflow_dispatch`):

1. Empaquetar los ficheros cambiados como `_s/supportnear.com/...` en un `.tgz`.
2. Ponerlo en una URL pública temporal (se usó un bucket temporal de Supabase
   `sn-deploy-<aleatorio>` en el proyecto `oykcsmextclpdnugixqz`, borrado después).
3. Lanzar `patch-pub` con `branch=pub/_wp`, `script=<url de un .py>` que baja el
   `.tgz`, **comprueba el sha256** y solo escribe dentro de `_s/supportnear.com/`.
   Primero `dry_run=true` (dice cuántos ficheros tendrá el despliegue: límite de
   Cloudflare Pages 20.000; el 27-oct eran ~11.400).
4. Comprobar en vivo, fichero a fichero, que lo publicado es idéntico al local.
   Ojo: JSON/JS/XML se cachean 1 h en el borde de Cloudflare (también los 404):
   para comprobar, añadir `?cb=<aleatorio>`.

Después: `python3 indexnow.py --send`.

## Cosas que cambiaron con la mudanza a Cloudflare

- URLs limpias: `/c/madrid.html` responde 308 a `/c/madrid`; `/index.html` 301 a `/`.
  Los canonical, hreflang y el sitemap ya van sin `.html`.
- El contador anónimo ya no es PHP (`stats/s.php` no existe): la app llama a
  `/__sb/public/rest/v1/rpc/sn_tally` (el worker lo pasa a Supabase
  `oykcsmextclpdnugixqz`, tabla `public.sn_stats`, solo se puede sumar uno; la
  tabla no es legible desde fuera). La página pública es `/impacto`
  (`impacto.html` + `impacto.js`, función `sn_impact()`, sin `nofind` ni `city`).
- El service worker (`sn-v16`) guarda `./` y no `./index.html` (una respuesta
  redirigida no sirve para abrir la página sin red).

**Reglas que no se saltan.** Nada de contraseñas en formularios. Cada subida se
comprueba byte a byte contra el fichero local. Nunca Lovable.

## Ronda 18 (27-oct-2026)

- Mapa: `.clus` es `position:absolute` (con `relative` los grupos se pintaban
  desplazados y «caian al mar» al alejar); el grupo se coloca en el sitio real
  mas cercano al centro (medoide); no se repinta a mitad de una animacion de zoom.
  Prueba: `python3 tools/seatest.py <url>` (ningun icono a mas de 30 px de su punto).
- `qa_r18/`: informes de QA (mapa, lista, UI, web publicada) y lo que se arreglo.
- `qa_r18/live_fix/patch_live.py` se paso sobre `pub/_wp` (idempotente). Mete en
  `_worker.js/index.js` tres bloques que solo actuan para supportnear.com:
  www -> 301 al dominio sin www, cabeceras de cache y el fichero de Google.
  Los generadores (`city_pages.py`, `lang_pages.py`, `pages.py`...) ya producen lo mismo.
- Privacidad: los textos ya no dicen que la ubicacion «no sale del movil» (va a
  Overpass, Open-Meteo y al servidor de rutas). Ver `qa_r18/privacy_i18n.json`.
- `falta.html` (nota interna) ya no se publica: esta en `docs/internal/`.
- R18b: sin `maps.mail.ru` entre los servidores Overpass; un `?city=` que no
  existe ya no abre otra ciudad (deja el nombre en el buscador). `indexnow.py`
  envia en tandas de 1.000 (con 7.000 de golpe IndexNow responde 403) y
  `urls_all.txt` sale del sitemap publicado (URLs sin `.html`).

## Ronda 19 (27-oct-2026)
- `faq.a8` dice la verdad (lo paga Carlos de Ory de su bolsillo; sin
  subvenciones ni patrocinadores), igual que `/about`, en los 20 idiomas.
- `/prensa`, `/incrustar` e `/instalar` en los 20 idiomas (`i18n_pages.py`,
  bloques «Ronda 19»); `pages.py` declara el idioma real (wo/bm ya no son fr) y
  el pastun va de derecha a izquierda.
- Tiendas solidarias: la etiqueta dice que venden barato y no son gratis. Quitarlas
  del mapa (17.835 sitios) es decision de Carlos (`build.py` ya las quita al rehacer los datos).
- `notHelp()` en la app quita lo que no es ayuda y sigue en los datos publicados
  (comedor historico, sindicatos, fraternidad, piscinas puestas como duchas).
- Teselas: si una tesela de Esri tarda mucho con la red bien, se pide a OSM.
- Movil apaisado: el sitio elegido se centra en la parte del mapa que se ve.
- Cloudflare: Email Address Obfuscation desactivado en la zona. HSTS
  includeSubDomains NO: ftp/imap/mail/pop/smtp siguen apuntando al servidor viejo
  sin HTTPS valido.

## Refresco de datos de OpenStreetMap (28-oct-2026)

Overpass no sirve para el mundo entero (el 27-oct fallaban 9 de cada 10 consultas).
Se hace con los extractos de Geofabrik y osmium, en GitHub Actions:

1. `refresh/regions.json`: 149 extractos (continentes pequeños enteros; Europa, Asia y
   Norteamérica país a país o estado a estado). Ninguno pasa de 7,5 GB: el disco de un
   runner tiene ~14 GB (por continentes, los jobs murieron sin disco).
2. 8 trabajadores en paralelo: `patch-pub` con `branch=src/supportnear` y un script que
   llama a `refresh/from_pbf_parts.py` con `JOB=k/8 NO_ASSEMBLE=1`. Cada extracto se
   guarda en `raw/parts/<region>.jsonl.gz` y se sube al acabarlo; el log de cada
   trabajador queda en `raw/parts/_log_kde8.txt`. ~45 min en total.
3. Juntar: `python3 refresh/from_pbf_parts.py .` (sin JOB) -> `raw/{nat,cities,planet}.jsonl.gz`.
4. **Capa keep** (imprescindible): `python3 refresh/keep_layer.py . <snapshot de lo publicado>
   [relaciones_overpass.json]` -> `raw/keep.jsonl.gz`. Sin ella se perdían ~25.000 sitios
   que siguen en OSM (los datos publicados vienen de varias descargas con radios más
   amplios). Las relaciones que osmium no sabe dibujar (multipolígonos rotos en el borde
   de un extracto, `type=site`) se bajan aparte de Overpass por id (`rel(id:...);out center tags meta;`).
5. `tools/rebuild_osm.sh` (to_build_inputs + build + páginas) y
   `tools/compare_data.py <publicado> <nuevo>`: no se publica si un país pierde >10 % o
   una ciudad >25 % sin explicación.
6. `qa/live_fix/patch_live.py` sobre el árbol generado: debe cambiar 0 ficheros en la
   segunda pasada.

`robots.txt` ya no lo escribe `city_pages.py` si existe (tiene la sección de
asistentes de IA). `llms.txt` lleva la cifra de sitios a mano.

### Publicar sin GitHub Actions
El 28-oct Actions dejó de arrancar jobs («recent account payments have failed or your
spending limit needs to be increased»). Se publicó con la API de Git (Composio):
`create tree` en tandas de 200 ficheros con `content` y `base_tree` encadenado (más de
~3 MB por llamada da 413), borrados con `sha: null`, comprobación de que cada blob tiene
el sha1 esperado y que no cambia nada fuera de `_s/supportnear.com/`, `create commit`
con el padre actual y `update ref` sin force. Cloudflare Pages despliega solo (~2 min).

## Ronda 20 (28-oct-2026)
- **Tiendas solidarias fuera** (`shop=charity` sin `social_facility`): en `build.py` y en el
  clasificador del cliente; ya no se piden a Overpass. 159.430 sitios. Las 147 páginas
  `c/<ciudad>-clothes` que solo tenían tiendas se cambiaron por una redirección (meta refresh,
  noindex, canonical) a la página de la ciudad.
- **GA4 (G-FJKJE77K4V) + Microsoft Clarity (z4eqcmaic7)**: `analytics_snip.py`, un `<script>`
  en línea en el `<head>` de cada página (lo meten `build.py`, `seo_common.set_csp` y
  `patch_live.set_csp`; 404/impacto/actualizar llevan copia). Lleva el id de GA y
  `clarity.ms/tag`, así el worker `analytics-all` de Cloudflare no mete el suyo.
  No carga con DNT/GPC, en `?embed=1`, con «ahorro de datos» o en 2G, y espera 1,5 s tras
  `load`. GA4 con su cookie `_ga` (sin ella no da datos), sin señales de Google ni anuncios
  y sin el `#fragmento` de la URL. Clarity sin cookies propias (consentv2) y todo el texto
  enmascarado (`data-clarity-mask`). La CSP permite googletagmanager, *.google-analytics,
  *.analytics.google, *.clarity.ms y c.bing.com.
- **Textos de privacidad veraces en 20 idiomas** (ya no dicen «sin rastreo» ni «sin
  cookies»): `wel.trust`, `hero.m2`, `foot.tag`, `share.text`, `priv.2`, `orgs.b3p`,
  `cat.clothes.d`; en las páginas de información `p.t50`, `p.t200`, `v4`; /about.
  `qa_r18/patch_r20_text.py` + `patch_r20b_cookies.py`.
- **Accesibilidad**: las etiquetas para lector de pantalla (cerrar, buscar, zoom, lista...)
  salen en el idioma elegido (claves `a11y.*`, `qa_r18/patch_r20_a11y.py`).
- En móvil la atribución del mapa ya no ocupa dos líneas (sin el prefijo de Leaflet).
- Imágenes sociales nuevas (cifra nueva, sin la pastilla de Ropa): `social/make_social.py`
  con `SN_BASE=http://127.0.0.1:8952/` para fotografiar el mapa desde el build local.

## Ronda 21 (29-oct-2026)
- **Aviso de cookies** (en `analytics_snip.py`, mismo `<script>` de medición): en Europa (zona
  horaria Europe/*, Canarias, Azores, Madeira, Islandia, Feroe o desconocida) GA4 no se carga
  hasta «Aceptar»; con «Rechazar» nunca, y se borran las cookies `_ga` si se retira el permiso.
  Fuera de Europa se carga sin preguntar. Elección en localStorage `sn.ck`. Clarity va siempre
  sin cookies propias y con el texto oculto. El aviso va por debajo de los cuadros de la app
  (z-index 1900) salvo cuando se abre desde «Configurar cookies» (2600). Textos en 20 idiomas.
  Botón «Configurar cookies»: cualquier elemento `data-sn-cookies` (en /about y en «Lo que
  sabemos de ti»).
- **Cabeceras de seguridad** en el worker de `pub/_wp` (`snFinish`, solo supportnear.com, HTML):
  `X-Frame-Options: SAMEORIGIN` y `Content-Security-Policy: frame-ancestors 'self'` salvo con
  `?embed=1` (el mapa incrustable), y `Permissions-Policy` (ubicación y micro solo la propia web).
  Copia del worker en `worker/pub_wp_worker_index.js`.

## Ronda 22 (11-nov-2026): velocidad

Pedido de Carlos: «revisa fallos que haya, hazla mucho mas rapida, hazla mas usable».

**Que cambio en como se construye y se sube**
- `build.py` parte la portada: Leaflet y la app salen a `a/leaflet-<huella>.js` y `a/app-<huella>.js`
  (`<script defer>` + `<link rel="preload">`). `index.html` pasa de 709 KB a 135 KB. `NO_SPLIT=1` lo deja como antes.
  `index.full.html` sigue llevando todo dentro (lo leen pages.py, city_pages.py…).
- `SN_BUILT=AAAA-MM-DD python3 build.py` cuando se reconstruye sin datos nuevos: la fecha que ensena la app es la de los datos.
- `sw.js` lleva `BUILD` (huella de `index.html`) y `SHELL` (los dos ficheros de `a/`). **Despues de `patch_live.py`
  hay que pasar `python3 tools/finish_sw.py <carpeta que se sube>`**: si la portada cambia y `sw.js` no, quien ya tiene
  la app no recibe la portada nueva (el service worker la sirve desde el movil).
- Al subir, **no borrar los `a/*.js` de la publicacion anterior** hasta la siguiente: una pagina abierta a medias los puede pedir.
- El worker (`worker/pub_wp_worker_index.js`) da cache de un ano a `/a/<nombre>-<huella>.js` y a `/tw/*.json?v=`.
- `tw/<letra>.json`: los pueblos de `towns.json` partidos por la primera letra (lo hace `build.py`). `towns.json` se conserva.
- `analytics_snip.py`: `snip(lang)`; la app lleva los 20 idiomas del aviso, las paginas sueltas el suyo + ingles.
  `add(html)` cambia el script de rondas anteriores por el de ahora y su huella en la CSP. `patch_live.py` lo importa
  (copia en `qa_r18/live_fix/analytics_snip.py`: mantener las dos iguales).
- **Ojo con el worker `analytics-all`** (el que mete GA/Clarity en las webs que no lo llevan): mira el texto de los
  `<script>` por trozos de ~3 KB. Si «clarity.ms/tag» cae en el corte no lo ve y mete su propio Clarity (la CSP lo
  bloquea, pero ensucia la consola y la comprobacion byte a byte). Por eso el script lleva la marca tres veces
  (principio, medio, final). Arreglarlo de raiz es cambiar ese worker (afecta a las 154 webs).
- Parches de la plantilla, en orden: `qa_r22/patch_r22a_speed.py` … `patch_r22g_polish.py` (ya aplicados en `index.template.html`).
- Pruebas nuevas: `python3 tests_r22/r22.py http://127.0.0.1:PUERTO/` (bienvenida desde el HTML, toques antes de tiempo,
  idioma, teselas, pueblos, cookies, sin red). Servidor local que imita a Cloudflare (brotli, URLs limpias, cabeceras):
  `python3 qa_r22/cfserve.py <carpeta> <puerto>`. Lighthouse: `qa_r22/lh.sh URL nombre`.
- Arbol que se sube: `qa_r22/stage_r22.py` (work_osm + lo que ya esta en vivo + patch_live x2 + finish_sw) y
  `qa_r22/mk_manifest.py` (que cambio respecto a lo publicado, en trozos .tgz).

**Publicado:** `pub/_wp` 37207f7 (R22) y 604f637 (R22b, la marca triple). 8.613 + 8.560 ficheros.


## Ronda 23 (14-nov-2026): fallos

Pedido de Carlos: «arregla fallos que veas en SupportNear» (y una lista de 100 mejoras por prioridad, en el doc
«SupportNear: 100 mejoras por prioridad» de Claude Docs).

**Arreglado** (`qa_r23/patch_r23a_app.py` + cambios a mano en `seo_common.py`, `page.css.txt`, `city_pages.py`):
- Mapa: `S.viewWait` + `firstView()`: no se piden teselas hasta la primera vista de verdad. Con `?city=` o `#p=`
  se sueltan al terminar el salto (`moveend`) o a los 1,5 s. `showTiles()` y `setLite()` respetan `S.viewWait`.
- `ohHuman()`: el texto entre comillas se guarda aparte y vuelve tal cual; la palabra suelta «open» se quita.
- `shutForGood()` en `addPlaces()`: fuera los sitios con horario «closed»/«off» sin ninguna hora.
- `partners@supportnear.com` (no existe) -> `hello@supportnear.com` en los 20 idiomas.
- `page.css.txt`: en oscuro, `.btn--p` con letra `#04221B` (contraste 8,6; era 1,96).
- `seo_common.add_main()`: si la caja lleva `<header>`/`<footer>`, `<main>` va entre los dos.
- `/t/` con `<h1>`; `/huecos` sin cabecera de tabla vacia.

**Ojo al reconstruir:** `city_pages.py` pone a cada pagina la fecha de hoy si cambia su contenido (huella en
`pages_lastmod.json`), y un cambio de CSS cuenta. En la R23 se devolvieron a mano las fechas antiguas (la de los
datos) a las 5.941 paginas cuyo texto no cambio. `SN_BUILT` no afecta a `city_pages.py`.

**Publicado:** `pub/_wp` 6b4c1c4 (5.969 ficheros, todos bajo `_s/supportnear.com`). Comprobado byte a byte en vivo
(5.969/5.969). Pruebas en vivo sin fallos: smoke 27, features 42, R22 38, R23 41 (`tests_r23/r23.py`), CSP limpia.
Arbol: `qa_r23/stage_r23.py` (parte de `stage_r22`, que es lo publicado en la R22b) y `qa_r23/mk_manifest.py`.


## Ronda 24 (21-nov-2026): SEO (visitas desde Google)

Pedido de Carlos: «implementa todo para mejorar errores y mejoras» sobre el doc «SupportNear: 100 mejoras para
visitas orgánicas» (Claude Docs). Punto de partida en Search Console (26-oct a 19-nov): 1 clic, 764 impresiones,
posición media 45,9, 291 URL con impresiones de 7.006.

**Hecho** (`qa_r24/patch_r24_pages.py` sobre `city_pages.py`, idempotente, parte de `city_pages.pre_r24.py`):
- Una página por sitio con nombre: `/s/<nombre>-<n|w|r><id>` (comida, albergue, duchas, ropa, ayuda legal, con
  horario o teléfono, a 30 km de una ciudad). Fuera los nombres de 1-2 letras y los que se repiten 3+ veces en la
  misma ciudad (operadores: JCDecaux, «مركز ايواء»...). 2.529 páginas. Textos de la app (`l/<idioma>.json`:
  `ui.addr`, `ui.hours`, `ui.phone`, `hours.none`, `cta.open`, `ui.call`, `menu.who`).
- Las listas de ciudad y de necesidad (y su JSON-LD) enlazan a `/s/...` cuando existe (`purl()`).
- 136 páginas de país `/country/<slug>` (países con 2+ ciudades), enlazadas desde cada ciudad y desde `/c/`.
- «Ciudades cercanas» (6, a menos de 250 km) en cada página de ciudad.
- `/t/<ciudad>`: canónica a `/c/<ciudad>`, fuera del sitemap. Ciudades sin ningún sitio con nombre: `noindex,follow`.
- Comida, albergue y duchas: página propia con 2 con nombre y 3 en total (`has_need()`).
- 15 ciudades con el nombre en inglés en la URL (`NAME_FIRST`: Dublin, Cologne, Copenhagen, Gothenburg...);
  `r24_slug_moves.json` guarda viejo -> nuevo.
- Pie: fecha de los datos (`SN_BUILT`) + enlace a «Quién está detrás». Textos nuevos en `R24` (11 idiomas).
- `sitemap.xml` es un índice de `sitemap-main`, `-needs`, `-en`, `-places`.
- En el árbol publicado (no en el generador): las 147 páginas viejas de ropa y todas las de los slugs movidos son
  ahora una página mínima `noindex` con `refresh` a la nueva (`r24_stubs.json`; `qa_r24/stage_r24.py`).

**Límite:** Cloudflare Pages admite 20.000 ficheros por despliegue. `pub/_wp` queda en 14.645: caben unas 5.000
páginas más. Ampliar `/s/` por tandas y mirar antes cuánto indexa Google de `sitemap-places.xml`.

**Publicación nueva (más rápida que la API de árboles):** paquetes .tgz + `qa_r24/apply_r24.py` en el bucket
temporal; el workflow `patch-pub` de webs-estaticas (`branch=pub/_wp`, `script=<url de apply_r24.py>`, primero
`dry_run=true`) descarga, comprueba sha256 y el blob git de cada fichero, y solo escribe en `_s/supportnear.com/`.
Probado antes en local contra una copia de `stage_r23`.

**Publicado:** `pub/_wp` e338dbb (10.163 ficheros, solo `_s/supportnear.com`). Comprobado byte a byte en vivo
(10.163/10.163). Pruebas en vivo: smoke 0 fallos, R23 0 fallos, `tests_r24/axe_r24.py` 0 fallos (axe, escritorio y
móvil oscuro). IndexNow 8.641 URL (200). Sitemaps enviados a Search Console.


## Ronda 25 (21-nov-2026): más SEO

Pedido de Carlos: «continúa con todo». `qa_r25/patch_r25_pages.py` sobre `city_pages.py` (parte de `city_pages.pre_r25.py`):
- Inglés por país: «food banks» (o «food pantries» en US y CA) en vez de «free food places» (`CUR['cc']`, `TT`, `need_word`).
- Página de ciudad: frase con datos propios (sitios con nombre, con horario, con teléfono) y «Common questions» con
  los 3 sitios más cercanos de comida, albergue y duchas/aseos; lo mismo en JSON-LD `FAQPage`. Textos en `R25` (11 idiomas).
- Fuera de las páginas (no de la app) los hospitales y clínicas privados conocidos y los dentistas (`_PRIV`):
  traían búsquedas como «quironsalud pamplona». Dos páginas de salud bajaron de 3 sitios y son ahora stub a su ciudad.
- `max-image-preview:large` en todas las páginas indexables (`ROBOTS_IDX`).
- Datos abiertos: `/datos/` (página) y `/datos/<país>.csv` (136, ODbL, sitios a 10 km de sus ciudades), enlazados
  desde cada página de país. Ojo: la página va en `datos/index.html`; un `datos.html` junto a la carpeta `datos/`
  hace que `/datos` redirija a `/datos/` y dé 404.
- `llms.txt` (en `static_extra/`, se copia al árbol en `qa_r25/stage_r25.py`) con países, necesidades, sitios y datos.

**Publicado:** `pub/_wp` aae2c8b (8.893 ficheros, solo `_s/supportnear.com`), con `patch-pub` + `qa_r25/apply_r25.py`
(prueba en seco antes). Comprobado byte a byte en vivo 8.893/8.893; axe 0 fallos, smoke 0 fallos. `pub/_wp` en 14.782
ficheros (límite 20.000). IndexNow 8.638 URL.


## Ronda 26 (21-nov-2026): voluntariado y donaciones + contactos para enlaces

- `qa_r26/patch_r26_pages.py`: `/c/<ciudad>-volunteer` (128) donde hay página de comida: «voluntariado y donaciones de
  comida», con los mismos sitios (teléfono, horario) y un consejo (llamar antes). Enlace desde `/c/<ciudad>-food`.
  Textos `R26` (11 idiomas). Ojo: un `{...}` nuevo en su propia línea dentro del f-string cambia el HTML de todas
  las páginas (una línea vacía) y obliga a republicar miles: ponerlo pegado al bloque siguiente.
- `outreach/extract.py`: contactos públicos (email/web de OpenStreetMap, de `raw/*.jsonl.gz`) de las entidades que
  ya salen en SupportNear en España e Irlanda, con su ficha. Salida `contactos_es_ie.csv` (834, 392 con correo;
  no se guarda en el repositorio). Borradores de correo en el doc de Claude «SupportNear: correos a entidades y
  bibliotecas (borradores)». No se ha enviado nada.

**Publicado:** `pub/_wp` 14dae43 (257 ficheros), byte a byte 257/257, axe 0 fallos. `pub/_wp` en 14.910 ficheros.


## Ronda 27 (27-nov-2026): blog de guías (`/blog/`)

Pedido de Carlos: «implementa todas» (las 100 ideas del doc «SupportNear: 100 ideas de blog y contenido para atraer visitas»).

- `blog/`: generador aparte, no toca `city_pages.py`. Lee las páginas vivas de `/c/` (`parse_live.py` → `cities_live.json`:
  ciudades, país, idioma y sitios por necesidad con la cifra del `lede`), `helplines/social.json`, `emergency-numbers.csv`
  y el CSV abierto de España (`/datos/espana.csv`, para fuentes de agua).
- `core.py`: plantilla (mismo CSS, cabecera de medición y CSP que las páginas de ciudad), mini-markdown con bloques de
  datos `{{fn:args}}`. `articles.py`: registro, Article/Report + BreadcrumbList + FAQPage, índice, autor, RSS
  (`blog/feed.xml`), `sitemap-blog.xml`. `data_fns.py`: tablas por ciudad, teléfonos, fin de semana, informe.
- Contenido: `content_es1.py` (guías por necesidad), `content_es2.py` (ciudades y profesionales), `content_es3.py`
  (datos y temporada), `content_en.py`, `content_other.py` (fr, pt, de, uk, ru, ar, ur). 71 artículos.
  Los hreflang salen de grupos (unión de `alts`); el build falla si un grupo tiene dos del mismo idioma, si hay un slug
  repetido o un enlace interno roto.
- `link_pages.py`: añade una línea «Guías:» a 502 páginas de `/c/` (es de España, en de países anglófonos y .en de España,
  fr de Francia/Bélgica/Suiza/Luxemburgo) antes de «Cómo funciona» (o de los botones en `-volunteer`); `sitemap.xml`
  con `sitemap-blog.xml`; `llms.txt` con el blog.
- `orientador.js` (sin `onclick` en línea: la CSP lo bloquea), `sello.svg`, `informe-espana-2026.svg`.
- Construir: `cd blog && python3 parse_live.py && python3 build.py && python3 link_pages.py` → `/home/claude/sn/stage_blog`.
  Publicar: `qa_r27/mk.py` + `apply_r27.py` (patch-pub). Comprobar: `qa_r27/verify.py` (quita el beacon de Cloudflare
  Web Analytics que inyecta Cloudflare antes de comparar).

**Publicado:** `pub/_wp` bd49023 (582 ficheros, 78 nuevos), byte a byte 582/582. 14.988 ficheros en la rama.
IndexNow 575 URL; `sitemap-blog.xml` enviado a Search Console.

## Rondas 28-47 (29-nov-2026): «corrige fallos, mejora la web en 20 rondas, cada 30 minutos»

Flujo de cada ronda N (scripts en `rounds/`):
1. `git -C /home/claude/sn/pub fetch --depth 1 origin pub/_wp && git reset --hard FETCH_HEAD` (clon disperso de `_s/supportnear.com`).
2. `rounds/stage.sh N`: copia lo publicado, rehace el blog (`SN_OUT`), refresca las líneas «Guías:» (`SN_SRC`), aplica
   `rounds/rN.py` si existe y pasa `patch_live.py` dos veces (la segunda debe cambiar 0).
3. `rounds/audit.py URL RAIZ salida.json SEMILLA` contra `cfserve.py` del stage: axe (escritorio claro y móvil oscuro),
   errores de consola con la CSP real, enlaces internos rotos, scroll horizontal.
4. `rounds/mk.py N` (manifiesto contra el árbol git de lo publicado), `up.sh N`, patch-pub dry_run y real,
   `rm.sh N`, cerrar bucket, `verify.py N`, IndexNow.
5. Código: `srcpkg.sh N` + patch-pub sobre `src/supportnear`.

**R28:** «sin cookies» → «sin anuncios» en el texto «Cómo funciona» de 6.015 páginas (11 idiomas; regla `fix_r28` en
`patch_live.py` para que no vuelva). Filtro de `/c/` con letra legible en oscuro. Blog: tablas y bloques de código
desplazables con foco y nombre único; título «Free medical care…» sin «free clinics» (la regla m1 de `patch_live`
lo reescribía dentro del enlace). `link_pages.py` ahora sustituye la línea «Guías:» si ya existe.
Publicado `pub/_wp` 9b89834 (6.056 ficheros), 6.056/6.056 en vivo (c/index difiere en 1 byte por el beacon).

**R29:** atribución del mapa (Leaflet, Esri, OSM) subrayada en la portada (`rounds/r29.py` + `index.template.html`; `stage.sh`
pasa ahora `tools/finish_sw.py`). Blog: texto secundario (migas, fecha, fuentes, «Sigue leyendo») en `--ink-2` por contraste;
el bloque de código del kit de bibliotecas estaba en varias líneas y el mini-markdown lo partía (se tragaba el pie): ahora
una línea con `&#10;`. `audit.py` ignora los stubs de redirección. Publicado `pub/_wp` 1e22b64 (75 ficheros).

**R30:** `rounds/persist.py` (arreglos idempotentes que `stage.sh` pasa en cada ronda; incluye el de R29). Aseos y duchas cuyo
nombre en OSM es el operador (ayuntamiento, empresa, tienda: JCDecaux, City of Toronto, McDonald's…) se ven como
«tipo · operador» en las listas de `/c/`, `/t/`, `/s/` y en el título/h1 de su ficha (41 fichas, 497 entradas de lista);
el JSON-LD conserva el nombre de OSM. `stage.sh` ahora: persist → patch_live → `parse_live` sobre el stage (`SN_ROOT`) →
blog → enlaces → patch_live → persist → patch_live (0) → finish_sw. 404 con enlace a las guías (`PAGE_404` en
`patch_live.py`). Índice del blog con buscador (`blog/filtro.js`, sin acentos, oculta secciones vacías).

**R31:** Lighthouse en local (stage + cfserve): /c/, guía, ficha y página de necesidad 100/100/100/100; portada 79/100/96/100
(trabajo de la app en el hilo principal, ~610 ms de TBT; se deja para una ronda propia). Sitemaps: 8.839 URL, todas existen,
sin .html, sin noindex ni redirecciones, canónica igual. 0 enlaces internos rotos en 11.596 páginas. Search Console: la portada
y /c/dublin indexadas; /blog/ y /c/madrid «desconocidas» y varias guías «descubiertas, sin indexar» (Google aún indexa las
URL viejas con .html). Para que Google llegue al blog sin depender del sitemap: enlace «Guías · Guides» en el pie de la
bienvenida de la portada (`persist.py` + `index.template.html`, sw.js nuevo) y en `/c/`.

**R32:** fichas `/s/`: línea «Guías:» con la guía de su necesidad según idioma y país (2.074 fichas; es/en también enlazan
«cómo añadir o corregir»), en `persist.py` con la marca `class="note guia"`. Teléfonos de OSM que traían una URL dentro
(«https://…; +20 882…») se quedan solo con el número; enlaces cuyo texto es una URL larga se parten (desbordaban en móvil,
p. ej. /c/asyut-health en árabe). Blog: la plantilla de derivación empezaba por h3 (orden de títulos).

**R33:** páginas de idioma (`/es/`, `/en/`, `/fr/`, `/pt/`, `/uk/`, `/ru/`, `/ar/`, `/ur/`) con enlace a sus guías
(`GUIDES_LINK`/`guides_link` en `patch_live.py`, que es quien las genera). Páginas de país (España, Reino Unido, Irlanda,
EE. UU., Canadá, Australia, Nueva Zelanda, Francia, Bélgica, Portugal, Brasil, México, Argentina, Colombia) con línea
«Guías:» tras el lede (`persist.py`, solo si el idioma de la página coincide).

**R34:** portada evaluada (83 KB de CSS en línea y la app explican el TBT): no se toca para no arriesgar la app.
Textos sin espacios de 34+ caracteres (nombres compuestos, URLs, listas de teléfonos) en enlaces, h1, dd y direcciones
reciben `overflow-wrap:anywhere`; las listas de teléfonos «…;+…» llevan espacio tras «;» (385 páginas; regla en
`persist.py`, sustituye a la de R32). Mini-markdown del blog: los bloques HTML de varias líneas (pre, div, form, table…) se
copian enteros (la causa del fallo de R29). Contraste del gris `--ink-3`: 4,52 en claro y 6,09 en oscuro, pasa AA.

**R35:** Search Console (30-nov): los 6 sitemaps descargados sin errores (8.839 URL); guías «descubiertas, sin indexar»;
/c/madrid aún «desconocida»; las URL viejas `.html` dan 308 a la limpia (bien). Para que Google sepa qué ha cambiado:
`rounds/lastmod.py` (al final de `stage.sh`) mantiene `rounds/lastmod.json` (URL → fecha de su último cambio publicado,
reconstruido con los manifiestos de R27-R34) y pone esas fechas en los `<lastmod>` de los sitemaps y del índice.
JSON-LD revisado en todo el sitio: 10.124 bloques, 0 errores.
**R36:** carteles A4 (/c/<ciudad>.cartel): 100 de 1.235 salían en 2 hojas al imprimir (lista de 5 sitios con nombres largos). persist.py añade al `@media print` márgenes más compactos (solo impresión; pantalla igual) y city_pages.py lleva el mismo cambio. Comprobado imprimiendo los 1.235 a PDF con Playwright: todos en 1 hoja. Capturas móviles (portada claro/oscuro, /es/, /c/madrid oscuro, blog) sin fallos; auditoría semilla 36: 0 axe, 0 enlaces rotos, 0 scroll horizontal.
**R37:** listas de /c/ y /t/: el mismo sitio dos veces (mismo nombre y tipo a menos de 150 m: edificio y entrada, o duplicado en OSM) se queda una vez, también en el JSON-LD (posiciones renumeradas). 228 entradas en 220 páginas, casi todas hospitales. No se toca agua, aseos ni duchas (varios juntos de verdad) ni nombres que salen 3+ veces en la página (genéricos: «Consultorio Médico de la Familia»). persist.py; las fichas /s/ siguen. IndexNow ya no manda carteles (noindex). Auditoría semilla 37 limpia.
**R38:** páginas /c/<ciudad>-<necesidad> con menos de 5 sitios con nombre (duchas, albergue, comida, salud, servicios sociales): bloque «Si ninguno te queda cerca» (h2 id="si-no") con dónde más buscar, en es, en, fr, pt, ru, uk y ar. Textos en rounds/tips_r38.py; lo inserta persist.py antes de «Otra ayuda gratis en…». 377 páginas. Auditoría semilla 38 limpia.
**R39:** el consejo de R38 también en polaco, rumano, persa y urdu, y para «sitios donde estar» (warm) y «agua» (water) en 10 idiomas: 222 páginas más. Auditoría semilla 39: un button-name en /es/ (#nowBtn, #sosBtn1) que no se repite al volver a pasarlo 4 veces (carrera con la traducción de la app; no se toca).
**R40:** fichas /s/ revisadas con muestra. (1) En francés la web tutea; «Corrigez-le», «vérifiez avant d’y aller» y «Appelez ou écrivez» pasan a tú (persist.py y city_pages.py). (2) Horarios visibles: listas de días sin espacio («Tue,Fri», «сб,вс») → «Tue, Fri» y «PH» → festivos en el idioma de la página (en, es, fr, pt, pl, ru, uk, ro); no se toca el JSON-LD (openingHours de OSM). 1.240 páginas. Auditoría semilla 40 limpia.
**R41:** concordancia en la frase «De los N sitios con nombre, H tienen horario…» cuando H es 1 (y 0 en francés): «1 tiene», «1 lists», «1 indique», «1 tem», «1 are» (persist.py + sing_fix() en city_pages.py). «00:00+» (abierto desde las 00:00 sin hora de cierre) → «00:00–24:00» fuera del JSON-LD. 256 páginas. Auditoría semilla 41 limpia.
**R42:** páginas de país: el título/h1/JSON-LD usaba la plantilla de ciudad («Aide gratuite à Belgique», «Бесплатная помощь в городе Россия», «Darmowa pomoc w mieście Polska», «Ajuda gratuita em Brasil»). Ahora «en Belgique / au Sénégal / aux Comores», «в России», «в Україні», «w Polsce», «no Brasil». Tabla en cc_h1_r42.py (raíz y rounds/); persist.py la aplica y city_pages.py la usa al generar. 28 páginas. Auditoría semilla 42 limpia.
**R43:** muestra de páginas ru/uk/ar/fa/ur. (1) La web tutea en ruso y ucraniano y los consejos de R38 iban de usted: pasados a tú; persist.py ahora actualiza el bloque «si-no» si cambia el texto. (2) Coma latina entre cifras en textos árabes, persas y urdu → «، » (fuera de JSON-LD), 180 páginas. (3) El consejo de salud en inglés decía «free clinics» y la regla m1 de patch_live lo convertía en «clinics and hospitals»: reescrito sin esa expresión. Auditoría semilla 43 limpia.
**R44:** Search Console (30-nov 07:50): impresiones al alza (40/día el 16-nov → 144/día el 28-nov, posición media ~50, 6 clics en la quincena); guías, /c/ y /country/ siguen «descubiertas, sin indexar» (web nueva: Google aún no las ha rastreado); las variantes .html y .en indexadas antes hacen 308 a la limpia y tienen canonical, bien. Revisión de hreflang en 4.029 páginas: las 1.207 versiones de texto /t/ tenían canonical a /c/<ciudad> pero hreflang hacia sí mismas (señales contradictorias): fuera los hreflang de /t/ (regla m10b de patch_live.py; m10 ya no los añade y se guía por el JSON-LD «Text version»). Auditoría semilla 44 limpia.
**R45:** persa: la web usa sobre todo el registro formal («استفاده کنید», «تماس بگیرید»), pero algunas plantillas tuteaban («دنبال یک چیز بگرد», «نقشهٔ X را باز کن», «تا همه را ببینی و … بدانی», «از نقشه استفاده کن»), igual que los consejos de R38/R39. Todo a formal (persist.py; esas cadenas no están en los generadores actuales, vienen de parches antiguos). 108 páginas. Auditoría semilla 45 limpia.
**R46:** repaso final de todo el sitio (11.596 páginas): 0 enlaces internos rotos, 11.331 bloques JSON-LD sin errores, todas con título; Lighthouse 99-100 en las 4 categorías en ciudad, necesidad, ficha, país, guía y página en árabe. Títulos repetidos entre páginas indexables: 54 pares de fichas /s/ con el mismo nombre en la misma ciudad (sitios distintos) → 20 llevan ahora la calle en el título (las demás no tienen calle con número; se dejan); 4 páginas de país con el mismo título que su capital (Djibouti, Panamá, Argelia, Túnez) → «— todo el país». persist.py. Auditoría semilla 46 limpia.
**R48 (8-dic):** revisión tras 8 días: 3 auditorías (semillas 48-50, 480 páginas) sin fallos; Search Console: 6 sitemaps sin errores, 150-230 impresiones/día. Único error: la guía «Giving Tuesday, 1 December 2026» seguía en futuro; ahora «After Giving Tuesday 2026…» (pasado, próximo el 30-nov-2027, upd 2026-12-08), y su título se refresca en las 39 páginas /c/ que la enlazan. Los ayudantes del workbench se perdieron (sandbox nuevo): ahora hay copia en rounds/sn_helpers.py; se cargan escribiéndolos en /mnt/files/sn_helpers.py.
**R50 (10-dic):** «haz la web mejor y corrige errores». Search Console (10-nov a 9-dic): mucha búsqueda de direcciones concretas («calle richard wagner 15 zaragoza», «6 place henri frenay paris») → las fichas /s/ llevan la calle en el título («Alimaus (Nobistor 42) — Food bank · Hamburg»): 936 fichas (persist R50; solo si la calle tiene letras y número, sin horas, ≤40 caracteres; R46 ahora también exige letras y se quita un «(3400)» que había metido). Navidad: guía nueva «Free Christmas dinner and meals over the holidays» (en, pareja de comidas-solidarias-navidad) y las páginas de comida en inglés y español enlazan a la guía de Navidad (link_pages: quitar en enero). Auditoría semilla 53 limpia; Lighthouse 100 en la guía nueva.

## Ronda 51 (31-dic-2026): «corrige todo, implementa todo»
- **Mapa incrustable**: la zona de Cloudflare pone `X-Frame-Options: SAMEORIGIN` a todo, tambien a `?embed=1`. El worker manda ahi
  `Content-Security-Policy: frame-ancestors *`, que en los navegadores manda sobre la otra cabecera. No se toca la regla de la zona.
- **Aleman e italiano** (22 idiomas): `i18n_src/{de,it}.tsv` + `rounds/patch_r51_app.py` (ya aplicado a `index.template.html`).
  `rounds/deit.py` pasa las paginas de Alemania, Austria, Zurich e Italia (912) a su idioma y deja la inglesa en `<pagina>.en` (251).
  `/prensa`, `/incrustar` e `/instalar` siguen sin aleman ni italiano (salen en ingles).
- **Telefonos** (`telHref()` y `rounds/r51.py`): un solo numero, sin extension; antes se pegaban varios en un `tel:`.
- App: fuera la sanidad privada conocida y los dentistas (`PRIV_RE`, igual que `_PRIV`); lo de mas de 3 anos sin editar baja dentro de su
  franja de distancia y dice «llama antes» si tiene telefono. Hospitales, bibliotecas, aseos y fuentes no se penalizan.
- `rounds/r51.py` (idempotente, pasar en cada ronda despues de persist): titulos <=60 sin marca, descripciones <=160, 22 idiomas, contacto hello@.
- Montaje: `rounds/stage_r51.sh <src> <publicado> <salida>` + `rounds/sm_r51.py` (sitemaps). Se publico con `git push` directo a `pub/_wp`.
- /journal/ (Worker `journal`, repo claude-ops) pide permiso de cookies en esta web. El enlace del pie solo se ve si el RSS tiene articulos.
- **Pendiente**: refrescar datos de OSM (los publicados son del 28-oct). `tools/rebuild_osm.sh`, `tools/compare_data.py` y `tr/` no estan en el repo:
  sin ellos no se pueden rehacer las paginas de ciudad con datos nuevos.
