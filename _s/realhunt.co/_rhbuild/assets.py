# Build step for the realhunt-media Pages project (root _s/realhunt.co), run from that folder:
# copy into ./assets/ every shared /assets/ file the realhunt.co pages need (fixpoint over JS/CSS imports).
import os, re, shutil, sys
SRC = '../../assets'; OUT = 'assets'
have = set(os.listdir(SRC))
NAME = re.compile(r'[A-Za-z0-9_.~-]+\.(?:js|mjs|css|woff2?|ttf|otf|svg|png|jpe?g|webp|avif|gif|ico|json|wasm|mp4|webm)')
REF = re.compile(r'assets/([A-Za-z0-9_.~-]+)')
need = set(); missing = set()
for root, dirs, files in os.walk('.'):
    if root.startswith('./' + OUT) or root.startswith('./_rhbuild'): continue
    for f in files:
        if not f.endswith(('.html', '.js', '.json', '.webmanifest', '.css', '.xml')): continue
        t = open(os.path.join(root, f), encoding='utf-8', errors='ignore').read()
        for n in REF.findall(t):
            (need if n in have else missing).add(n)
queue = list(need)
while queue:
    n = queue.pop()
    if not n.endswith(('.js', '.mjs', '.css')): continue
    t = open(os.path.join(SRC, n), encoding='utf-8', errors='ignore').read()
    for m in set(NAME.findall(t)):
        if m in have and m not in need: need.add(m); queue.append(m)
if not any(n.startswith('index-') and n.endswith('.js') for n in need):
    print('rh-assets: no index bundle found, stopping'); sys.exit(1)
os.makedirs(OUT, exist_ok=True)
for n in need: shutil.copy2(os.path.join(SRC, n), os.path.join(OUT, n))
print('rh-assets: copied', len(need), 'files; referenced but not in assets/:', len(missing), sorted(missing)[:10])
# 28-nov-2026: home photos (finds/) and their thumbnails (t/) are published by the Pages project realhunt-img from
# this same folder (_rhbuild/img.py). This project stops uploading them, because Cloudflare Pages takes 20,000 files
# per deploy, and the worker (_worker.js, rh-img-host) asks realhunt-img for them under the same address.
# Only when that project answers: if it is not there, the photos stay in this deploy as before.
import urllib.request
try:
    ok = urllib.request.urlopen(urllib.request.Request('https://realhunt-img.pages.dev/t/index.txt', headers={'User-Agent': 'rh-build/1.0'}), timeout=20).status == 200
except Exception as e:
    ok = False; print('rh-assets: realhunt-img does not answer, photos stay in this deploy:', e)
# 18 Dec 2026: realhunt-img is full. The copies listed in _rhbuild/here.txt stay in THIS deploy (img.py skips them);
# the worker already looks here first for /t/... A listed file must be a small copy under t/, never the list itself.
try:
    here = {l.strip() for l in open(os.path.join('_rhbuild', 'here.txt'), encoding='utf-8') if l.strip().startswith('t/') and not l.strip().endswith('.txt')}
except OSError:
    here = set()
if ok:
    gone = 0; stay = 0
    for d in ('t', 'finds'):
        for root, dirs, files in os.walk(d):
            for f in files:
                if not f.lower().endswith(('.webp', '.jpg', '.jpeg', '.png', '.gif', '.avif', '.txt')): continue
                if os.path.join(root, f).replace(os.sep, '/') in here: stay += 1; continue
                os.remove(os.path.join(root, f)); gone += 1
    print('rh-assets: left', gone, 'photos and thumbnails to realhunt-img; kept', stay, 'copies here (_rhbuild/here.txt)')
    if stay > 9000:
        print('rh-assets: too many copies kept here, stopping'); sys.exit(1)
