# Sumba Secrets: 50 mejoras (7-dic-2026), estado

Lista original: la que se dio a Carlos el 7-dic a las 12:02 (no se pudo guardar en el Project de claude.ai porque está lleno).
Leyenda: ✅ hecho y publicado en este cambio · 🟡 parcial · ⏳ pendiente (motivo) · (C) necesita a Carlos o al equipo.

## Fallos
1. ✅ /guides/ ya no comparte la foto del terremoto de The Sumba Times: imagen por defecto propia (og/home.jpg).
2. ✅ /guides/ con datos estructurados CollectionPage + ItemList.
3. ✅ /guides/ ligera: destacadas + 6 por tema + "ver todas" plegable, buscador por texto.
4. ✅ Ninguna página toma ya la imagen de The Sumba Times por defecto.

## Pasola 2027
5. 🟡 Vigilancia diaria del anuncio oficial: tarea programada creada (ver abajo). Solo publica con fuente oficial y URL.
6. ✅ Datos Event automáticos: en cuanto `pasola.py` tenga fechas, salen en la portada, en las guías de Pasola y en el lugar Pasola Wanokaka.
7. ✅ Banda de Pasola en la portada de diciembre a marzo, 12 idiomas, diseño ikat (índigo, rojo morinda, marfil, oro).
8. ✅ Guía "How to watch the Pasola without a tour" (EN + indonesio nativo), campos, distancias reales por carretera, horario, seguridad.
9. ✅ Lista de aviso "pasola27" (formulario en la banda y en las páginas de Pasola).
10. ✅ Guía de Nyale (EN + indonesio nativo).

## Contenido
11. ✅ Meses con año automático en el título (enero-marzo 2027), caja de Pasola en enero-marzo, sección de temporada de lluvias nov-abr.
12. ✅ Guía "Christmas and New Year in Sumba" (EN + indonesio nativo), con datos de religión de Dukcapil/Databoks.
13. ✅ Páginas de ciudad ampliadas: cajeros, gasolineras, hospitales (OpenStreetMap), qué se alcanza en coche, guías de la ciudad.
14. ✅ "Wisata gratis dan murah di Sumba" e "Itinerary Sumba 1 hari" en indonesio nativo.
15. ⏳ Mercados por día de la semana: no hay fuente fiable de los días; queda para el equipo (formulario /id/report/).
16. ✅ Ya existía: food-in-sumba.
17. ⏳ Surf para principiantes: sin datos verificados de escuelas o spots aptos; mejor no publicar algo flojo.
18. ✅ Ya existía: snorkeling-diving-sumba.
19. ✅ Ya existía: rainy-day-sumba (ahora enlazada desde los meses de lluvia).
20. ✅ Guía "Salura Island" (Salura, Mangkudu, Kotak), EN + indonesio nativo.

## Indonesio
21. ✅ Bloque nativo "Tiket masuk, rute dan tips" en 20 fichas de lugar, con título y descripción propios para Google Indonesia y tarifas solo con fuente y fecha.
22. ✅ Pantai terbaik, Air terjun, Kampung adat: versión indonesia nativa.
23. ✅ "Biaya liburan ke Sumba dari Bali dan Surabaya".
24. ✅ "Oleh-oleh khas Sumba".

## Mapa y herramientas
25. ✅ Comparador /compare/.
26. ✅ Guardados: imprimir o guardar como PDF.
27. ✅ Distancias reales por carretera (OpenStreetMap) en Guardados, comparador, mapas de ruta y ahora en la tabla "Cómo llegar" de los 41 lugares, en sus FAQ y en las ciudades.
28. ✅ Filtro "Sunset" en el mapa.
29. ✅ Recuerda filtro del mapa e idioma elegido.
30. ✅ Widget de tiempo incrustable /embed/weather.

## SEO técnico
31. ✅ Revisado (7-dic): 13 páginas indexadas; 118 mil "rastreadas sin indexar" y 2.390 404 son en gran parte URLs basura del antiguo dueño del dominio (/view/..., /webapp/...), que ya responden 410. Hace falta tiempo y enlaces de calidad.
32. ✅ Bing: 31 URL nuevas enviadas. Search Console: indexación pedida para las URL clave (Pasola sin tour, Pasola 2027, biaya, tempat wisata, Weekuri id, etc.).
33. ⏳ Seguimiento de 50 búsquedas: sin API de pago (no autorizada). Alternativa: rendimiento de Search Console desde su Chrome.
34. ✅ Las fichas enlazan hasta 10 guías relacionadas, la propia primero.
35. ✅ 189 imágenes para compartir nuevas (og_cards.py), mismo estilo que las existentes.
36. ✅ Títulos: corte limpio en el último límite de frase (nunca deja paréntesis abiertos ni "and" colgando); título de Pasola 2027 acortado.
37. ✅ El año de los títulos cambia solo con la fecha de Indonesia (WITA).
38. ✅ Contador propio sin cookies ni IP (/api/stats, con clave).

## Confianza y enlaces
39. ⏳ (C) Fotos propias del equipo.
40. ⏳ (C) Página de autor con fotos reales.
41. ⏳ (C) Enviar borradores a Dinas Pariwisata y nota de prensa (borradores en Gmail desde el 25-nov, sin enviar).
42. ⏳ (C) Perfil de Google Business.
43. ⏳ Enlaces desde thesumbatimes.com, sumbahomes.com y ecobeachcity.com: otra sesión trabaja hoy en The Sumba Times; no se toca su código.
44. 🟡 Lista de 30 blogs para ofrecer el mapa: borradores en OUTREACH-30-blogs.md, nada enviado.
45. ⏳ (C) Fotos del equipo en Wikimedia Commons.

## Datos de campo
46-50. 🟡 (C) Herramienta lista: /id/report/ (GPS, tarifa, parking, servicios, carretera, hasta 3 fotos). Falta que el equipo la use; cada informe se revisa antes de cambiar una página.

## Archivos de este cambio
guides10.py (6 guías), id_native.py (5 guías en indonesio nativo), id_places.py (20 bloques de lugar), ui4.py + ui4_id.py (textos),
pasola.py (fechas oficiales, vacío hasta que se anuncien), road.py + road_cache.json (km reales por carretera), worker_x.js (código nuevo),
og_cards.py (imágenes para compartir).
