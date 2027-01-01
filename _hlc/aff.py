#!/usr/bin/env python3
"""Saca los enlaces de afiliado de CJ del HTML plano para que los bots no los sigan (1-ene-2027).

CJ contaba 16.000 clics al mes y casi ninguna reserva: los bots leían el href y lo seguían.
  python3 _hlc/aff.py --hide    href="https://www.kqzyfj.com/click-X"  ->  href="#ir" data-aff="X"  (antes de publicar)
  python3 _hlc/aff.py --plain   lo contrario, exacto byte a byte       (antes de generar páginas o de check.py)
  python3 _hlc/aff.py --check   falla si alguna página publicada tiene el enlace a la vista o le falta el script
El script RUN va justo antes de </body>: devuelve el href en el navegador antes de que corra hlc.js (defer).
Los generadores y check.py trabajan SIEMPRE con el HTML en --plain; el robot (hlc-chollos.yml) lo hace solo."""
import os, re, sys, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://www.kqzyfj.com/click-'
RUN = ('<script>document.querySelectorAll("a[data-aff]").forEach(function(a){'
       'a.href="https://www.kq"+"zyfj.com/click-"+a.getAttribute("data-aff");a.removeAttribute("data-aff")})</script>')
A = re.compile(r'(<a\b[^>]*?\s)href="' + re.escape(BASE) + r'([^"]*)"')
B = re.compile(r'(<a\b[^>]*?\s)href="#ir" data-aff="([^"]*)"')

def hide(s):
    if RUN in s:
        s = plain(s)
    t, n = A.subn(r'\1href="#ir" data-aff="\2"', s)
    i = t.rfind('</body>')
    if not n or i < 0:
        return s
    return t[:i] + RUN + t[i:]

def plain(s):
    return B.sub(lambda m: f'{m[1]}href="{BASE}{m[2]}"', s.replace(RUN, ''))

def main(mode):
    os.chdir(ROOT)
    fs = [f for f in subprocess.run(['git', 'ls-files', '-co', '--exclude-standard', '-z'], capture_output=True).stdout.decode().split('\0') if f.endswith('.html') and os.path.exists(f)]
    n = bad = 0
    for f in fs:
        s = open(f, encoding='utf-8', errors='surrogateescape', newline='').read()
        if mode == '--check':
            if BASE in s or ('data-aff="' in s and RUN not in s):
                bad += 1
                if bad < 6: print('MAL', f)
            continue
        t = hide(s) if mode == '--hide' else plain(s)
        if mode == '--hide' and plain(t) != plain(s):
            sys.exit(f'no reversible: {f}')
        if t != s:
            n += 1
            open(f, 'w', encoding='utf-8', errors='surrogateescape', newline='').write(t)
    print({'modo': mode, 'html': len(fs), 'cambiadas': n, 'mal': bad})
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    if len(sys.argv) != 2 or sys.argv[1] not in ('--hide', '--plain', '--check'):
        sys.exit(__doc__)
    main(sys.argv[1])
