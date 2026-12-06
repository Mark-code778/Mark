"""ostanovka: a city bus stop on a street, with a blue city bus at the curb (saved set). Russian edition, 2026-12-06.

Actors stand on the sidewalk near the origin. Behind them (-y) the road, the blue bus parked at the curb with its
doors toward the sidewalk, and a row of apartment blocks across the street. To the right (+x) the glass bus shelter
with a bench and the stop sign «ОСТАНОВКА». Behind the camera (+y) shops: «ПРОДУКТЫ», «АПТЕКА».
Env BUS=1 parks the bus in the set (previews); stories add it as a plan prop; the bus is sets_school.city_bus (also a prop: kind city_bus) for arriving / leaving.
"""
import math
import os

import bpy

import sets as S
import sets_school as K
from sets import Batch, mat, emit_mat, plane


def build(rng, lk):
    lawn, concrete, asphalt = S.grass_mat("os_lawn"), S.concrete_mat("os_walk"), S.asphalt_mat("os_road")
    plane("os_lawn", -600, -600, 600, 600, 0.0, lawn)
    white, yellow = mat("os_white", "#f6f6f4", 0.55), mat("os_yline", "#f2c230", 0.6)
    G = Batch("os_ground")
    G.box((0, 0.75, 0.08), (600.0, 10.5, 0.16), concrete)                    # near sidewalk y -4.5 .. 6
    for k in range(-50, 51):
        G.box((k * 6.0, 0.75, 0.165), (0.12, 10.5, 0.01), mat("os_joint", "#a9a5b0", 0.9))
    G.box((0, -4.7, 0.12), (600.0, 0.5, 0.24), mat("os_curb", "#e2dfe6", 0.8))
    G.box((0, -15.0, 0.03), (600.0, 20.0, 0.06), asphalt)                     # road y -25 .. -5
    G.box((0, -15.0, 0.07), (600.0, 0.25, 0.02), yellow)
    for k in range(-40, 41):
        G.box((k * 9.0, -9.6, 0.07), (4.0, 0.25, 0.02), white)
        G.box((k * 9.0, -20.4, 0.07), (4.0, 0.25, 0.02), white)
    G.box((-4.0, -7.0, 0.065), (34.0, 4.0, 0.02), mat("os_busbay", "#e8d44d", 0.6))    # yellow bus bay
    for k in range(9):                                                         # zig-zag marks of the bay
        G.box((-19.0 + k * 3.75, -7.0, 0.075), (0.3, 3.6, 0.02), white)
    G.box((0, -27.5, 0.08), (600.0, 5.0, 0.16), concrete)                     # far sidewalk
    G.build()
    # bus shelter at the right: back wall at y 5.2, open toward the road
    steel, roofm = mat("os_steel", "#475569", 0.35), mat("os_roof", "#1e3a8a", 0.5)
    pane = mat("os_pane", "#d4ebfa", 0.1, emit=0.04, spec=0.9)
    Sh = Batch("os_shelter")
    X0, X1 = 14.0, 24.0
    for x in (X0, X1):
        for y in (-1.0, 5.0):
            Sh.box((x, y, 4.0), (0.35, 0.35, 8.0), steel)
    Sh.box(((X0 + X1) / 2, 2.0, 8.2), (X1 - X0 + 1.4, 7.6, 0.45), roofm)                     # roof
    Sh.box(((X0 + X1) / 2, 5.05, 4.6), (X1 - X0 - 0.4, 0.12, 6.4), pane)                     # back glass
    Sh.box((X1 + 0.05, 2.0, 4.6), (0.12, 5.6, 6.4), pane)                                     # side glass
    Sh.box(((X0 + X1) / 2, 4.2, 1.6), (X1 - X0 - 1.2, 1.4, 0.3), mat("os_bench", "#9a5b2e", 0.6))
    for x in (X0 + 1.2, X1 - 1.2):
        Sh.box((x, 4.2, 0.8), (0.3, 1.0, 1.5), steel)
    Sh.box((X0 + 3.5, 4.8, 4.4), (3.6, 0.1, 4.6), emit_mat("os_ad", "#f9a8d4", 0.8))          # ad poster (in front of the glass)
    Sh.box(((X0 + X1) / 2, -0.95, 8.7), (X1 - X0 + 1.0, 0.25, 0.9), mat("os_band", "#1d4ed8", 0.5))
    Sh.build()
    K.text("ОСТАНОВКА", ((X0 + X1) / 2, -1.12, 8.7), 0.7, "#ffffff", rot=(math.radians(90), 0, 0))
    Sh3 = Batch("os_band2")
    Sh3.box(((X0 + X1) / 2, 5.4, 8.7), (X1 - X0 + 1.0, 0.25, 0.9), mat("os_band", "#1d4ed8", 0.5))
    Sh3.build()
    K.text("ОСТАНОВКА", ((X0 + X1) / 2, 5.57, 8.7), 0.7, "#ffffff", rot=(math.radians(90), 0, math.radians(180)))
    K.text("ТРЕНИРУЙСЯ!", (X0 + 3.5, 4.66, 5.4), 0.45, "#7e22ce", rot=(math.radians(90), 0, 0))
    # stop sign on a pole at the curb: blue plate with a white bus and the route number
    P = Batch("os_sign")
    P.box((9.0, -3.6, 4.5), (0.25, 0.25, 9.0), mat("os_pole", "#94a3b8", 0.3))
    P.box((9.0, -3.6, 8.2), (2.4, 0.15, 2.4), mat("os_plate", "#1d4ed8", 0.5))
    P.box((9.0, -3.5, 8.3), (1.5, 0.1, 0.8), white)
    P.box((9.0, -3.6, 6.3), (2.4, 0.15, 1.0), mat("os_plate2", "#fde047", 0.5))
    P.build()
    K.text("А", (9.0, -3.42, 8.3), 0.6, "#1d4ed8", rot=(math.radians(90), 0, math.radians(180)))
    K.text("12  24", (9.0, -3.5, 6.3), 0.55, "#111111", rot=(math.radians(90), 0, math.radians(180)))
    # the blue bus at the curb, doors toward the sidewalk; middle door right behind the actors
    if os.environ.get("BUS") == "1":                       # in stories the bus is a plan prop ("city_bus")
        K.city_bus((0.0, -9.6, 0.06), yaw=0)
    # apartment blocks across the street
    for k, c in enumerate(("#f4c7a1", "#c7d7f0", "#f2e3a0", "#d9c2e8", "#b9e2c8", "#f4b6b6", "#cfd8dc")):
        x = -96.0 + k * 32.0
        hgt = 26.0 + (k * 7) % 12
        A = Batch("os_block%d" % k)
        A.box((x, -46.0, hgt / 2), (26.0, 14.0, hgt), mat("os_bwall%d" % k, c, 0.75))
        A.box((x, -46.0, hgt + 0.4), (26.6, 14.6, 0.8), mat("os_broof", "#64748b", 0.6))
        for fl in range(int((hgt - 3) // 5)):
            for wi in range(4):
                A.box((x - 9.0 + wi * 6.0, -38.95, 4.0 + fl * 5.0), (2.8, 0.2, 2.6),
                      emit_mat("os_win", "#cfe8ff", 0.6))
        A.box((x, -38.9, 1.8), (3.0, 0.3, 3.6), mat("os_bdoor", "#7c4a2a", 0.5))
        A.build()
    # shops behind the camera
    for k, (c, word) in enumerate((("#fef3c7", "ПРОДУКТЫ"), ("#dcfce7", "АПТЕКА"), ("#e0e7ff", "КАФЕ"),
                                   ("#fde2e2", "ЦВЕТЫ"))):
        x = -42.0 + k * 28.0
        Sh2 = Batch("os_shop%d" % k)
        Sh2.box((x, 46.0, 8.0), (24.0, 12.0, 16.0), mat("os_swall%d" % k, c, 0.75))
        Sh2.box((x, 39.9, 3.6), (14.0, 0.2, 5.6), emit_mat("os_swin", "#bfe3ff", 0.7))
        Sh2.box((x, 39.8, 8.6), (16.0, 0.3, 2.0), mat("os_sboard", "#1f2937", 0.5))
        Sh2.build()
        K.text(word, (x, 39.6, 8.6), 1.1, "#fde047", rot=(math.radians(90), 0, math.radians(180)))
    # trees and lamps along the near sidewalk, a bin and a bench
    T = Batch("os_trees")
    leaf, trunk = mat("os_leaf", "#3fa548", 0.8), mat("os_trunk", "#7a4a2c", 0.9)
    for x in (-40.0, -26.0, 36.0, 52.0):
        K._round_tree(T, x, 5.0, 1.2, leaf, trunk, rng)
    for x in (-56.0, -28.0, 0.0, 28.0, 56.0):
        K._round_tree(T, x + 14.0, 32.0, 1.1, leaf, trunk, rng)
    for x in (-80.0, -48.0, -16.0, 16.0, 48.0, 80.0):
        K._round_tree(T, x + 6, -31.5, 1.1, leaf, trunk, rng)
    T.build()
    for x in (-18.0, 30.0):
        K.place("lamp", (x, 5.2, 0.16), yaw=180, scale=0.9, occ=True)
    K.place("bin", (12.0, 5.0, 0.16), occ=True)
