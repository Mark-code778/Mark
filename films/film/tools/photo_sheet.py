"""Лист всех фото фильма, чтобы показать пользователю: каждое фото с именем файла и твоей подписью.

запуск: python -X utf8 tools/photo_sheet.py out/photos.jpg "hero=0 личное дело" "b29=4 бомбардировщик" "burns=7 ожоги" ...
       (без подписей: все фото из public/film, подписаны именами файлов)
-> один JPG, по 4 фото в ряд, ширина ~1600 px.
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILM = os.path.join(ROOT, "public", "film")
dst = sys.argv[1]
pairs = [a.split("=", 1) for a in sys.argv[2:]] or [[f[:-4], ""] for f in sorted(os.listdir(FILM)) if f.endswith(".jpg")]
font = ImageFont.truetype(os.path.join(ROOT, "public", "fonts", "JetBrainsMono-VF.ttf"), 20)
CW, CH, PAD, COLS = 380, 300, 16, 4
rows = (len(pairs) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * (CW + PAD) + PAD, rows * (CH + 60 + PAD) + PAD), (18, 22, 24))
d = ImageDraw.Draw(sheet)
for k, (name, cap) in enumerate(pairs):
    x, y = PAD + (k % COLS) * (CW + PAD), PAD + (k // COLS) * (CH + 60 + PAD)
    p = os.path.join(FILM, name + ".jpg")
    if os.path.exists(p):
        im = Image.open(p).convert("RGB")
        im.thumbnail((CW, CH))
        sheet.paste(im, (x + (CW - im.width) // 2, y + (CH - im.height) // 2))
    else:
        d.text((x + 10, y + CH // 2), "нет файла: " + name, fill=(255, 90, 80), font=font)
    d.text((x, y + CH + 8), f"{name}  {cap}"[:34], fill=(230, 232, 230), font=font)
os.makedirs(os.path.dirname(os.path.abspath(dst)), exist_ok=True)
sheet.save(dst, quality=90)
print("ok", dst, len(pairs), "фото")
