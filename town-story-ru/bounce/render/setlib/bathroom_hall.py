"""bathroom_hall: a home bathroom and the hallway outside it, seen like a doll's house (saved set). 2026-12-02.

A wall along y at x = 0 splits the stage: the BATHROOM on screen-left (x < 0: blue tiles, sink + mirror, bathtub,
toilet) and the HALLWAY on screen-right (x > 0: wallpaper, family pictures, coat rack). The bathroom door sits in the
wall at y -1.5..1.5 (closed; a sign "ВАННАЯ" on the hallway side). Someone in the bathroom at (-4, 0) facing +x
(yaw -90) can push a long nose straight through the door into the hallway, toward someone at (5, 0) facing -x.
Indoor: every outer wall and the ceiling are cutaways; the middle wall stays (the camera comes from +y).
"""
import math

import sets as S
import sets_school as K
from sets import Batch, mat, emit_mat, plane, cutaway, _noise_mat


def build(rng, lk):
    X0, X1, Y0, Y1, H = -16.0, 16.0, -9.0, 16.0, 10.5
    tiles = K.checker_mat("bh_tiles", "#e8f4fb", "#9fd3ee", 1.2)
    plane("bh_tile_floor", X0 - 30, Y0 - 30, 0.0, Y1 + 30, 0.0, tiles)
    try:
        wood = _noise_mat("bh_wood", "#b07a4a", "#9b6a3e", scale=6.0, rough=0.5, bump=0.08, detail=2)
    except Exception:
        wood = mat("bh_wood", "#b07a4a", 0.5)
    plane("bh_wood_floor", 0.0, Y0 - 30, X1 + 30, Y1 + 30, 0.0, wood)
    btile, bwall = mat("bh_btile", "#bfe3f5", 0.35), mat("bh_bwall", "#e6f5fc", 0.7)
    paper, wain = mat("bh_paper", "#f3d7c9", 0.8), mat("bh_wain", "#7b5c86", 0.6)
    trim = mat("bh_trim", "#ffffff", 0.5)
    white = mat("bh_white", "#fbfbfb", 0.25)

    def bath_wall(B, c, size):
        B.box((c[0], c[1], 2.5), (size[0], size[1], 5.0), btile)
        B.box((c[0], c[1], 5.0 + (H - 5.0) / 2), (size[0], size[1], H - 5.0), bwall)

    def hall_wall(B, c, size):
        B.box((c[0], c[1], 1.8), (size[0], size[1], 3.6), wain)
        B.box((c[0], c[1], 3.6 + (H - 3.6) / 2), (size[0], size[1], H - 3.6), paper)

    # back walls (y = Y0): bathroom half and hallway half
    B = Batch("bh_back")
    bath_wall(B, (X0 / 2, Y0 - 0.25), (-X0, 0.5))
    hall_wall(B, (X1 / 2, Y0 - 0.25), (X1, 0.5))
    B.box((-8.0, Y0 + 0.3, 3.2), (4.0, 2.2, 0.3), white)                      # sink counter
    B.box((-8.0, Y0 + 0.9, 1.6), (1.0, 1.0, 3.2), white)                      # sink pedestal
    B.box((-8.0, Y0 + 0.45, 4.1), (0.25, 0.25, 1.4), mat("bh_tap", "#cbd5e1", 0.2))
    B.box((-8.0, Y0 + 0.32, 6.9), (3.6, 0.12, 3.8), mat("bh_mirror_frame", "#94a3b8", 0.3))
    B.box((-8.0, Y0 + 0.4, 6.9), (3.2, 0.08, 3.4), mat("bh_mirror", "#dbeafe", 0.05))
    B.box((-10.2, Y0 + 0.5, 3.55), (0.35, 0.35, 0.6), mat("bh_cup", "#f472b6", 0.4))           # toothbrush cup
    B.box((-10.2, Y0 + 0.5, 4.1), (0.08, 0.08, 0.8), mat("bh_brush", "#22c55e", 0.4))
    for k, (x, c) in enumerate(((5.0, "#93c5fd"), (9.0, "#fca5a5"), (13.0, "#fde68a"))):            # family pictures
        B.box((x, Y0 + 0.32, 6.2), (2.6, 0.12, 2.0), mat("bh_frame", "#5b3a29", 0.5))
        B.box((x, Y0 + 0.4, 6.2), (2.2, 0.06, 1.6), mat("bh_pic%d" % k, c, 0.6))
    cutaway(B.build(), (0, Y0, 0), (0, 1, 0))
    F = Batch("bh_front")
    bath_wall(F, (X0 / 2, Y1 + 0.25), (-X0, 0.5))
    hall_wall(F, (X1 / 2, Y1 + 0.25), (X1, 0.5))
    cutaway(F.build(), (0, Y1, 0), (0, -1, 0))
    L = Batch("bh_left")
    bath_wall(L, (X0 - 0.25, 0), (0.5, Y1 - Y0))
    L.box((X0 + 2.2, 2.0, 1.4), (4.0, 9.0, 2.8), white)                       # bathtub
    L.box((X0 + 2.2, 2.0, 2.7), (3.2, 8.2, 0.3), mat("bh_water", "#7dd3fc", 0.05))
    cutaway(L.build(), (X0 + 4.4, 0, 0), (1, 0, 0))
    R = Batch("bh_right")
    hall_wall(R, (X1 + 0.25, 0), (0.5, Y1 - Y0))
    R.box((X1 - 0.6, -3.0, 6.5), (0.3, 4.0, 0.3), mat("bh_rack", "#5b3a29", 0.5))                  # coat rack
    for k, c in enumerate(("#ef4444", "#2563eb", "#f59e0b")):
        R.box((X1 - 0.9, -4.3 + k * 1.3, 5.0), (0.5, 1.0, 2.6), mat("bh_coat%d" % k, c, 0.7))
    cutaway(R.build(), (X1, 0, 0), (-1, 0, 0))
    # the middle wall (x = 0) with the bathroom door; it stays visible (camera is on +y)
    M = Batch("bh_mid")
    for (y0, y1) in ((Y0, -1.6), (1.6, Y1)):
        M.box((-0.15, (y0 + y1) / 2, H / 2), (0.3, y1 - y0, H), btile)
        M.box((0.15, (y0 + y1) / 2, H / 2), (0.3, y1 - y0, H), paper)
    M.box((0, 0, 7.6 + (H - 7.6) / 2), (0.6, 3.2, H - 7.6), paper)            # over the door
    M.box((0, 0, 3.75), (0.25, 3.0, 7.5), mat("bh_door", "#f8fafc", 0.45))    # the door (closed)
    for y in (-1.6, 1.6):
        M.box((0, y, 3.8), (0.7, 0.25, 7.7), trim)                            # frame
    M.box((0, 0, 7.75), (0.7, 3.4, 0.25), trim)
    M.box((0.22, 1.05, 3.6), (0.2, 0.2, 0.5), mat("bh_knob", "#d4a017", 0.25))
    M.box((0.2, 0, 6.3), (0.08, 2.2, 0.8), mat("bh_sign", "#1e3a8a", 0.5))    # sign plate (hallway side)
    mid = M.build()
    sign = K.text("ВАННАЯ", (0.27, 0, 6.3), 0.42, "#ffffff", rot=(math.radians(90), 0, math.radians(90)), extrude=0.02)
    # the middle wall hides for a whole shot whenever it stands between the camera and the shot's subject
    # (a camera in the hallway filming the boy in the bathroom); seen from the hallway it stays, door and all
    S.occluder(mid + [sign])
    # toilet in the bathroom corner
    T = Batch("bh_toilet")
    T.box((-13.5, -6.5, 0.9), (1.6, 2.2, 1.8), white)
    T.box((-13.5, -7.9, 2.4), (2.0, 0.8, 2.0), white)
    T.box((-13.5, -6.3, 1.85), (1.8, 2.2, 0.15), mat("bh_seat", "#e2e8f0", 0.3))
    T.build()
    R2 = Batch("bh_rug")
    R2.box((6.0, 0.0, 0.03), (6.0, 3.2, 0.06), mat("bh_rug", "#be123c", 0.9))
    R2.box((-5.0, 0.0, 0.03), (3.6, 2.4, 0.06), mat("bh_bathmat", "#34d399", 0.9))
    R2.build(shadows=False)
    C = Batch("bh_ceiling")
    C.box((0, 0, H + 0.2), (X1 - X0 + 60, Y1 - Y0 + 60, 0.4), mat("bh_ceiling", "#f8fafc", 0.8))
    C.box((-7.0, 0, H - 0.15), (2.4, 2.4, 0.2), emit_mat("bh_panel", "#fffbea", 1.8))
    C.box((7.0, 0, H - 0.15), (2.4, 2.4, 0.2), emit_mat("bh_panel", "#fffbea", 1.8))
    cutaway(C.build(shadows=False), (0, 0, H), (0, 0, -1))
    K.area_light((-7.0, 0.0, H - 0.4), (6.0, 6.0), 420.0, "#f4fbff", shadow=True, square=True)
    K.area_light((7.0, 0.0, H - 0.4), (6.0, 6.0), 420.0, "#fff3e0", shadow=True, square=True)
    S.point((0, 6.0, 7.0), "#ffffff", 120.0, 1.0)
