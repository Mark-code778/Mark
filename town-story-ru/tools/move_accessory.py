"""Nudge one accessory of a built character (e.g. pull sunglasses down from the forehead onto the eyes).

    python tools/move_accessory.py <character> <accessory id> <dx> <dy> <dz>      (studs; y = up, -z = forward)
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
name, aid, dx, dy, dz = sys.argv[1], int(sys.argv[2]), *map(float, sys.argv[3:6])
p = os.path.join(ROOT, "assets", "avatars_classic", name, "avatar.json")
d = json.load(open(p))
for a in d["accessories"]:
    if a["id"] == aid:
        a["verts"] = [[round(v[0] + dx, 5), round(v[1] + dy, 5), round(v[2] + dz, 5)] for v in a["verts"]]
        print("moved", a["name"], "on", name)
json.dump(d, open(p, "w"))
