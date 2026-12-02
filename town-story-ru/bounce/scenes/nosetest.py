"""Nose check: python bounce/run.py bounce/scenes/nosetest.py --fps 24 --sheet-only -> the nose grows on three kids."""
import os, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera"), os.path.join(B, "tools")]
import anim, shots as C  # noqa
import plan_story as P  # noqa


def build():
    S = anim.Scene("nosetest", duration=4 / 24, set_name="baseplate")
    a = S.actor("max", avatar="jax", x=-4.0, y=0.0, yaw=0)
    b = S.actor("mayor", avatar="mayor_ru", x=4.0, y=0.0, yaw=0)
    P.nose_to(a, 0.0, 0.0, 0.0); P.nose_to(a, 0.02, 3.0, 0.08)
    P.nose_to(b, 0.0, 6.0, 0.0)
    c = S.actor("leo", avatar="remy", x=0.0, y=2.0, yaw=0)
    P.wood_to(c, 0.05)
    for i, (size, h, az) in enumerate((("wide", "chest", 0), ("wide", "chest", 90), ("wide", "high", 0),
                                       ("wide", "chest", -90))):
        C.shot(S, i / 24, [a, b, c], size=size, height=h, az=az, move="hold")
    return S
