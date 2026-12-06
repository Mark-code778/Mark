"""Under-bed world check («Монстр», 2026-12-06): python bounce/run.py bounce/scenes/pktest.py --fps 24 --sheet-only
Leo on the stage, Mia on top of the big sock mountain, two monsters, 4 stills."""
import os, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera")]
import anim  # noqa


def build():
    S = anim.Scene("pktest", duration=4 / 24, set_name="pod_krovatyu")
    S.actor("leo", avatar="remy", x=0.0, y=2.0, yaw=0).face(0.0, "shock")
    mia = S.actor("mia", avatar="lily", x=0.0, y=-24.0, yaw=0)
    mia.face(0.0, "sad")
    mia.key(0.0, {"root.z": 10.6})
    for style, x, y, yaw in (("monster:purple", -12.0, -6.0, 40.0), ("monster:green:red", 13.0, -4.0, -40.0)):
        keys = [(0.0, x, y, yaw, 0.0, 0.0), (1.0, x, y, yaw, 0.0, 0.0)]
        S.props.append(dict(kind="turkey", pos=(x, y, 0.0), yaw=yaw, scale=1.0, path=keys, style=style))
    S.cut(0 / 24, tx=0.0, ty=-8.0, tz=6.0, dist=34.0, az=0.0, el=6.0, fov=50.0)
    S.cut(1 / 24, tx=0.0, ty=-14.0, tz=8.0, dist=46.0, az=25.0, el=20.0, fov=50.0)
    S.cut(2 / 24, tx=0.0, ty=-24.0, tz=13.0, dist=12.0, az=0.0, el=8.0, fov=45.0)
    S.cut(3 / 24, tx=0.0, ty=2.0, tz=3.5, dist=10.0, az=160.0, el=4.0, fov=50.0)
    return S
