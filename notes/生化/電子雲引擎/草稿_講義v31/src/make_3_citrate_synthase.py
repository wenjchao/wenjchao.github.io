# Writes forms/3_citrate_synthase.json: citrate synthase in three tabs (lesson 3).
#   ① Asp375 takes H⁺ from acetyl-CoA      ② the enolate attacks C2 of oxaloacetate      ③ water hydrolyses the thioester of citryl-CoA
# usage: python3 src/make_3_citrate_synthase.py     (needs numpy; then run place_names.py on the form; then: python3 src/make_3_citrate_synthase.py names)
# Mechanism: M-CSA entry 78 (see forms/3_citrate_synthase_記錄.md). Omission standard v2.
# Where everything sits: crystal structures of chicken citrate synthase, all in one crystal frame —
#   4CSC (acetyl-CoA, Asp375, His274), 5CTS (oxaloacetate, His320, Arg329), 6CTS (the citryl thioether of CoA; where the ② product settles).
# The coordinates below are those atoms, turned so that C1 of acetyl-CoA is the origin, x runs to its CH3, z points at Asp375 (so the
# acetyl plane is z = 0, Asp375 above it, oxaloacetate below it). relax() then cleans up bond lengths and angles and keeps the atoms there.
import math
import numpy as np
from geo import *

# ================================================================ 3D: where the atoms are
XT = {'CM': [1.52,0,.18], 'C1': [0,0,0], 'O1': [-.69,.99,0], 'S': [-1.03,-1.48,0], 'CE': [-2.46,-.98,1.03], 'CF': [-1.93,-.25,2.32], 'RA': [-3.04,.28,3.17],
      'jRN': [-1.61,4.34,2.59], 'jCA': [-.55,3.97,1.68], 'jRC': [.59,3.2,2.35], 'jCB': [-.12,5.13,.71], 'jCG': [.6,4.71,-.56], 'jND': [.57,3.41,-1.04], 'jCD': [1.36,5.44,-1.42], 'jCE': [1.3,3.39,-2.16], 'jNE': [1.82,4.59,-2.39],
      'kRN': [-7.04,-3.75,-.75], 'kCA': [-6.28,-3.19,-1.84], 'kRC': [-7.24,-2.56,-2.84], 'kCB': [-5.41,-4.26,-2.53], 'kCG': [-4.27,-3.66,-3.28], 'kND': [-4.4,-3.26,-4.61], 'kCD': [-3.03,-3.32,-2.86], 'kCE': [-3.23,-2.74,-4.96], 'kNE': [-2.38,-2.77,-3.93],
      'DRN': [2.06,-4.79,2.97], 'DA': [2.3,-4.16,4.26], 'DRC': [2.05,-5.07,5.44], 'DB': [1.5,-2.85,4.39], 'DG': [1.99,-1.78,3.45], 'DO1': [1.25,-.92,3.01], 'DO2': [3.27,-1.87,3.17],
      'rNE': [3.15,-5.76,-3.51], 'rCZ': [2.82,-4.48,-3.37], 'rN1': [3.71,-3.52,-3.61], 'rN2': [1.57,-4.14,-3.03], 'rCD': [4.49,-6.12,-3.93], 'rCG': [4.9,-7.56,-3.64], 'rRC': [4.28,-8.12,-2.38],
      'X4a': [-1.1,-.45,-5.67], 'X4b': [-2.45,1.08,-4.77], 'X4': [-1.42,.34,-4.71], 'X3': [-.61,.34,-3.43], 'X2': [.48,-.7,-3.33], 'XO': [.26,-1.89,-3.16], 'X1': [1.86,-.17,-3.59], 'X1a': [1.93,1.0,-4.05], 'X1b': [2.85,-.86,-3.37]}
CIC = {'CF': [-2.39,-.85,2.37], 'CE': [-2.27,-.27,.96], 'S': [-.91,-1.1,.12], 'C1': [.22,.23,-.36], 'CM': [.82,0,-1.72], 'X2': [.54,-.52,-3.11], 'XO': [.33,-1.95,-3.03], 'X1': [1.87,-.2,-3.78], 'X1b': [2.83,-.97,-3.72], 'X1a': [2.06,1.01,-4.01], 'X3': [-.58,.35,-3.56], 'X4': [-1.3,.32,-4.87], 'X4a': [-.89,-.4,-5.83], 'X4b': [-2.24,1.18,-5.02]}
# The ends that take no part (the rest of CoA, the three side chains past their rings or carboxylate) are turned about their single bonds
# so that, from the form's own view, they stand clear of the atoms that react. Everything else stays where the crystals have it.
def spin(X, ax, o, ends, deg):
    """turns some atoms about an axis (two atoms, or a direction) through atom o"""
    ax = sub(X[ax[1]], X[ax[0]]) if isinstance(ax[0], str) else ax
    for q in ends: X[q] = add(X[o], rot(sub(X[q], X[o]), ax, deg))
ASPX, KEND = ['DG', 'DO2', 'DB', 'DA', 'DRN', 'DRC'], ['kCG', 'kND', 'kCE', 'kCD', 'kCB', 'kCA', 'kRN', 'kRC']
SPINS = [([-.688, .285, -.667], 'DO1', ASPX, 85.4),          # Asp375, about the O that takes the H
         (('DG', 'DB'), 'DB', ['DA', 'DRN', 'DRC'], -99), (('DB', 'DA'), 'DA', ['DRN', 'DRC'], -79),
         (('S', 'CE'), 'CE', ['CF', 'RA'], -161), (('CE', 'CF'), 'CF', ['RA'], -107),                                        # CoA
         (('jCG', 'jCB'), 'jCB', ['jCA', 'jRN', 'jRC'], 124), (('jCB', 'jCA'), 'jCA', ['jRN', 'jRC'], 106),                  # His274
         (('XO', 'kNE'), 'kNE', KEND, -36), (('kCG', 'kCB'), 'kCB', ['kCA', 'kRN', 'kRC'], -148), (('kCB', 'kCA'), 'kCA', ['kRN', 'kRC'], 72),      # His320 (first about its N–H···O)
         (('rNE', 'rCD'), 'rCD', ['rCG', 'rRC'], -31), (('rCD', 'rCG'), 'rCG', ['rRC'], 125),                                # Arg329 past the guanidinium
         (('X2', 'X3'), 'X3', ['X4', 'X4a', 'X4b'], -59), (('X3', 'X4'), 'X4', ['X4a', 'X4b'], -87)]                         # the far CH2–COO⁻ of oxaloacetate
for sp in SPINS: spin(XT, *sp)
for q in ('CF', 'CE', 'X4a', 'X4b'): del CIC[q]
# Atom ids: acetyl-CoA CM C1 O1 S CE CF RA(label CoA); Asp375 D…; His274 j…; His320 k…; Arg329 r… (rN2 holds the O on C2, rN1 the carboxylate beside it); oxaloacetate X2 (the C=O carbon, C3 of citrate) XO X1 X3 X4;
# HD = the H that Asp375 takes in ① and gives to S in ③; OW HW1 HW2 = the water of ③.
def elOf(n):
    if n == 'RA' or n[1:] in ('RN', 'RC'): return 'R'
    if n in ('H2', 'H3', 'HW1', 'HW2', 'HD', 'jHN', 'kHN') or 'h' in n: return 'H'
    if n == 'S': return 'S'
    if n in ('O1', 'XO', 'X1a', 'X1b', 'X4a', 'X4b', 'DO1', 'DO2', 'OW'): return 'O'
    return 'N' if n[1:] in ('ND', 'NE', 'N1', 'N2') else 'C'

MIND = {'HH': 2.2, 'HX': 2.5, 'XX': 3.2}                      # how close two atoms that are not bonded (nor hydrogen-bonded) may come
def relax(X0, bonds, angles, extra, rest, exempt, kb=40., ka=30., rep=2.):
    """Cleans up a structure: bonds {(a,b): Å}, angles {atom or (a,centre,c): °}, extra [(a,b,Å,k,'eq'|'min')
    or (a,b,c,d): these four atoms lie in one plane], rest {atom: (where, k)}."""
    names = sorted({a for b in bonds for a in b}); ix = {n: i for i, n in enumerate(names)}
    nb = {n: [] for n in names}; L = {}
    for (a, b), d in bonds.items(): nb[a].append(b); nb[b].append(a); L[a, b] = L[b, a] = d
    T = [(ix[a], ix[b], d, kb, 0) for (a, b), d in bonds.items()]
    for c in names:
        for i, a in enumerate(nb[c]):
            for b in nb[c][i + 1:]:
                th = angles.get((a, c, b), angles.get((b, c, a), angles.get(c)))
                if th is not None: T.append((ix[a], ix[b], math.sqrt(L[a, c] ** 2 + L[c, b] ** 2 - 2 * L[a, c] * L[c, b] * math.cos(math.radians(th))), ka, 0))
    for a, b, d, k, kind in [e for e in extra if len(e) == 5]: T.append((ix[a], ix[b], d, k, 1 if kind == 'min' else 0))
    FL = [[ix[q] for q in e] for e in extra if len(e) == 4]
    ex = {frozenset(e) for e in exempt}
    for i, a in enumerate(names):
        seen, fr = {a}, {a}
        for _ in range(3): fr = {q for p in fr for q in nb[p]}; seen |= fr
        for j in range(i + 1, len(names)):
            b = names[j]
            if b in seen or frozenset((a, b)) in ex: continue
            T.append((i, j, MIND[''.join(sorted('H' if elOf(q) == 'H' else 'X' for q in (a, b)))], rep, 1))
    I, J, D, K, M = [np.array(v) for v in zip(*T)]
    R0 = np.array([rest[n][0] if n in rest else [0, 0, 0] for n in names], float); RK = np.array([rest[n][1] if n in rest else 0. for n in names])[:, None]
    def fg(x):
        V = x[I] - x[J]; d = np.sqrt((V * V).sum(1)) + 1e-9; e = d - D; e = np.where((M == 1) & (e > 0), 0, e)
        g = 2 * RK * (x - R0); c = (2 * K * e / d)[:, None] * V; np.add.at(g, I, c); np.add.at(g, J, -c); f = (K * e * e).sum() + (RK * (x - R0) ** 2).sum()
        for i1, i2, i3, i4 in FL:
            b, c, d = x[i2] - x[i1], x[i3] - x[i1], x[i4] - x[i1]; v = d.dot(np.cross(b, c)); f += 20 * v * v
            gb, gc, gd = np.cross(c, d), np.cross(d, b), np.cross(b, c); g[i2] += 40 * v * gb; g[i3] += 40 * v * gc; g[i4] += 40 * v * gd; g[i1] -= 40 * v * (gb + gc + gd)
        return f, g
    x = np.array([X0[n] for n in names], float); f, g = fg(x); S, Y = [], []
    for _ in range(4000):                                          # L-BFGS
        q = g.ravel().copy(); al = []
        for s, y in zip(reversed(S), reversed(Y)): a = s.dot(q) / y.dot(s); al.append(a); q -= a * y
        q *= S[-1].dot(Y[-1]) / Y[-1].dot(Y[-1]) if S else 0.01
        for (s, y), a in zip(zip(S, Y), reversed(al)): q += (a - y.dot(q) / y.dot(s)) * s
        p = -q.reshape(x.shape); m = np.abs(p).max(); p = p * min(1, 0.3 / m) if m > 0 else p; gp = (g * p).sum()
        if gp >= 0: S, Y = [], []; p = -0.01 * g; gp = (g * p).sum()
        t = 1.0
        while t > 1e-8:
            f2, g2 = fg(x + t * p)
            if f2 <= f + 1e-4 * t * gp: break
            t *= 0.5
        else: break
        s, y = (t * p).ravel(), (g2 - g).ravel()
        if y.dot(s) > 1e-10: S, Y = (S + [s])[-12:], (Y + [y])[-12:]
        x = x + t * p; stop = abs(f - f2) < 1e-10 * (1 + abs(f)); f, g = f2, g2
        if stop: break
    out = dict(X0); out.update({n: [float(v) for v in x[ix[n]]] for n in names}); return out

def d14(l1, t1, l2, t2, l3, ph):
    """how far apart the ends of a chain of three bonds are"""
    s, p = math.radians(t2), math.radians(ph)
    return math.dist([l1 * math.cos(math.radians(t1)), l1 * math.sin(math.radians(t1)), 0], [l2 - l3 * math.cos(s), l3 * math.sin(s) * math.cos(p), l3 * math.sin(s) * math.sin(p)])
def tet2(c, a, b):
    """the two directions left on a tetrahedral centre with two bonds"""
    u, v = unit(sub(a, c)), unit(sub(b, c)); m = unit(mul(add(u, v), -1)); n = unit(cross(u, v)); s = math.radians(54.74)
    return [add(mul(m, math.cos(s)), mul(n, k * math.sin(s))) for k in (1, -1)]
def put_h(X, c, nbs, names):
    if len(nbs) == 2: ds = tet2(X[c], X[nbs[0]], X[nbs[1]])
    else: ds = [unit(mul(add(add(unit(sub(X[nbs[0]], X[c])), unit(sub(X[nbs[1]], X[c]))), unit(sub(X[nbs[2]], X[c]))), -1))]
    for n, d in zip(names, ds): X[n] = add(X[c], mul(d, 1.09))

# ---- the pieces: (bonds, angles, extra distances)
def his(p, hN):
    """a neutral imidazole (a flat regular pentagon), Cβ, Cα; p = 'j' His274 (H on Nδ), 'k' His320 (H on Nε)"""
    ring = [p + q for q in ('CG', 'ND', 'CE', 'NE', 'CD')]; R = 1.36 / (2 * math.sin(math.radians(36))); P = {}
    side = {p + 'CG': (p + 'CB', 1.50), p + 'CE': (p + 'hE', 1.08), p + 'CD': (p + 'hD', 1.08), p + ('ND' if p == 'j' else 'NE'): (hN, 1.01)}
    for k, n in enumerate(ring): P[n] = mul(ang(72 * k), R)
    for n, (s, l) in side.items(): P[s] = mul(unit(P[n]), R + l)
    ks = list(P); E = [(a, b, math.dist(P[a], P[b]), 40., 'eq') for i, a in enumerate(ks) for b in ks[i + 1:]] + [(p + 'CG', p + 'CE', p + 'CD', q) for q in ks if q[1:] not in ('CG', 'CE', 'CD')]
    B = {(p + 'CB', p + 'CA'): 1.53, (p + 'CA', p + 'RN'): 1.50, (p + 'CA', p + 'RC'): 1.50, (p + 'CB', p + 'hB1'): 1.09, (p + 'CB', p + 'hB2'): 1.09, (p + 'CA', p + 'hA'): 1.09}
    B.update({(ring[i], ring[(i + 1) % 5]): 1.36 for i in range(5)}); B.update({(n, s): l for n, (s, l) in side.items()})
    return B, {p + 'CB': 109.5, p + 'CA': 109.5}, E
def arg():
    """a guanidinium (flat, the + shared by three N), Cδ, Cγ"""
    P = {'rCZ': [0, 0, 0], 'rNE': mul(ang(0), 1.33), 'rN1': mul(ang(120), 1.33), 'rN2': mul(ang(240), 1.33)}
    P['rCD'] = add(P['rNE'], mul(ang(60), 1.46)); P['rhE'] = add(P['rNE'], mul(ang(-60), 1.01))                       # Cδ on the side of N1, as in 5CTS
    P['rh11'] = add(P['rN1'], mul(ang(180), 1.01)); P['rh12'] = add(P['rN1'], mul(ang(60), 1.01)); P['rh21'] = add(P['rN2'], mul(ang(180), 1.01)); P['rh22'] = add(P['rN2'], mul(ang(-60), 1.01))
    ks = list(P); E = [(a, b, math.dist(P[a], P[b]), 40., 'eq') for i, a in enumerate(ks) for b in ks[i + 1:]] + [('rCZ', 'rN1', 'rN2', q) for q in ks if q not in ('rCZ', 'rN1', 'rN2')]
    B = {('rCZ', 'rNE'): 1.33, ('rCZ', 'rN1'): 1.33, ('rCZ', 'rN2'): 1.33, ('rNE', 'rCD'): 1.46, ('rNE', 'rhE'): 1.01, ('rN1', 'rh11'): 1.01, ('rN1', 'rh12'): 1.01, ('rN2', 'rh21'): 1.01, ('rN2', 'rh22'): 1.01,
         ('rCD', 'rCG'): 1.53, ('rCG', 'rRC'): 1.53, ('rCD', 'rhD1'): 1.09, ('rCD', 'rhD2'): 1.09, ('rCG', 'rhG1'): 1.09, ('rCG', 'rhG2'): 1.09}
    return B, {'rCD': 109.5, 'rCG': 109.5}, E
def asp(h):
    B = {('DO1', 'DG'): 1.33 if h else 1.26, ('DO2', 'DG'): 1.22 if h else 1.26, ('DG', 'DB'): 1.52, ('DB', 'DA'): 1.53, ('DA', 'DRN'): 1.50, ('DA', 'DRC'): 1.50, ('DB', 'DhB1'): 1.09, ('DB', 'DhB2'): 1.09, ('DA', 'DhA'): 1.09}
    A, E = {'DG': 120, 'DB': 109.5, 'DA': 109.5}, [('DG', 'DB', 'DO1', 'DO2')]
    if h: B['DO1', 'HD'] = .97; A['DO1'] = 115; E += [('HD', 'DO2', d14(.97, 115, 1.33, 120, 1.22, 0), 20., 'eq'), ('HD', 'DB', d14(.97, 115, 1.33, 120, 1.52, 180), 20., 'eq'), ('DG', 'DO1', 'DO2', 'HD')]
    return B, A, E
COA = ({('S', 'CE'): 1.82, ('CE', 'CF'): 1.53, ('CF', 'RA'): 1.47, ('CE', 'hE1'): 1.09, ('CE', 'hE2'): 1.09, ('CF', 'hF1'): 1.09, ('CF', 'hF2'): 1.09}, {'CE': 109.5, 'CF': 109.5, 'S': 101}, [])
ARMS = ({('X2', 'X1'): 1.54, ('X1', 'X1a'): 1.26, ('X1', 'X1b'): 1.26, ('X2', 'X3'): 1.52, ('X3', 'X4'): 1.53, ('X4', 'X4a'): 1.26, ('X4', 'X4b'): 1.26, ('X3', 'h31'): 1.09, ('X3', 'h32'): 1.09}, {'X1': 120, 'X4': 120, 'X3': 109.5}, [('X1', 'X2', 'X1a', 'X1b'), ('X4', 'X3', 'X4a', 'X4b')])
KETO = ({('X2', 'XO'): 1.22}, {'X2': 120}, [('X2', 'XO', 'X1', 'X3')])
WATER = ({('OW', 'HW1'): .97, ('OW', 'HW2'): .97}, {'OW': 106}, [])
def flatS(lc, lo, ls): return [('CE', 'O1', d14(1.82, 101, ls, 120, lo, 0), 20., 'eq'), ('CE', 'CM', d14(1.82, 101, ls, 120, lc, 180), 20., 'eq'), ('C1', 'O1', 'S', 'CE'), ('C1', 'O1', 'S', 'CM')]      # the C of CoA lies in the thioester plane, beside O
ACETYL = ({('CM', 'HD'): 1.09, ('CM', 'H2'): 1.09, ('CM', 'H3'): 1.09, ('CM', 'C1'): 1.50, ('C1', 'O1'): 1.22, ('C1', 'S'): 1.76}, {'CM': 109.5, 'C1': 120},
          [('HD', 'O1', d14(1.09, 109.5, 1.5, 120, 1.22, 90), 15., 'eq'), ('HD', 'S', d14(1.09, 109.5, 1.5, 120, 1.76, -90), 15., 'eq')] + flatS(1.5, 1.22, 1.76))      # the C–H that is taken stands up from the plane
ENOLATE = ({('CM', 'H2'): 1.08, ('CM', 'H3'): 1.08, ('CM', 'C1'): 1.37, ('C1', 'O1'): 1.30, ('C1', 'S'): 1.79}, {'CM': 120, 'C1': 120},
           [(h, o, d14(1.08, 120, 1.37, 120, l, ph), 20., 'eq') for h, o, l, ph in (('H2', 'O1', 1.30, 0), ('H3', 'S', 1.79, 0), ('H2', 'S', 1.79, 180), ('H3', 'O1', 1.30, 180))] + [('C1', 'CM', 'O1', 'H2'), ('C1', 'CM', 'O1', 'H3')] + flatS(1.37, 1.30, 1.79))
CITRYL = ({('CM', 'H2'): 1.09, ('CM', 'H3'): 1.09, ('CM', 'C1'): 1.51, ('C1', 'O1'): 1.22, ('C1', 'S'): 1.76, ('CM', 'X2'): 1.54, ('X2', 'XO'): 1.40}, {'CM': 109.5, 'C1': 120, 'X2': 109.5}, flatS(1.51, 1.22, 1.76))
TETRA = ({('CM', 'H2'): 1.09, ('CM', 'H3'): 1.09, ('CM', 'C1'): 1.53, ('C1', 'O1'): 1.38, ('C1', 'S'): 1.84, ('C1', 'OW'): 1.43, ('CM', 'X2'): 1.54, ('X2', 'XO'): 1.42, ('XO', 'HW1'): .97, ('OW', 'HW2'): .97}, {'CM': 109.5, 'C1': 109.5, 'X2': 109.5, 'XO': 108, 'OW': 108}, [])
CITRATE = ({('CM', 'H2'): 1.09, ('CM', 'H3'): 1.09, ('CM', 'C1'): 1.51, ('C1', 'O1'): 1.22, ('C1', 'OW'): 1.34, ('CM', 'X2'): 1.54, ('X2', 'XO'): 1.42, ('XO', 'HW1'): .97, ('OW', 'HW2'): .97, ('S', 'HD'): 1.34}, {'CM': 109.5, 'C1': 120, 'X2': 109.5, 'XO': 108, 'OW': 113, ('HD', 'S', 'CE'): 97},
           [('HW2', 'O1', d14(.97, 113, 1.34, 120, 1.22, 0), 20., 'eq'), ('HW2', 'CM', d14(.97, 113, 1.34, 120, 1.51, 180), 20., 'eq'), ('C1', 'O1', 'OW', 'HW2'), ('C1', 'O1', 'OW', 'CM')])
def run(X, parts, extra, rest, exempt):
    B, A, E = {}, {}, list(extra)
    for b, a, e in parts: B.update(b); A.update(a); E += e
    return relax(X, B, A, E, rest, exempt)
def hb(h, n, o, d=1.92, k=15.): return [(h, o, d, k, 'eq'), (n, o, d + 1.0, k, 'eq')]
def to(Z, ks, k): return {n: (Z[n], ks.get(n, k)) for n in Z if ks.get(n, k) > 0}
HIS = [his('j', 'jHN'), his('k', 'kHN'), arg()]; HOLD = hb('jHN', 'jND', 'O1') + hb('kHN', 'kNE', 'XO') + hb('rh21', 'rN2', 'XO', 1.60) + hb('rh11', 'rN1', 'X1b', 1.75) + [('XO', 'X1b', 2.66, 20., 'min')]      # N–O 2.60 and 2.75 Å: 5CTS has 2.61 and 2.81, 6CTS 2.50 and 2.67
OK = [('jHN', 'O1'), ('jND', 'O1'), ('kHN', 'XO'), ('kNE', 'XO'), ('rh21', 'XO'), ('rN2', 'XO'), ('rh11', 'X1b'), ('rN1', 'X1b'), ('CM', 'X2')]; OKH = OK + [('HD', q) for q in ('DO1', 'CM', 'C1', 'S')] + [('CM', 'DO1'), ('DO1', 'S')]
OKW = OKH + [('OW', q) for q in ('C1', 'O1', 'S', 'CM', 'XO', 'X2')] + [('HW1', q) for q in ('XO', 'C1', 'X2', 'CM')]
FREEH = {q: 0 for q in ('HD', 'H2', 'H3', 'hE1', 'hE2', 'hF1', 'hF2')}
# ① start (oxaloacetate, His320 and Arg329 are in place too, though ① does not draw them)
X = {k: list(v) for k, v in XT.items()}
X['HD'], X['H2'], X['H3'] = add(X['CM'], [-.2, -.3, 1.]), add(X['CM'], [.35, .95, -.35]), add(X['CM'], [.35, -.85, -.5])
put_h(X, 'CE', ['S', 'CF'], ['hE1', 'hE2']); put_h(X, 'CF', ['CE', 'RA'], ['hF1', 'hF2']); put_h(X, 'DB', ['DG', 'DA'], ['DhB1', 'DhB2']); put_h(X, 'DA', ['DB', 'DRN', 'DRC'], ['DhA']); put_h(X, 'X3', ['X2', 'X4'], ['h31', 'h32'])
for p, hN in (('j', 'jHN'), ('k', 'kHN')):
    cen = [sum(X[p + q][i] for q in ('CG', 'ND', 'CE', 'NE', 'CD')) / 5 for i in range(3)]
    for a, h in ((p + 'CE', p + 'hE'), (p + 'CD', p + 'hD'), (p + ('ND' if p == 'j' else 'NE'), hN)): X[h] = add(X[a], mul(unit(sub(X[a], cen)), 1.05))
    put_h(X, p + 'CB', [p + 'CG', p + 'CA'], [p + 'hB1', p + 'hB2']); put_h(X, p + 'CA', [p + 'CB', p + 'RN', p + 'RC'], [p + 'hA'])
for a, hs, b in (('rNE', ['rhE'], 'rCZ'), ('rN1', ['rh11', 'rh12'], 'rCZ'), ('rN2', ['rh21', 'rh22'], 'rCZ')):                # Arg329's H: in the plane of the guanidinium
    u = unit(sub(X[a], X[b])); w = unit(sub(X['rN1'], X['rN2'])) if a == 'rNE' else unit(sub(X['rNE'], X[b])); w = unit(sub(w, mul(u, dot(w, u))))
    for k, h in enumerate(hs): X[h] = add(X[a], add(mul(u, .5), mul(w, -.87 if k == 0 else .87)))
put_h(X, 'rCD', ['rNE', 'rCG'], ['rhD1', 'rhD2']); put_h(X, 'rCG', ['rCD', 'rRC'], ['rhG1', 'rhG2'])
A0 = run(X, [COA, ARMS, KETO, asp(None), ACETYL] + HIS, HOLD + [('HD', 'DO1', 2.0, 10., 'eq'), ('CM', 'DO1', 3.06, 10., 'eq'), ('CM', 'X2', 3.3, 5., 'eq')], to(XT, {'CE': .2, 'CF': .2, 'RA': .2}, .5), OKH)
OFF = max((math.dist(A0[n], XT[n]), n) for n in XT)
# ① end, ② start
X = dict(A0); X['HD'] = add(A0['DO1'], mul(unit(sub(A0['CM'], A0['DO1'])), .97))
A1 = run(X, [COA, ARMS, KETO, asp(1), ENOLATE] + HIS, HOLD, to(A0, {'HD': 0, 'H2': 0, 'H3': 0, 'CM': .3, 'O1': .5}, 2.), OKH)
# ② end: pulled toward where the citryl thioether sits in 6CTS
ks = {n: .4 for n in CIC}; ks.update(FREEH); ks['O1'] = .05; ks['X1a'] = ks['X1b'] = 2.      # Arg329 holds this carboxylate
B1 = run(A1, [COA, ARMS, asp(1), CITRYL] + HIS, HOLD, to({**A1, **CIC}, ks, 1.), OKH)
# ③ start. Two things have to line up: a water whose H faces the C3–O⁻ and whose O faces the thioester carbon (from the side, about 107° from C=O),
# and Asp375's O–H facing a lone pair of S. No crystal shows this water; the enzyme is known to change shape between the two halves of its work.
def far(th, l, d): return math.sqrt(d * d + l * l - 2 * d * l * math.cos(math.radians(th)))                  # a thing d away from a centre, th° from a bond of length l: how far from the bond's other end
n = unit(cross(sub(B1['O1'], B1['C1']), sub(B1['S'], B1['C1']))); n = n if dot(n, sub(B1['XO'], B1['C1'])) > 0 else mul(n, -1)
X = dict(B1)
for q in ('O1', 'S', 'CE', 'hE1', 'hE2'): X[q] = add(B1['C1'], rot(sub(B1[q], B1['C1']), sub(B1['C1'], B1['CM']), 20))      # the thioester turns a little about C2–C1, so that the water and the O⁻ meet
n = rot(n, sub(B1['C1'], B1['CM']), 20); spin(X, ('S', 'CE'), 'CE', ['CF', 'RA', 'hE1', 'hE2', 'hF1', 'hF2'], -120)
X['OW'] = add(B1['C1'], mul(n, 3.0)); X['HW1'] = add(X['OW'], mul(unit(sub(X['XO'], X['OW'])), .97)); X['HW2'] = add(X['OW'], mul(unit(add(sub(X['C1'], X['CM']), mul(n, .5))), .97)); X['HD'] = add(X['DO1'], mul(unit(sub(X['S'], X['DO1'])), .97))
ATT = [('OW', 'C1', 3.0, 15., 'eq'), ('OW', 'O1', far(107, 1.22, 3.0), 60., 'eq'), ('OW', 'S', 3.3, 30., 'min'), ('OW', 'CM', 3.15, 10., 'eq'), ('OW', 'XO', 2.75, 20., 'eq'), ('HW1', 'XO', 1.80, 20., 'eq')] \
    + [('OW', 'k' + q, d, 10., 'min') for q, d in (('NE', 3.25), ('CD', 3.3), ('CE', 3.3), ('hD', 2.75), ('HN', 2.7))] + [('HW2', 'k' + q, d, 10., 'min') for q, d in (('NE', 2.7), ('CD', 2.7), ('hD', 2.2), ('HN', 2.2))] \
    + [('HW1', q, 2.3, 10., 'min') for q in ('H2', 'H3', 'h31', 'h32')] + [('HW1', 'kHN', 2.25, 40., 'min')] + [('OW', q, 2.65, 10., 'min') for q in ('H2', 'H3', 'h31', 'h32')] + [('HW2', q, 2.3, 10., 'min') for q in ('H2', 'H3', 'h31', 'h32')]
H2W = [('HW2', 'CM', d14(.97, 106, 3.0, 85, 1.51, 180), 4., 'eq')]                              # the water's other H: across from C2, where the OH of the new –COOH will want it
SH = [('HD', 'S', 2.4, 80., 'eq'), ('DO1', 'S', 3.37, 80., 'eq'), ('HD', 'C1', far(107, 1.78, 2.4), 3., 'eq'), ('HD', 'CE', far(107, 1.82, 2.4), 3., 'eq')]
ks = {'S': .02, 'C1': .2, 'O1': .02, 'CM': .5}; ks.update({q: .02 for q in ('CE', 'CF', 'RA')}); ks.update({q: .03 for q in ('DO1', 'DG', 'DB', 'DA', 'DRN', 'DRC')}); ks.update({q: .05 for q in B1 if q[0] in 'jk'}); ks.update({q: .3 for q in B1 if q[0] == 'r'})
ks.update(FREEH); ks.update({q: 0 for q in ('DO2', 'DhB1', 'DhB2', 'DhA', 'XO')})                 # how hard each atom is held to where it was at the end of ②: the oxaloacetate half firmly, the rest loosely
C0 = run(X, [COA, ARMS, asp(1), CITRYL, WATER] + HIS, HOLD + ATT + H2W + SH, to({**B1, **{q: X[q] for q in ('CF', 'RA')}}, ks, 1.), OKW)
X = dict(C0)                                                                    # the loose ends turned out of the way again (Asp375 about its O–H···S line), then settled
for sp in ((('S', 'DO1'), 'DO1', ASPX + ['DhB1', 'DhB2', 'DhA'], -17), (('DG', 'DB'), 'DB', ['DA', 'DRN', 'DRC', 'DhA', 'DhB1', 'DhB2'], -130), (('DB', 'DA'), 'DA', ['DRN', 'DRC', 'DhA'], 36),
           (('S', 'CE'), 'CE', ['CF', 'RA', 'hE1', 'hE2', 'hF1', 'hF2'], 27), (('CE', 'CF'), 'CF', ['RA', 'hF1', 'hF2'], 103), (('X3', 'X4'), 'X4', ['X4a', 'X4b'], -42)): spin(X, *sp)
u = unit(sub(X['HW1'], X['OW'])); w = [-.1, -.99, .35]; w = unit(sub(w, mul(u, dot(w, u)))); X['HW2'] = add(X['OW'], mul(add(mul(u, math.cos(math.radians(106))), mul(w, math.sin(math.radians(106)))), .97))      # the water's other H: free, so to the side where the form's view shows it
C0 = run(X, [COA, ARMS, asp(1), CITRYL, WATER] + HIS, HOLD + ATT + SH, {q: (X[q], 2. if q == 'HW2' else .3) for q in X}, OKW)
# ③ middle: the tetrahedral intermediate. S and its chain, Asp375, the two His stay where they are
X = dict(C0); X['OW'] = add(C0['C1'], mul(unit(sub(C0['OW'], C0['C1'])), 1.6)); X['HW1'] = add(C0['XO'], mul(unit(sub(C0['OW'], C0['XO'])), .97))
hold = {**FREEH, 'S': 2., 'CE': 2., 'C1': .3, 'O1': .3}; hold.update({q: 2. for q in C0 if q[0] in 'jkrD'})
C5 = run(X, [COA, ARMS, asp(1), TETRA] + HIS, HOLD + SH + [('HW1', 'X1', d14(.97, 108, 1.42, 109.5, 1.54, 180), 30., 'eq'), ('HW1', 'kHN', 2.2, 60., 'min'), ('OW', 'XO', 2.6, 10., 'min')] + [('HW2', 'CM', d14(.97, 108, 1.43, 109.5, 1.53, 180), 80., 'eq')], to({k: v for k, v in C0.items() if k not in ('OW', 'HW1', 'HW2')}, hold, .5), OKW)
# ③ end: CoA–SH has come off, back from the carbon and a little to the side (so that it does not slide in front of Asp375); its H sits where S's lone pair was pointing
out = add(mul(unit(sub(C5['S'], C5['C1'])), 1.3), [-.2, -1.1, 0]); X = dict(C5)
for q, f in (('S', 1), ('CE', 1), ('hE1', 1), ('hE2', 1), ('CF', .6), ('hF1', .6), ('hF2', .6), ('RA', .3)): X[q] = add(C5[q], mul(out, f))
X['HD'] = add(X['S'], mul(unit(sub(C5['HD'], C5['S'])), 1.34)); tg = dict(X)
back = {**FREEH, 'S': 1., 'CE': 1., 'CF': .5, 'RA': .5, 'HD': 1., 'C1': .2, 'O1': .2}; back.update({q: .3 for q in C5 if q[0] == 'D'}); back.update({q: 2. for q in C5 if q[0] in 'jkr'})
C9 = run(X, [COA, ARMS, asp(None), CITRATE] + HIS, HOLD + [('HD', 'DO1', 2.1, 5., 'min'), ('S', 'C1', 3.35, 10., 'min')], to({k: v for k, v in tg.items() if k not in ('OW', 'HW2')}, back, .5), OKW)
def cip(Z, c, order):
    a, b, c_, d = [sub(Z[q], Z[c]) for q in order]; return 'R' if dot(sub(a, d), cross(sub(b, d), sub(c_, d))) < 0 else 'S'
for Z in (B1, C0, C5, C9): assert cip(Z, 'X2', ['XO', 'X1', 'CM', 'X3']) == 'S', 'citryl-CoA is 3S'      # in C9 the two CH2COO arms differ only by the COOH
n = unit(cross(sub(A0['O1'], A0['C1']), sub(A0['S'], A0['C1'])))
assert dot(n, sub(A0['DO1'], A0['CM'])) * dot(n, sub(A0['X2'], A0['CM'])) < 0, 'Asp375 and oxaloacetate are on opposite faces'

# ================================================================ the form
PAR = {'CE': 'CF', 'S': 'CE', 'hE1': 'CE', 'hE2': 'CE', 'hF1': 'CF', 'hF2': 'CF', 'O1': 'C1', 'CM': 'C1', 'H2': 'CM', 'H3': 'CM', 'X1': 'X2', 'XO': 'X2', 'X3': 'X2', 'X1a': 'X1', 'X1b': 'X1', 'X4': 'X3', 'h31': 'X3', 'h32': 'X3', 'X4a': 'X4', 'X4b': 'X4', 'HW2': 'OW'}
def pos_of(n, stops, par=None):
    """where atom n is at each stop [(t, coordinates)]: from the atom it hangs on when that one stays the same (so bonds swing, not shrink)"""
    if max(math.dist(Z[n], stops[0][1][n]) for _, Z in stops) < (0.3 if n[0] in 'jkr' else 0.03): return r4(stops[0][1][n])
    par = par or {}; out = []
    for t, Z in stops:
        p = par.get(n, PAR.get(n)); p = p[t] if isinstance(p, dict) else p
        out.append([t, r4(Z[n]) if p is None else {'from': p, 'dir': r4(unit(sub(Z[n], Z[p]))), 'len': round(math.dist(Z[n], Z[p]), 3)}])
    return out
ACO = ['CF', 'CE', 'S', 'C1', 'O1', 'CM', 'RA', 'H2', 'H3', 'hE1', 'hE2', 'hF1', 'hF2']
ASP = ['DG', 'DO1', 'DO2', 'DB', 'DA', 'DRN', 'DRC', 'DhB1', 'DhB2', 'DhA']
def HISA(p): return [p + q for q in ('CG', 'ND', 'CE', 'NE', 'CD', 'CB', 'CA', 'RN', 'RC', 'hE', 'hD', 'hB1', 'hB2', 'hA', 'HN')]
ARG = ['rCZ', 'rN2', 'rN1', 'rNE', 'rCD', 'rCG', 'rRC', 'rh21', 'rh22', 'rh11', 'rh12', 'rhE', 'rhD1', 'rhD2', 'rhG1', 'rhG2']
ARGB = [['rCZ', 'rNE'], ['rCZ', 'rN1'], ['rCZ', 'rN2'], ['rNE', 'rCD'], ['rNE', 'rhE'], ['rN1', 'rh11'], ['rN1', 'rh12'], ['rN2', 'rh21'], ['rN2', 'rh22'], ['rCD', 'rCG'], ['rCD', 'rhD1'], ['rCD', 'rhD2'], ['rCG', 'rhG1'], ['rCG', 'rhG2'], ['rCG', 'rRC']]
ARGE = [{'id': 'r2', 'at': {'R1': 'pi:rCZ-rN2', 'R2': 'p:rN2', 'R3': 'p:rN2'}}, {'id': 'r1', 'at': {'R1': 'p:rN1', 'R2': 'pi:rCZ-rN1', 'R3': 'p:rN1'}}, {'id': 'rE', 'at': {'R1': 'p:rNE', 'R2': 'p:rNE', 'R3': 'pi:rCZ-rNE'}}]
OAA = ['X2', 'XO', 'X1', 'X1a', 'X1b', 'X3', 'X4', 'X4a', 'X4b', 'h31', 'h32']
BOND = {'A': [['S', 'CE'], ['CE', 'CF'], ['CF', 'RA'], ['CE', 'hE1'], ['CE', 'hE2'], ['CF', 'hF1'], ['CF', 'hF2'], ['CM', 'H2'], ['CM', 'H3'], ['C1', 'O1'], ['C1', 'CM']],
        'D': [['DG', 'DO1'], ['DG', 'DO2'], ['DG', 'DB'], ['DB', 'DhB1'], ['DB', 'DhB2'], ['DB', 'DA'], ['DA', 'DhA'], ['DA', 'DRN'], ['DA', 'DRC']],
        'O': [['X2', 'XO'], ['X2', 'X1'], ['X1', 'X1a'], ['X1', 'X1b'], ['X2', 'X3'], ['X3', 'h31'], ['X3', 'h32'], ['X3', 'X4'], ['X4', 'X4a'], ['X4', 'X4b']]}
def hisb(p): return [[p + a, p + b] for a, b in (('CG', 'ND'), ('ND', 'CE'), ('CE', 'NE'), ('NE', 'CD'), ('CD', 'CG'), ('CG', 'CB'), ('CB', 'CA'), ('CA', 'RN'), ('CA', 'RC'), ('CE', 'hE'), ('CD', 'hD'), ('CB', 'hB1'), ('CB', 'hB2'), ('CA', 'hA'))] + [[p + ('ND' if p == 'j' else 'NE'), p + 'HN']]
def LP(a, d): return {'lp': a, 'dir': r4(unit(d))}
def outward(Z, p, a):
    cen = [sum(Z[p + q][i] for q in ('CG', 'ND', 'CE', 'NE', 'CD')) / 5 for i in range(3)]; return sub(Z[a], cen)
def his_e(Z, p):
    """neutral imidazole: the N with the H gives its pair to the ring, the other N keeps one in the plane"""
    nh, n = (p + 'ND', p + 'NE') if p == 'j' else (p + 'NE', p + 'ND')
    return [{'id': p + '1', 'at': 'pi:%sCG-%sCD' % (p, p)}, {'id': p + '2', 'at': 'pi:%s-%sCE' % (n, p)}, {'id': p + '3', 'at': 'p:' + nh}, {'id': p + '4', 'at': LP(n, outward(Z, p, n))}]
def pi_his(p): return {'id': p, 'atoms': [p + q for q in ('CG', 'CD', 'NE', 'CE', 'ND')]}
def s_lp(Z, Y=None):
    """the two pairs of S in the thioester (halfway between two stops when S turns a little)"""
    vs = tet2(Z['S'], Z['C1'], Z['CE'])
    if Y: ws = tet2(Y['S'], Y['C1'], Y['CE']); ws = ws if dot(vs[0], ws[0]) > dot(vs[0], ws[1]) else ws[::-1]; vs = [add(v, w) for v, w in zip(vs, ws)]
    return [{'at': LP('S', v)} for v in vs]
def inplane(o, c): return [{'at': {'lp': o, 'dir': {'tri': c, 'side': s}}} for s in (1, -1)]
def coo(i, c, a, b): return [{'id': i + 'x', 'at': {i + 'A': 'pi:%s-%s' % (c, a), i + 'B': 'p:' + a}}, {'id': i + 'y', 'at': {i + 'A': 'p:' + b, i + 'B': 'pi:%s-%s' % (c, b)}}] + inplane(a, c) + inplane(b, c)
def cooh(i, c, o, oh):
    """the two π pairs of a –COOH: the C=O, and the pair standing on the O of the OH"""
    return {i + 'A': 'pi:%s-%s' % (c, o), i + 'B': 'p:' + o}, {i + 'A': 'p:' + oh, i + 'B': 'pi:%s-%s' % (c, oh)}
def res_cooh(i, label): return {'id': i, 'label': label, 'forms': [i + 'A', i + 'B'], 'weights': {i + 'A': .8, i + 'B': .2}}
def AL(o, x, c): return {'lp': o, 'dir': {'along': [x, c]}}         # on an O bonded to c: the lone pair that stands across from the bond x–c (right for a flat c and for a tetrahedral one)
def res_coo(i, label): return {'id': i, 'label': label, 'forms': [i + 'A', i + 'B'], 'weights': {i + 'A': .5, i + 'B': .5}}
ASPN = {'DG': '羧基碳', 'DO1': '下面的 O', 'DO2': '上面的 O'}                 # what the resonance captions call the atoms of Asp375's carboxyl (as the 2D drawings show them)
def asp_names(g): return {**g, 'atomNames': {f: ASPN for f in g['forms']}}
RES_E = {'id': 'en', 'label': '烯醇負離子', 'forms': ['E1', 'E2'], 'weights': {'E1': .7, 'E2': .3},    # as in 0.7
         'title': '烯醇負離子：−1 在 O 上，還是在碳上？', 'say': {'E1': '畫法 1（主要）：C=C 雙鍵，O 帶 −1。His274 的 N–H 扶住的就是這個 O。', 'E2': '畫法 2：C=O 雙鍵，CH₂ 端的碳帶 −1。② 去攻擊草醯乙酸的就是這個碳。'}}
RES_R = {'id': 'R', 'label': 'Arg329', 'forms': ['R1', 'R2', 'R3'], 'weights': {'R1': 1, 'R2': 1, 'R3': 1}, 'title': 'Arg329 的 +1 平分給三個 N',
         'say': {'R1': '雙鍵畫在扶著 C2 的 O（就是後來的 O⁻、OH）的 N 上，+1 就在這個 N。三張畫法一樣重，所以真正的 +1 是三個 N 平分。平常 N 的圈是 −0.3，因為 N 又從旁邊的 C 和 H 拉了電子過來。', 'R2': '雙鍵換到扶著羧酸根的 N，+1 跟著過去。', 'R3': '雙鍵換到接著碳鏈的 N，+1 又跟著過去。', 'between': '一個 N 的孤電子對推進來變成雙鍵，原本的雙鍵退回另一個 N。原子都沒有動。'}}
def rows(ids, mol, stops, xy, par=None, **kw):
    out = []
    for n in ids:
        a = {'id': n, 'el': elOf(n), 'mol': mol, 'pos': pos_of(n, stops, par)}
        if n in xy: a['xy'] = xy[n]
        if a['el'] in ('C', 'N', 'O', 'S'): a['hyb'] = False
        if n == 'RA': a.update(label='CoA', label2D='CoA', anchor2D='end')
        if n[1:] in ('RN', 'RC'): a.update(label='肽鏈', label2D='肽鏈')
        a.update(kw.get(n, {})); out.append(a)
    return out
def nm(text): return {'text': text, 'at': [0, 34]}
def ring2(cx, cy, p, first, start, step, r=.85):
    """a 2D imidazole: atom `first` at angle `start`, the others every `step` degrees; then Cβ straight out from Cγ"""
    seq = ['CG', 'ND', 'CE', 'NE', 'CD']; k0 = seq.index(first); out = {}
    for k in range(5):
        th = math.radians(start + step * k); out[p + seq[(k0 + k) % 5]] = [round(cx + r * math.cos(th), 3), round(cy + r * math.sin(th), 3)]
    g = out[p + 'CG']; u = unit([g[0] - cx, g[1] - cy, 0]); out[p + 'CB'] = [round(g[0] + u[0], 3), round(g[1] + u[1], 3)]
    return out
def shift(xy, dx, t0, t1): return {k: [[t0, v], [t1, [round(v[0] + dx, 3), v[1]]]] for k, v in xy.items()}
LEG = ['牌子：鍵的末端畫波浪線，表示後面還接著沒畫出來的部分，名字寫在旁邊', 'N–H 和 O 之間的虛線是氫鍵，不是共價鍵']
VIEW = [{'yaw': -2.18, 'pitch': .59}, {'yaw': -1.42, 'pitch': .7}, {'yaw': -1.02, 'pitch': .63}]

HX, HY = cooh('h', 'DG', 'DO2', 'DO1')                              # Asp375–COOH

# ---------------- ① Asp375 takes the H⁺
t0, t1 = .1, .9; stops = [(t0, A0), (t1, A1)]
xy = {'C1': [0, 0], 'O1': [-.866, .5], 'S': [0, -1], 'CE': [-.866, -1.5], 'CF': [-1.73, -1], 'RA': [-2.6, -1.5], 'CM': [.866, .5], 'HD': [[t0, [1.62, .16]], [t1, [2.1, -.04]]],
      'DO1': [2.8, -.35], 'DG': [3.67, .15], 'DO2': [3.67, 1.15], 'DB': [4.53, -.35], 'DA': [5.4, .15], 'DRN': [5.4, 1.15], 'DRC': [6.27, -.35],
      'jHN': [-1.62, .94]}
xy.update(ring2(-3.05, 1.76, 'j', 'CG', 258, 72))                      # Cγ at the bottom, then Nδ at 330° (toward the O), Cε, Nε, Cδ
xy.update({'jCA': [-4.1, -.55], 'jRN': [-4.1, -1.55], 'jRC': [-4.97, -.05]})
tab1 = {
    'label': '① 拔氫', 'type': '酸鹼', 'equation': '乙醯-CoA ＋ Asp375–COO⁻ → 烯醇負離子 ＋ Asp375–COOH', 'charge': -1, 'view': VIEW[0],
    'mols': [{'id': 'A', 'role': '受質', 'name': [[0, '乙醯-CoA'], [.55, '烯醇負離子']], 'nameX': .2}, {'id': 'D', 'role': '酵素殘基', 'name': 'Asp375', 'nameX': 4.4}, {'id': 'J', 'role': '酵素殘基', 'name': 'His274', 'nameX': -3.6}],
    'controls': [{'id': 'p', 'kind': '反應', 'label': '拔氫', 'stages': [[0, '還沒拔'], [.1, '拔 H⁺ 中'], [.9, '烯醇負離子']]}],
    'atoms': rows(ACO, 'A', stops, xy, CM={'name': nm([[0, '甲基碳'], [.6, 'CH₂ 端']]), 'hyb': True}, C1={'name': nm('羰基碳'), 'site': True}, O1={'name': nm('羰基氧')})
        + rows(['HD'], 'A', stops, xy, par={'HD': {t0: 'CM', t1: 'DO1'}})
        + rows(ASP, 'D', stops, xy, DO1={'name': nm('Asp375')}, DO2={'name': nm('羧基氧')}, DG={'name': nm('羧基碳')})
        + rows(HISA('j'), 'J', stops, xy, jND={'name': nm('His274')}),
    'bonds': BOND['A'] + [['C1', 'S']] + BOND['D'] + hisb('j'),
    'hbonds': [['jHN', 'O1']],
    'electrons': [
        {'id': 'b', 'path': [[t0, 'lp:DO1'], [t1, 'bond:DO1-HD']]},
        {'id': 'ch', 'path': [[t0, 'bond:CM-HD'], [t1, {'E1': 'pi:CM-C1', 'E2': 'p:CM'}]]},
        {'id': 'co', 'path': [[t0, 'pi:C1-O1'], [t1, {'E1': 'p:O1', 'E2': 'pi:C1-O1'}]]},
        {'id': 'dx', 'path': [[t0, {'dA': 'pi:DG-DO2', 'dB': 'p:DO2'}], [t1, HX]], 'arrow': {'show': False}},
        {'id': 'dy', 'path': [[t0, {'dA': 'p:DO1', 'dB': 'pi:DG-DO1'}], [t1, HY]], 'arrow': {'show': False}},
        {'at': {'lp': 'DO1', 'dir': {'tri': 'DG', 'farther': ['DO1', 'CM']}}}]
        + s_lp(A0) + inplane('DO2', 'DG') + inplane('O1', 'C1') + his_e(A0, 'j'),
    'resonance': [RES_E, asp_names(res_coo('d', 'Asp375–COO⁻')), asp_names(res_cooh('h', 'Asp375–COOH'))],
    'pi': [{'id': 'a', 'atoms': ['O1', 'C1', 'CM']}, {'id': 'd', 'atoms': ['DO1', 'DG', 'DO2']}, pi_his('j')],
    'say': [[0, '中間是乙醯-CoA。上面是 Asp375 的 O⁻，它當鹼，要拔甲基上那個朝著它的 H。那根 C–H 立著，和 C=O 的 π 雲平行，所以它的電子有地方去。下面 His274 的 N–H 用氫鍵（虛線）扶著羰基氧。'],
            [.1, 'Asp375 用一對孤電子對拿走 H⁺。C–H 的兩個電子留下來，流到兩個碳之間；C=O 的 π 電子被推到 O 上。三根橘色箭頭同時走。'],
            [.9, '烯醇負離子：−1 由 O 和 CH₂ 端分著。His274 沒有交出 H，只用氫鍵扶住 O。這和實驗室用 LDA 一樣，只是換了零件：強鹼換成 Asp375，扶住 O⁻ 的 Li⁺ 換成 His274 的 N–H。Asp375 是很弱的鹼，所以這一步是上坡。']],
    'twoD': {'wide': True, 'height': 220, 'scale': 32, 'marks': {'DO1': {'charge': [12, 9], 'lp': [-3, 13]}}},
    'energy': {'sketch': True, 'title': '自由能（示意）：拔氫是上坡', 'g1': 25, 'humps': [[.6, 14, .12]], 'lo': -10, 'hi': 55, 'left': '乙醯-CoA', 'right': '烯醇負離子', 'endLab': '比較高', 'badge': '上坡（示意）'},
}

# ---------------- ② the enolate attacks oxaloacetate
t0 = .3; stops = [(t0, A1), (t1, B1)]                         # ② starts later: there is more to read first
xy = {'C1': [0, 0], 'O1': [-.866, .5], 'S': [0, -1], 'CE': [-.866, -1.5], 'CF': [-1.73, -1], 'RA': [-2.6, -1.5], 'CM': [.866, .5], 'jHN': [-1.62, .94]}
xy.update(ring2(-3.05, 1.76, 'j', 'CG', 258, 72)); xy.update({'jCA': [-4.1, -.55], 'jRN': [-4.1, -1.55], 'jRC': [-4.97, -.05]})
DX = 1.2; ASP2 = True
xyD2 = {'DO1': [-6.2, -1.2], 'DG': [-7.07, -.7], 'DO2': [-7.07, .3], 'DB': [-7.93, -1.2], 'DA': [-8.8, -.7], 'DRN': [-8.8, .3], 'DRC': [-9.66, -1.2]}
R = {'X2': [1.732, 0], 'XO': [2.732, 0], 'X1': [1.732, 1], 'X1a': [.866, 1.5], 'X1b': [2.6, 1.5], 'X3': [1.732, -1], 'X4': [1.732, -2], 'X4a': [.866, -2.5], 'X4b': [2.6, -2.5], 'kHN': [3.4, -.39],
     'rCZ': [5.2, 1.3], 'rN1': [4.33, 1.8], 'rN2': [4.33, .8], 'rNE': [6.2, 1.3], 'rCD': [6.7, 2.166], 'rCG': [7.7, 2.166], 'rRC': [8.2, 1.3]}
R.update(ring2(4.85, -1.2, 'k', 'NE', 150, 72)); R.update({'kCA': [R['kCB'][0] + .866, R['kCB'][1] - .5]}); R.update({'kRN': [R['kCA'][0], R['kCA'][1] - 1], 'kRC': [R['kCA'][0] + .866, R['kCA'][1] + .5]})
xy.update(shift({k: [v[0] + DX, v[1]] for k, v in R.items()}, -DX, t0, t1))
def wedge2(xy2, c, nbs, on, Z):
    """is the bond c–on toward you or away, so that the flat drawing is the same hand as 3D"""
    last = lambda v: v[-1][1] if isinstance(v[0], list) else v
    P = {q: last(xy2[q]) for q in nbs + [c]}
    for kind, z in (('前', .8), ('後', -.8)):
        v2 = {q: unit([P[q][0] - P[c][0], P[q][1] - P[c][1], 0])[:2] + [z if q == on else 0] for q in nbs}; v3 = {q: sub(Z[q], Z[c]) for q in nbs}
        vol = lambda v: dot(sub(v[nbs[0]], v[nbs[3]]), cross(sub(v[nbs[1]], v[nbs[3]]), sub(v[nbs[2]], v[nbs[3]])))
        if vol(v2) * vol(v3) > 0: return kind
OA = {'X2': {'name': nm('C2'), 'site': True, 'ring': True}, 'XO': {'name': nm('O')}, 'X1': {'site': True}, 'X4': {'site': True}}
tab2 = {
    'label': '② 成鍵', 'type': '加成', 'equation': '烯醇負離子 ＋ 草醯乙酸²⁻ → 檸檬醯-CoA（O 還帶著負電）', 'charge': -2, 'view': VIEW[1],
    'mols': [{'id': 'A', 'role': '受質', 'name': [[0, '烯醇負離子'], [.6, '檸檬醯-CoA']], 'nameX': .2}, {'id': 'O', 'role': '受質', 'name': [[0, '草醯乙酸'], [.6, '']], 'nameX': 2.9}, {'id': 'D', 'role': '酵素殘基', 'name': 'Asp375', 'nameX': -7}, {'id': 'J', 'role': '酵素殘基', 'name': 'His274', 'nameX': -3.6}, {'id': 'K', 'role': '酵素殘基', 'name': 'His320', 'nameX': 5.6}, {'id': 'R', 'role': '酵素殘基', 'name': 'Arg329', 'nameX': 8}],
    'controls': [{'id': 'p', 'kind': '反應', 'label': '成鍵', 'stages': [[0, '還沒接'], [t0, '接上中'], [t1, '檸檬醯-CoA']]}],
    'atoms': rows(ACO, 'A', stops, xy, CM={'name': nm('CH₂ 端'), 'ring': True}, C1={'name': nm('羰基碳'), 'site': True}, O1={'name': nm('羰基氧')})
        + rows(OAA, 'O', stops, xy, **OA) + rows(HISA('j'), 'J', stops, xy, jCB={'name': nm('His274')}) + rows(HISA('k'), 'K', stops, xy, kCB={'name': nm('His320')}, kRC={'label2D': '肽鏈（His320）', 'anchor2D': 'start'}) + rows(ARG, 'R', stops, xy, rCG={'name': nm('Arg329')}),
    'bonds': BOND['A'] + [['C1', 'S']] + BOND['O'] + hisb('j') + hisb('k') + ARGB,
    'hbonds': [['jHN', 'O1'], ['kHN', 'XO'], ['rh21', 'XO'], ['rh11', 'X1b']],
    'electrons': [
        {'id': 'cc', 'path': [[t0, {'E1': 'pi:CM-C1', 'E2': 'p:CM'}], [t1, 'bond:CM-X2']]},
        {'id': 'co', 'path': [[t0, {'E1': 'p:O1', 'E2': 'pi:C1-O1'}], [t1, 'pi:C1-O1']]},
        {'id': 'kx', 'path': [[t0, 'pi:X2-XO'], [t1, AL('XO', 'CM', 'X2')]]}, {'at': AL('XO', 'X1', 'X2')}, {'at': AL('XO', 'X3', 'X2')}]
        + s_lp(A1, B1) + coo('c1', 'X1', 'X1a', 'X1b') + coo('c4', 'X4', 'X4a', 'X4b') + inplane('O1', 'C1') + his_e(A1, 'j') + his_e(A1, 'k') + ARGE,
    'resonance': [RES_E, res_coo('c1', '酮基旁邊的 –COO⁻'), res_coo('c4', '尾端的 –COO⁻'), RES_R, asp_names(res_cooh('h', 'Asp375–COOH'))],
    'pi': [{'id': 'a', 'atoms': ['O1', 'C1', 'CM']}, {'id': 'x', 'atoms': ['X2', 'XO']}, {'id': 'c1', 'atoms': ['X1a', 'X1', 'X1b']}, {'id': 'c4', 'atoms': ['X4a', 'X4', 'X4b']}, pi_his('j'), pi_his('k'), {'id': 'r', 'atoms': ['rN1', 'rCZ', 'rN2', 'rNE']}],
    'stereo': [{'atom': 'X2', 'cip': 'S', 't': [t1, 1], 'wedge': {'X2-XO': wedge2(xy, 'X2', ['XO', 'X1', 'CM', 'X3'], 'XO', B1)}, 'at': [14, 14]}],
    'notes': [{'atom': 'X1', 'text': '草醯乙酸', 't': [0, .6], 'at': [30, 30]}, {'atom': 'DG', 'text': '拔氫在上面', 't': [.88, 1], 'at': [14, -30]}, {'atom': 'X2', 'text': '成鍵在下面', 't': [.88, 1], 'at': [-30, 30]}],
    'say': [[0, '烯醇負離子在中間。Asp375（已經拿走 H）在上面，草醯乙酸在下面。黃圈是要接起來的兩個碳：CH₂ 端的 π 雲往下伸，正對著草醯乙酸 C2 的空位（藍）。'],
            [.1, '草醯乙酸 C2 的 O 有兩根氫鍵拉著：His320 的 N–H，和 Arg329 的 N–H。Arg329 還帶 +1，平分在三個 N 上。它們把電子往 O 那邊拉，C2 就更缺電子。Arg329 另一個 N–H 抓著旁邊的 –COO⁻。'],
            [.2, '為什麼不攻擊羧基的碳？它的圈（+0.8）比 C2（+0.5）還大，但是它的空位已經被旁邊兩個 O 的電子填掉了。電子要流進空位，所以看藍色的空位，不看圈（按掉「電荷」，藍色比較清楚）。'],
            [t0, 'O⁻ 的電子推回來，變回 C=O。C=C 的 π 電子從 CH₂ 端往下，接到草醯乙酸的 C2。C2=O 的 π 電子退到 O 上。'],
            [t1, '檸檬醯-CoA：兩個碳接起來了。拔氫在上面，成鍵在下面，是相反的兩面。草醯乙酸的 C2 變成四面體，是 S 型。電子退到 O 上，O 帶 −1。His320 和 Arg329 的氫鍵扶著它，Arg329 又帶正電，所以這個 O⁻ 待得住。兩個都沒有交出 H。']],
    'twoD': {'wide': True, 'height': 300, 'scale': 32, 'marks': {'rN2': {'charge': [-2, 15]}, 'rNE': {'charge': [0, 16]}}},
    'energy': {'sketch': True, 'title': '自由能（示意）：接上就下坡', 'g1': -22, 'humps': [[.45, 18, .12]], 'lo': -35, 'hi': 30, 'left': '烯醇負離子＋草醯乙酸', 'right': '檸檬醯-CoA', 'endLab': '比較低', 'badge': '下坡（示意）'},
}
if ASP2:
    tab2['atoms'] += rows(['HD'], 'D', stops, {}) + rows(ASP, 'D', stops, xyD2, DB={'name': nm('Asp375')})
    tab2['bonds'] += BOND['D'] + [['DO1', 'HD']]
    tab2['electrons'] += [{'at': HX}, {'at': HY}, {'at': {'lp': 'DO1', 'dir': {'tri': 'DG', 'farther': ['DO1', 'HD']}}}] + inplane('DO2', 'DG')
    tab2['pi'] += [{'id': 'd', 'atoms': ['DO1', 'DG', 'DO2']}]

# ---------------- ③ water hydrolyses the thioester
u0, u1, u2, u3 = .1, .42, .55, .92; stops = [(u0, C0), (u1, C5), (u2, C5), (u3, C9)]
xy = {'C1': [0, 0], 'O1': [0, -1], 'CM': [.866, .5], 'X2': [1.732, 0], 'XO': [1.732, 1], 'X1': [2.732, 0], 'X1a': [3.232, .866], 'X1b': [3.232, -.866], 'X3': [1.732, -1], 'X4': [1.732, -2], 'X4a': [.866, -2.5], 'X4b': [2.6, -2.5],
      'OW': [[u0, [.3, 2.1]], [u1, [0, 1]], [u2, [0, 1]], [u3, [-.766, .643]]], 'HW1': [[u0, [.95, 1.85]], [u1, [1.2, 1.65]]], 'kHN': [1.732, 1.75], 'jHN': [-.52, -1.6], 'rCZ': [4.2, 2.05], 'rN2': [3.2, 2.05], 'rN1': [4.7, 1.184], 'rNE': [4.7, 2.916], 'rCD': [5.7, 2.916], 'rCG': [6.2, 2.05], 'rRC': [7.2, 2.05],
      'HD': [[u2, [-1.25, 1.85]], [u3, [-1.75, 1.75]]], 'DO1': [-1.5, 2.5], 'DG': [-2.366, 3.0], 'DO2': [-2.366, 4.0], 'DB': [-3.232, 2.5], 'DA': [-4.1, 3.0], 'DRN': [-4.1, 4.0], 'DRC': [-4.966, 2.5]}
for q, v in {'S': [-.866, .5], 'CE': [-1.732, 0], 'CF': [-2.6, .5], 'RA': [-3.46, 0]}.items(): xy[q] = [[u2, v], [u3, [round(v[0] - 1.2, 3), round(v[1] + .5, 3)]]]
xy.update(ring2(1.732, 3.35, 'k', 'NE', 270, 72)); xy['kCA'] = [xy['kCB'][0] + .866, xy['kCB'][1] - .5]; xy.update({'kRN': [xy['kCA'][0], xy['kCA'][1] - 1], 'kRC': [xy['kCA'][0] + .866, xy['kCA'][1] + .5]})
xy.update(ring2(-1.7, -2.78, 'j', 'ND', 45, -72))
xy['jCA'] = [xy['jCB'][0] - .866, xy['jCB'][1] - .5]; xy.update({'jRN': [xy['jCA'][0], xy['jCA'][1] - 1], 'jRC': [xy['jCA'][0] - .866, xy['jCA'][1] + .5]})
# lone pairs. O1 as O⁻: each of its three pairs stands across from one of C1's other bonds. The π pair lands across from the water's O;
# the pair that goes back into C=O is the one across from S, the bond that breaks
NX, NY = cooh('n', 'C1', 'O1', 'OW')                                # the new –COOH
lpOH = sorted(tet2(C5['XO'], C5['X2'], C5['HW1']), key=lambda v: dot(v, sub(C5['X3'], C5['X2'])))                # the OH: the pair across from C4 first
wA, wB = sorted(tet2(C0['OW'], C0['HW1'], C0['HW2']), key=lambda v: -dot(v, sub(C0['C1'], C0['OW'])))      # the water's pairs: toward C1, and the other
s5 = sorted(tet2(C5['S'], C5['C1'], C5['CE']), key=lambda v: -dot(v, sub(C5['HD'], C5['S']))); sH = s5[0]                                     # S: the pair that faces Asp375's H takes it; the pair of the broken C–S bond
s9 = sorted(tet2(C9['S'], C9['HD'], C9['CE']), key=lambda v: dot(v, sub(C5['C1'], C5['S']))); sC = s9[1]                                     # stays where the bond was; the third pair does not move
n9 = unit(cross(sub(C9['O1'], C9['C1']), sub(C9['CM'], C9['C1'])))
w5 = sorted(tet2(C5['OW'], C5['C1'], C5['HW2']), key=lambda v: -abs(dot(v, n9)))                     # on the new OH; first: the pair that ends up standing beside C=O (leaned a little toward where that will be)
w5[0] = unit(add(w5[0], mul(n9, .2 if dot(w5[0], n9) > 0 else -.2)))
tab3 = {
    'label': '③ 水解', 'type': '取代', 'equation': '檸檬醯-CoA ＋ H₂O ＋ Asp375–COOH → 檸檬酸 ＋ CoA–SH ＋ Asp375–COO⁻', 'charge': -2, 'view': VIEW[2],
    'mols': [{'id': 'O', 'role': '受質', 'name': [[0, '檸檬醯-CoA'], [.3, '四面體中間物'], [.75, '檸檬酸']], 'nameX': 2.1}, {'id': 'A', 'role': '受質', 'name': [[0, ''], [.75, 'CoA–SH']], 'nameX': -3.4}, {'id': 'W', 'role': '受質', 'name': [[0, '水'], [.3, '']], 'nameX': .1},
             {'id': 'D', 'role': '酵素殘基', 'name': 'Asp375', 'nameX': -5.2}, {'id': 'J', 'role': '酵素殘基', 'name': 'His274', 'nameX': -1.75}, {'id': 'K', 'role': '酵素殘基', 'name': 'His320', 'nameX': 4.6}, {'id': 'R', 'role': '酵素殘基', 'name': 'Arg329', 'nameX': 6.8}],
    'controls': [{'id': 'p', 'kind': '反應', 'label': '水解', 'stages': [[0, '還沒加水'], [u0, '水攻擊中'], [u1, '中間物'], [u2, 'S 離開中'], [u3, '檸檬酸']]}],
    'atoms': rows(['S', 'CE', 'CF', 'RA', 'hE1', 'hE2', 'hF1', 'hF2'], 'A', stops, xy, S={'name': nm('硫')})
        + rows(['C1', 'O1', 'CM', 'H2', 'H3'], 'O', stops, xy, C1={'name': nm('羰基碳'), 'site': True, 'ring': True}, O1={'name': nm('羰基氧')})
        + rows(OAA, 'O', stops, xy, XO={'name': nm([[0, 'O⁻'], [.35, 'OH']])})
        + rows(['OW', 'HW1', 'HW2'], 'W', stops, xy, par={'HW1': {u0: 'OW', u1: 'XO', u2: 'XO', u3: 'XO'}}, OW={'name': nm('水的 O')})
        + rows(ASP, 'D', stops, xy, DO1={'name': nm('O')}, DO2={'name': nm('O')}, DG={'name': nm('Asp375')}) + rows(['HD'], 'D', stops, xy, par={'HD': {u0: 'DO1', u1: 'DO1', u2: 'DO1', u3: 'S'}})
        + rows(HISA('j'), 'J', stops, xy, jCB={'name': nm('His274')}, jRC={'label2D': '肽鏈（His274）', 'anchor2D': 'end'}) + rows(HISA('k'), 'K', stops, xy, kCB={'name': nm('His320')}, kRC={'label2D': '肽鏈（His320）', 'anchor2D': 'start'}) + rows(ARG, 'R', stops, xy, rCG={'name': nm('Arg329')}),
    'bonds': [b for b in BOND['A']] + [['CM', 'X2']] + BOND['O'] + BOND['D'] + [['OW', 'HW2']] + hisb('j') + hisb('k') + ARGB,
    'hbonds': [['jHN', 'O1'], ['kHN', 'XO'], ['rh21', 'XO'], ['rh11', 'X1b']],
    'electrons': [
        {'id': 'ox', 'path': [[u0, AL('XO', 'X1', 'X2')], [u1, 'bond:XO-HW1']]}, {'id': 'oa', 'path': [[u0, AL('XO', 'X3', 'X2')], [u1, LP('XO', lpOH[0])]]}, {'id': 'ob', 'path': [[u0, AL('XO', 'CM', 'X2')], [u1, LP('XO', lpOH[1])]]},
        {'id': 'wh', 'path': [[u0, 'bond:OW-HW1'], [u1, LP('OW', w5[0])], [u2, LP('OW', w5[0])], [u3, NY]], 'arrow': [{}, {}, {'show': False}]},
        {'id': 'wl', 'path': [[u0, LP('OW', wA)], [u1, 'bond:OW-C1']]},
        {'id': 'wo', 'path': [[u0, LP('OW', wB)], [u1, LP('OW', w5[1])], [u2, LP('OW', w5[1])], [u3, AL('OW', 'O1', 'C1')]]},
        {'id': 'co', 'path': [[u0, 'pi:C1-O1'], [u1, AL('O1', 'OW', 'C1')]]},
        {'id': 'o1', 'path': [[u2, AL('O1', 'S', 'C1')], [u3, NX]]}, {'id': 'o2', 'at': AL('O1', 'CM', 'C1')},
        {'id': 'cs', 'path': [[u2, 'bond:C1-S'], [u3, LP('S', sC)]]}, {'id': 'sh', 'path': [[u2, LP('S', sH)], [u3, 'bond:S-HD']]}, {'at': LP('S', add(s5[1], s9[0]))},
        {'id': 'dh', 'path': [[u2, 'bond:DO1-HD'], [u3, 'lp:DO1']]},
        {'id': 'dx', 'path': [[u2, HX], [u3, {'dA': 'pi:DG-DO2', 'dB': 'p:DO2'}]], 'arrow': {'show': False}}, {'id': 'dy', 'path': [[u2, HY], [u3, {'dA': 'p:DO1', 'dB': 'pi:DG-DO1'}]], 'arrow': {'show': False}},
        {'at': {'lp': 'DO1', 'dir': {'tri': 'DG', 'farther': ['DO1', 'S']}}}]
        + inplane('DO2', 'DG') + coo('c1', 'X1', 'X1a', 'X1b') + coo('c4', 'X4', 'X4a', 'X4b') + his_e(C0, 'j') + his_e(C0, 'k') + ARGE,
    'resonance': [res_cooh('n', '新的 –COOH'), res_coo('c1', '中間的 –COO⁻'), res_coo('c4', '尾端的 –COO⁻'), RES_R, asp_names(res_cooh('h', 'Asp375–COOH')), asp_names(res_coo('d', 'Asp375–COO⁻'))],
    'pi': [{'id': 'a', 'atoms': ['O1', 'C1', 'OW']}, {'id': 'd', 'atoms': ['DO1', 'DG', 'DO2']}, {'id': 'c1', 'atoms': ['X1a', 'X1', 'X1b']}, {'id': 'c4', 'atoms': ['X4a', 'X4', 'X4b']}, pi_his('j'), pi_his('k'), {'id': 'r', 'atoms': ['rN1', 'rCZ', 'rN2', 'rNE']}],
    'stereo': [{'atom': 'X2', 't': [0, 1], 'wedge': {'X2-XO': wedge2(xy, 'X2', ['XO', 'X1', 'CM', 'X3'], 'XO', C0)}}],
    'notes': [{'atom': 'HW1', 'text': 'H⁺', 't': [.15, .38], 'at': [10, 14]}, {'atom': 'HD', 'text': 'H⁺', 't': [.6, .88], 'at': [10, -12]}],
    'say': [[0, '檸檬醯-CoA 還連著硫酯。黃圈是硫酯的羰基碳，有空位。一個水分子停在旁邊：它的 O 對著羰基碳，它的 H 對著 ② 留下的 O⁻。His320 和 Arg329 還扶著這個 O⁻。上面 Asp375 的 H 轉過來，對著硫。'],
            [u0, 'O⁻ 拿走水的一個 H⁺，變成 OH。水的 O 同時用一對電子接到羰基碳上。羰基碳不能有五根鍵，C=O 的 π 電子只好退到 O 上。'],
            [u1, '四面體中間物：羰基碳接了四個原子（sp³），O 帶 −1，His274 的 N–H 用氫鍵扶著它。'],
            [u2, 'O⁻ 的電子推回來，變回 C=O。碳一樣不能有五根鍵，這次斷的是 C–S，兩個電子跟著 S 走。S 同時用另一對孤電子對接走 Asp375 的 H⁺，變成 CoA–SH。'],
            [u3, '檸檬酸和 CoA–SH。硫酯變成羧基，放出很多能量，所以倒不回去；整個反應（①到③）的 ΔG°′ 約 −32 kJ/mol。新的羧基還帶著 H，之後在水裡掉成 H⁺。Asp375 變回 O⁻，可以再用。等這個 H 也掉了，兩條 –CH₂–COO⁻ 就一樣，檸檬酸沒有掌性；2D 的楔形只是沿用前面的。', 'good']],
    'twoD': {'wide': True, 'height': 380, 'scale': 32, 'marks': {'XO': {'lp': [-12, -5]}, 'S': {'lp': [-3, -12]}, 'OW': {'lp': [-12, 11]}}, 'stages': {'title': '平面圖：兩步（框起來的是目前走到哪）', 'mol': 'O', 'names': ['檸檬醯-CoA', '四面體中間物', '檸檬酸'], 'steps': ['水接上', 'S 離開'], 'join': '→'}},
    'energy': {'sketch': True, 'title': '自由能（示意）：水解是大下坡', 'g1': -35, 'humps': [[.26, 30, .13], [.47, 16, .1], [.68, 48, .13]], 'lo': -45, 'hi': 45, 'left': '檸檬醯-CoA＋水', 'right': '檸檬酸＋CoA–SH', 'endLab': '低很多', 'badge': '大下坡（示意）'},
}

form = {
    'standard': 3, 'lang': 'zh', 'title': '檸檬酸合成酶：拔氫、成鍵、水解', 'hint': '先選上面的步驟，再拉下面的滑桿；按住拖曳可以往任何方向旋轉', 'view': VIEW[0], 'legend': LEG,
    'footer': ('圈裡的數字是估計的電荷：每根 C–O 單鍵 O 拉走約 0.3、C=O 的 π 再偏約 0.2、O–H 的 O 拉走約 0.3、C–N 和 N–H 的 N 拉走約 0.2；C–H、C–C、C–S、S–H 當成不偏；多出來的電荷照共振畫法分。硫的孤電子對很少流進 C=O，這裡沒有畫那個共振。'
               '電子的走法照 M-CSA 第 78 條；它把 ③ 畫成一步，這裡照硫酯水解的一般走法，拆成先接上、再離開兩步。'
               '位置有多可信：① 和 ② 照雞的檸檬酸合成酶晶體（4CSC、5CTS、6CTS），反應的原子離晶體的位置不到 0.8 Å，Arg329 的三個 N 不到 0.5 Å。③ 只是示意：晶體裡看不到這個水，是自己放的；為了讓水對準羰基碳、Asp375 的 H 對準硫，硫和 Asp375 的 O 離晶體的位置約 1.3 Å。沒有反應的支鏈和尾端的羧酸根轉開了，免得擋住。'
               '收成牌子的：CoA 的其餘部分、胺基酸兩側的肽鏈。畫面上的「肽鏈」都是同一條蛋白質。沒有畫的：中和草醯乙酸負電的 Arg401、Arg421，和 His274 一起扶著羰基氧的一個水。'
               '還有爭論的：① 的中間物，晶體的作者猜是中性的烯醇，後來的計算支持烯醇負離子，這裡畫後者。② 的 O⁻，很多教科書寫成 His320 交出 H⁺ 給它；但測到的 His320 都是中性的，不容易再交出 H⁺，有計算認為是 Arg329 給，也有計算認為誰都沒給。這裡照 M-CSA：O⁻ 留到 ③，拿水的 H⁺。'
               '自由能三張都是示意。'),
    'sources': [
        {'id': 'mcsa', 'text': 'M-CSA 第 78 條：Citrate (Si)-synthase（三步的電子走法、各殘基的角色）', 'url': 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/78'},
        {'id': 'karpusas', 'text': 'Karpusas、Branchaud、Remington，Biochemistry 29:2213（1990）：晶體 5CTS；提出中性的烯醇、拔氫和成鍵在相反的兩面', 'url': 'https://pubmed.ncbi.nlm.nih.gov/2337600/'},
        {'id': 'kurz98', 'text': 'Kurz 等，Biochemistry 37:9724（1998）：Asp375、His274、His320 突變影響哪一步', 'url': 'https://doi.org/10.1021/bi980325g'},
        {'id': 'vdk07', 'text': 'van der Kamp、Perruccio、Mulholland，J. Mol. Graph. Model. 26:676（2007）：QM/MM；中間物是烯醇負離子，His274 是中性的、只用氫鍵', 'url': 'https://doi.org/10.1016/j.jmgm.2007.04.002'},
        {'id': 'alek14', 'text': 'Aleksandrov、Zvereva、Field，J. Phys. Chem. B 118:4505（2014）：QM/MM；成鍵時沒有基團交出 H⁺ 的走法比較好', 'url': 'https://doi.org/10.1021/jp412346g'},
        {'id': 'vdk08', 'text': 'van der Kamp、Perruccio、Mulholland，Chem. Commun. 1874（2008）：QM/MM；認為 Arg329 交出 H⁺', 'url': 'https://doi.org/10.1039/b800496j'},
        {'id': 'kurz09', 'text': 'Kurz 等，Biochemistry 48:7878（2009）：His320 在測過的複合物裡都是中性的', 'url': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2765034/'},
        {'id': 'wilde', 'text': 'Wilde、Lill、Eggerer，Biol. Chem. Hoppe-Seyler 371:707（1990）：中間物是 (3S)-檸檬醯-CoA，直接水解', 'url': 'https://doi.org/10.1515/bchm3.1990.371.2.707'},
        {'id': 'dg', 'text': 'Jakubowski、Flatt，Fundamentals of Biochemistry 16.2（LibreTexts）：檸檬酸合成酶整個反應的 ΔG°′ 是 −7.5 kcal/mol（−31 kJ/mol）。各課本在 −31 到 −32 之間；講義照 v3 用 −32（例如 Pearson 的表列 −32.2）', 'url': 'https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/02%3A_Unit_II-_Bioenergetics_and_Metabolism/16%3A_The_Citric_Acid_Cycle/16.02%3A__Reactions_of_the_Citric_Acid_Cycle'}],
    'tabs': [tab1, tab2, tab3]}
import sys
if sys.argv[1:] == ['names']:              # after place_names.py: in ② it puts 「CH₂ 端」 beside the carbonyl carbon, so this one goes by hand
    form = json.load(open(os.path.join(HERE, '..', 'forms', '3_citrate_synthase.json'), encoding='utf-8'))
    for a in form['tabs'][1]['atoms']:
        if a['id'] == 'CM': a['name'].update(at=[54, 0], anchor='start')
save('3_citrate_synthase.json', form)
print('moved at most %.2f Å from the crystal (%s)' % OFF)
