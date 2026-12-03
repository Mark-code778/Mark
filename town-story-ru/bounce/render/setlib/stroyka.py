"""stroyka: a construction site (saved set; metadata in stroyka.json). Russian edition, 2026-12-02.

Behind the actors (y -14 and further): an unfinished concrete frame building (columns + floor slabs, rebar sticking
out), a yellow tower crane with a hanging hook, a corrugated site fence with a sign СТРОЙКА on screen-left, a
watchman's booth on screen-right, a cement mixer, stacks of slabs, a sand pile, orange cones and a striped barrier.
Ground: packed dirt with a concrete path. Actors stand around the origin; the camera side (+y) is open.
"""
import math

import sets as S
import sets_school as K
from sets import Batch, mat, emit_mat, plane, _noise_mat


def build(rng, lk):
    try:
        dirt = _noise_mat("st_dirt", "#a07a55", "#8c6a48", scale=9.0, rough=0.95, bump=0.15, detail=4)
    except Exception:
        dirt = mat("st_dirt", "#a07a55", 0.95)
    plane("st_dirt", -140, -90, 140, 90, 0.0, dirt)
    plane("st_path", -3.5, -12, 3.5, 60, 0.02, S.concrete_mat("st_path", "#c9c5bd"))
    plane("st_street", -140, 26, 140, 40, 0.025, S.asphalt_mat("st_street"))
    plane("st_grass", -140, 40, 140, 90, 0.02, S.grass_mat("st_grass"))
    conc, conc2 = mat("st_conc", "#b8b4ac", 0.85), mat("st_conc2", "#a19c93", 0.85)
    rebar = mat("st_rebar", "#6b4f3a", 0.6)
    yellow, ydark = mat("st_yellow", "#f5b700", 0.5), mat("st_ydark", "#c99500", 0.5)
    orange, white = mat("st_orange", "#f97316", 0.5), mat("st_white", "#f8fafc", 0.5)
    # ---- the unfinished building: 3 floors of slabs on columns, behind the stage
    B = Batch("st_frame")
    Y0, W, D = -30.0, 44.0, 14.0
    for fl in range(4):
        z = fl * 7.0
        B.box((0, Y0, z + 0.4), (W, D, 0.8), conc if fl % 2 else conc2)
    for fl in range(3):
        for cx in range(-20, 21, 8):
            for cy in (Y0 - D / 2 + 0.8, Y0 + D / 2 - 0.8):
                B.box((cx, cy, fl * 7.0 + 0.8 + 3.1), (1.1, 1.1, 6.2), conc)
    for cx in range(-20, 21, 4):                                     # rebar sticking out of the top slab
        for cy in (Y0 - 4, Y0 + 4):
            B.box((cx, cy, 21.8 + 1.2), (0.12, 0.12, 2.4), rebar)
    net = mat("st_net", "#15803d", 0.8)                                # green safety net: a grid of straps
    for k in range(9):
        B.box((-19.0 + k * 1.5, Y0 + D / 2 + 0.6, 10.5), (0.12, 0.1, 20.0), net)
    for k in range(13):
        B.box((-13.0, Y0 + D / 2 + 0.6, 1.0 + k * 1.6), (12.2, 0.1, 0.12), net)
    B.build()
    # ---- tower crane (yellow lattice-like mast, jib, counter-jib, hook)
    C = Batch("st_crane")
    mx, my = 26.0, -24.0
    for z in range(0, 48, 4):
        C.box((mx, my, z + 2), (1.8, 1.8, 0.3), yellow)
        for sx in (-0.8, 0.8):
            for sy in (-0.8, 0.8):
                C.box((mx + sx, my + sy, z + 2), (0.25, 0.25, 4.0), ydark)
    C.box((mx - 14, my, 49.0), (40.0, 1.4, 1.4), yellow)             # jib toward the site
    C.box((mx + 11, my, 49.0), (10.0, 1.6, 1.6), yellow)
    C.box((mx + 14, my, 47.5), (4.0, 2.6, 3.0), conc2)               # counterweight
    C.box((mx + 1.5, my, 51.5), (3.0, 2.2, 2.6), white)              # cab
    C.box((mx - 22, my, 36.5), (0.12, 0.12, 24.0), mat("st_cable", "#111827", 0.4))
    C.box((mx - 22, my, 24.0), (1.0, 1.0, 1.2), mat("st_hook", "#ef4444", 0.4))
    C.build()
    # ---- corrugated fence along both sides, with a sign
    F = Batch("st_fence")
    fence = mat("st_fence", "#3b82a0", 0.55)
    for side in (-1, 1):
        x0 = side * 9.0
        x1 = side * 60.0
        n = int(abs(x1 - x0) / 2.0)
        for k in range(n):
            x = x0 + side * (k + 0.5) * 2.0
            F.box((x, -11.0, 2.6), (1.9, 0.18, 5.2), fence if k % 2 else mat("st_fence2", "#357493", 0.55))
    F.build()
    plate = Batch("st_signplate")
    plate.box((-16.0, -10.75, 3.6), (8.4, 0.15, 2.2), white)
    plate.box((-16.0, -10.7, 3.6), (8.0, 0.12, 1.8), orange)
    plate.build()
    K.text("СТРОЙКА", (-16.0, -10.55, 3.6), 1.05, "#ffffff", extrude=0.03)
    # ---- watchman's booth (screen-right) with a window and a lamp
    Bt = Batch("st_booth")
    Bt.box((14.0, -6.0, 3.0), (5.0, 4.0, 6.0), mat("st_booth", "#e0d6c2", 0.7))
    Bt.box((14.0, -6.0, 6.2), (5.6, 4.6, 0.4), mat("st_booth_roof", "#7f1d1d", 0.6))
    Bt.box((14.0, -3.95, 3.8), (2.4, 0.1, 1.8), emit_mat("st_booth_win", "#ffe6a8", 1.4))
    Bt.box((15.8, -3.95, 2.4), (1.2, 0.1, 4.8), mat("st_booth_door", "#5b3a29", 0.6))
    Bt.build()
    # ---- cement mixer, slab stacks, sand pile, cones, barrier
    M = Batch("st_mixer")
    M.box((-10.0, -6.5, 1.0), (3.4, 2.2, 0.6), orange)
    M.cone((-10.0, -6.5, 1.3), 1.3, 0.6, 2.4, orange, sides=10)
    M.box((-10.0, -6.5, 0.5), (0.6, 2.4, 1.0), mat("st_wheel", "#111827", 0.6))
    M.build()
    P = Batch("st_slabs")
    for k in range(4):
        P.box((-20.0, -4.0, 0.35 + k * 0.7), (6.0, 3.0, 0.6), conc if k % 2 else conc2)
    P.cone((19.0, 3.0, 0.0), 4.2, 0.4, 2.6, mat("st_sand", "#e3c48e", 0.95), sides=12)
    P.build()
    for (x, y) in ((-6.0, -3.0), (6.0, -3.5), (8.0, 4.0), (-8.0, 4.5)):
        cn = Batch("st_cone")
        cn.cone((x, y, 0.0), 0.5, 0.06, 1.3, orange, sides=10)
        cn.box((x, y, 0.75), (0.75, 0.75, 0.18), white)
        cn.box((x, y, 0.05), (1.1, 1.1, 0.1), mat("st_cone_base", "#111827", 0.6))
        cn.build()
    Bar = Batch("st_barrier")
    for k in range(8):
        Bar.box((-3.0 + k * 0.85, -8.5, 1.4), (0.85, 0.12, 0.5), white if k % 2 else mat("st_red", "#dc2626", 0.5))
    for x in (-3.4, 3.4):
        Bar.box((x, -8.5, 0.75), (0.2, 0.2, 1.5), white)
    Bar.build()
    # ---- houses across the street
    for k, c in enumerate(("#fca5a5", "#93c5fd", "#fde68a", "#86efac")):
        H = Batch("st_house%d" % k)
        x = -36 + k * 24
        H.box((x, 52.0, 6.0), (16.0, 10.0, 12.0), mat("st_hwall%d" % k, c, 0.7))
        H.cone((x, 52.0, 12.0), 11.5, 0.0, 5.0, mat("st_hroof", "#7f1d1d", 0.7), sides=4, rot=math.pi / 4)
        H.build()
