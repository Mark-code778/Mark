"""Скачивает одно фото с Викисклада, проверяет лицензию, готовит фото для доски и записывает строку об авторе.

запуск: python -X utf8 tools/get_photo.py "<название файла на Викискладе>" <name> [--crop x,y,w,h] [--width 1400]
   название: как на Викискладе, без «File:», например "B-29_Superfortress_Enola_Gay.jpg"
   --crop: доли картинки (0..1), например --crop 0,0.34,1,0.66 оставляет нижние две трети
-> public/film/<name>.jpg (длинная сторона <= --width, качество 92) и строка в credits.csv (имя, название, лицензия, автор, страница)
Фото с лицензией не «общественное достояние / CC0 / без ограничений» не скачивается: возьми другое.
Вид старого отпечатка (сепия, зерно, царапины) фильм добавляет сам, поэтому файл здесь остаётся чистым.
"""
import argparse, csv, io, json, os, re, sys, urllib.parse, urllib.request
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("title")
ap.add_argument("name")
ap.add_argument("--crop")
ap.add_argument("--width", type=int, default=1400)
A = ap.parse_args()
UA = {"User-Agent": "khronika-documentary/1.0 (archive photo download)"}
FREE = re.compile(r"public domain|^pd|cc0|no restrictions|no known copyright", re.I)
title = A.title.removeprefix("File:").replace(" ", "_")
q = urllib.parse.urlencode({"action": "query", "format": "json", "prop": "imageinfo", "titles": "File:" + title,
                            "iiprop": "url|extmetadata", "iiurlwidth": 2400})
r = json.load(urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + q, headers=UA), timeout=60))
page = next(iter(r["query"]["pages"].values()))
if "imageinfo" not in page:
    sys.exit("на Викискладе не найдено: " + title)
ii = page["imageinfo"][0]
md = ii.get("extmetadata", {})
lic = (md.get("LicenseShortName", {}) or {}).get("value", "")
author = re.sub(r"<[^>]+>", "", (md.get("Artist", {}) or {}).get("value", "")).strip()
if not FREE.search(lic):
    sys.exit(f"лицензия «{lic}» не разрешает свободно брать фото в ролик: выбери другое фото")
data = urllib.request.urlopen(urllib.request.Request(ii.get("thumburl") or ii["url"], headers=UA), timeout=180).read()
im = Image.open(io.BytesIO(data)).convert("RGB")
if A.crop:
    x, y, w, h = [float(v) for v in A.crop.split(",")]
    W, H = im.size
    im = im.crop((round(x * W), round(y * H), round((x + w) * W), round((y + h) * H)))
im.thumbnail((A.width, A.width))
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dst = os.path.join(here, "public", "film", A.name + ".jpg")
os.makedirs(os.path.dirname(dst), exist_ok=True)
im.save(dst, quality=92)
cred = os.path.join(here, "credits.csv")
rows = []
if os.path.exists(cred):
    rows = [x for x in csv.reader(open(cred, encoding="utf-8", newline="")) if x and x[0] not in ("name", A.name)]
rows.append([A.name, title, lic, author[:160], ii.get("descriptionurl", "")])
with open(cred, "w", encoding="utf-8", newline="") as f:
    wr = csv.writer(f)
    wr.writerow(["name", "commons_title", "license", "author", "page"])
    wr.writerows(rows)
print("ok", dst, im.size, lic)
