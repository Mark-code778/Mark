"""Ищет архивные фото на Викискладе (Wikimedia Commons) и показывает только те, которые можно брать в ролик
(общественное достояние / без известных ограничений / CC0).

запуск: python -X utf8 tools/find_photos.py out/photos_found.json "Hiroshima Red Cross Hospital 1945" "B-29 Enola Gay" ...
-> out/photos_found.json [{q, title, license, author, w, h, url, page}] и короткий список на экране.
Потом выбранные фото скачиваются командой tools/get_photo.py <title> <name>.
Запросы пиши по-английски и ещё на языке места событий (японский, немецкий, русский...): так архивы называют файлы.
"""
import json, os, re, sys, urllib.error, urllib.parse, urllib.request

UA = {"User-Agent": "khronika-documentary/1.0 (archive photo search)"}
FREE = re.compile(r"public domain|^pd|cc0|no restrictions|no known copyright", re.I)


def get(params):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    import time
    for k in range(6):
        try:
            time.sleep(1.5)
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
        except urllib.error.HTTPError as e:
            if e.code != 429 or k == 5: raise
            time.sleep(10 * (k + 1))


out_path = sys.argv[1]
os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
found, seen = [], set()
for q in sys.argv[2:]:
    r = get({"action": "query", "format": "json", "generator": "search", "gsrsearch": q, "gsrnamespace": 6, "gsrlimit": 12,
             "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 1600})
    for p in (r.get("query", {}).get("pages", {}) or {}).values():
        ii = p["imageinfo"][0]
        md = ii.get("extmetadata", {})
        lic = (md.get("LicenseShortName", {}) or {}).get("value", "")
        author = re.sub(r"<[^>]+>", "", (md.get("Artist", {}) or {}).get("value", "")).strip()
        if p["title"] in seen or not FREE.search(lic) or ii["width"] < 700:
            continue
        seen.add(p["title"])
        found.append({"q": q, "title": p["title"][5:], "license": lic, "author": author[:120], "w": ii["width"], "h": ii["height"],
                      "url": ii.get("thumburl") or ii["url"], "page": ii.get("descriptionurl", "")})
json.dump(found, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for x in found:
    print(f'{x["w"]}x{x["h"]}  {x["license"][:18]:18}  {ascii(x["title"])[:110]}')
print(len(found), "фото можно брать ->", out_path)
