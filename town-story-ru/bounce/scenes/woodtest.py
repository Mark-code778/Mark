"""Wood check: python bounce/run.py bounce/scenes/woodtest.py --fps 24 --sheet-only -> Leo normal vs wooden."""
import os, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera"), os.path.join(B, "tools")]
import anim, shots as C  # noqa
import plan_story as P  # noqa


def build():
    S = anim.Scene("woodtest", duration=3 / 24, set_name="classroom")
    a = S.actor("leo", avatar="remy", x=-1.6, y=3.0, yaw=10)
    b = S.actor("leo_w", avatar="remy", x=1.6, y=3.0, yaw=-10)
    P.wood_to(b, 0.0)
    C.shot(S, 0.0, [a, b], size="medium", height="chest", az=0, move="hold")
    C.shot(S, 1 / 24, b, size="close", height="chest", az=0, move="hold")
    C.shot(S, 2 / 24, a, size="close", height="chest", az=0, move="hold")
    return S
