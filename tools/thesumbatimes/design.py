# -*- coding: utf-8 -*-
"""Design layer of 7 Dec 2026 (keeps the newspaper identity; no new colours or typefaces):
  - footer(...)   the footer as a colophon with four labelled columns instead of four rows of links
  - sticky(...)   slim bar with the nameplate, sections and search that appears on desktop once the masthead scrolls away
  - CSS           type refinements (balanced headlines, drop cap on the first paragraph of stories, tabular figures),
                  aligned listen/save buttons, anchor offset under the sticky bar, print rules for the new parts
build.py calls footer() and sticky(); wow.js toggles the bar."""
import re, html
def esc(s): return html.escape(str(s), quote=True)
T = {"en": {"sec": "Sections", "tools": "Tools and data", "paper": "About this paper", "top": "Back to top", "search": "Search"},
     "es": {"sec": "Secciones", "tools": "Herramientas y datos", "paper": "Sobre este periódico", "top": "Volver arriba", "search": "Buscar"},
     "id": {"sec": "Rubrik", "tools": "Alat dan data", "paper": "Tentang media ini", "top": "Kembali ke atas", "search": "Cari"}}
def _lis(links_html):
    return "".join(f"<li>{a}</li>" for a in re.findall(r"<a\b.*?</a>", links_html, re.S))
def footer(l, home, sections, guides_t, guides, tools, paper, legal):
    """sections / guides / tools / paper: strings of <a> elements; legal: HTML of the closing lines."""
    t = T[l]
    def col(cls, h, links, block=""):
        return '<nav class="ft-c ' + cls + '" aria-label="' + esc(h) + '"' + block + '><h2>' + esc(h) + '</h2><ul>' + _lis(links) + '</ul></nav>'
    cols = col("a", t["sec"], sections) + col("b", guides_t, guides, ' data-block="footguides"') + col("c", t["tools"], tools) + col("d", t["paper"], paper)
    return ('<footer class="ft"><div class="ft-top"><a class="ft-logo" href="' + home + '">The Sumba Times</a><a class="ft-up" href="#main">' + t["top"] + ' ↑</a></div>'
            '<div class="ft-cols">' + cols + '</div><p class="ft-legal">' + legal + '</p></footer>')
def sticky(l, home, sections):
    t = T[l]; nav = sections.replace("<a ", '<a tabindex="-1" ')
    return ('<div class="stk" id="stk" aria-hidden="true"><div class="stk-in"><a class="stk-logo" href="' + home + '" tabindex="-1">The Sumba Times</a><nav class="stk-n">' + nav + '</nav>'
            '<button type="button" class="stk-s" id="stks" tabindex="-1">' + t["search"] + ' <kbd>/</kbd></button></div></div>')
CSS = """
footer.ft{border-top:3px double var(--ink);margin-top:52px;padding:22px 0 44px;font:14px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:var(--muted)}
.ft-top{display:flex;justify-content:space-between;align-items:baseline;gap:16px;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:18px}
.ft-logo{font:700 30px/1 'Cormorant Garamond',Georgia,serif;color:var(--ink);text-decoration:none;letter-spacing:-.01em}.ft-up{font-size:13px;color:var(--muted);text-decoration:none;white-space:nowrap}.ft-up:hover{color:var(--ink)}
.ft-cols{display:grid;grid-template-columns:1fr 1.15fr 1.9fr 1.15fr;gap:8px 34px}
.ft-c h2{font:700 13px/1.3 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:var(--ink);margin:0 0 8px;padding-bottom:6px;border-bottom:1px solid var(--line)}
.ft-c ul{list-style:none;margin:0;padding:0}.ft-c.c ul{columns:2;column-gap:26px}.ft-c li{break-inside:avoid;margin:0}
.ft-c a{display:block;padding:4px 0;color:var(--ink);text-decoration:none;min-height:24px}.ft-c a:hover{text-decoration:underline;text-underline-offset:3px}
.ft-legal{border-top:1px solid var(--line);margin:22px 0 0;padding-top:14px;font-size:13px;line-height:1.6;max-width:82ch}.ft-legal a{color:inherit}
@media(max-width:900px){.ft-cols{grid-template-columns:1fr 1fr;gap:22px 26px}.ft-c.c,.ft-c.d{grid-column:1/-1}.ft-c.d ul{columns:2;column-gap:26px}}
@media(max-width:480px){.ft-logo{font-size:26px}.ft-c.c ul{columns:2;column-gap:18px}}
.stk{position:fixed;left:0;right:0;top:0;z-index:70;background:var(--bg);border-bottom:1px solid var(--line);transform:translateY(-105%);transition:transform .22s ease;box-shadow:0 6px 18px rgba(0,0,0,.06)}.stk.on{transform:none}
.stk-in{max-width:1180px;margin:0 auto;padding:0 20px;height:46px;display:flex;align-items:center;gap:22px;font:600 13.5px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
.stk-logo{font:700 22px/1 'Cormorant Garamond',Georgia,serif;color:var(--ink);text-decoration:none;white-space:nowrap}.stk-n{display:flex;gap:18px;overflow:hidden;white-space:nowrap;flex:1;min-width:0}.stk-n a{color:var(--ink);text-decoration:none;line-height:46px}.stk-n a:hover{color:var(--red)}
.stk-s{font:600 13px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:18px;padding:6px 12px;cursor:pointer;white-space:nowrap}.stk-s kbd{font:600 11px ui-monospace,Menlo,monospace;border:1px solid var(--line);border-radius:4px;padding:0 5px;margin-left:6px;color:var(--muted)}
@media(max-width:700px){.stk{display:none}}@media print{.stk,.ft-cols,.ft-top{display:none!important}}
@media(prefers-reduced-motion:reduce){.stk{transition:none}}
main [id]{scroll-margin-top:62px}
h1,h2,h3,.dek{text-wrap:balance}main p{text-wrap:pretty}time,.gtab,.cmp table,.tsum,.trl small{font-variant-numeric:tabular-nums}
::selection{background:color-mix(in srgb,var(--accent) 32%,transparent)}
article.nar .body>p:first-child::first-letter{font:700 4.05em/.82 'Cormorant Garamond',Georgia,serif;float:left;padding:.06em .09em 0 0;color:var(--ink)}
.rtb{align-items:center}.rtb>*{margin-top:0!important;margin-bottom:0!important}.rtb .rt-listen{display:flex;gap:8px;align-items:center}.rtb .rt-listen[hidden]{display:none}
#rpl{top:auto!important;right:auto!important;left:14px;bottom:14px}
@media(max-width:700px){#rpl{bottom:calc(70px + env(safe-area-inset-bottom))}}
"""
