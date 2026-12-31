# -*- coding: utf-8 -*-
"""R51 (31-dic-2026): arreglos sobre TODO el sitio publicado. Idempotente. Uso: r51.py <carpeta del sitio>"""
import sys, os, re, io, glob, html as H, collections, csv
D = sys.argv[1].rstrip('/') + '/'; C = collections.Counter()
rd = lambda f: io.open(f, encoding='utf-8', newline='').read()
def wr(f, s): io.open(f, 'w', encoding='utf-8', newline='').write(s)
def one_tel(raw, old):
    """un solo numero marcable de un texto de OSM; '' si no lo hay. Misma regla que telHref() de la app."""
    n = re.split(r'[;,/|\n]|\s(?:or|o|ou|und|oder|y|e)\s', raw.strip(), maxsplit=1, flags=re.I)[0]
    n = re.sub(r'([^a-z])(?:ext|x|poste|local|loc|int|durchwahl|telefaks|fax|#|\*)\.?:?\s*\d[\s\S]*$', r'\1', n, flags=re.I).strip()
    two = n.find('+', 1)
    if two > 4: n = n[:two]
    m = re.match(r'(\d{7,})\s*-\s*\d{7,}', n)
    if m: n = m[1]
    d = re.sub(r'(?!^)\+', '', re.sub(r'[^+\d]', '', n))
    if d.startswith('00'): d = '+' + d[2:]
    if re.match(r'\+1\d{11,}$', d): d = d[:12]
    if not d or len(d.lstrip('+')) > 15: return ''
    if d[0] != '+':                                  # el prefijo del pais lo puso el generador: se conserva
        full = re.sub(r'[^+\d]', '', raw); o = old.lstrip('+'); f = full.lstrip('0')
        if old.startswith('+') and f and o.endswith(f): d = '+' + o[:-len(f)] + d.lstrip('0')
    return d
def bad(t):
    k = re.sub(r'\D', '', t); return t.count('+') > 1 or len(k) > 13 or (t.startswith('+1') and len(k) > 11)
SHOWN = {}
def tels(s):
    pairs = re.findall(r'href="tel:([^"]+)"[^>]*>([^<]*\d[^<]*)</a>', s)
    for t, v in pairs: SHOWN.setdefault(t, H.unescape(v))
    def rep(m):
        t = m[2]
        if not bad(t) or t not in SHOWN: return m[0]
        v = SHOWN[t]; vd = re.sub(r'\D', '', v)
        if len(re.sub(r'\D', '', t)) <= 15 and not re.search(r'[;,/|#]|\bx|ext|loc|\+.*\+', v, re.I): return m[0]   # largo pero uno solo (Alemania)
        n = one_tel(v, t)
        if n == t: return m[0]
        C['telefonos'] += 1
        return m[1] + 'href="tel:%s"' % n + m[3] + m[4] + '</a>' if n else ('<span dir="ltr">' + m[4] + '</span>' if re.search(r'\d', m[4]) else '')
    return re.sub(r'(<a [^>]*?)href="tel:([^"]+)"([^>]*>)(.*?)</a>', rep, s, flags=re.S)
LG = re.compile(r'(?<![\d.,:#\w-])(20|۲۰)(?=(?: de)?[ \u00a0]?(?:languages\b|idiomas\b|langues\b|l[íi]nguas\b|l&iacute;nguas\b|limbi\b|język|язык|мов(?:ами|и)?\b|لغة|زبان|ቋንቋ|dilde\b|luqadood|làkk|种语言|ژبو|টি ভাষা))')
def langs(s):
    def rep(m): C['20->22 idiomas'] += 1; return '22' if m[1] == '20' else '۲۲'
    s = LG.sub(rep, s)
    return re.sub(r'\bbu?20(?= ቋንቋ)', lambda m: m[0], s).replace('በ20 ቋንቋ', 'በ22 ቋንቋ').replace('ብ20 ቋንቋ', 'ብ22 ቋንቋ').replace('بـ20 لغة', 'بـ22 لغة').replace('kan 20 na', 'kan 22 na').replace('Kan 20<', 'Kan 22<')
def heads(s):
    m = re.search(r'<title>([^<]*)</title>', s)
    if m:
        t = H.unescape(m[1])
        if len(t) > 60 and t.endswith(' · SupportNear'): s = s.replace(m[0], '<title>%s</title>' % m[1][:-len(' · SupportNear')], 1); C['titulos'] += 1
    m = re.search(r'<meta name="description" content="([^"]*)">', s)
    if m and len(H.unescape(m[1])) > 160:
        p = re.split(r'(?<=[.。۔؟!?])\s+', H.unescape(m[1]))
        while len(p) > 1 and len(' '.join(p)) > 160: p.pop()
        n = ' '.join(p)
        if n != H.unescape(m[1]): s = s.replace(m[0], '<meta name="description" content="%s">' % H.escape(n, quote=True), 1); C['descripciones'] += 1
    return s
OLDM, NEWM = 'rrppspain@gmail.com', 'hello@supportnear.com'
def main():
    fs = [p for p in glob.glob(D + '**/*.html', recursive=True) if not re.search(r'/(google\w+)\.html$', p)]
    for p in fs:
        for m in re.findall(r'href="tel:([^"]+)"[^>]*>([^<]*\d[^<]*)</a>', rd(p)): SHOWN.setdefault(m[0], H.unescape(m[1]))
    for p in fs:
        s = o = rd(p); r = p[len(D):]
        if 'http-equiv="refresh"' in s: continue
        s = langs(tels(s))
        if r != 'index.html': s = heads(s)
        if r in ('about.html', 'actualizar.html'): s = s.replace(OLDM, NEWM)
        if s != o: wr(p, s); C['ficheros'] += 1
    for r in ('manifest.webmanifest', 'blog/feed.xml', '.well-known/security.txt', 'llms.txt'):
        if os.path.exists(D + r):
            s = o = rd(D + r); s = langs(s).replace(OLDM, NEWM)
            s = s.replace('No account, no tracking, no cost.', 'No account, no ads, no cost. Visits are measured with Google Analytics and Microsoft Clarity, which in Europe only load with consent.')
            if s != o: wr(D + r, s); C[r] += 1
    p = D + 'emergency-numbers.csv'; s = rd(p)
    n = s.replace('Revisado a mano, sep 2026 (Wikipedia / fuentes oficiales)', 'Checked by hand, Sep 2026 (Wikipedia / official sources)').replace('Revisado a mano, sep 2026', 'Checked by hand, Sep 2026')
    if n != s: wr(p, n); C['csv'] += 1
    print(dict(C))
if __name__ == '__main__': main()
