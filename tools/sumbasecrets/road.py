# 7-dic-2026 · Real road distances (OpenStreetMap routing via OSRM) from every place to the four towns and two airports.
# Cached in road_cache.json so the build works offline; delete an entry to refetch it. The Worker turns km into time with its own 35 km/h rule.
import json, os, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); CACHE = os.path.join(HERE, "road_cache.json")

def road_table(places, targets):
    """places: [(slug, [lat, lon])], targets: [(key, [lat, lon])] -> {slug: {key: km}}"""
    try: cache = json.load(open(CACHE))
    except Exception: cache = {}
    sig = lambda ll: f"{ll[0]:.5f},{ll[1]:.5f}"
    tsig = "|".join(k + "@" + sig(ll) for k, ll in targets)
    need = [(s, ll) for s, ll in places if cache.get(s, {}).get("at") != sig(ll) or cache.get(s, {}).get("t") != tsig]
    if need and not os.environ.get("ROAD_SKIP"):
        allc = need + targets
        url = ("https://router.project-osrm.org/table/v1/driving/" + ";".join(f"{ll[1]},{ll[0]}" for _, ll in allc)
               + "?sources=" + ";".join(str(i) for i in range(len(need)))
               + "&destinations=" + ";".join(str(len(need) + i) for i in range(len(targets))) + "&annotations=distance")
        try:
            j = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "sumbasecrets-build/1.0"}), timeout=90))
            if j.get("code") == "Ok":
                for a, (s, ll) in enumerate(need):
                    snap = j["sources"][a]["distance"]; row = {}
                    for b, (k, _) in enumerate(targets):
                        d = j["distances"][a][b]
                        if d is not None: row[k] = round((d + snap + j["destinations"][b]["distance"]) / 1000, 1)
                    cache[s] = {"at": sig(ll), "t": tsig, "snap": round(snap), "km": row}
                json.dump(cache, open(CACHE, "w"), indent=0, sort_keys=True)
        except Exception as e:
            print("road: OSRM not reachable, using cache only:", e)
    return {s: cache[s]["km"] for s, ll in places if s in cache and cache[s].get("at") == sig(ll)}
