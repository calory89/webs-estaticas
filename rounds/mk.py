# uso: mk.py N -> rounds/pubN/{rN_XX.tgz, manifest.json, apply_rN.py} y urls_rN.txt
import json, os, sys, hashlib, tarfile, subprocess
N = sys.argv[1]; S = '/home/claude/sn/stage_r%s/_s/supportnear.com/' % N
ls = subprocess.run(['git', '-C', '/home/claude/sn/pub', 'ls-tree', '-r', 'HEAD', '_s/supportnear.com/'], capture_output=True, text=True).stdout
live = {}
for l in ls.splitlines():
    meta, path = l.split('\t', 1); live[path[len('_s/supportnear.com/'):]] = meta.split()[2]
def blob(b): return hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest()
changed = {}; sizes = {}
for root, _, files in os.walk(S):
    for f in files:
        p = os.path.join(root, f); rel = os.path.relpath(p, S); b = open(p, 'rb').read(); s = blob(b)
        if live.get(rel) != s: changed[rel] = s; sizes[rel] = len(b)
gone = [r for r in live if not os.path.exists(S + r)]
print('cambiados', len(changed), 'nuevos', sum(1 for r in changed if r not in live), 'desaparecidos (no se borran)', len(gone), 'total', len(set(live) | set(changed)))
out = '/home/claude/sn/rounds/pub%s' % N; os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
rels = sorted(changed); chunks = []; cur = []; cb = 0
for r in rels:
    if cur and cb + sizes[r] > 60_000_000: chunks.append(cur); cur = []; cb = 0
    cur.append(r); cb += sizes[r]
if cur: chunks.append(cur)
meta = []
for i, ch in enumerate(chunks):
    name = 'r%s_%02d.tgz' % (N, i)
    with tarfile.open(os.path.join(out, name), 'w:gz', compresslevel=9) as t:
        for r in ch: t.add(S + r, arcname=r)
    meta.append({'name': name, 'sha256': hashlib.sha256(open(os.path.join(out, name), 'rb').read()).hexdigest(), 'n': len(ch), 'bytes': os.path.getsize(os.path.join(out, name))})
json.dump({'changed': changed, 'chunks': meta}, open(os.path.join(out, 'manifest.json'), 'w'))
msha = hashlib.sha256(open(os.path.join(out, 'manifest.json'), 'rb').read()).hexdigest()
ap = open('/home/claude/sn/r27/pub/apply_r27.py').read().replace('/r27/', '/r%s/' % N).replace('R27 (blog)', 'R%s' % N).replace('R27 aplicada', 'R%s aplicada' % N)
import re
ap = re.sub(r"MSHA = '[0-9a-f]+'", "MSHA = '%s'" % msha, ap)
open(os.path.join(out, 'apply_r%s.py' % N), 'w').write(ap)
urls = []
for r in rels:
    if r.endswith('.html'):
        p = r[:-10] if r.endswith('index.html') else r[:-5]; urls.append('https://supportnear.com/' + p)
open('/home/claude/sn/rounds/urls_r%s.txt' % N, 'w').write('\n'.join(urls) + '\n')
print(meta); print('manifest_sha256', msha)
