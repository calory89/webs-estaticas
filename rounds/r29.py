# R29: los enlaces de la atribucion del mapa (Leaflet, Esri, OSM) se distinguen del texto (axe link-in-text-block).
import sys, io, os
D = sys.argv[1]
OLD = '.leaflet-control-attribution a{color:#9ab!important}'
NEW = OLD + '.leaflet-control-attribution a{text-decoration:underline!important}'
for f in ('index.html', 'index.full.html'):
    p = os.path.join(D, f)
    if not os.path.exists(p): continue
    s = io.open(p, encoding='utf-8', newline='').read()
    if NEW in s: continue
    assert s.count(OLD) == 1, (f, s.count(OLD))
    io.open(p, 'w', encoding='utf-8', newline='').write(s.replace(OLD, NEW)); print('r29', f)
