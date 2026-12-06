"""Letters close-up (clip pismo): each letter standing in the bedroom, framed full-screen. One still per letter."""
import os, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera")]
import anim, shots as C, propinfo  # noqa

ITEMS = ["pismo", "pismo_pustoe", "pismo_maksa", "pismo_pravilno"]
FRAMING = os.environ.get("FRAMING", "medium")


def build():
    S = anim.Scene("lettertest", duration=len(ITEMS) / 24, set_name=os.environ.get("SET", "bedroom"))
    for i, name in enumerate(ITEMS):
        x = -4.5 + i * 3.0
        sx, sy, sz = propinfo.size(name)
        S.props.append(dict(kind="lib", prop=name, name=name, pos=(x, -1.0, 2.5), yaw=0, size=(sx, sy, sz)))
        C.shot(S, i / 24, dict(pos=(x, -1.0, 2.5), size=(sx, 0.3, sz)), size=0.8, height=2.5 + sz / 2,
               az=0, move="hold", face_y=0.26, fov=30.0)
    return S
