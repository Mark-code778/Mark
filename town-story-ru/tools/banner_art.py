"""YouTube channel banner (2560x1440) in the avatar style: character on the left, a big glowing title on the right.

    python tools/banner_art.py <character.png> <out.jpg> --title "Лео" [--color #ff2a2a]

Everything important sits inside YouTube's safe area (1546x423 in the middle: what phones show). The background
(rays, red glow, bokeh) fills the full 2560x1440 for TVs and desktop. Russian edition, 2026-12-02.
"""
import argparse
import os
import random
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from avatar_art import hexrgb, radial, rays, star  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 2560, 1440
SAFE = (507, 508, 2053, 931)          # x0, y0, x1, y1 of the area every device shows


def radial_wh(cx, cy, r, color, power):
    big = radial(max(W, H) * 2, cx + max(W, H) / 2, cy + max(W, H) / 2, r, color, power)
    off = max(W, H) // 2
    return big.crop((off, off, off + W, off + H))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--title", default="Лео")
    ap.add_argument("--color", default="#ff2a2a")
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    col = hexrgb(a.color)
    rng = random.Random(a.seed)

    ch = Image.open(a.src).convert("RGBA")
    ch = ch.crop(ch.getbbox())
    ch_h = 820                                            # head + chest inside the safe strip, legs below it
    ch = ch.resize((int(ch.width * ch_h / ch.height), ch_h), Image.LANCZOS)
    x0 = SAFE[0] + 40
    y0 = SAFE[1] - 70
    cx, cy = x0 + ch.width / 2, y0 + ch_h * 0.3

    yy = np.linspace(0, 1, H)[:, None, None]
    top_c, bot_c = np.array([46, 8, 14], np.float32), np.array([6, 2, 4], np.float32)
    base = (top_c * (1 - yy) + bot_c * yy) * np.ones((H, W, 1), np.float32)
    bg = Image.fromarray(base.astype(np.uint8), "RGB").convert("RGBA")
    big_rays = rays(max(W, H) * 2, cx + max(W, H) / 2, cy + max(W, H) / 2, col, n=30)
    off = max(W, H) // 2
    bg = Image.alpha_composite(bg, big_rays.crop((off, off, off + W, off + H)))
    bg = Image.alpha_composite(bg, radial_wh(cx, cy, 1300, col, 1.9))
    bg = Image.alpha_composite(bg, radial_wh(cx, cy, 420, (255, 120, 110), 2.2))
    bg = Image.alpha_composite(bg, radial_wh(SAFE[2] - 450, (SAFE[1] + SAFE[3]) / 2, 900, col, 2.6))   # behind the title
    far = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fd = ImageDraw.Draw(far)
    for _ in range(140):
        r = rng.uniform(10, 60)
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        c = col if rng.random() < 0.75 else (255, 190, 170)
        fd.ellipse([x - r, y - r, x + r, y + r], fill=c + (rng.randint(30, 90),))
    bg = Image.alpha_composite(bg, far.filter(ImageFilter.GaussianBlur(7)))

    # character with the red silhouette glow + rim
    alpha = Image.new("L", (W, H), 0)
    alpha.paste(ch.split()[3], (int(x0), int(y0)))
    for rad in (52, 22):
        g = alpha.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(rad))
        g = g.point(lambda v: min(255, int(v * 1.8)))
        glow = Image.new("RGBA", (W, H), col + (0,))
        glow.putalpha(g)
        bg = Image.alpha_composite(bg, glow)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.paste(ch, (int(x0), int(y0)), ch)
    edge = ImageChops.subtract(alpha, alpha.filter(ImageFilter.MinFilter(7))).filter(ImageFilter.GaussianBlur(2))
    rim = Image.new("RGBA", (W, H), (255, 70, 60, 0))
    rim.putalpha(edge.point(lambda v: int(v * 0.7)))
    out = Image.alpha_composite(bg, layer)
    out = Image.alpha_composite(out, rim)

    # title: big white letters, thick dark outline, red neon glow, centred in the rest of the safe strip
    font = ImageFont.truetype(os.path.join(ROOT, "assets", "fonts", "Montserrat-900.ttf"), 330)
    tx0, tx1 = x0 + ch.width + 60, SAFE[2] - 20
    tw = font.getlength(a.title)
    tx = tx0 + max(0, (tx1 - tx0 - tw) / 2)
    tb = font.getbbox(a.title)
    ty = (SAFE[1] + SAFE[3]) / 2 - (tb[1] + tb[3]) / 2
    neon = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(neon).text((tx, ty), a.title, font=font, fill=col + (255,), stroke_width=26, stroke_fill=col + (255,))
    out = Image.alpha_composite(out, neon.filter(ImageFilter.GaussianBlur(40)))
    out = Image.alpha_composite(out, neon.filter(ImageFilter.GaussianBlur(14)))
    txt = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(txt).text((tx, ty), a.title, font=font, fill=(255, 255, 255, 255), stroke_width=12,
                             stroke_fill=(40, 4, 8, 255))
    out = Image.alpha_composite(out, txt)

    # sparks and glints
    fx = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(fx)
    for _ in range(70):
        r = rng.uniform(3, 11)
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, rng.randint(120, 200), rng.randint(100, 170), rng.randint(120, 230)))
    for x, y, r in ((x0 + ch.width * 0.15, y0 + 60, 110), (x0 + ch.width * 0.92, y0 + ch_h * 0.32, 80),
                    (tx + tw * 0.98, ty + tb[1] + 10, 120), (tx + tw * 0.06, ty + tb[3] - 20, 70)):
        star(d, x, y, r, (255, 225, 215), 235)
    out = Image.alpha_composite(out, fx.filter(ImageFilter.GaussianBlur(14)))
    out = Image.alpha_composite(out, fx.filter(ImageFilter.GaussianBlur(2)))

    vig = radial_wh(W / 2, H / 2, 1700, (0, 0, 0), 0.9)
    va = 255 - np.array(vig.split()[3], np.float32)
    v = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    v.putalpha(Image.fromarray((va * 0.7).astype(np.uint8)))
    out = Image.alpha_composite(out, v)
    out.convert("RGB").save(a.out, quality=95)
    print("saved", a.out)


if __name__ == "__main__":
    main()
