"""most: the old bridge over the river after it collapsed, the blue bus stuck at the broken edge (saved set).
Russian edition, 2026-12-06. For the evening news shot.

The river runs along x (y -10 .. -70). The near bank (y > -10) is grass with a railing, police barriers and a sign
«ОПАСНО»; actors stand near the origin. The old bridge crosses the river at x = -26 (along y): stone piers, steel
railings, the middle span broken off and lying in the water, the blue city bus tilted nose-down at the broken edge.
Houses and trees on the far bank. Env BUS=0 leaves the bus out (the bridge before the accident needs INTACT=1).
"""
import math
import os

import bpy

import sets as S
import sets_school as K
from sets import Batch, mat, emit_mat, plane


def _railing(B, x0, y0, x1, y1, z, material, step=1.6, h=2.2):
    """Steel railing from (x0, y0) to (x1, y1) standing on height z: posts every `step`, top rail + middle rail."""
    ln = math.hypot(x1 - x0, y1 - y0)
    n = max(1, int(round(ln / step)))
    along_x = abs(x1 - x0) >= abs(y1 - y0)
    for i in range(n + 1):
        u = i / n
        B.box((x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z + h / 2), (0.22, 0.22, h), material)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    for zz, t in ((z + h, 0.28), (z + h * 0.5, 0.16)):
        B.box((cx, cy, zz), (ln, t, t) if along_x else (t, ln, t), material)


def build(rng, lk):
    plane("mo_grass", -600, -10, 600, 600, 0.0, S.grass_mat("mo_grass"))
    plane("mo_grass_far", -600, -600, 600, -70, 0.0, S.grass_mat("mo_grass2"))
    water = mat("mo_water", "#2f6f9e", 0.06, emit=0.05, spec=0.9)
    plane("mo_water", -600, -70, 600, -10, -2.5, water)
    G = Batch("mo_banks")
    bank = mat("mo_bank", "#8b7d6b", 0.9)
    G.box((0, -10.5, -1.2), (1200.0, 1.0, 2.6), bank)                         # near embankment wall
    G.box((0, -69.5, -1.2), (1200.0, 1.0, 2.6), bank)
    G.box((0, -4.0, 0.08), (1200.0, 6.0, 0.16), S.concrete_mat("mo_walk"))    # riverside path
    rail = mat("mo_rail", "#334155", 0.4)
    for x0, x1 in ((-300.0, -32.0), (-20.0, 300.0)):                         # railing along the river (gap: bridge)
        _railing(G, x0, -9.6, x1, -9.6, 0.0, rail)
    G.build()
    # the old bridge across the river at x = -26
    BX, BW = -26.0, 10.0
    stone, deck = mat("mo_stone", "#a39787", 0.85), mat("mo_deck", "#5b5f66", 0.8)
    steel = mat("mo_steel", "#4b5563", 0.45)
    intact = os.environ.get("INTACT") == "1"
    Br = Batch("mo_bridge")
    for y in (-24.0, -56.0):                                                  # piers
        Br.box((BX, y, -1.0), (BW + 2.0, 4.0, 8.0), stone)
    spans = [(-10.0, -30.0), (-50.0, -70.0)] if not intact else [(-10.0, -70.0)]
    for y0, y1 in spans:
        Br.box((BX, (y0 + y1) / 2, 3.2), (BW, abs(y1 - y0), 1.2), deck)
        for sd in (-1, 1):
            Br.box((BX + sd * (BW / 2 - 0.3), (y0 + y1) / 2, 4.0), (0.6, abs(y1 - y0), 0.4), stone)   # kerb
            _railing(Br, BX + sd * (BW / 2 - 0.3), y0, BX + sd * (BW / 2 - 0.3), y1, 3.8, steel)
    Br.box((BX, -6.0, 1.9), (BW, 8.0, 3.8), deck)                             # ramp onto the bridge (deck level)
    for sd in (-1, 1):
        Br.box((BX + sd * (BW / 2 - 0.3), -6.0, 4.0), (0.6, 8.0, 0.4), stone)
        _railing(Br, BX + sd * (BW / 2 - 0.3), -2.0, BX + sd * (BW / 2 - 0.3), -9.2, 3.8, steel)   # stops short of the span post at -10
    Br.build()
    if not intact:
        # the broken middle span: two slabs tilted into the water, jagged ends, bits of railing
        for (cy, cz, pitch, yaw) in ((-35.5, 0.6, 18, 0), (-44.5, 0.0, -14, 8)):
            sl = S.box("mo_slab", (BX, cy, cz), (BW, 10.0, 1.2), deck, yaw=yaw)
            sl.rotation_euler = (math.radians(pitch), 0, math.radians(yaw))
        F = Batch("mo_jagged")
        for k in range(5):
            F.box((BX - 4.0 + k * 2.0, -30.4 - (k % 2) * 0.6, 3.4 - (k % 3) * 0.3), (1.6, 1.0, 1.0), deck)       # jagged edge
            F.box((BX - 4.0 + k * 2.0, -49.6 + (k % 2) * 0.6, 3.4 - (k % 3) * 0.3), (1.6, 1.0, 1.0), deck)
        F.build()
        if os.environ.get("BUS", "1") != "0":
            # balanced on the broken edge (y -30, deck top 3.8): front wheels over the gap, nose down 22 deg,
            # back end lifted like a seesaw. Pitch is about the bus's own length axis' normal (local y).
            th = math.radians(22.0)
            bus = K.city_bus((BX, -30.0 + 5.5 * math.cos(th), 3.8 + 5.5 * math.sin(th)), yaw=-90)
            bus.rotation_euler = (0, th, math.radians(-90))
        # police barriers, cones and the sign at the bridge entrance
        P = Batch("mo_police")
        red, white = mat("mo_red", "#dc2626", 0.5), mat("mo_white", "#f8fafc", 0.5)
        for k in range(4):
            x = BX - 4.5 + k * 3.0
            P.box((x, -1.0, 1.4), (2.6, 0.25, 0.5), red if k % 2 else white)
            P.box((x, -1.0, 0.7), (0.2, 0.6, 1.4), white)
        for x in (BX - 7.0, BX + 7.0, BX - 3.0, BX + 3.0):
            P.cone((x, 2.5, 0.0), 0.6, 0.12, 1.6, mat("mo_cone", "#f97316", 0.5), sides=12)
        P.box((BX + 8.5, 0.0, 2.5), (0.2, 0.2, 5.0), mat("mo_pole", "#94a3b8", 0.3))
        P.box((BX + 8.5, 0.05, 4.6), (4.0, 0.15, 1.8), mat("mo_sign", "#facc15", 0.5))
        P.build()
        K.text("ОПАСНО", (BX + 8.5, 0.2, 4.6), 0.8, "#111111", rot=(math.radians(90), 0, math.radians(180)))
        for x, c in ((BX - 9.0, "#3b82f6"), (BX + 11.5, "#ef4444")):          # police lights on a car roof
            Car = Batch("mo_car")
            Car.box((x, 8.0, 1.6), (4.6, 8.0, 2.0), mat("mo_carbody", "#f8fafc", 0.4))
            Car.box((x, 8.0, 3.1), (4.0, 4.6, 1.4), mat("mo_carglass", "#1f2937", 0.2))
            Car.box((x, 8.0, 4.0), (2.4, 0.8, 0.5), emit_mat("mo_siren_%s" % c, c, 6.0))
            Car.box((x + 2.32, 8.0, 1.6), (0.05, 7.0, 0.6), mat("mo_carstripe", "#2563eb", 0.4))
            Car.build()
    # far bank: houses and trees; near bank: trees and lamps
    for k, c in enumerate(("#f4c7a1", "#c7d7f0", "#f2e3a0", "#d9c2e8", "#b9e2c8")):
        x = -90.0 + k * 40.0
        H = Batch("mo_house%d" % k)
        H.box((x, -92.0, 9.0), (22.0, 14.0, 18.0), mat("mo_hwall%d" % k, c, 0.75))
        H.cone((x, -92.0, 18.0), 15.5, 0.0, 6.0, mat("mo_hroof", "#7f1d1d", 0.7), sides=4, rot=math.pi / 4)
        for wi in range(3):
            H.box((x - 6.0 + wi * 6.0, -84.9, 10.0), (2.8, 0.2, 3.0), emit_mat("mo_win", "#ffe7b0", 1.2))
        H.build()
    T = Batch("mo_trees")
    leaf, trunk = mat("mo_leaf", "#3f8f48", 0.8), mat("mo_trunk", "#6b4423", 0.9)
    for x in (-110.0, -70.0, 10.0, 50.0, 90.0):
        K._round_tree(T, x + rng.uniform(-4, 4), -78.0, 1.3, leaf, trunk, rng)
    for x in (-70.0, 48.0, 70.0):
        K._round_tree(T, x, 18.0 + rng.uniform(0, 4), 1.2, leaf, trunk, rng)
    T.build()
    for x in (-8.0, 22.0):
        K.place("lamp", (x, -6.6, 0.16), yaw=180, scale=0.9, occ=True)
