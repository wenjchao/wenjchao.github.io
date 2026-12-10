# Small vector helpers shared by the form generators in this folder (Å; x right, y up, z out of the page).
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
def add(a, b): return [a[i] + b[i] for i in range(3)]
def sub(a, b): return [a[i] - b[i] for i in range(3)]
def mul(a, k): return [x * k for x in a]
def dot(a, b): return sum(a[i] * b[i] for i in range(3))
def cross(a, b): return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
def norm(a): return math.sqrt(dot(a, a))
def unit(a): n = norm(a); return [x / n for x in a]
def r4(v): return [round(x, 4) for x in v]
def ang(d): return [math.cos(math.radians(d)), math.sin(math.radians(d)), 0.0]
def rot(v, axis, deg):
    k = unit(axis); c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)))
def tetra(t1, ref, phase=0):
    """the other three tetrahedral directions, given one (t1); turned by `phase` degrees about it, measured from `ref`"""
    t1 = unit(t1); e1 = unit(sub(ref, mul(t1, dot(ref, t1)))); e2 = cross(t1, e1)
    c, s = math.cos(math.radians(109.47)), math.sin(math.radians(109.47))
    return [unit(add(mul(t1, c), add(mul(e1, s * math.cos(math.radians(phase + 120 * k))), mul(e2, s * math.sin(math.radians(phase + 120 * k)))))) for k in range(3)]
def zm(A, B, angle, C, dihedral, length):
    """a new atom on A: angle (new–A–B), dihedral (new–A–B–C)"""
    ba = unit(sub(A, B)); bc = sub(C, B); n = unit(cross(ba, bc)); m = cross(n, ba)
    a, d = math.radians(angle), math.radians(dihedral)
    return add(A, mul(add(mul(ba, -math.cos(a)), add(mul(m, -math.sin(a) * math.cos(d)), mul(n, math.sin(a) * math.sin(d)))), length))
def scr(v, yaw, pitch, k=51):
    """where the engine's orthographic view puts a point (px; y down)"""
    sx = math.cos(yaw) * v[0] - math.sin(yaw) * v[1]
    sy = -(math.sin(yaw) * math.sin(pitch) * v[0] + math.cos(yaw) * math.sin(pitch) * v[1] + math.cos(pitch) * v[2])
    return (k * sx, k * sy)
def save(name, form):
    p = os.path.join(HERE, '..', 'forms', name)
    open(p, 'w', encoding='utf-8').write(json.dumps(form, ensure_ascii=False, indent=1) + '\n'); print('wrote', os.path.normpath(p))
