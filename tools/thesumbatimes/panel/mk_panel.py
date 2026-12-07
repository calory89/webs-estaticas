# Builds the newsroom dashboard file from the metrics job's 30-day export.
# Input:  metrics.json  (the ##JSON## line of claude-ops out/tst_metrics.txt)
# Output: tst-panel.json (one list of rows per table of the dashboard)
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "metrics.json")
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "tst-panel.json")
m = json.load(open(SRC, encoding="utf-8"))

AI = {"OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "ClaudeBot", "Claude-User",
      "Meta-ExternalAgent", "Amazonbot", "Bytespider"}
CH = {"direct": "Directo (sin referente)", "other-site": "Otros sitios web", "google": "Google",
      "campaign": "Enlaces con etiqueta (utm)", "social": "Redes sociales", "chatgpt": "ChatGPT (con referente)",
      "bing": "Bing", "other-search": "Otros buscadores"}
LANG = {"en": "Inglés", "es": "Español", "id": "Indonesio"}
CO = {"US": "Estados Unidos", "SG": "Singapur", "CN": "China", "BR": "Brasil", "GB": "Reino Unido", "BD": "Bangladés",
      "IN": "India", "ID": "Indonesia", "HK": "Hong Kong", "FR": "Francia", "DE": "Alemania", "AR": "Argentina",
      "PK": "Pakistán", "VN": "Vietnam", "MX": "México", "MA": "Marruecos", "ZA": "Sudáfrica", "ES": "España",
      "TN": "Túnez", "SA": "Arabia Saudí", "AE": "Emiratos Árabes Unidos", "IQ": "Irak", "TH": "Tailandia",
      "CO": "Colombia", "CA": "Canadá", "AU": "Australia", "NL": "Países Bajos", "IT": "Italia", "JP": "Japón",
      "MY": "Malasia", "PH": "Filipinas", "RU": "Rusia", "TR": "Turquía", "EG": "Egipto", "KR": "Corea del Sur"}
BL = {"footguides": "Guías del pie de página", "prevnext": "Anterior y siguiente", "faq": "Preguntas frecuentes",
      "related": "Relacionadas", "plancta": "Llamada a planificar el viaje", "helpful": "¿Te ha servido?",
      "mostread": "Más leídas", "latestnews": "Últimas noticias", "geo": "Caja de ubicación",
      "toolsline": "Línea de herramientas", "raintool": "Herramienta de lluvia", "nearby": "Cerca de aquí",
      "context": "Contexto de la noticia", "bottombar": "Barra inferior del móvil", "calc": "Calculadoras",
      "allguides": "Todas las guías", "newsarchive": "Archivo de noticias", "reltools": "Herramientas relacionadas",
      "nf-suggest": "Sugerencias en la página 404", "regency": "Caja de la regencia", "oldnews": "Noticias antiguas"}
PROBE = ("wp-", ".git", ".svn", ".hg", "xmlrpc", "laravel", "telescope", "Gemfile", "/api/v1", "__l2s", ".env", ".php")

gen_day = m["generated"][:10]
dias = []
for r in m["days"]:
    if not r["pv"] and not r["bots"]:
        continue  # before the counter started
    b = r.get("bots") or {}
    g = r.get("g") or {}
    l = r.get("l") or {}
    dias.append({"fecha": r["d"], "paginas": r["pv"], "en": l.get("en", 0), "es": l.get("es", 0), "id": l.get("id", 0),
                 "google": g.get("google", 0), "bots": sum(b.values()), "bots_ia": sum(v for k, v in b.items() if k in AI),
                 "busquedas": r.get("q", 0), "no_encontradas": r.get("nf", 0), "completo": 0 if r["d"] == gen_day else 1})

def top(pairs):
    return sorted(pairs, key=lambda kv: -kv[1])

canales = [{"clave": k, "canal": CH.get(k, k), "paginas": v} for k, v in top(m["channels"].items())]
idiomas = [{"clave": k, "idioma": LANG.get(k, k), "paginas": v} for k, v in top(m["lang"].items())]
paginas = [{"pagina": p, "vistas": v} for p, v in m["pages"]]
paises = [{"codigo": c, "pais": CO.get(c, c), "paginas": v} for c, v in m["countries"]]
referentes = [{"sitio": s, "visitas": v} for s, v in m["referrers"]]
etiquetas = [{"origen": s, "visitas": v} for s, v in m["utm"]]
rastreadores = [{"bot": k, "tipo": "Asistente de IA" if k in AI else "Buscador", "peticiones": v} for k, v in top(m["crawlers"].items())]
paginas_ia = [{"pagina": p, "lecturas": v} for p, v in m["ai_pages"]]
googlebot = [{"pagina": p, "lecturas": v} for p, v in m["googlebot_top"]]
bloques = [{"clave": k, "bloque": BL.get(k, k), "vistas": v, "clics": c, "ctr": round(100.0 * c / v, 1) if v else 0}
           for k, v, c in sorted(m["blocks"], key=lambda t: (-t[2], -t[1]))]
horas = [{"hora": "%02d" % h, "paginas": m["hours"].get(str((h - 8) % 24), 0)} for h in range(24)]  # UTC+8, Sumba time
busquedas = [{"consulta": q, "veces": v, "resultado": "Con resultados"} for q, v in m["queries"]] + \
            [{"consulta": q, "veces": v, "resultado": "Sin resultados"} for q, v in m["queries_none"]]
errores = [{"ruta": p, "veces": v, "tipo": "Sondeo automático" if any(x in p for x in PROBE) else "Enlace roto"}
           for p, v in m["notfound"]]
errores.sort(key=lambda r: (r["tipo"] != "Enlace roto", -r["veces"]))
nl = m["newsletter"]
boletin = [{"clave": "confirmados", "dato": "Suscriptores confirmados", "valor": nl.get("active_confirmed", 0)},
           {"clave": "pendientes", "dato": "Pendientes de confirmar su correo", "valor": nl.get("pending", 0)},
           {"clave": "bajas", "dato": "Bajas", "valor": nl.get("unsubscribed", 0)},
           {"clave": "altas7", "dato": "Altas en los últimos 7 días", "valor": nl.get("last7", 0)},
           {"clave": "envios7", "dato": "Correos enviados en los últimos 7 días", "valor": sum((nl.get("sends7") or {}).values())}]
for k, v in (nl.get("by_lang") or {}).items():
    boletin.append({"clave": "lang-" + k, "dato": "Confirmados en " + LANG.get(k, k).lower(), "valor": v})
cobertura = [{"clave": "googlebot", "dato": "Páginas distintas leídas por Googlebot", "valor": m["googlebot_pages"]},
             {"clave": "bingbot", "dato": "Páginas distintas leídas por Bingbot", "valor": m["bingbot_pages"]}]

out = {"generado": m["generated"], "dias": dias, "canales": canales, "idiomas": idiomas, "paginas": paginas,
       "paises": paises, "referentes": referentes, "etiquetas": etiquetas, "rastreadores": rastreadores,
       "paginas_ia": paginas_ia, "googlebot": googlebot, "bloques": bloques, "horas": horas, "busquedas": busquedas,
       "errores": errores, "boletin": boletin, "cobertura": cobertura,
       "meta": [{"label": "Origen", "value": "Contador propio de thesumbatimes.com (Cloudflare Worker), exportado por jobs/tst_metrics.py"},
                {"label": "Exportado", "value": m["generated"]},
                {"label": "mk_panel.py", "value": open(os.path.abspath(__file__), encoding="utf-8").read(), "type": "code", "lang": "python"}]}
json.dump(out, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(OUT, os.path.getsize(OUT), "bytes;", len(dias), "days;", sum(r["paginas"] for r in dias), "page views")
