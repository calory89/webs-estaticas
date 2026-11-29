import sys, json, os, re, glob, random
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; ROOT = sys.argv[2]; OUTF = sys.argv[3] if len(sys.argv) > 3 else 'audit.json'
AXE = open('/home/claude/sn/axe/node_modules/axe-core/axe.min.js').read()
random.seed(int(sys.argv[4]) if len(sys.argv) > 4 else 1)
blog = ['/blog/' + os.path.basename(f)[:-5] for f in glob.glob(ROOT + '/blog/*.html') if not f.endswith('index.html')]
cs = sorted(os.path.basename(f)[:-5] for f in glob.glob(ROOT + '/c/*.html') if '.cartel' not in f)
ss = sorted(os.path.basename(f)[:-5] for f in glob.glob(ROOT + '/s/*.html'))
pages = ['/', '/es/', '/uk/', '/ar/', '/country/france', '/blog/', '/c/', '/about', '/instalar', '/incrustar', '/prensa', '/huecos', '/impacto', '/cambios', '/datos/', '/country/espana', '/country/united-kingdom', '/t/madrid', '/c/madrid.cartel', '/no-existe-xyz'] + \
        random.sample(blog, min(25, len(blog))) + ['/c/' + x for x in random.sample(cs, 25)] + ['/s/' + x for x in random.sample(ss, 10)]
def exists(u):
    p = u.split('#')[0].split('?')[0]
    if not p or p == '/': return True
    fp = os.path.normpath(os.path.join(ROOT, p.lstrip('/')))
    return os.path.exists(fp) or os.path.exists(fp + '.html') or os.path.exists(os.path.join(fp, 'index.html'))
res = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for mobile in (False, True):
        ctx = b.new_context(bypass_csp=False, viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900}, color_scheme='dark' if mobile else 'light')
        ctx.route(re.compile(r'googletagmanager|clarity|google-analytics|cloudflareinsights|__sb|/stats/'), lambda r: r.abort())
        pg = ctx.new_page(); errs = []
        ctx2 = b.new_context(bypass_csp=True, viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900}, color_scheme='dark' if mobile else 'light')
        ctx2.route(re.compile(r'googletagmanager|clarity|google-analytics|cloudflareinsights|__sb|/stats/'), lambda r: r.abort())
        pg2 = ctx2.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror ' + str(e)[:120]))
        pg.on('console', lambda m: errs.append('console ' + m.text[:160]) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
        for u in pages:
            try: r = pg.goto(BASE + u, wait_until='load', timeout=30000)
            except Exception as e: res.append({'u': u, 'm': mobile, 'err': str(e)[:100]}); continue
            st = r.status if r else 0
            pg.wait_for_timeout(300)
            e0 = list(errs)
            try:
                pg2.goto(BASE + u, wait_until='load', timeout=30000); pg2.add_script_tag(content=AXE)
                v = pg2.evaluate("async () => { const r = await axe.run(document, {runOnly: ['wcag2a','wcag2aa','best-practice']}); return r.violations.filter(v=>v.id!=='region').map(v => [v.id, v.nodes.length, v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(' | ')]); }")
            except Exception as e: v = [] if ('context was destroyed' in str(e) or 'appendC' in str(e)) else [['axe-error', 0, str(e)[:80]]]
            sw = pg.evaluate('document.documentElement.scrollWidth > window.innerWidth + 1')
            links = pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'))")
            bad = []
            for h in links:
                if h.startswith(('http', 'mailto:', 'tel:', '#', 'javascript')): continue
                absu = pg.evaluate('(h)=>new URL(h, location.href).pathname', h)
                if not exists(absu): bad.append(absu)
            res.append({'u': u, 'm': mobile, 'st': st, 'axe': v, 'hscroll': sw, 'errs': e0[:4], 'broken': sorted(set(bad))[:8]})
            errs.clear()
        ctx.close(); ctx2.close()
    b.close()
json.dump(res, open(OUTF, 'w'), ensure_ascii=False, indent=0)
probs = [r for r in res if r.get('err') or (r.get('st') not in (200, 404)) or r.get('axe') or r.get('hscroll') or r.get('errs') or r.get('broken')]
print('paginas', len(res), 'con problemas', len(probs))
from collections import Counter
print('axe', Counter(a[0] for r in res for a in r.get('axe', [])).most_common(15))
print('broken', Counter(x for r in res for x in r.get('broken', [])).most_common(15))
print('errs', Counter(e[:90] for r in res for e in r.get('errs', [])).most_common(10))
print('hscroll', [r['u'] for r in res if r.get('hscroll')][:10])
print('status', [(r['u'], r.get('st')) for r in res if r.get('st') not in (200,)][:10])
