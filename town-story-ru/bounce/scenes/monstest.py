"""Under-bed monster check («Монстр», 2026-12-06):
python bounce/run.py bounce/scenes/monstest.py --fps 24 --sheet-only --res 1600x900
Frame 1: the PE teacher, the postman, Leo and the monster (black) for scale. Frame 2: the monster close, 3/4.
Frame 3: two monsters reaching and looming (red eyes). Frame 4: glowing eyes (use LOOK=night)."""
import os, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera")]
import anim  # noqa

ROW = [("monster:black", 5.0, 0.0), ("monster:purple:red", 17.0, 25.0), ("monster:green", 24.0, -25.0)]


def build():
    S = anim.Scene("monstest", duration=4 / 24, set_name=os.environ.get("SET", "baseplate"))
    if os.environ.get("LOOK"):
        S.look = os.environ["LOOK"]
    S.actor("fizruk", avatar="fizruk", x=-9.0, y=0.0, yaw=0).face(0.0, "happy")
    S.actor("pocht", avatar="pochtalyon", x=-4.5, y=0.0, yaw=0).face(0.0, "happy")
    S.actor("leo", avatar="remy", x=0.0, y=0.0, yaw=0).face(0.0, "shock")
    for style, x, yaw in ROW:
        keys = [(0.0, x, 0.0, yaw, 0.0, 0.0), (1.0, x, 0.0, yaw, 0.0, 0.0)]
        S.props.append(dict(kind="turkey", pos=(x, 0.0, 0.0), yaw=yaw, scale=1.0, path=keys, style=style))
    for x, z, col in [(-64, 2.0, "yellow"), (-61.5, 3.4, "green"), (-58.5, 1.6, "red"), (-56, 2.9, "yellow"),
                      (-59.8, 4.6, "yellow"), (-63.0, 4.8, "red")]:
        keys = [(0.0, x, 0.0, 0.0, z, 0.0), (1.0, x, 0.0, 0.0, z, 0.0)]
        S.props.append(dict(kind="turkey", pos=(x, 0.0, z), yaw=0.0, scale=1.0, path=keys, style="eyes:" + col))
    S.cut(0 / 24, tx=-2.0, ty=0.0, tz=3.5, dist=26.0, az=0.0, el=4.0, fov=40.0)
    S.cut(1 / 24, tx=5.0, ty=0.0, tz=5.0, dist=11.0, az=30.0, el=-4.0, fov=40.0)
    S.cut(2 / 24, tx=5.0, ty=0.0, tz=4.0, dist=13.0, az=0.0, el=-2.0, fov=40.0)
    S.cut(3 / 24, tx=5.0, ty=0.0, tz=4.0, dist=12.0, az=70.0, el=-2.0, fov=40.0)
    return S
