"""Height check: HT="remy,red_mladshiy" python bounce/run.py bounce/scenes/heighttest.py --fps 24 --sheet-only"""
import os, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera")]
import anim, shots as C  # noqa


def build():
    names = os.environ.get("HT", "remy,red_mladshiy").split(",")
    S = anim.Scene("heighttest", duration=1 / 24, set_name=os.environ.get("SET", "driveway"))
    acts = [S.actor("a%d" % i, avatar=n, x=(i - (len(names) - 1) / 2) * 3.2, y=0.5, yaw=0) for i, n in enumerate(names)]
    C.shot(S, 0.0, acts, size="wide", height="chest", az=0, move="hold")
    return S
