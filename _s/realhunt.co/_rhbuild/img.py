# Build step for the realhunt-img Pages project (root _s/realhunt.co, output folder _img), run from that folder:
#   python3 _rhbuild/img.py
# It publishes only the home photos (finds/) and their thumbnails (t/, with t/index.txt). The pages of realhunt.co are
# published by the project realhunt-media, which leaves these files out (see assets.py) and whose worker asks this
# project for them. Two projects because Cloudflare Pages takes 20,000 files per deploy (28-nov-2026).
# 18 Dec 2026: this project is full (19,650 of 20,000 files). The copies listed in _rhbuild/here.txt (one path a line,
# like t/sb/name-0.webp; written by scripts/make_thumbs.py of the source repository) are NOT published here: they stay
# in realhunt-media, which has room for thousands of files and whose worker looks in its own files first for /t/...
# The addresses do not change and t/index.txt still lists every copy. Without that file everything works as before.
import os, shutil, sys
OUT = '_img'; KEEP = ('.webp', '.jpg', '.jpeg', '.png', '.gif', '.avif', '.txt')
try:
    HERE = {l.strip() for l in open(os.path.join('_rhbuild', 'here.txt'), encoding='utf-8') if l.strip().startswith('t/') and not l.strip().endswith('.txt')}
except OSError:
    HERE = set()
n = 0; kept = 0
for d in ('t', 'finds'):
    for root, dirs, files in os.walk(d):
        for f in files:
            if not f.lower().endswith(KEEP): continue
            if os.path.join(root, f).replace(os.sep, '/') in HERE: kept += 1; continue
            dst = os.path.join(OUT, root, f)
            os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.move(os.path.join(root, f), dst); n += 1
with open(os.path.join(OUT, '_headers'), 'w') as fh:
    fh.write('/*\n  Cache-Control: public, max-age=86400, stale-while-revalidate=604800\n  Access-Control-Allow-Origin: *\n  X-Content-Type-Options: nosniff\n  X-Robots-Tag: noindex\n/t/index.txt\n  ! Cache-Control\n  Cache-Control: public, max-age=60\n')
print('rh-img:', n, 'photos and thumbnails;', kept, 'copies left to realhunt-media (_rhbuild/here.txt)')
if n < 1000 or not os.path.isfile(os.path.join(OUT, 't', 'index.txt')):
    print('rh-img: too few photos or no t/index.txt, stopping'); sys.exit(1)
if n > 19900:
    print('rh-img: over the 20,000-file limit of Cloudflare Pages, stopping'); sys.exit(1)
