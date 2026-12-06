"""pod_krovatyu: the world under the bed («Монстр под кроватью», 2026-12-06).

A huge dark space seen at kid scale: wide dusty floorboards, the underside of the bed high above (slats under the
mattress, giant wooden legs at the corners), mountains of lost socks, rivers of grey dust with dust bunnies, lost
things the size of houses (a coin, a crayon, a toy block, a toy car) and pairs of glowing eyes far off in the dark.
Light: a cold violet gloom, and a warm shaft of light from a gap above the big sock mountain: the way up.

Stage: actors near the origin. The big mountain is behind them at (0, -24), top z ~11 (Mia sits there:
`mountain_top`). Look "under_bed". Look option {"base": "under_bed", "eyes": 0} hides the eyes (after the alarms).
"""
import math
import random

import sets as S
import sets_school as K
from sets import Batch, mat, emit_mat, plane

SOCK_COLS = ["#e63946", "#f1faee", "#457b9d", "#ffb703", "#8ecae6", "#9b5de5", "#00bb7f", "#ff6b9a", "#fb8500",
             "#2a9d8f", "#bde0fe", "#c77dff"]
MOUNTAINS = [((0.0, -24.0), 14.0, 11.0), ((-34.0, -40.0), 13.0, 9.0), ((32.0, -36.0), 11.0, 7.5),
             ((-24.0, 10.0), 6.0, 3.2), ((26.0, 14.0), 7.5, 4.2), ((48.0, -6.0), 8.0, 5.0)]
MOUNTAIN_TOP = (0.0, -24.0, 11.0)


def _sock(B, mats, x, y, z, yaw, col, stripe, rng):
    """A lost sock lying flat: an L of a leg and a foot, a coloured cuff, stripes, a heel and toe."""
    m, ms = mats[col], mats[stripe]
    c, s = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))

    def at(dx, dy):
        return x + dx * c - dy * s, y + dx * s + dy * c

    B.box((*at(0, 0), z), (1.9, 5.0, 1.0), m, yaw)                     # leg
    B.box((*at(0, 2.3), z + 0.02), (1.96, 0.6, 1.04), ms, yaw)         # cuff
    for k in range(2):
        B.box((*at(0, -0.4 + k * 1.1), z + 0.01), (1.94, 0.4, 1.02), ms, yaw)    # stripes
    B.box((*at(1.15, -2.5), z), (4.2, 1.9, 1.0), m, yaw)               # foot
    B.box((*at(2.95, -2.5), z + 0.01), (0.7, 1.94, 1.02), ms, yaw)    # toe
    B.box((*at(-0.7, -2.5), z + 0.01), (0.7, 1.94, 1.02), ms, yaw)    # heel


def build(rng, lk):
    rng = random.Random(7)
    planks = S._noise_mat("pk_planks", "#5b3f2c", "#4a3223", scale=5.0, rough=0.7, bump=0.1, detail=2)
    plane("pk_floor", -400, -400, 400, 400, 0.0, planks)
    seam = mat("pk_seam", "#1c120c", 0.9)
    F = Batch("pk_floor_lines")
    for k in range(-40, 41):                                           # wide boards (we are tiny)
        F.box((0.0, k * 7.0, 0.02), (800.0, 0.35, 0.04), seam)
    for k in range(-30, 31):
        for j in range(-12, 13):
            if (k + j) % 3 == 0:
                F.box((k * 13.0 + (j % 2) * 6.5, j * 7.0 + 3.5, 0.02), (0.3, 6.6, 0.04), seam)
    F.build()
    # underside of the bed: mattress bottom, slats, side rails, four giant legs
    wood, wood2 = mat("pk_wood", "#7a5233", 0.7), mat("pk_wood2", "#5e3e26", 0.75)
    C = Batch("pk_bed_under")
    C.box((0.0, -10.0, 34.0), (150.0, 130.0, 2.0), mat("pk_mattress", "#2c2a3f", 0.95))
    dark = mat("pk_dark", "#08060f", 1.0, spec=0.0)                    # the dark beyond: no sky, no stars
    C.box((0.0, -10.0, 60.0), (700.0, 700.0, 2.0), dark)
    for x, y, sx, sy in ((0.0, -150.0, 700.0, 2.0), (0.0, 130.0, 700.0, 2.0), (-160.0, -10.0, 2.0, 700.0), (160.0, -10.0, 2.0, 700.0)):
        C.box((x, y, 30.0), (sx, sy, 60.0), dark)
    for k in range(-9, 10):
        if abs(k * 8.0) < 6.0:
            continue                                                   # the gap over the big mountain
        C.box((k * 8.0, -10.0, 32.2), (4.0, 130.0, 1.6), wood)
    C.box((-75.0, -10.0, 30.5), (3.0, 130.0, 5.0), wood2)
    C.box((75.0, -10.0, 30.5), (3.0, 130.0, 5.0), wood2)
    C.box((0.0, -75.0, 30.5), (150.0, 3.0, 5.0), wood2)
    for x, y in ((-60.0, -62.0), (60.0, -62.0), (-60.0, 40.0), (60.0, 40.0)):
        C.box((x, y, 16.0), (6.0, 6.0, 32.0), wood)                    # legs
        C.box((x, y, 0.6), (8.0, 8.0, 1.2), wood2)
    C.build()
    # the way up: a warm glowing gap in the slats above the mountain + a soft shaft of light
    G = Batch("pk_gap")
    G.box((0.0, -24.0, 33.05), (11.5, 16.0, 0.2), emit_mat("pk_gap_light", "#ffd58a", 6.0))
    G.build(shadows=False)
    S.point((0.0, -24.0, 28.0), "#ffcf8a", 9000.0, 4.0)
    S.point((0.0, -16.0, 16.0), "#ffcf8a", 1200.0, 3.0)
    # mountains of socks: a fabric-coloured core cone covered in lost socks
    mats = {c: mat("pk_sock_" + c[1:], c, 0.95) for c in SOCK_COLS}
    core = mat("pk_sock_core", "#6d5a7a", 0.95)
    B = Batch("pk_socks")
    for (mx, my), R, H in MOUNTAINS:
        B.cone((mx, my, 0.0), R, R * 0.12, H - 0.6, core, sides=14, rot=rng.uniform(0, 1))
        n = int(R * R * 0.5)
        for i in range(n):
            r = R * math.sqrt(rng.random())
            a = rng.uniform(0, 2 * math.pi)
            x, y = mx + r * math.cos(a), my + r * math.sin(a)
            z = max(0.4, (H - 0.6) * (1 - r / R) + rng.uniform(-0.2, 0.5))
            col = rng.choice(SOCK_COLS)
            _sock(B, mats, x, y, z, rng.uniform(0, 360), col, rng.choice([c for c in SOCK_COLS if c != col]), rng)
    for i in range(30):                                                # loose socks on the floor
        x, y = rng.uniform(-60, 60), rng.uniform(-60, 30)
        if abs(x) < 9 and -6 < y < 12:
            continue                                                   # keep the stage clear
        col = rng.choice(SOCK_COLS)
        _sock(B, mats, x, y, 0.4, rng.uniform(0, 360), col, rng.choice(SOCK_COLS), rng)
    B.build()
    # rivers of dust: soft grey bands winding across the floor, dust bunnies along them
    dust, dust2 = mat("pk_dust", "#9a96a8", 1.0), mat("pk_dust2", "#b9b5c6", 1.0)
    D = Batch("pk_dust")
    for x0, y0, a0, n in ((-60.0, -8.0, 10.0, 26), (12.0, 30.0, -100.0, 22), (40.0, -60.0, 150.0, 20)):
        x, y, a = x0, y0, a0
        for k in range(n):
            a += rng.uniform(-14, 14)
            x += 3.0 * math.cos(math.radians(a))
            y += 3.0 * math.sin(math.radians(a))
            if abs(x) < 9 and -6 < y < 12:
                continue
            D.box((x, y, 0.08), (3.6, rng.uniform(3.0, 4.6), 0.16), dust, a)
            if k % 3 == 0:
                D.cone((x + rng.uniform(-1, 1), y + rng.uniform(-1, 1), 0.0), rng.uniform(0.6, 1.1), 0.2,
                       rng.uniform(0.6, 1.2), dust2, sides=7, rot=rng.uniform(0, 3))
    D.build()
    # lost things the size of houses
    T = Batch("pk_things")
    T.cone((-20.0, -14.0, 0.0), 5.5, 5.5, 1.2, mat("pk_coin", "#e0b23a", 0.3, spec=0.8), sides=24)   # a coin
    T.cone((-20.0, -14.0, 1.2), 4.4, 4.4, 0.08, mat("pk_coin2", "#c99a2a", 0.35, spec=0.8), sides=24)
    T.box((22.0, -12.0, 1.3), (16.0, 2.6, 2.6), mat("pk_crayon", "#2563eb", 0.6), 25.0)           # a crayon
    T.box((22.0 + 8.2 * math.cos(math.radians(25)), -12.0 + 8.2 * math.sin(math.radians(25)), 1.3), (1.6, 1.8, 1.8),
          mat("pk_crayon_tip", "#1e40af", 0.6), 25.0)
    T.box((-46.0, -14.0, 3.5), (7.0, 7.0, 7.0), mat("pk_block", "#ef4444", 0.6), 20.0)            # a toy block
    T.box((40.0, 22.0, 1.6), (9.0, 5.0, 2.2), mat("pk_car", "#22c55e", 0.4), -30.0)              # a toy car
    T.box((40.0, 22.0, 3.3), (5.0, 4.4, 1.6), mat("pk_car2", "#86efac", 0.2), -30.0)
    for dx, dy in ((-3.2, -2.6), (3.2, -2.6), (-3.2, 2.6), (3.2, 2.6)):
        c, s = math.cos(math.radians(-30)), math.sin(math.radians(-30))
        T.cone((40.0 + dx * c - dy * s, 22.0 + dx * s + dy * c, 0.0), 1.2, 1.2, 1.0, mat("pk_tyre", "#1f1f24", 0.8), sides=12)
    T.build()
    K.text("А", (-46.0 + 1.2, -14.0 + 3.3, 3.5), 4.5, "#ffffff", rot=(math.radians(90), 0, math.radians(200)))
    # pairs of glowing eyes far away in the dark
    if lk.get("eyes", 1):
        E = Batch("pk_eyes")
        cols = [emit_mat("pk_eye_y", "#ffe14a", 7.0), emit_mat("pk_eye_g", "#7dff6a", 7.0), emit_mat("pk_eye_r", "#ff3b3b", 7.0)]
        for i in range(70):
            a = rng.uniform(math.radians(200), math.radians(340))
            r = rng.uniform(42, 70)
            x, y, z = r * math.cos(a), -10.0 + r * math.sin(a), rng.uniform(1.0, 9.0)
            m = rng.choice(cols)
            yaw = math.degrees(math.atan2(-x, -10.0 - y)) + 90.0
            for sx in (-0.55, 0.55):
                E.box((x + sx * math.cos(math.radians(yaw)), y + sx * math.sin(math.radians(yaw)), z), (0.7, 0.15, 0.32), m, yaw)
        E.build(shadows=False)
    S.point((0.0, 6.0, 14.0), "#8f7cff", 2500.0, 6.0)                 # cold fill on the stage
    S.point((-30.0, -30.0, 18.0), "#6c5ce7", 3000.0, 8.0)
    S.point((30.0, -30.0, 18.0), "#6c5ce7", 3000.0, 8.0)
