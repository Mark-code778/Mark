"""Blender: build a set (SET env) and list overlapping coplanar faces (z-fighting) between different boxes.
blender -b --python bounce/tools/zfight_check.py -- <set>   (prints ZF lines + ZF_TOTAL)"""
import sys, os, math, collections
R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "render")
sys.path[:0] = [R, os.path.join(os.path.dirname(R), "core")]
import bpy
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
import sets
name = sys.argv[sys.argv.index("--") + 1]
sets.build(name, bpy.context.scene)
dg = bpy.context.evaluated_depsgraph_get()
faces = []   # (key, poly2d, label)


def _area(P):
    return 0.5 * sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))


def _clip(subj, clip):
    """Sutherland-Hodgman: intersection of two convex CCW polygons."""
    out = subj
    for i in range(len(clip)):
        a, b = clip[i], clip[(i + 1) % len(clip)]
        inp, out = out, []
        if not inp:
            break
        def inside(p):
            return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-9
        def cross(p, q):
            x1, y1, x2, y2 = p[0], p[1], q[0], q[1]
            dx, dy = b[0] - a[0], b[1] - a[1]
            den = (x2 - x1) * dy - (y2 - y1) * dx
            if abs(den) < 1e-12:
                return q
            t = ((a[0] - x1) * dy - (a[1] - y1) * dx) / den
            return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))
        for j in range(len(inp)):
            p, q = inp[j - 1], inp[j]
            if inside(q):
                if not inside(p):
                    out.append(cross(p, q))
                out.append(q)
            elif inside(p):
                out.append(cross(p, q))
    return out
for ob in bpy.context.scene.objects:
    if ob.type not in ("MESH", "FONT"):
        continue
    if ob.type == "FONT":
        continue
    me = ob.evaluated_get(dg).to_mesh()
    M = ob.matrix_world
    # islands: connected components = separate boxes inside a merged Batch
    parent = list(range(len(me.vertices)))
    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]; a = parent[a]
        return a
    for e in me.edges:
        a, b = find(e.vertices[0]), find(e.vertices[1])
        if a != b: parent[a] = b
    for p in me.polygons:
        if p.area < 1e-4:
            continue
        n = (M.to_3x3() @ p.normal).normalized()
        if n.z < -0.5:                       # undersides: never seen by the camera
            continue
        vs = [M @ me.vertices[i].co for i in p.vertices]
        d = n.dot(vs[0])
        # only axis-aligned-ish planes need exact grouping; round normal
        key = (round(n.x, 2), round(n.y, 2), round(n.z, 2), round(d / 0.004))
        # project to 2 axes orthogonal to dominant normal axis
        import mathutils
        t1 = n.orthogonal().normalized()
        t2 = n.cross(t1).normalized()
        if abs(n.z) < 0.9:                   # stable in-plane axes: horizontal + up-ish
            t1 = mathutils.Vector((-n.y, n.x, 0)).normalized(); t2 = n.cross(t1).normalized()
        else:
            t1 = mathutils.Vector((1, 0, 0)); t2 = n.cross(t1).normalized()
        poly = [(q.dot(t1), q.dot(t2)) for q in vs]
        if _area(poly) < 0:
            poly = poly[::-1]
        faces.append((key, poly, (ob.name, find(p.vertices[0])), tuple(round(c, 2) for c in (M @ p.center))))
    ob.evaluated_get(dg).to_mesh_clear()
G = collections.defaultdict(list)
for f in faces:
    G[f[0]].append(f)
    k = f[0]
    G[(k[0], k[1], k[2], k[3] + 1)]  # touch
hits = []
for key, fs in list(G.items()):
    near = fs + G.get((key[0], key[1], key[2], key[3] + 1), [])
    for i in range(len(fs)):
        for j in range(len(near)):
            a, b = fs[i], near[j]
            if a is b or a[2] == b[2]:
                continue
            ax0, ay0 = min(q[0] for q in a[1]), min(q[1] for q in a[1])
            ax1, ay1 = max(q[0] for q in a[1]), max(q[1] for q in a[1])
            bx0, by0 = min(q[0] for q in b[1]), min(q[1] for q in b[1])
            bx1, by1 = max(q[0] for q in b[1]), max(q[1] for q in b[1])
            if min(ax1, bx1) - max(ax0, bx0) <= 0.02 or min(ay1, by1) - max(ay0, by0) <= 0.02:
                continue
            ar = _area(_clip(a[1], b[1])) if True else 0
            if ar > 0.01:
                hits.append((round(ar, 2), a[2][0], a[3], b[2][0], b[3]))
seen = set()
for h in sorted(hits, reverse=True):
    k = (h[1], h[3], h[2])
    if k in seen: continue
    seen.add(k)
    print("ZF %6.2f  %s @%s  <->  %s @%s" % h)
print("ZF_TOTAL", len(seen))
