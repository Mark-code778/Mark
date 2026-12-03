"""Vivid colour grade applied to rendered frames (post, no re-render needed).

    python bounce/tools/grade.py <src_dir> <dst_dir> [--preset vivid] [--jobs N]

Target look (user references 2026-11-18): saturated, contrasty, warm-lit Roblox renders - bright colour that
reads instantly on a phone, never flat or washed. Order of operations, in display (sRGB) space:
  1. local contrast ("clarity"): luminance detail against a wide blur, so shapes separate from the background
  2. S-curve contrast pivoting on mid grey, with a slightly deeper black point
  3. vibrance: muted colours get a big chroma boost, already-strong colours a small one (no clipping skin/red)
  4. warmth on everything that is not sky-blue (warm subjects against a cool sky = complementary contrast)
"""
import argparse
import glob
import os
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np

PRESETS = {
    # v2 (user 2026-11-18: "slightly brighter, slightly less contrast and saturation, don't change it a lot")
    "vivid": dict(clarity=0.35, clarity_sigma=0.022, contrast=0.30, black=0.012, gamma=0.93, vibrance=0.55,
                  sat=1.05, warm=0.04, shadow_cool=0.0, green_damp=0.3, green_warm=0.10),
    "vivid_v1": dict(clarity=0.45, clarity_sigma=0.022, contrast=0.42, black=0.025, gamma=1.0, vibrance=0.75,
                     sat=1.12, warm=0.05, shadow_cool=0.0, green_damp=0.3, green_warm=0.10),
    # "shader" (user 2026-12-03: "like Minecraft shaders"): vivid + golden highlights, cool blue shadows, a soft
    # glow bleeding from bright areas, light rays from the top, and a vignette.
    # v2 (user: "a bit less saturation and brightness")
    "shader": dict(clarity=0.33, clarity_sigma=0.022, contrast=0.30, black=0.015, gamma=1.0, vibrance=0.45,
                   sat=0.97, warm=0.06, shadow_cool=0.03, green_damp=0.25, green_warm=0.10,
                   glow=0.32, glow_thr=0.66, gold=0.08, rays=0.08, vignette=0.32),
}


def _shader_fx(x, p):
    h, w = x.shape[:2]
    L = x @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    # glow: bright parts bleed light around them (two radii, warm-tinted)
    hi = np.clip((L - p["glow_thr"]) / (1 - p["glow_thr"]), 0, 1)[..., None] * x
    g = cv2.GaussianBlur(hi, (0, 0), w * 0.012) * 0.6 + cv2.GaussianBlur(hi, (0, 0), w * 0.05) * 0.4
    g *= np.array([1.0, 0.9, 0.72], np.float32)
    x = 1 - (1 - x) * (1 - p["glow"] * g)                  # screen blend
    # golden highlights
    m = np.clip((L - 0.45) * 2.2, 0, 1)[..., None]
    x = x * (1 + p["gold"] * m * np.array([0.9, 0.35, -0.45], np.float32))
    # sun rays: a warm wash fanning down from the upper-left, stronger in the sky and bright areas
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt((xx / w + 0.15) ** 2 + (yy / h + 0.12) ** 2)
    ang = np.arctan2(yy / h + 0.12, xx / w + 0.15)
    streak = 0.6 + 0.4 * np.cos(ang * 38.0)
    ray = np.clip(1 - d / 1.1, 0, 1) ** 2 * streak
    x = x + p["rays"] * ray[..., None] * np.array([1.0, 0.82, 0.55], np.float32)
    # vignette
    v = np.sqrt(((xx / w - 0.5) / 0.75) ** 2 + ((yy / h - 0.5) / 0.85) ** 2)
    x = x * (1 - p["vignette"] * np.clip(v - 0.35, 0, 1)[..., None] ** 1.6)
    return np.clip(x, 0, 1)


def grade(rgb, p):
    """rgb float32 HxWx3 in 0..1 (sRGB) -> graded."""
    x = rgb
    L = x @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    # 1. clarity
    sig = p["clarity_sigma"] * x.shape[1]
    blur = cv2.GaussianBlur(L, (0, 0), sig)
    Ln = np.clip(L + p["clarity"] * (L - blur) * (1 - np.abs(2 * L - 1)), 0, 1)
    x = x * ((Ln + 1e-4) / (L + 1e-4))[..., None]
    # 2. contrast S-curve + black point
    s = x * x * (3 - 2 * x)
    x = x + p["contrast"] * (s - x)
    x = (x - p["black"]) / (1 - p["black"])
    x = np.clip(x, 0, 1) ** p.get("gamma", 1.0)          # gamma < 1 lifts the mids (brighter, no clipping)
    # 3. vibrance + saturation
    L = (x @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    mx, mn = x.max(2, keepdims=True), x.min(2, keepdims=True)
    sat = (mx - mn) / (mx + 1e-4)
    green = np.clip((x[..., 1:2] - np.maximum(x[..., 0:1], x[..., 2:3])) * 4, 0, 1)
    k = p["sat"] * (1 + p["vibrance"] * 4 * sat * (1 - sat)) - p["green_damp"] * green
    x = L + (x - L) * k
    x[..., 0:1] += p["green_warm"] * green * x[..., 1:2]          # grass toward yellow-green, like the refs
    # 4. warm the non-sky, cool the deep shadows a touch
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    sky = np.clip((b - np.maximum(r, g)) * 5, 0, 1)
    w = p["warm"] * (1 - sky) * np.clip(L[..., 0] * 2, 0, 1)
    x[..., 0] = r * (1 + w)
    x[..., 2] = b * (1 - w)
    sh = p["shadow_cool"] * np.clip(1 - L[..., 0] * 3, 0, 1)
    x[..., 2] += sh
    x = np.clip(x, 0, 1)
    if p.get("glow"):
        x = _shader_fx(x.astype(np.float32), p)
    return x


def _one(job):
    src, dst, preset = job
    im = cv2.imread(src, cv2.IMREAD_COLOR)[..., ::-1].astype(np.float32) / 255
    out = grade(im, PRESETS[preset])
    cv2.imwrite(dst, (out[..., ::-1] * 255 + 0.5).astype(np.uint8))


def grade_files(pairs, preset="vivid", jobs=None):
    # threads, not processes: numpy/cv2 release the GIL, and this is safe to call from any script on Windows
    with ThreadPoolExecutor(jobs or max(1, (os.cpu_count() or 2) - 1)) as ex:
        list(ex.map(_one, [(s, d, preset) for s, d in pairs]))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--preset", default="vivid")
    ap.add_argument("--jobs", type=int, default=None)
    a = ap.parse_args()
    os.makedirs(a.dst, exist_ok=True)
    fs = sorted(glob.glob(os.path.join(a.src, "*.png")))
    grade_files([(f, os.path.join(a.dst, os.path.basename(f))) for f in fs], a.preset, a.jobs)
    print("graded", len(fs))
