"""Set views: SET=<name> VIEWS="x,y,z,w,size,height,az;..." -> one still per view of an area (no actor needed).
ACTORS=1 also puts Leo and Max at the set's showcase spot."""
import os, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera")]
import anim, shots as C, crowd  # noqa


def build():
    name = os.environ.get("SET", "baseplate")
    views = [v.split(",") for v in os.environ["VIEWS"].split(";")]
    S = anim.Scene("viewtest_" + name, duration=len(views) / 24, set_name=name)
    if os.environ.get("ACTORS"):
        import setinfo
        cx, cy = setinfo.get(name).get("showcase", (0.0, 0.0))
        S.actor("leo", avatar="remy", x=cx, y=cy, yaw=0)
        S.actor("maks", avatar="red_mladshiy", x=cx + 2.6, y=cy + 0.3, yaw=-20)
    for i, v in enumerate(views):
        x, y, z, w = (float(a) for a in v[:4])
        C.shot(S, i / 24, dict(pos=(x, y, z), size=(w, w, w * 0.6)), size=v[4], height=v[5], az=float(v[6]),
               move="hold")
    return S
