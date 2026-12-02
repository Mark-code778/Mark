"""town_hall: the square in front of the town hall, "МЭРИЯ" (saved set). Russian edition, 2026-12-02.

A pale columned building with steps behind the actors (front face at y -16), a sign МЭРИЯ over the columns, two
flag poles, a paved square with lamp posts, benches and trees at the sides, the street and houses behind the camera.
"""
import math

import sets as S
import sets_school as K
from sets import Batch, mat, emit_mat, plane


def build(rng, lk):
    Y = -16.0
    plane("th_square", -120, -60, 120, 80, 0.0, S.concrete_mat("th_paving", "#d6d0c4"))
    for x0, x1 in ((-120, -32), (32, 120)):
        plane("th_grass", x0, -60, x1, 10, 0.02, S.grass_mat("th_grass"))
    plane("th_road", -120, 22, 120, 34, 0.02, S.asphalt_mat("th_road"))
    stone, light, roof = mat("th_stone", "#efe6d2", 0.7), mat("th_light", "#fbf7ee", 0.6), mat("th_roof", "#5b6b7a", 0.6)
    win = emit_mat("th_window", "#bfe1ff", 0.9)
    B = Batch("th_building")
    B.box((0, Y - 12, 10.0), (60.0, 24.0, 20.0), stone)                      # main block
    B.box((0, Y - 12, 20.6), (62.0, 25.0, 1.2), light)                        # cornice
    B.box((0, Y - 12, 23.0), (14.0, 14.0, 4.0), light)                        # clock tower base
    B.box((0, Y - 12, 26.5), (10.0, 10.0, 3.0), roof)
    B.cone((0, Y - 12, 28.0), 5.0, 0.0, 6.0, roof, sides=4, rot=math.pi / 4)
    B.box((0, Y + 0.6, 22.4), (1.2, 0.2, 1.2), mat("th_clockface", "#ffffff", 0.4))
    for k in range(3):                                                         # steps
        B.box((0, Y + 2.6 - k * 0.9, 0.35 + k * 0.7), (26.0 - k * 2, 2.4, 0.7), light)
    B.box((0, Y + 0.6, 2.4), (24.0, 3.0, 0.4), light)                         # porch
    for k in range(6):                                                         # columns
        x = -10.0 + k * 4.0
        B.box((x, Y + 1.2, 9.8), (1.3, 1.3, 14.4), light)
        B.box((x, Y + 1.2, 2.9), (1.8, 1.8, 0.6), light)
        B.box((x, Y + 1.2, 16.8), (1.8, 1.8, 0.6), light)
    B.box((0, Y + 1.4, 18.0), (25.0, 2.6, 1.8), light)                        # architrave (sign board)
    B.cone((0, Y + 1.3, 18.9), 13.5, 0.0, 3.2, light, sides=3, rot=math.pi / 2)   # pediment (rough)
    for x in (-24, -18, 18, 24):                                               # windows
        for z in (5.0, 13.0):
            B.box((x, Y + 0.05, z), (3.2, 0.2, 4.2), mat("th_wframe", "#ffffff", 0.5))
            B.box((x, Y + 0.12, z), (2.6, 0.1, 3.6), win)
    B.box((0, Y - 0.2, 6.0), (5.0, 0.3, 7.6), mat("th_door", "#6b3e22", 0.5))   # big door
    B.build()
    K.text("МЭРИЯ", (0, Y + 2.75, 18.0), 1.6, "#1f2a44")
    # flags (white-blue-red stripes) on two poles
    for x in (-17.0, 17.0):
        P = Batch("th_flag")
        P.box((x, Y + 4.0, 7.0), (0.3, 0.3, 14.0), mat("th_pole", "#cbd5e1", 0.3))
        for i, c in enumerate(("#ffffff", "#2563eb", "#dc2626")):
            P.box((x + 2.0, Y + 4.0, 13.2 - i * 0.9), (3.6, 0.1, 0.9), mat("th_flag%d" % i, c, 0.6))
        P.build()
    # lamp posts, benches, trees, bins around the square
    for x in (-22.0, 22.0):
        for y in (-6.0, 8.0):
            L = Batch("th_lamp")
            L.box((x, y, 4.0), (0.35, 0.35, 8.0), mat("th_lamp_pole", "#1f2937", 0.4))
            L.box((x, y, 8.4), (1.0, 1.0, 1.0), emit_mat("th_lamp_glow", "#fff3c4", 2.0))
            L.build()
    for x in (-27.0, 27.0):
        Bn = Batch("th_bench")
        wood = mat("th_bench_wood", "#9a5b2e", 0.6)
        Bn.box((x, 1.0, 1.5), (1.6, 5.0, 0.3), wood)
        Bn.box((x + (0.8 if x > 0 else -0.8), 1.0, 2.4), (0.3, 5.0, 1.6), wood)
        Bn.build()
        for y in (-10.0, 14.0):
            T = Batch("th_tree")
            T.box((x + (3 if x > 0 else -3), y, 2.5), (1.0, 1.0, 5.0), mat("th_trunk", "#6b4423", 0.7))
            T.cone((x + (3 if x > 0 else -3), y, 4.0), 3.6, 0.0, 8.0, mat("th_leaves", "#2f8f46", 0.7), sides=8)
            T.build()
    # houses across the street (behind the camera side)
    for k, c in enumerate(("#fca5a5", "#93c5fd", "#fde68a", "#86efac", "#c4b5fd")):
        H = Batch("th_house%d" % k)
        x = -48 + k * 24
        H.box((x, 46.0, 7.0), (16.0, 10.0, 14.0), mat("th_hwall%d" % k, c, 0.7))
        H.cone((x, 46.0, 14.0), 11.5, 0.0, 5.0, mat("th_hroof", "#7f1d1d", 0.7), sides=4, rot=math.pi / 4)
        H.build()
