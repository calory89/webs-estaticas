#!/usr/bin/env python3
"""Monetización ronda 4 (1-dic-2026): quita fechas ya pasadas de los enlaces de Booking y GetYourGuide (por CJ, URL
codificada) en las páginas ya publicadas. Con un checkin pasado Booking da error o vacía la búsqueda; sin fechas, las
pide. bk.with_dates ya no las pone al generar; esto arregla lo que quedó escrito (páginas que el workflow no rehace).
Uso: python3 _hlc/tools/strip_past_dates.py [--dry]   (desde la raíz de la rama)"""
import datetime
import os
import re
import sys

TODAY = datetime.date.today().isoformat()
D = r'(\d{4}-\d{2}-\d{2})'


def fix(t):
    n = 0

    def past(m):
        return m.group(1) <= TODAY

    def r1(m):  # ?checkin=X&checkout=Y&  ->  ?
        nonlocal n
        if not past(m):
            return m.group(0)
        n += 1
        return '%3F'

    def r2(m):  # &checkin=X&checkout=Y
        nonlocal n
        if not past(m):
            return m.group(0)
        n += 1
        return ''

    t = re.sub(r'%3Fcheckin%3D' + D + r'%26checkout%3D\d{4}-\d{2}-\d{2}%26', r1, t)
    t = re.sub(r'%26checkin%3D' + D + r'%26checkout%3D\d{4}-\d{2}-\d{2}', r2, t)
    t = re.sub(r'%26date_from%3D' + D + r'(?:%26date_to%3D\d{4}-\d{2}-\d{2})?', r2, t)
    return t, n


if __name__ == '__main__':
    dry = '--dry' in sys.argv
    files = links = 0
    for root, dirs, fs in os.walk('.'):
        dirs[:] = [d for d in dirs if not d.startswith('.') and d not in ('wp-content', '_hlc', 'node_modules')]
        for f in fs:
            if not f.endswith('.html'):
                continue
            p = os.path.join(root, f)
            t = open(p, encoding='utf-8', errors='surrogateescape').read()
            if 'checkin%3D' not in t and 'date_from%3D' not in t:
                continue
            t2, n = fix(t)
            if n:
                files += 1
                links += n
                if not dry:
                    open(p, 'w', encoding='utf-8', errors='surrogateescape').write(t2)
    print(f'{files} páginas, {links} enlaces sin fechas pasadas' + (' (prueba)' if dry else ''))
