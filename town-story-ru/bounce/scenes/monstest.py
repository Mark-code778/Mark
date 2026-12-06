"""Under-bed monster check («Монстр», 2026-12-06):
python bounce/run.py bounce/scenes/monstest.py --fps 24 --sheet-only --res 1600x900
Frame 1: four monster coats/poses in a row with Leo (remy) for scale and Mia (lily) normal + with the evil face.
Frame 2: glowing eyes in the dark (render with LOOK=night)."""
import os, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera")]
import anim, shots as C  # noqa

ROW = [("monster:purple", -16.0), ("monster:green:reach", -10.5), ("monster:blue:up:red", 0.5), ("monster:orange", 6.0)]


def build():
    S = anim.Scene("monstest", duration=2 / 24, set_name=os.environ.get("SET", "baseplate"))
    if os.environ.get("LOOK"):
        S.look = os.environ["LOOK"]
    S.actor("leo", avatar="remy", x=-5.0, y=0.0, yaw=0).face(0.0, "shock")
    S.actor("mia", avatar="lily", x=11.0, y=0.0, yaw=0).face(0.0, "happy")
    S.actor("mia2", avatar="lily", x=15.5, y=0.0, yaw=0).face(0.0, "evil")
    for style, x in ROW:
        keys = [(0.0, x, 0.0, 0.0, 0.0, 0.0), (1.0, x, 0.0, 0.0, 0.0, 0.0)]
        S.props.append(dict(kind="turkey", pos=(x, 0.0, 0.0), yaw=0.0, scale=1.0, path=keys, style=style))
    for x, z, col in [(-60.0 - 4, 2.0, "yellow"), (-60.0 - 1.5, 3.4, "green"), (-60.0 + 1.5, 1.6, "red"), (-60.0 + 4, 2.9, "yellow"),
                      (-60.0 + 0.2, 4.6, "yellow"), (-60.0 - 3.0, 4.8, "red")]:
        keys = [(0.0, x, 0.0, 0.0, z, 0.0), (1.0, x, 0.0, 0.0, z, 0.0)]
        S.props.append(dict(kind="turkey", pos=(x, 0.0, z), yaw=0.0, scale=1.0, path=keys, style="eyes:" + col))
    S.cut(0.0, tx=0.0, ty=0.0, tz=3.0, dist=34.0, az=0.0, el=4.0, roll=0.0, fov=40.0)
    S.cut(1 / 24, tx=-60.0, ty=0.0, tz=3.0, dist=16.0, az=0.0, el=2.0, roll=0.0, fov=40.0)
    return S
