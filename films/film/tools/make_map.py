"""Контуры суши Natural Earth -> карта доски: src/film/map.json = {W, H, d (путь SVG), city {имя: [x, y]}, rail [[x, y]...]}.

запуск: python -X utf8 tools/make_map.py map.config.json src/film/map.json
map.config.json:
  {"bbox": [долгота_слева, долгота_справа, широта_сверху, широта_снизу], "width": 6000,
   "cities": {"hiroshima": [132.4553, 34.3853], ...},          # долгота, широта
   "route": [[долгота, широта], ...]}                           # линия, по которой кто-то едет (поезд, дорога, корабль)
Файл суши скачивается один раз в tools/.cache/ne_10m_land.geojson (Natural Earth, общественное достояние).
Ширина мира 6000 единиц; 1 единица = 1 пиксель экрана при приближении камеры 1. Крупные предметы (фото, личное дело)
расставлены в film.tsx в тех же единицах, поэтому карточка фото шириной 1000 закрывает полэкрана при приближении 1.
"""
import json, math, os, sys, urllib.request

cfg = json.load(open(sys.argv[1], encoding="utf-8-sig"))
dst = sys.argv[2]
LON0, LON1, LAT0, LAT1 = cfg["bbox"]
WW = cfg.get("width", 6000)
here = os.path.dirname(os.path.abspath(__file__))
land = os.path.join(here, ".cache", "ne_10m_land.geojson")
if not os.path.exists(land):
    os.makedirs(os.path.dirname(land), exist_ok=True)
    url = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_land.geojson"
    print("скачиваю сушу Natural Earth (10 МБ)...")
    data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "khronika-map/1.0"}), timeout=300).read()
    open(land, "wb").write(data)

KX = WW / (LON1 - LON0)
KY = KX / math.cos(math.radians((LAT0 + LAT1) / 2))     # простая равнопромежуточная проекция, точный масштаб в середине
WH = round((LAT0 - LAT1) * KY)
P = lambda lon, lat: (round((lon - LON0) * KX, 1), round((LAT0 - lat) * KY, 1))
g = json.load(open(land, encoding="utf-8"))
paths = []


def ring(pts):
    if not any(LON0 - 3 < x < LON1 + 3 and LAT1 - 3 < y < LAT0 + 3 for x, y in pts):
        return None
    out, last = [], None
    for x, y in pts:
        x = min(max(x, LON0 - 4), LON1 + 4)
        y = min(max(y, LAT1 - 4), LAT0 + 4)
        q = P(x, y)
        if last and math.dist(q, last) < 5.0:      # точки ближе 5 единиц выбрасываются: путь легче, вид тот же
            continue
        out.append(q)
        last = q
    if len(out) < 4:
        return None
    return "M" + "L".join(f"{a},{b}" for a, b in out) + "Z"


for f in g["features"]:
    geo = f["geometry"]
    polys = geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]
    for poly in polys:
        d = ring(poly[0])
        if d:
            paths.append(d)
city = {k: P(*v) for k, v in cfg["cities"].items()}
rail = [P(*p) for p in cfg.get("route", [])]
json.dump({"W": WW, "H": WH, "d": " ".join(paths), "city": city, "rail": rail}, open(dst, "w", encoding="utf-8"))
print("карта", WW, "x", WH, "контуров", len(paths), "города", {k: list(v) for k, v in city.items()})
