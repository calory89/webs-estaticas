# uso: lastmod.py <carpeta del sitio>: fechas <lastmod> reales en los sitemaps (paginas cambiadas en cada ronda)
import json, os, re, sys, hashlib, subprocess, datetime, io
D = sys.argv[1]; LM = '/home/claude/sn/rounds/lastmod.json'
lm = json.load(open(LM)) if os.path.exists(LM) else {}
ls = subprocess.run(['git', '-C', '/home/claude/sn/pub', 'ls-tree', '-r', 'HEAD', '_s/supportnear.com/'], capture_output=True, text=True).stdout
live = {l.split('\t', 1)[1][len('_s/supportnear.com/'):]: l.split()[2] for l in ls.splitlines()}
def blob(b): return hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest()
today = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d'); n = 0
for root, _, fs in os.walk(D):
    for f in fs:
        if not f.endswith('.html'): continue
        p = os.path.join(root, f); rel = os.path.relpath(p, D)
        if live.get(rel) != blob(open(p, 'rb').read()):
            u = 'https://supportnear.com/' + (rel[:-10] if rel.endswith('index.html') else rel[:-5])
            if lm.get(u, '') < today: lm[u] = today; n += 1
json.dump(lm, open(LM, 'w'), indent=0)
ch = 0
for f in os.listdir(D):
    if not (f.startswith('sitemap') and f.endswith('.xml')) or f == 'sitemap.xml': continue
    p = os.path.join(D, f); s = io.open(p, encoding='utf-8', newline='').read()
    def rep(m):
        d = lm.get(m.group(1))
        return m.group(0) if not d or d <= m.group(2) else '<loc>%s</loc><lastmod>%s</lastmod>' % (m.group(1), d)
    s2 = re.sub(r'<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>', rep, s)
    if s2 != s:
        io.open(p, 'w', encoding='utf-8', newline='').write(s2); ch += 1
# el indice: lastmod del sitemap = la fecha mas reciente de sus URL
p = os.path.join(D, 'sitemap.xml'); s = io.open(p, encoding='utf-8', newline='').read()
def rep2(m):
    f = m.group(1).replace('https://supportnear.com/', ''); fp = os.path.join(D, f)
    if not os.path.exists(fp): return m.group(0)
    ds = re.findall(r'<lastmod>([^<]+)</lastmod>', io.open(fp, encoding='utf-8').read())
    d = max(ds) if ds else m.group(2)
    return '<loc>%s</loc><lastmod>%s</lastmod>' % (m.group(1), max(d, m.group(2)))
s2 = re.sub(r'<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>', rep2, s)
if s2 != s: io.open(p, 'w', encoding='utf-8', newline='').write(s2); ch += 1
print('lastmod: %d URL nuevas hoy, %d sitemaps tocados, %d URL con fecha' % (n, ch, len(lm)))
