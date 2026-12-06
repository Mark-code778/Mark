"""Draw classic Roblox shirt / pants templates (585x559 PNG) in code, for new characters made in the cloud.

    python tools/draw_clothes.py            -> assets/clothes_ru/<name>_shirt.png, <name>_pants.png

Then:  python new_character.py <name> --like ben --shirt assets/clothes_ru/<name>_shirt.png --pants ...
Transparent pixels show the body colour (skin), e.g. the hands at the bottom of the sleeves.
"""
import math
import os

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "clothes_ru")
# classic template regions (x, y, w, h)
TORSO = dict(U=(231, 8, 128, 64), F=(231, 74, 128, 128), R=(165, 74, 64, 128), L=(361, 74, 64, 128),
             B=(427, 74, 128, 128), D=(231, 204, 128, 64))
RLIMB = dict(U=(217, 289, 64, 64), D=(217, 485, 64, 64), L=(19, 355, 64, 128), B=(85, 355, 64, 128),
             R=(151, 355, 64, 128), F=(217, 355, 64, 128))
LLIMB = dict(U=(308, 289, 64, 64), D=(308, 485, 64, 64), F=(308, 355, 64, 128), L=(374, 355, 64, 128),
             B=(440, 355, 64, 128), R=(506, 355, 64, 128))
SIDES = ("F", "B", "L", "R")


def new():
    im = Image.new("RGBA", (585, 559), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def box(d, r, col, top=0, bottom=0):
    x, y, w, h = r
    d.rectangle([x, y + top, x + w - 1, y + h - 1 - bottom], fill=col)


def shade(c, k):
    return tuple(max(0, min(255, int(v * (1 + k)))) for v in c[:3]) + ((c[3],) if len(c) > 3 else ())


def grain(im, amount=6, seed=1):
    import random
    rnd = random.Random(seed)
    px = im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            p = px[x, y]
            if p[3]:
                k = rnd.randint(-amount, amount)
                px[x, y] = (max(0, min(255, p[0] + k)), max(0, min(255, p[1] + k)), max(0, min(255, p[2] + k)), p[3])
    return im


def sleeves(d, col, hand=22, cuff=None):
    """Long sleeves on both arms, bare hands at the bottom (transparent)."""
    for limb in (RLIMB, LLIMB):
        box(d, limb["U"], col)
        for s in SIDES:
            box(d, limb[s], col, bottom=hand)
            if cuff:
                x, y, w, h = limb[s]
                d.rectangle([x, y + h - hand - 8, x + w - 1, y + h - hand - 1], fill=cuff)


def torso_all(d, col):
    for s, r in TORSO.items():
        box(d, r, col)


def suit_front(d, jacket, shirt=(245, 245, 245, 255), tie=(190, 30, 40, 255)):
    x, y, w, h = TORSO["F"]
    cx = x + w // 2
    d.polygon([(cx - 30, y), (cx + 30, y), (cx, y + 70)], fill=shirt)                       # shirt V
    d.polygon([(cx - 7, y + 4), (cx + 7, y + 4), (cx + 10, y + 52), (cx, y + 64), (cx - 10, y + 52)], fill=tie)
    d.polygon([(cx - 8, y), (cx + 8, y), (cx + 5, y + 7), (cx - 5, y + 7)], fill=shade(tie, -0.25))   # knot
    lap = shade(jacket, -0.3)
    d.line([(cx - 30, y), (cx, y + 70)], fill=lap, width=4)
    d.line([(cx + 30, y), (cx, y + 70)], fill=lap, width=4)
    d.line([(cx, y + 70), (cx, y + h)], fill=lap, width=3)                                    # jacket opening
    for by in (y + 82, y + 104):
        d.ellipse([cx + 5, by - 4, cx + 13, by + 4], fill=shade(jacket, -0.45))              # buttons
    d.rectangle([x + 10, y + 26, x + 30, y + 29], fill=lap)                                  # breast pocket
    return cx


def pants(d, col, shoe=(30, 30, 34, 255), belt=(25, 25, 28, 255), buckle=(210, 170, 60, 255), shoe_h=16):
    for s in SIDES:
        x, y, w, h = TORSO[s]
        d.rectangle([x, y + h - 22, x + w - 1, y + h - 1], fill=col)
        d.rectangle([x, y + h - 22, x + w - 1, y + h - 14], fill=belt)
    x, y, w, h = TORSO["F"]
    d.rectangle([x + w // 2 - 8, y + h - 23, x + w // 2 + 8, y + h - 13], fill=buckle)
    box(d, TORSO["D"], col)
    for limb in (RLIMB, LLIMB):
        box(d, limb["U"], col)
        box(d, limb["D"], shoe)
        for s in SIDES:
            box(d, limb[s], col)
            x, y, w, h = limb[s]
            d.rectangle([x, y + h - shoe_h, x + w - 1, y + h - 1], fill=shoe)


def mayor():
    navy = (32, 44, 78, 255)
    im, d = new()
    torso_all(d, navy)
    sleeves(d, navy, cuff=(245, 245, 245, 255))
    cx = suit_front(d, navy)
    x, y, w, h = TORSO["F"]
    gold, dk = (232, 186, 58, 255), (170, 124, 30, 255)
    pts = [(cx + 44 * math.sin(a), y + 2 + 40 * (1 - math.cos(a))) for a in [i * math.pi / 14 - math.pi / 2 for i in range(15)]]
    for p in pts:                                                                            # chain of office
        d.ellipse([p[0] - 5, p[1] - 4, p[0] + 5, p[1] + 4], fill=gold, outline=dk)
    my = y + 50
    d.ellipse([cx - 15, my - 15 + 6, cx + 15, my + 15 + 6], fill=gold, outline=dk, width=2)  # medal
    d.polygon([(cx, my - 2), (cx + 4, my + 6), (cx + 12, my + 7), (cx + 6, my + 12), (cx + 8, my + 20),
               (cx, my + 15), (cx - 8, my + 20), (cx - 6, my + 12), (cx - 12, my + 7), (cx - 4, my + 6)], fill=dk)
    im = grain(im, 4, 11)
    pm, pd = new()
    pants(pd, navy, shoe=(22, 22, 24, 255))
    pm = grain(pm, 4, 12)
    return im, pm


def guard(seed):
    """Mayor's helpers: matching black suits, white shirt, thin black tie, a gold 'mayor's office' badge."""
    black = (26, 27, 32, 255)
    im, d = new()
    torso_all(d, black)
    sleeves(d, black, cuff=(240, 240, 240, 255))
    cx = suit_front(d, black, tie=(20, 20, 22, 255))
    x, y, w, h = TORSO["F"]
    d.rounded_rectangle([x + 8, y + 36, x + 34, y + 54], radius=3, fill=(232, 186, 58, 255), outline=(160, 120, 30, 255))
    d.ellipse([x + 16, y + 40, x + 26, y + 50], fill=(255, 245, 200, 255))                   # badge
    bx, by, bw, bh = TORSO["B"]
    d.rectangle([bx + 14, by + 30, bx + bw - 15, by + 60], fill=(232, 186, 58, 255))          # back: gold stripe
    im = grain(im, 4, seed)
    pm, pd = new()
    pants(pd, black, shoe=(12, 12, 14, 255))
    return im, grain(pm, 4, seed + 1)


def kid_boy():
    """Classmate 1: green-and-white hockey jersey with a big number 7, grey joggers, white sneakers."""
    green, white = (46, 150, 90, 255), (245, 245, 245, 255)
    im, d = new()
    torso_all(d, green)
    for limb in (RLIMB, LLIMB):
        box(d, limb["U"], green)
        for s in SIDES:
            x, y, w, h = limb[s]
            d.rectangle([x, y, x + w - 1, y + 52], fill=green)
            d.rectangle([x, y + 36, x + w - 1, y + 46], fill=white)                             # sleeve stripe
    for s in SIDES:
        x, y, w, h = TORSO[s]
        d.rectangle([x, y + h - 26, x + w - 1, y + h - 16], fill=white)                           # hem stripe
    x, y, w, h = TORSO["F"]
    d.text((x + 44, y + 22), "7", fill=white, font=_font(64))
    bx, by, bw, bh = TORSO["B"]
    d.text((bx + 44, by + 22), "7", fill=white, font=_font(64))
    im = grain(im, 5, 21)
    pm, pd = new()
    pants(pd, (120, 124, 132, 255), shoe=(245, 245, 245, 255), belt=(110, 114, 122, 255), buckle=(110, 114, 122, 255))
    return im, grain(pm, 5, 22)


def kid_girl():
    """Classmate 2: lavender sweater with a white heart, denim skirt look (blue), pink sneakers."""
    lav, white = (176, 140, 220, 255), (250, 250, 250, 255)
    im, d = new()
    torso_all(d, lav)
    sleeves(d, lav, hand=22, cuff=shade(lav, -0.15))
    x, y, w, h = TORSO["F"]
    cx, cy = x + w // 2, y + 56
    d.ellipse([cx - 22, cy - 16, cx + 2, cy + 6], fill=white)
    d.ellipse([cx - 2, cy - 16, cx + 22, cy + 6], fill=white)
    d.polygon([(cx - 21, cy - 2), (cx + 21, cy - 2), (cx, cy + 24)], fill=white)
    im = grain(im, 5, 31)
    pm, pd = new()
    pants(pd, (70, 110, 190, 255), shoe=(240, 130, 170, 255), belt=(60, 95, 170, 255), buckle=(230, 230, 235, 255))
    return im, grain(pm, 5, 32)


def fizruk():
    """PE teacher («Монстр», 2026-12-06): blue tracksuit, white stripes down the sleeves and legs, zip, a silver
    whistle on a red cord, "ФИЗРА" on the back."""
    blue, white = (36, 82, 190, 255), (245, 245, 245, 255)
    im, d = new()
    torso_all(d, blue)
    sleeves(d, blue, hand=22, cuff=white)
    for limb in (RLIMB, LLIMB):
        for s in ("L", "R"):
            x, y, w, h = limb[s]
            d.rectangle([x + w // 2 - 5, y, x + w // 2 + 4, y + h - 31], fill=white)        # sleeve stripe
    x, y, w, h = TORSO["F"]
    cx = x + w // 2
    d.rectangle([x, y, x + w - 1, y + 10], fill=white)                                        # collar
    d.line([(cx, y + 10), (cx, y + h)], fill=(200, 200, 210, 255), width=3)                   # zip
    d.line([(cx - 24, y + 2), (cx, y + 58)], fill=(210, 30, 40, 255), width=3)                # whistle cord
    d.line([(cx + 24, y + 2), (cx, y + 58)], fill=(210, 30, 40, 255), width=3)
    d.rounded_rectangle([cx - 12, y + 56, cx + 14, y + 70], radius=6, fill=(205, 210, 220, 255), outline=(120, 125, 135, 255))
    d.ellipse([cx + 2, y + 59, cx + 10, y + 67], fill=(120, 125, 135, 255))                   # whistle
    bx, by, bw, bh = TORSO["B"]
    d.text((bx + 10, by + 40), "ФИЗРА", fill=white, font=_font(24))
    im = grain(im, 4, 51)
    pm, pd = new()
    pants(pd, blue, shoe=(245, 245, 245, 255), belt=blue, buckle=blue)
    for limb in (RLIMB, LLIMB):
        for s in ("L", "R"):
            x, y, w, h = limb[s]
            pd.rectangle([x + w // 2 - 5, y, x + w // 2 + 4, y + h - 17], fill=white)       # leg stripe
    return im, grain(pm, 4, 52)


def pochtalyon():
    """Postman («Монстр», 2026-12-06): dark-blue uniform jacket with brass buttons, yellow badge "ПОЧТА" with an
    envelope, a brown bag strap across the chest, dark-blue trousers."""
    navy, brass = (28, 58, 120, 255), (222, 180, 60, 255)
    im, d = new()
    torso_all(d, navy)
    sleeves(d, navy, hand=22, cuff=shade(navy, -0.3))
    x, y, w, h = TORSO["F"]
    cx = x + w // 2
    d.polygon([(cx - 22, y), (cx + 22, y), (cx, y + 26)], fill=(235, 240, 248, 255))           # shirt collar
    for by in (y + 40, y + 64, y + 88, y + 112):
        d.ellipse([cx - 5, by - 5, cx + 5, by + 5], fill=brass)                                 # buttons
    d.line([(x + 4, y + 2), (x + w - 6, y + h - 8)], fill=(120, 72, 36, 255), width=12)        # bag strap
    d.rounded_rectangle([x + 70, y + 20, x + 122, y + 46], radius=4, fill=(250, 205, 40, 255))  # badge
    d.rectangle([x + 76, y + 24, x + 92, y + 36], fill=(255, 255, 255, 255))
    d.line([(x + 76, y + 24), (x + 84, y + 31), (x + 92, y + 24)], fill=navy, width=2)       # envelope
    d.text((x + 94, y + 25), "ПОЧТА", fill=navy, font=_font(9))
    bx, by, bw, bh = TORSO["B"]
    d.text((bx + 12, by + 44), "ПОЧТА", fill=(250, 205, 40, 255), font=_font(26))
    d.line([(bx + 4, by + h - 8), (bx + bw - 6, by + 2)], fill=(120, 72, 36, 255), width=12)
    im = grain(im, 4, 61)
    pm, pd = new()
    pants(pd, shade(navy, -0.15), shoe=(30, 24, 20, 255))
    return im, grain(pm, 4, 62)


def _font(size):
    from PIL import ImageFont
    return ImageFont.truetype(os.path.join(ROOT, "assets", "fonts", "Montserrat-900.ttf"), size)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    made = dict(mayor_ru=mayor(), pomoshnik1=guard(41), pomoshnik2=guard(42), pomoshnik3=guard(43),
                klass_boy=kid_boy(), klass_girl=kid_girl(), fizruk=fizruk(), pochtalyon=pochtalyon())
    for n, (s, p) in made.items():
        s.save(os.path.join(OUT, n + "_shirt.png"))
        p.save(os.path.join(OUT, n + "_pants.png"))
        print("drew", n)
