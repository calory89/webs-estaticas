import json, subprocess, sys
urls = [u.strip() for u in open('/home/claude/sn/rounds/urls_r%s.txt' % sys.argv[1]) if u.strip() and not u.strip().endswith('/404') and '.cartel' not in u]
key = '8b51d51e8ce66e1f7a2ce3f361da8e66'
for i in range(0, len(urls), 9000):
    open('/tmp/claude-0/inb.json', 'w').write(json.dumps({'host': 'supportnear.com', 'key': key, 'keyLocation': 'https://supportnear.com/%s.txt' % key, 'urlList': urls[i:i + 9000]}))
    r = subprocess.run(['curl', '-s', '-o', '/dev/null', '-w', '%{http_code}', '-X', 'POST', 'https://api.indexnow.org/IndexNow', '-H', 'Content-Type: application/json; charset=utf-8', '--data-binary', '@/tmp/claude-0/inb.json'], capture_output=True, text=True)
    print('IndexNow', r.stdout, len(urls[i:i + 9000]))
