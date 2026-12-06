"""Held props check: ITEMS=a,b python bounce/run.py bounce/scenes/holdtest.py --fps 24 --sheet-only
One still per item: Leo holding it, medium shot from the front."""
import os, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera")]
import anim, act as A  # noqa
sys.path.insert(0, os.path.join(B, 'tools'))
import plan_story as P  # noqa

ITEMS = os.environ.get("ITEMS", "budilnik").split(",")


def build():
    S = anim.Scene("holdtest", duration=len(ITEMS) / 24, set_name="baseplate")
    for i, it in enumerate(ITEMS):
        x = i * 12.0
        a = S.actor("k%d" % i, avatar="remy", x=x, y=0.0, yaw=0)
        P.hold_item(a, it, 0.0, 1.0)
        A.pose(a, 0.0, {"rarm.swing": 88, "rarm.raise": -4})
        S.cut(i / 24, tx=x, ty=0.0, tz=3.0, dist=9.0, az=15.0, el=4.0, fov=45.0)
    return S
