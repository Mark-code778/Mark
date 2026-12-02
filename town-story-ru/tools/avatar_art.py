"""Channel avatar / poster art from a transparent character render (bounce/tools/thumb.py render).

    python tools/avatar_art.py <character.png> <out.png> [--size 2048] [--color #ff2a2a] [--zoom 1.0] [--top 0.12]

Builds: a dark background with a red radial glow and soft light rays, a red glow halo hugging the character's
silhouette (rim light), the character, then lens glints (4-point stars) and floating bokeh sparks in front.
Russian edition, 2026-12-02.
"""
import argparse
import math
import random

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def radial(size, cx, cy, r, color, power=1.6):
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r
    a = np.clip(1 - d, 0, 1) ** power
    img = np.zeros((size, size, 4), np.float32)
    img[..., :3] = color
    img[..., 3] = a * 255
    return Image.fromarray(img.astype(np.uint8), "RGBA")


def rays(size, cx, cy, color, n=22, seed=3):
    rng = random.Random(seed)
    lay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for k in range(n):
        a = 2 * math.pi * k / n + rng.uniform(-0.08, 0.08)
        w = rng.uniform(0.025, 0.07)
        L = size * 1.2
        p = [(cx, cy), (cx + L * math.cos(a - w), cy + L * math.sin(a - w)), (cx + L * math.cos(a + w), cy + L * math.sin(a + w))]
        d.polygon(p, fill=color + (rng.randint(18, 42),))
    return lay.filter(ImageFilter.GaussianBlur(size / 90))


def star(d, x, y, r, color, alpha=255):
    """4-point lens glint."""
    for (dx, dy, L) in ((1, 0, r), (0, 1, r), (0.7, 0.7, r * 0.45), (0.7, -0.7, r * 0.45)):
        for s in (-1, 1):
            pts = [(x, y - r * 0.06), (x + s * dx * L, y + s * dy * L), (x, y + r * 0.06)] if dy == 0 else \
                  [(x - r * 0.06, y), (x + s * dx * L, y + s * dy * L), (x + r * 0.06, y)]
            d.polygon(pts, fill=color + (alpha,))
    d.ellipse([x - r * 0.12, y - r * 0.12, x + r * 0.12, y + r * 0.12], fill=(255, 255, 255, alpha))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--size", type=int, default=2048)
    ap.add_argument("--color", default="#ff2a2a")
    ap.add_argument("--zoom", type=float, default=1.0, help="character height as a fraction of the canvas")
    ap.add_argument("--top", type=float, default=0.12, help="where the head top sits (fraction from the top)")
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    S, col = a.size, hexrgb(a.color)
    rng = random.Random(a.seed)

    ch = Image.open(a.src).convert("RGBA")
    ch = ch.crop(ch.getbbox())
    h = int(S * a.zoom)
    ch = ch.resize((int(ch.width * h / ch.height), h), Image.LANCZOS)
    x0 = (S - ch.width) // 2
    y0 = int(S * a.top)
    cx, cy = S / 2, y0 + ch.height * 0.32                     # glow centre: behind the chest / head

    # background: near-black wine gradient, red core, rays
    yy = np.linspace(0, 1, S)[:, None]
    top_c, bot_c = np.array([46, 8, 14], np.float32), np.array([6, 2, 4], np.float32)
    base = (top_c * (1 - yy[..., None]) + bot_c * yy[..., None]) * np.ones((S, S, 1), np.float32)
    bg = Image.fromarray(base.astype(np.uint8), "RGB").convert("RGBA")
    bg = Image.alpha_composite(bg, rays(S, cx, cy, col))
    bg = Image.alpha_composite(bg, radial(S, cx, cy, S * 0.62, col, 1.9))
    bg = Image.alpha_composite(bg, radial(S, cx, cy, S * 0.22, (255, 120, 110), 2.2))
    # far bokeh (behind the character, blurred)
    far = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    fd = ImageDraw.Draw(far)
    for _ in range(70):
        r = rng.uniform(S * 0.006, S * 0.03)
        x, y = rng.uniform(0, S), rng.uniform(0, S)
        c = col if rng.random() < 0.75 else (255, 190, 170)
        fd.ellipse([x - r, y - r, x + r, y + r], fill=c + (rng.randint(30, 90),))
    bg = Image.alpha_composite(bg, far.filter(ImageFilter.GaussianBlur(S / 300)))

    # rim glow: the silhouette, dilated, blurred, tinted red, behind the character
    alpha = Image.new("L", (S, S), 0)
    alpha.paste(ch.split()[3], (x0, y0))
    for rad, amt in ((S / 40, 255), (S / 90, 255)):
        g = alpha.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(rad))
        g = g.point(lambda v, amt=amt: min(255, int(v * 1.8)))
        glow = Image.new("RGBA", (S, S), col + (0,))
        glow.putalpha(g)
        bg = Image.alpha_composite(bg, glow)

    # the character, with a thin warm red rim on its edges (light from behind)
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    layer.paste(ch, (x0, y0), ch)
    edge = ImageChops.subtract(alpha, alpha.filter(ImageFilter.MinFilter(7))).filter(ImageFilter.GaussianBlur(2))
    rim = Image.new("RGBA", (S, S), (255, 70, 60, 0))
    rim.putalpha(edge.point(lambda v: int(v * 0.7)))
    out = Image.alpha_composite(bg, layer)
    out = Image.alpha_composite(out, rim)

    # front sparks and lens glints
    fx = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(fx)
    for _ in range(40):
        r = rng.uniform(S * 0.002, S * 0.007)
        x, y = rng.uniform(0, S), rng.uniform(S * 0.1, S)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, rng.randint(120, 200), rng.randint(100, 170), rng.randint(120, 230)))
    glints = [(x0 + ch.width * 0.18, y0 + ch.height * 0.08, S * 0.06), (x0 + ch.width * 0.86, y0 + ch.height * 0.34, S * 0.045),
              (x0 + ch.width * 0.1, y0 + ch.height * 0.62, S * 0.035), (cx + S * 0.33, cy - S * 0.24, S * 0.03)]
    for x, y, r in glints:
        star(d, x, y, r, (255, 225, 215), 235)
    fxg = fx.filter(ImageFilter.GaussianBlur(S / 700))
    halo = fx.filter(ImageFilter.GaussianBlur(S / 120))
    out = Image.alpha_composite(out, halo)
    out = Image.alpha_composite(out, fxg)

    # vignette
    vig = radial(S, S / 2, S / 2, S * 0.85, (0, 0, 0), 0.9)
    va = 255 - np.array(vig.split()[3], np.float32)
    v = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    v.putalpha(Image.fromarray((va * 0.75).astype(np.uint8)))
    out = Image.alpha_composite(out, v)
    out.convert("RGB").save(a.out, quality=95)
    print("saved", a.out)


if __name__ == "__main__":
    main()
