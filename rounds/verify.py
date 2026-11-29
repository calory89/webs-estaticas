# uso: verify.py N -> compara en vivo byte a byte (sin el beacon de Cloudflare)
import json, urllib.request, concurrent.futures as cf, time, re, sys
N = sys.argv[1]
m = json.load(open('/home/claude/sn/rounds/pub%s/manifest.json' % N))['changed']
S = '/home/claude/sn/stage_r%s/_s/supportnear.com/' % N
def url(rel):
    p = rel[:-10] if rel.endswith('index.html') else rel[:-5] if rel.endswith('.html') else rel
    return 'https://supportnear.com/' + p + '?r=' + str(int(time.time()))
def chk(rel):
    want = open(S + rel, 'rb').read()
    for k in range(3):
        try:
            got = urllib.request.urlopen(urllib.request.Request(url(rel), headers={'User-Agent': 'https://supportnear.com/about', 'Accept-Encoding': 'identity'}), timeout=40).read()
            got = re.sub(rb'\s?<script type="module" src="https://static\.cloudflareinsights\.com/beacon[^>]*></script>', b'', got)
            if got == want: return rel, 'ok'
            if len(got) == len(want) + 1 and got.replace(b'\n', b'') == want.replace(b'\n', b''): return rel, 'ok'
            res = 'DIFF %d vs %d' % (len(got), len(want))
        except Exception as e: res = 'ERR ' + str(e)[:60]
        time.sleep(2)
    return rel, res
with cf.ThreadPoolExecutor(24) as ex: res = list(ex.map(chk, sorted(m)))
bad = [r for r in res if r[1] != 'ok']
print('ok', len(res) - len(bad), '/', len(res)); print(bad[:8])
