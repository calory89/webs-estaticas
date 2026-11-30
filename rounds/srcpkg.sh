#!/bin/bash
# uso: srcpkg.sh N "nota DEPLOY" -> rounds/srcN/{src_rN.tgz, apply_src_rN.py}
N=$1; T=/tmp/claude-0/srcpush_r$N; rm -rf $T; mkdir -p $T/blog $T/rounds $T/qa_r18/live_fix
cp /home/claude/sn/blog/*.py $T/blog/; cp /home/claude/sn/rounds/*.py /home/claude/sn/rounds/*.sh /home/claude/sn/rounds/lastmod.json $T/rounds/
cp /home/claude/sn/src/qa_r18/live_fix/patch_live.py $T/qa_r18/live_fix/; cp /home/claude/sn/src/DEPLOY.md /home/claude/sn/src/index.template.html /home/claude/sn/src/city_pages.py /home/claude/sn/src/cc_h1_r42.py $T/
O=/home/claude/sn/rounds/src$N; rm -rf $O; mkdir -p $O; (cd $T && tar czf $O/src_r$N.tgz .)
SHA=$(sha256sum $O/src_r$N.tgz | cut -d' ' -f1)
cat > $O/apply_src_r$N.py <<PY
import sys, os, hashlib, tarfile, io, urllib.request
U = 'https://oykcsmextclpdnugixqz.supabase.co/storage/v1/object/public/sn-deploy-530bed35a65b9f45/r$N/src_r$N.tgz'
b = urllib.request.urlopen(U, timeout=120).read(); assert hashlib.sha256(b).hexdigest() == '$SHA', 'sha256'
root = os.path.abspath(sys.argv[1]); n = 0
with tarfile.open(fileobj=io.BytesIO(b), mode='r:gz') as t:
    for m in t.getmembers():
        if not m.isfile(): continue
        rel = os.path.normpath(m.name); assert not rel.startswith('..') and not os.path.isabs(rel), rel
        assert rel in ("DEPLOY.md", "index.template.html", "city_pages.py", "cc_h1_r42.py") or rel.split('/')[0] in ('blog', 'rounds', 'qa_r18'), rel
        p = os.path.join(root, rel); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(t.extractfile(m).read()); n += 1
print('src R$N escrito:', n)
PY
cp $O/* /home/claude/sn/rounds/pub$N/ 2>/dev/null; ls $O
