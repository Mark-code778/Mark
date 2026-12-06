"""classroom: a school classroom (saved set; metadata in classroom.json). Russian edition, 2026-12-02.

Kids sit at desks (парты) facing the camera (+y); the green chalkboard is on the back wall behind them, with the
alphabet strip above it, a clock and posters. Windows on screen-left (x = X0), the teacher's desk with a desk lamp
on screen-right. Indoor: every wall and the ceiling are cutaways.
Desks: parta1..parta6 (x -9/0/9, rows y -2.5 and -7.5); seats seat1..seat12 (two kids per desk, facing +y).
"""
import math

import proplib
import sets as S
import sets_school as K
from sets import Batch, mat, emit_mat, plane, cutaway, _noise_mat

DESK_X = (-9.0, 0.0, 9.0)
DESK_Y = (-2.5, -7.5)


def _lib(name, x, y, z=0.0, yaw=0.0, scale=1.0):
    r = proplib.build(name)
    r.location = (x, y, z)
    r.rotation_euler = (0, 0, math.radians(yaw))
    r.scale = (scale, scale, scale)
    return r


def build(rng, lk):
    X0, X1, Y0, Y1, H = -19.0, 19.0, -13.0, 12.0, 11.5
    try:
        floor = _noise_mat("cl_floor", "#c9a27a", "#b88f66", scale=7.0, rough=0.45, bump=0.08, detail=2)
    except Exception:
        floor = mat("cl_floor", "#c9a27a", 0.5)
    plane("cl_floor", X0 - 30, Y0 - 30, X1 + 30, Y1 + 30, 0.0, floor)
    wall, low = mat("cl_wall", "#fbefc9", 0.8), mat("cl_low", "#6fae8f", 0.6)
    trim = mat("cl_trim", "#ffffff", 0.5)
    sky = emit_mat("cl_window", "#cfeaff", 1.7)
    board = mat("cl_board", "#24533f", 0.85)
    frame = mat("cl_board_frame", "#8a5a33", 0.6)
    chalk = "#f3f4f1"

    def wall_group(name, center, size, p, n, extra=None):
        B = Batch(name)
        cx, cy = center
        B.box((cx, cy, 1.8), (size[0], size[1], 3.6), low)
        B.box((cx, cy, 3.6 + (H - 3.6) / 2), (size[0], size[1], H - 3.6), wall)
        if extra:
            extra(B)
        return cutaway(B.build(), p, n)

    def back(B):
        B.box((0, Y0 + 0.3, 6.2), (17.0, 0.3, 5.6), frame)                     # chalkboard
        B.box((0, Y0 + 0.45, 6.2), (16.2, 0.1, 4.9), board)
        B.box((0, Y0 + 0.7, 3.55), (16.0, 0.6, 0.18), frame)                   # chalk ledge
        for i, c in enumerate(("#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7", "#f97316", "#06b6d4", "#ec4899")):
            B.box((-14.5 + i * 4.15, Y0 + 0.35, 10.0), (3.7, 0.12, 1.2), mat("cl_abc%d" % i, c, 0.6))   # alphabet strip
        B.box((13.5, Y0 + 0.35, 8.8), (1.8, 0.14, 1.8), mat("cl_clock", "#ffffff", 0.4))               # clock
        B.box((13.5, Y0 + 0.45, 8.8), (0.08, 0.06, 0.7), mat("ink", "#111827", 0.6))
        B.box((13.75, Y0 + 0.45, 8.8), (0.5, 0.06, 0.08), mat("ink", "#111827", 0.6))
        B.box((-14.0, Y0 + 0.35, 6.0), (3.6, 0.12, 4.6), mat("cl_poster", "#bfdbfe", 0.6))           # poster
        B.box((-14.0, Y0 + 0.43, 6.6), (2.4, 0.06, 1.6), mat("cl_poster_pic", "#fde68a", 0.6))

    def left(B):                                                               # windows on x = X0
        for y in (-8.0, 0.0, 8.0):
            B.box((X0 + 0.3, y, 6.4), (0.2, 6.0, 5.2), trim)
            B.box((X0 + 0.42, y, 6.4), (0.1, 5.4, 4.6), sky)
            B.box((X0 + 0.5, y, 6.4), (0.1, 0.2, 4.6), trim)
            B.box((X0 + 0.54, y, 6.4), (0.1, 5.4, 0.2), trim)                  # cross bar a layer in front of the upright
            B.box((X0 + 0.9, y, 3.75), (1.0, 6.4, 0.25), trim)                 # sill
            B.box((X0 + 0.9, y + 1.8, 4.3), (0.7, 0.7, 0.8), mat("cl_pot", "#b45309", 0.6))      # flower pot
            B.cone((X0 + 0.9, y + 1.8, 4.6), 0.55, 0.0, 1.3, mat("cl_plant", "#2f8f46", 0.7), sides=8)

    def right(B):                                                              # coat hooks + map on x = X1
        B.box((X1 - 0.35, 2.0, 7.2), (0.12, 7.0, 4.6), mat("cl_map", "#7dd3fc", 0.6))
        for (y, z, w, d) in ((0.5, 7.8, 2.6, 1.6), (3.4, 6.6, 2.0, 1.4), (1.6, 6.0, 1.2, 0.8)):
            B.box((X1 - 0.43, y, z), (0.06, w, d), mat("cl_land", "#86efac", 0.7))
        for k in range(6):
            B.box((X1 - 0.45, -9.0 + k * 1.4, 5.6), (0.5, 0.15, 0.15), mat("cl_hook", "#475569", 0.4))

    wall_group("cl_back", (0, Y0 - 0.25), (X1 - X0, 0.5), (0, Y0, 0), (0, 1, 0), back)
    wall_group("cl_front", (0, Y1 + 0.25), (X1 - X0, 0.5), (0, Y1, 0), (0, -1, 0))
    wall_group("cl_left", (X0 - 0.25, (Y0 + Y1) / 2), (0.5, Y1 - Y0), (X0, 0, 0), (1, 0, 0), left)
    wall_group("cl_right", (X1 + 0.25, (Y0 + Y1) / 2), (0.5, Y1 - Y0), (X1, 0, 0), (-1, 0, 0), right)
    # chalk writing (Russian)
    rot = (math.radians(90), 0, math.radians(180))   # faces +y (toward the class / camera), like the school sign
    K.text("ЧЕСТНОСТЬ", (0, Y0 + 0.55, 7.4), 1.25, chalk, rot=rot, extrude=0.01)
    K.text("2 + 2 = 4", (-4.0, Y0 + 0.55, 5.4), 0.9, chalk, rot=rot, extrude=0.01)
    K.text("НЕ ВРИ!", (4.5, Y0 + 0.55, 5.4), 0.9, "#fde68a", rot=rot, extrude=0.01)
    for i, ch in enumerate("АБВГДЕЁЖ"):
        K.text(ch, (14.5 - i * 4.15, Y0 + 0.47, 10.0), 0.8, "#ffffff", rot=rot, extrude=0.02)
    # desks (парты) and chairs: kids face +y, desk in front of them
    D = Batch("cl_desks")
    top, leg = mat("cl_desk_top", "#d9a066", 0.5), mat("cl_desk_leg", "#475569", 0.4)
    seat, seat_leg = mat("cl_chair", "#2f6db5", 0.5), mat("cl_chair_leg", "#64748b", 0.4)
    for y in DESK_Y:
        for x in DESK_X:
            D.box((x, y, 2.3), (5.0, 2.2, 0.16), top)
            D.box((x, y + 0.95, 1.45), (4.8, 0.12, 1.5), top)                   # modesty panel (far side: legs go under)
            for sx in (-2.3, 2.3):
                for sy in (-0.95, 0.95):
                    D.box((x + sx, y + sy, 1.11), (0.18, 0.18, 2.22), leg)
            for sx in (-1.25, 1.25):                                            # two chairs per desk
                cy = y - 2.0
                D.box((x + sx, cy, 1.45), (1.5, 1.4, 0.18), seat)
                D.box((x + sx, cy - 0.75, 2.4), (1.5, 0.15, 1.8), seat)
                for lx in (-0.6, 0.6):
                    for ly in (-0.55, 0.55):
                        D.box((x + sx + lx, cy + ly, 0.7), (0.12, 0.12, 1.4), seat_leg)
    D.build()
    for i, (x, y) in enumerate(((-9.5, -2.5), (0.6, -7.6), (8.6, -2.4))):     # books and notebooks on desks
        B = Batch("cl_books%d" % i)
        B.box((x, y, 2.78), (1.4, 1.0, 0.16), mat("cl_book%d" % i, ("#ef4444", "#22c55e", "#3b82f6")[i], 0.6))
        B.box((x + 1.6, y + 0.1, 2.74), (1.2, 0.9, 0.08), mat("cl_nb", "#ffffff", 0.6))
        B.build()
    # teacher's desk (screen-right, near the front) with the desk lamp
    T = Batch("cl_tdesk")
    tw = mat("cl_tdesk", "#7c4a24", 0.5)
    T.box((13.0, 5.5, 2.75), (6.0, 3.0, 0.25), tw)
    T.box((13.0, 4.25, 1.4), (5.8, 0.2, 2.6), tw)                 # front panel set back from the top's edge
    T.box((10.2, 5.5, 1.4), (0.3, 2.8, 2.6), tw)
    T.box((15.8, 5.5, 1.4), (0.3, 2.8, 2.6), tw)
    T.build()
    # the desk lamp is a plan prop (it gets knocked over in the story)
    C = Batch("cl_ceiling")
    C.box((0, 0, H + 0.2), (X1 - X0 + 60, Y1 - Y0 + 60, 0.4), mat("cl_ceiling", "#f4f1ea", 0.8))
    for x in (-8.0, 8.0):
        C.box((x, -3.0, H - 0.15), (6.0, 1.6, 0.2), emit_mat("cl_panel", "#fffbea", 1.8))
    cutaway(C.build(shadows=False), (0, 0, H), (0, 0, -1))
    K.area_light((0, -2.0, H - 0.4), (10.0, 10.0), 900.0, "#fff8ec", shadow=True, square=True)
    S.point((0, 6.0, 7.0), "#ffffff", 160.0, 1.0)
