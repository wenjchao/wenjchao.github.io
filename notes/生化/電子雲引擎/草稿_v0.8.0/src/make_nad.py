# Writes examples/nad.json: malate + NAD⁺ → oxaloacetate + NADH, inside malate dehydrogenase, drawn by the omission standard v2.
# usage: python3 src/make_nad.py      (run from the version folder; it overwrites examples/nad.json)
# What is drawn (standard v2; two independent readers got the same list):
#   NAD⁺   the nicotinamide ring, its CONH₂, the whole ribose ring with its two OH; one label from C5′ on (CH₂–diphosphate–adenosine)
#   malate all of it (9 heavy atoms, 4 H)
#   His177 the base that takes the H⁺ from malate's OH (E. coli numbering): ring, Cβ, Cα; the chain on either side is a label
# The parts kept from the 0.4.0 form (NAD⁺/NADH resonance, the free-energy and potential windows, their sources) are copied from
# the frozen v0.6.0 folder, so this script does not depend on any draft.
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
OLD = json.load(open(os.path.join(HERE, '..', '..', 'v0.6.0', 'examples', 'nad.json'), encoding='utf-8'))

def add(a, b): return [a[i] + b[i] for i in range(3)]
def sub(a, b): return [a[i] - b[i] for i in range(3)]
def mul(a, k): return [x * k for x in a]
def dot(a, b): return sum(a[i] * b[i] for i in range(3))
def cross(a, b): return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
def norm(a): return math.sqrt(dot(a, a))
def unit(a): n = norm(a); return [x / n for x in a]
def r4(v): return [round(x, 4) for x in v]
def perp(v, ref):
    p = sub(ref, mul(v, dot(ref, v)))
    if norm(p) < 1e-6: p = sub([1, 0, 0], mul(v, v[0]))
    return unit(p)
# the two remaining directions of a tetrahedron, given two bonds (unit vectors) already there
def tet2(b, u):
    c = unit(mul(add(b, u), -1)); n = unit(cross(b, u))
    a = math.radians(54.74)
    return unit(add(mul(c, math.cos(a)), mul(n, math.sin(a)))), unit(sub(mul(c, math.cos(a)), mul(n, math.sin(a))))
# the three remaining tetrahedral directions around one bond b, turned by an angle
def tet3(b, ref, phase):
    b = unit(b); e1 = perp(b, ref); e2 = cross(b, e1); out = []
    for k in range(3):
        ph = math.radians(phase + 120 * k)
        out.append(unit(add(mul(b, math.cos(math.radians(109.47))), mul(add(mul(e1, math.cos(ph)), mul(e2, math.sin(ph))), math.sin(math.radians(109.47))))))
    return out

# ---------------- 3D ----------------
P = {}
ring = {'N1': [0.0, -1.39, 0], 'C2': [1.204, -0.695, 0], 'C3': [1.204, 0.695, 0], 'C4': [0.0, 1.39, 0], 'C5': [-1.204, 0.695, 0], 'C6': [-1.204, -0.695, 0]}
P.update(ring)
P['H2'] = [2.139, -1.235, 0]; P['H5'] = [-2.139, 1.235, 0]; P['H6'] = [-2.139, -1.235, 0]
# CONH₂ on C3, in the plane of the ring. Trans, as dehydrogenases hold it: the O on the C4 side, the NH₂ on the C2 side
# (0.8.0: the 3D had it cis while the 2D drew it trans). +60° turns toward C4 (+y), −60° toward C2.
c30 = unit(sub(P['C3'], [0, 0, 0]))
P['C7'] = add(P['C3'], mul(c30, 1.49))
def rot2(v, deg): a = math.radians(deg); return [v[0]*math.cos(a) - v[1]*math.sin(a), v[0]*math.sin(a) + v[1]*math.cos(a), 0]
P['O7'] = add(P['C7'], mul(rot2(c30, 60), 1.23))
P['N7'] = add(P['C7'], mul(rot2(c30, -60), 1.34))
n7 = unit(sub(P['C7'], P['N7']))
P['H7a'] = add(P['N7'], mul(rot2(n7, 120), 1.01)); P['H7b'] = add(P['N7'], mul(rot2(n7, -120), 1.01))
# ribose (β-D-ribofuranose): a five-membered ring hanging on N1. β: the base (N1) and C5′ on one face of the ring, the 2′- and
# 3′-OH on the other; C3′ puckers toward the base's face (C3′-endo). D: checked below by CIP (C1′ R, C2′ R, C3′ S, C4′ R).
def ribose(psi, mirror):
    R = 1.48 / (2 * math.sin(math.radians(36)))
    names = ['C1p', 'C2p', 'C3p', 'C4p', 'O4p']
    loc = {nm: [R * math.cos(math.radians(72 * k)), R * math.sin(math.radians(72 * k)), 0.0] for k, nm in enumerate(names)}
    c = loc['C1p']
    u = unit(sub(loc['C2p'], c)); v = unit(sub(loc['O4p'], c))
    dN, dH = tet2(u, v)                     # C1′ → N1 and C1′ → H1′
    a = dN; b1 = perp(a, [0, 0, 1]); b2 = cross(a, b1)
    t = [0, 1, 0]; t1 = perp(t, [0, 0, 1]); t2 = cross(t, t1)
    cp, sp = math.cos(math.radians(psi)), math.sin(math.radians(psi))
    def to_world(p):
        q = sub(p, c)
        x, y, z = dot(q, a), dot(q, b1), dot(q, b2)
        if mirror: z = -z                    # a true reflection (through a plane holding the C1′–N1 axis): the other hand
        y2, z2 = y * cp - z * sp, y * sp + z * cp
        return add(add(add(mul(t, x), mul(t1, y2)), mul(t2, z2)), [0, -1.39 - 1.47, 0])
    W = {nm: to_world(loc[nm]) for nm in names}
    def dirw(d_): return unit(sub(to_world(add(c, d_)), to_world(c)))
    nr = unit(cross(sub(W['C2p'], W['C1p']), sub(W['O4p'], W['C1p'])))
    if dot(nr, sub(P['N1'], W['C1p'])) < 0: nr = mul(nr, -1)      # the normal on the base's face
    W['C3p'] = add(W['C3p'], mul(nr, 0.45))                          # C3′-endo
    out = dict(W)
    out['H1p'] = add(W['C1p'], mul(dirw(dH), 1.09))
    for nm, nb, sa, sb, up in (('C2p', ('C1p', 'C3p'), 'O2p', 'H2p', False), ('C3p', ('C2p', 'C4p'), 'O3p', 'H3p', False), ('C4p', ('C3p', 'O4p'), 'RP', 'H4p', True)):
        u1 = unit(sub(W[nb[0]], W[nm])); u2 = unit(sub(W[nb[1]], W[nm]))
        d1, d2 = tet2(u1, u2)
        if (dot(d1, nr) > dot(d2, nr)) != up: d1, d2 = d2, d1           # OH away from the base's face; C5′ on it
        out[sa] = add(W[nm], mul(d1, 1.43 if sa != 'RP' else 1.52)); out[sb] = add(W[nm], mul(d2, 1.09))
    return out
def cip(Q, ctr, order):
    """R or S from positions, neighbours listed from the highest CIP priority to the lowest"""
    va, vb, vc, vd = [sub(Q[x] if x in Q else P[x], Q[ctr]) for x in order]
    return 'R' if dot(sub(va, vd), cross(sub(vb, vd), sub(vc, vd))) < 0 else 'S'
CIP_RIB = {'C1p': ['O4p', 'N1', 'C2p', 'H1p'], 'C2p': ['O2p', 'C1p', 'C3p', 'H2p'], 'C3p': ['O3p', 'C4p', 'C2p', 'H3p'], 'C4p': ['O4p', 'C3p', 'RP', 'H4p']}
WANT = {'C1p': 'R', 'C2p': 'R', 'C3p': 'S', 'C4p': 'R'}
RIB = None
for mirror in (False, True):
    if {k: cip(ribose(0, mirror), k, CIP_RIB[k]) for k in CIP_RIB} == WANT: MIRROR = mirror; break
else: raise SystemExit('β-D-ribose: no build gave C1′ R, C2′ R, C3′ S, C4′ R')
# turning the ribose about the C1′–N1 bond keeps its hand; pick the turn that keeps it clearest of the nicotinamide ring and its CONH₂
NIC = ['C2', 'C6', 'H2', 'H6', 'C3', 'C5', 'C7', 'O7', 'N7', 'H7a', 'H7b']
bestR = None
YAW0, PITCH0 = 1.3, 0.8          # every on-screen search in this file looks from here, and so does the form (FORM_VIEW)
# How 1.3/0.8 was found: the engine's own drawing was measured over a yaw × pitch grid — the overlap of atoms, charge circles and
# δ+ marks at the start, middle and end (names and sp badges move: src/place_names.py), with the nicotinamide ring turned at least
# 0.55 toward you. Placing from a view, measuring, placing again from the least crowded one: 1.4/0.8 → 1.3/0.8 → 1.3/0.8 (stays).
FORM_VIEW = {'yaw': YAW0, 'pitch': PITCH0}
def scr0(v): return (math.cos(YAW0) * v[0] - math.sin(YAW0) * v[1], -(math.sin(YAW0) * math.sin(PITCH0) * v[0] + math.cos(YAW0) * math.sin(PITCH0) * v[1] + math.cos(PITCH0) * v[2]))
NIC_ALL = NIC + ['N1', 'C4', 'H5']
def on_screen(new, old):
    sn = {k: scr0(v) for k, v in new.items()}; so = [scr0(v) for v in old]
    m = min((math.dist(a, b) for a in sn.values() for b in so), default=1e9)
    ks = list(new)
    for i in range(len(ks)):
        for j in range(i + 1, len(ks)):
            d3 = norm(sub(new[ks[i]], new[ks[j]])); m = min(m, math.dist(sn[ks[i]], sn[ks[j]]) * max(1, 2.4 / d3))
    return m
for psi in range(0, 360, 10):
    cand = ribose(psi, MIRROR)
    dm = min(norm(sub(cand[k], P[q])) for k in cand if k != 'C1p' for q in NIC)
    if dm < 2.0: continue
    ds = on_screen(cand, [P[q] for q in NIC_ALL])
    if bestR is None or (ds, dm) > bestR[0]: bestR = ((ds, dm), psi)
RIB = ribose(bestR[1], MIRROR)
assert {k: cip(RIB, k, CIP_RIB[k]) for k in CIP_RIB} == WANT
assert norm(sub(P['O7'], P['C4'])) < norm(sub(P['N7'], P['C4'])), 'CONH₂ should be trans: its O on the C4 side'
P.update(RIB)
# the H of each ribose OH, and the lone pairs of the ribose O (tetrahedral)
LP = {}
for o, c_, hname in (('O2p', 'C2p', 'HO2p'), ('O3p', 'C3p', 'HO3p')):
    b = unit(sub(P[c_], P[o])); hs = tet3(b, [0, -1, 0.3], 0)
    P[hname] = add(P[o], mul(hs[0], 0.97)); LP[o] = [hs[1], hs[2]]
LP['O4p'] = list(tet2(unit(sub(P['C1p'], P['O4p'])), unit(sub(P['C4p'], P['O4p']))))

# malate above C4: its C2 sits on the line the H⁻ travels, three bond lengths up
d = unit([0, 0.57, 0.82])
P['C2m'] = add(P['C4'], mul(d, 3.3))
def zmat(A_, B_, th, C_, ph, L):
    """the engine's {from: A, zm: [B, th, C, ph], len: L}"""
    bc = unit(sub(A_, B_)); n = unit(cross(sub(B_, C_), bc)); m = cross(n, bc)
    t, f = math.radians(th), math.radians(ph)
    return add(A_, add(mul(bc, -L * math.cos(t)), add(mul(m, L * math.sin(t) * math.cos(f)), mul(n, L * math.sin(t) * math.sin(f)))))
AZ = {'O2m': 0, 'C1m': 120, 'C3m': 240}
def frame(beta):
    ref = [-math.cos(math.radians(beta)), math.sin(math.radians(beta)), 0]
    f1 = perp(d, ref); return f1, cross(d, f1)
def sdir_(f, phi, flat):
    e1_, e2_ = f
    side = add(mul(e1_, math.cos(math.radians(phi))), mul(e2_, math.sin(math.radians(phi))))
    return unit(side) if flat else unit(add(mul(d, 0.3338), mul(side, 0.9426)))
def malate(beta, flat, g=(90, 180, 90)):
    """every heavy atom of malate (and its H on C3), at the start (sp³ C2) or the end (flat C2), for the frame turned beta about the H⁻ axis"""
    f = frame(beta); M = {'C2m': P['C2m']}
    M['O2m'] = add(P['C2m'], mul(sdir_(f, 0, flat), 1.22 if flat else 1.43))
    M['C1m'] = add(P['C2m'], mul(sdir_(f, AZ['C1m'], flat), 1.53)); M['C3m'] = add(P['C2m'], mul(sdir_(f, AZ['C3m'], flat), 1.53))
    M['O1a'] = zmat(M['C1m'], M['C2m'], 120, M['O2m'], g[0], 1.26); M['O1b'] = zmat(M['C1m'], M['C2m'], 120, M['O2m'], g[0] + 180, 1.26)
    M['C4m'] = zmat(M['C3m'], M['C2m'], 112, M['O2m'], g[1], 1.52)
    M['H3a'] = zmat(M['C3m'], M['C2m'], 109, M['C4m'], 120, 1.09); M['H3b'] = zmat(M['C3m'], M['C2m'], 109, M['C4m'], 240, 1.09)
    M['O4a'] = zmat(M['C4m'], M['C3m'], 120, M['C2m'], g[2], 1.26); M['O4b'] = zmat(M['C4m'], M['C3m'], 120, M['C2m'], g[2] + 180, 1.26)
    return M
NAD_ATOMS = list(ring) + ['C7', 'O7', 'N7', 'H7a', 'H7b', 'C1p', 'C2p', 'C3p', 'C4p', 'O4p', 'O2p', 'O3p', 'RP', 'H2', 'H5', 'H6', 'H1p', 'H2p', 'H3p', 'H4p', 'HO2p', 'HO3p']
YAW, PITCH = YAW0, PITCH0
cy, sy, cpp, spp = math.cos(YAW), math.sin(YAW), math.cos(PITCH), math.sin(PITCH)
def scr(v): return (cy * v[0] - sy * v[1], -(sy * spp * v[0] + cy * spp * v[1] + cpp * v[2]))
# malate: clear of NAD⁺ by 2.4 Å in 3D first; then, as the default view shows it, its atoms as far apart on screen as they can be
MBOND = {frozenset(x) for x in (('C2m', 'O2m'), ('C2m', 'C1m'), ('C2m', 'C3m'), ('C1m', 'O1a'), ('C1m', 'O1b'), ('C3m', 'C4m'), ('C3m', 'H3a'), ('C3m', 'H3b'), ('C4m', 'O4a'), ('C4m', 'O4b'))}
candM = []
for beta in range(0, 360, 10):
    for g0 in (0, 30, 60, 90, 120, 150):
        for g1 in (60, 180, 300):
            for g2 in (0, 30, 60, 90, 120, 150):
                g = (g0, g1, g2); M0, M1 = malate(beta, False, g), malate(beta, True, g)
                d3 = min(norm(sub(a_, P[k])) for M in (M0, M1) for a_ in M.values() for k in NAD_ATOMS)
                if d3 < 2.4: continue
                d2 = min(on_screen({k: v for k, v in M.items() if k != 'C2m'} | {'C2m': M['C2m']}, [P[k] for k in NAD_ATOMS]) for M in (M0, M1))
                candM.append(((round(d2, 3), d3), beta, g))
candM.sort(reverse=True)
# malate's O is tetrahedral to start with: one lone pair stands along the H⁻ axis (it becomes the C=O π bond, so it has to line up
# with that π cloud), the O–H and the other pair lie toward the plane of the coming C=O. His177 takes the H⁺ in that plane.
def his_and_chain(uH, alpha, chi, chi2):
    """the imidazole of His177 in a plane through the O···H···N line, turned alpha about it; then Cβ, Cα and the chain"""
    w = perp(uH, cross(uH, d)); w = unit(add(mul(w, math.cos(math.radians(alpha))), mul(cross(uH, w), math.sin(math.radians(alpha)))))
    Rr = 1.36 / (2 * math.sin(math.radians(36)))
    H = {'NE2': add(P['O2m'], mul(uH, 2.75))}
    Cc = add(H['NE2'], mul(uH, Rr))
    names = ['NE2', 'CE1', 'ND1', 'CG', 'CD2']
    for k, nm in enumerate(names):
        th = math.radians(180 + 72 * k)
        H[nm] = add(Cc, mul(add(mul(uH, math.cos(th)), mul(w, math.sin(th))), Rr))
    ext = {nm: unit(sub(H[nm], Cc)) for nm in names}
    H['HE1'] = add(H['CE1'], mul(ext['CE1'], 1.08)); H['HD1'] = add(H['ND1'], mul(ext['ND1'], 1.01)); H['HD2'] = add(H['CD2'], mul(ext['CD2'], 1.08))
    H['CB'] = add(H['CG'], mul(ext['CG'], 1.50))
    bcg = unit(sub(H['CG'], H['CB']))
    tA = tet3(bcg, ext['CD2'], chi)
    H['CA'] = add(H['CB'], mul(tA[0], 1.54)); H['HB1'] = add(H['CB'], mul(tA[1], 1.09)); H['HB2'] = add(H['CB'], mul(tA[2], 1.09))
    bca = unit(sub(H['CB'], H['CA']))
    tC = tet3(bca, bcg, chi2)
    H['HA'] = add(H['CA'], mul(tC[0], 1.09)); H['RN'] = add(H['CA'], mul(tC[1], 1.54)); H['RC'] = add(H['CA'], mul(tC[2], 1.54))
    return H

def his_search(M0, M1):
    """His177 for one turn of malate: clear of everything by 2.4 Å in 3D, then as far apart on screen as it can be"""
    P['O2m'] = M0['O2m']
    TO = tet3(unit(sub(P['C2m'], P['O2m'])), d, 0)
    fixed = [P[k] for k in NAD_ATOMS] + list(M0.values()) + list(M1.values())
    best = None
    for which in (1, 2):
      for alpha in range(0, 360, 15):
        for chi in range(0, 360, 30):
            for chi2 in range(0, 360, 60):
                H = his_and_chain(TO[which], alpha, chi, chi2)
                pts = [H[k] for k in ('CE1', 'ND1', 'CG', 'CD2', 'CB', 'CA', 'RN', 'RC', 'HE1', 'HD1', 'HD2', 'HB1', 'HB2', 'HA')]
                d3 = min(norm(sub(a, q)) for a in pts for q in fixed)
                if d3 < 2.4: key = (False, d3)
                else: key = (True, round(on_screen(H | {'Hm': add(P['O2m'], mul(TO[which], 0.97))}, fixed), 2))
                if best is None or key > best[0]: best = (key, alpha, chi, chi2, which)
    return best, TO
# malate and His177 are placed together: the best few turns of malate, each with its best His177
bestJ = None
seen = set(); topM = []
for c in candM:                          # the best turn for each of the 12 best angles about the H⁻ axis (not 12 near-copies of one)
    if c[1] not in seen: seen.add(c[1]); topM.append(c)
for keyM, beta, g in topM[:12]:
    M0, M1 = malate(beta, False, g), malate(beta, True, g)
    bH, TO_ = his_search(M0, M1)
    kJ = (bH[0][0], min(keyM[0], bH[0][1]) if bH[0][0] else bH[0][1])
    if bestJ is None or kJ > bestJ[0]: bestJ = (kJ, keyM, beta, g, bH, TO_)
bestM = (bestJ[1], bestJ[2], bestJ[3]); BETA, GM = bestJ[2], bestJ[3]; best = bestJ[4]; TO = bestJ[5]
e1, e2 = frame(BETA)
def sdir(phi, flat): return sdir_((e1, e2), phi, flat)
MAL0, MAL1 = malate(BETA, False, GM), malate(BETA, True, GM)
P['O2m'] = MAL0['O2m']
# malate's O is tetrahedral to start with: one lone pair stands along the H⁻ axis (it becomes the C=O π bond, so it has to line up
# with that π cloud), the O–H and the other pair lie toward the plane of the coming C=O. His177 takes the H⁺ in that plane.
LPA = TO[0]                              # TO[0] is the one in the plane of the C–O bond and the H⁻ axis: the lone pair that becomes π
uH = TO[best[4]]; LPB = TO[3 - best[4]]
HIS = his_and_chain(uH, best[1], best[2], best[3])
P.update(HIS)
P['Hm'] = add(P['O2m'], mul(uH, 0.97))
CLEAR = best[0]

# ---------------- atoms ----------------
A = []
def at(**kw): A.append(kw); return kw
def nm(text, x, y, anchor='middle'): return {'text': text, 'at': [x, y], 'anchor': anchor}
# NAD⁺ (2D: the ring on its side, N1 on the left; malate and His177 to the right, the ribose to the left)
XY = {'N1': [-1, 0], 'C2': [-0.5, 0.866], 'C3': [0.5, 0.866], 'C4': [1, 0], 'C5': [0.5, -0.866], 'C6': [-0.5, -0.866],
      'C7': [0.5, 1.866], 'O7': [1.366, 2.366], 'N7': [-0.366, 2.366],
      'C1p': [-2.0, 0], 'C2p': [-2.31, 0.95], 'C3p': [-3.12, 0.59], 'C4p': [-3.12, -0.59], 'O4p': [-2.31, -0.95], 'O2p': [-1.85, 1.9], 'O3p': [-3.95, 1.15], 'RP': [-3.12, -1.6],
      'C2m': [2.6, -0.4], 'O2m': [3.6, -0.4], 'C1m': [2.6, 0.6], 'O1a': [3.466, 1.1], 'O1b': [2.6, 1.6], 'C3m': [2.6, -1.4], 'C4m': [3.466, -1.9], 'O4a': [4.33, -1.4], 'O4b': [3.466, -2.9],
      'NE2': [5.1, -0.4], 'CE1': [5.687, 0.408], 'ND1': [6.638, 0.1], 'CG': [6.638, -0.9], 'CD2': [5.687, -1.208], 'CB': [7.5, -1.4], 'CA': [8.37, -0.9], 'RN': [8.37, 0.1], 'RC': [9.23, -1.4]}
XYH = {'H4': [1.3, -0.78], 'Hh': [[0, [2.05, -0.15]], [0.75, [1.55, 0.35]]], 'Hm': [[0, [4.2, -0.4]], [0.75, [4.6, -0.4]]]}
for k in ring: at(id=k, el='N' if k == 'N1' else 'C', mol='N', pos=r4(P[k]), xy=XY[k], hyb=(k in ('N1', 'C4')), sideways=None)
for a in A: a.pop('sideways')
ids = {a['id']: a for a in A}
ids['N1'].update(name=nm('環上的氮', 34, 4, 'start'), hybAt=[-52, 30])
ids['C2'].update(site=True, name=nm('C2', 0, 34)); ids['C3'].update(name=nm('C3', 0, -30)); ids['C5'].update(name=nm('C5', 0, -30))
ids['C4'].update(site=True, name=nm('C4：接 H⁻ 的碳', -26, 30, 'end'), hybAt=[-60, 22]); ids['C6'].update(site=True, name=nm('C6', 0, 34))
for h in ('H2', 'H5', 'H6'): at(id=h, el='H', mol='N', pos=r4(P[h]))
at(id='H4', el='H', mol='N', xy=XYH['H4'], pos=[[0.35, {'from': 'C4', 'dir': [0, 1, 0], 'len': 1.09}], [1, {'from': 'C4', 'dir': [0, 0.57, -0.82], 'len': 1.09}]])
at(id='C7', el='C', mol='N', pos=r4(P['C7']), xy=XY['C7'], hyb=False)
at(id='O7', el='O', mol='N', pos=r4(P['O7']), xy=XY['O7'], hyb=False)
at(id='N7', el='N', mol='N', pos=r4(P['N7']), xy=XY['N7'], hyb=False)
at(id='H7a', el='H', mol='N', pos=r4(P['H7a'])); at(id='H7b', el='H', mol='N', pos=r4(P['H7b']))
for k in ('C1p', 'C2p', 'C3p', 'C4p', 'O4p', 'O2p', 'O3p'): at(id=k, el=k[0], mol='N', pos=r4(P[k]), xy=XY[k], hyb=False)
for k in ('H1p', 'H2p', 'H3p', 'H4p', 'HO2p', 'HO3p'): at(id=k, el='H', mol='N', pos=r4(P[k]))
at(id='RP', el='R', mol='N', pos=r4(P['RP']), xy=XY['RP'], label='CH₂–二磷酸–腺苷', labelAt=[10, 18], label2D='CH₂–PP–腺苷')
# malate: C2 goes from sp³ to flat as the H⁻ leaves; everything else hangs on it
def mdir(phi): return [[0.35, {'from': 'C2m', 'dir': r4(sdir(phi, False)), 'len': None}], [1, {'from': 'C2m', 'dir': r4(sdir(phi, True)), 'len': None}]]
def track(phi, l0, l1): t = mdir(phi); t[0][1]['len'] = l0; t[1][1]['len'] = l1; return t
at(id='C2m', el='C', mol='M', pos=r4(P['C2m']), xy=XY['C2m'], site=True, name={'text': [[0, '蘋果酸的 C2'], [0.6, '草醯乙酸的 C2']], 'at': [30, -24], 'anchor': 'start'}, hybAt=[-36, -10])
at(id='O2m', el='O', mol='M', pos=track(0, 1.43, 1.22), xy=XY['O2m'], name={'text': [[0, '蘋果酸的 O'], [0.6, '草醯乙酸的 O']], 'at': [-26, -22], 'anchor': 'end'}, hybAt=[22, 22])
at(id='C1m', el='C', mol='M', pos=track(AZ['C1m'], 1.53, 1.53), xy=XY['C1m'], hyb=False)
at(id='C3m', el='C', mol='M', pos=track(AZ['C3m'], 1.53, 1.53), xy=XY['C3m'], hyb=False)
at(id='O1a', el='O', mol='M', pos={'from': 'C1m', 'zm': ['C2m', 120, 'O2m', GM[0]], 'len': 1.26}, xy=XY['O1a'], hyb=False)
at(id='O1b', el='O', mol='M', pos={'from': 'C1m', 'zm': ['C2m', 120, 'O2m', GM[0] + 180], 'len': 1.26}, xy=XY['O1b'], hyb=False)
at(id='C4m', el='C', mol='M', pos={'from': 'C3m', 'zm': ['C2m', 112, 'O2m', GM[1]], 'len': 1.52}, xy=XY['C4m'], hyb=False)
at(id='H3a', el='H', mol='M', pos={'from': 'C3m', 'zm': ['C2m', 109, 'C4m', 120], 'len': 1.09})
at(id='H3b', el='H', mol='M', pos={'from': 'C3m', 'zm': ['C2m', 109, 'C4m', 240], 'len': 1.09})
at(id='O4a', el='O', mol='M', pos={'from': 'C4m', 'zm': ['C3m', 120, 'C2m', GM[2]], 'len': 1.26}, xy=XY['O4a'], hyb=False)
at(id='O4b', el='O', mol='M', pos={'from': 'C4m', 'zm': ['C3m', 120, 'C2m', GM[2] + 180], 'len': 1.26}, xy=XY['O4b'], hyb=False)
at(id='Hh', el='H', mol='M', xy=XYH['Hh'],
   pos=[[0.35, {'from': 'C2m', 'dir': r4(mul(d, -1)), 'len': 1.09}], [1, {'from': 'C4', 'dir': [0, 0.57, 0.82], 'len': 1.09}]],
   name={'text': [[0, ''], [0.36, 'H⁻（帶兩個電子）'], [0.9, '']], 'at': [-18, -4], 'anchor': 'end'})
at(id='Hm', el='H', mol='M', xy=XYH['Hm'],
   pos=[[0.35, {'from': 'O2m', 'dir': r4(uH), 'len': 0.97}], [1, {'from': 'NE2', 'dir': r4(mul(uH, -1)), 'len': 1.01}]])
# His177: ring, Cβ, Cα; the chain on either side is a label (the bond ends in the textbook wavy mark)
at(id='NE2', el='N', mol='E', pos=r4(P['NE2']), xy=XY['NE2'], name=nm('His 的 N', 0, 32), hybAt=[-30, -14])
at(id='CE1', el='C', mol='E', pos=r4(P['CE1']), xy=XY['CE1'], hyb=False, site=True, name=nm('Cε', 14, -16, 'start'))
at(id='ND1', el='N', mol='E', pos=r4(P['ND1']), xy=XY['ND1'], hyb=False, name=nm('Nδ', 16, -10, 'start'))
at(id='CG', el='C', mol='E', pos=r4(P['CG']), xy=XY['CG'], hyb=False)
at(id='CD2', el='C', mol='E', pos=r4(P['CD2']), xy=XY['CD2'], hyb=False)
for h in ('HE1', 'HD1', 'HD2'): at(id=h, el='H', mol='E', pos=r4(P[h]))
at(id='CB', el='C', mol='E', pos=r4(P['CB']), xy=XY['CB'], hyb=False)
for h in ('HB1', 'HB2', 'HA'): at(id=h, el='H', mol='E', pos=r4(P[h]))
at(id='CA', el='C', mol='E', pos=r4(P['CA']), xy=XY['CA'], hyb=False)
at(id='RN', el='R', mol='E', pos=r4(P['RN']), xy=XY['RN'], label='肽鏈（N 端側，含 Asp150）', labelAt=[8, 4], label2D='N 端側肽鏈', anchor2D='start')
at(id='RC', el='R', mol='E', pos=r4(P['RC']), xy=XY['RC'], label='肽鏈（C 端側）', labelAt=[8, 4], label2D='C 端側肽鏈', anchor2D='start')

bonds = [['N1', 'C2'], ['C2', 'C3'], ['C3', 'C4'], ['C4', 'C5'], ['C5', 'C6'], ['C6', 'N1'], ['C2', 'H2'], ['C5', 'H5'], ['C6', 'H6'], ['C4', 'H4'],
         ['C3', 'C7'], ['C7', 'O7'], ['C7', 'N7'], ['N7', 'H7a'], ['N7', 'H7b'],
         ['N1', 'C1p'], ['C1p', 'C2p'], ['C2p', 'C3p'], ['C3p', 'C4p'], ['C4p', 'O4p'], ['O4p', 'C1p'], ['C1p', 'H1p'], ['C2p', 'H2p'], ['C3p', 'H3p'], ['C4p', 'H4p'],
         ['C2p', 'O2p'], ['C3p', 'O3p'], ['O2p', 'HO2p'], ['O3p', 'HO3p'], ['C4p', 'RP'],
         ['C2m', 'O2m'], ['C2m', 'C1m'], ['C2m', 'C3m'], ['C1m', 'O1a'], ['C1m', 'O1b'], ['C3m', 'C4m'], ['C3m', 'H3a'], ['C3m', 'H3b'], ['C4m', 'O4a'], ['C4m', 'O4b'],
         ['NE2', 'CE1'], ['CE1', 'ND1'], ['ND1', 'CG'], ['CG', 'CD2'], ['CD2', 'NE2'], ['CE1', 'HE1'], ['ND1', 'HD1'], ['CD2', 'HD2'], ['CG', 'CB'], ['CB', 'HB1'], ['CB', 'HB2'],
         ['CB', 'CA'], ['CA', 'HA'], ['CA', 'RN'], ['CA', 'RC']]

# ---------------- electrons ----------------
E = [e for e in OLD['electrons'] if e.get('id') in ('PA', 'PB', 'PC')]          # the NAD⁺ → NADH ring, as before
def lp(a, v): return {'at': {'lp': a, 'dir': r4(v)}}
E += [
    {'id': 'hh', 'path': [[0.35, 'bond:C2m-Hh'], [1, 'bond:C4-Hh']], 'arrow': {'t': [0, 0.3], 'fall': 0.25}, 'settle': 0.1},
    # malate's O: the O–H pair stays on the O (in the plane of the C=O); the lone pair standing along the H⁻ axis becomes the C=O π
    # bond (it lines up with that π cloud; the O–H does not); the H⁺ goes to His177
    {'id': 'mo', 'path': [[0.35, 'bond:O2m-Hm'], [1, {'lp': 'O2m', 'dir': {'tri': 'C2m', 'nearer': ['O2m', 'NE2']}}]], 'arrow': {'t': [0, 0.3], 'fall': 0.25}},
    {'id': 'hb', 'path': [[0.35, 'lp:NE2'], [1, 'bond:NE2-Hm']], 'arrow': {'t': [0, 0.3], 'fall': 0.25}},
    {'id': 'mo1', 'path': [[0.35, {'lp': 'O2m', 'dir': r4(LPA)}], [1, 'pi:C2m-O2m']], 'arrow': {'t': [0, 0.3], 'fall': 0.25}},
    {'id': 'mo2', 'path': [[0.35, {'lp': 'O2m', 'dir': r4(LPB)}], [1, {'lp': 'O2m', 'dir': {'tri': 'C2m', 'farther': ['O2m', 'NE2']}}]]},
    # the two carboxylates of malate
    {'id': 'c1x', 'at': {'C1A': 'pi:C1m-O1a', 'C1B': 'p:O1a'}}, {'id': 'c1y', 'at': {'C1A': 'p:O1b', 'C1B': 'pi:C1m-O1b'}},
    {'id': 'c4x', 'at': {'C4A': 'pi:C4m-O4a', 'C4B': 'p:O4a'}}, {'id': 'c4y', 'at': {'C4A': 'p:O4b', 'C4B': 'pi:C4m-O4b'}},
    # the amide of NAD⁺
    {'id': 'am1', 'at': {'A1': 'pi:C7-O7', 'A2': 'p:O7'}}, {'id': 'am2', 'at': {'A1': 'p:N7', 'A2': 'pi:C7-N7'}},
    # His177: an aromatic imidazole; its NE2 takes the H⁺, and the ring then shares the + between its two N
    {'id': 'h1', 'at': 'pi:CG-CD2'},
    {'id': 'h2', 'path': [[0.35, 'pi:CE1-NE2'], [1, {'HA': 'pi:CE1-NE2', 'HB': 'p:NE2'}]]},
    {'id': 'h3', 'path': [[0.35, 'p:ND1'], [1, {'HA': 'p:ND1', 'HB': 'pi:ND1-CE1'}]]},
]
for o, c_ in (('O1a', 'C1m'), ('O1b', 'C1m'), ('O4a', 'C4m'), ('O4b', 'C4m'), ('O7', 'C7')):
    for sd in (1, -1): E.append({'at': {'lp': o, 'dir': {'tri': c_, 'side': sd}}})
for o in ('O2p', 'O3p', 'O4p'):
    for v in LP[o]: E.append(lp(o, v))

res = [g for g in OLD['resonance']]
res += [
    {'id': 'amide', 'label': 'CONH₂', 'forms': ['A1', 'A2'], 'weights': {'A1': 0.7, 'A2': 0.3}},
    {'id': 'c1', 'label': 'C1 的羧酸根', 'forms': ['C1A', 'C1B'], 'weights': {'C1A': 0.5, 'C1B': 0.5}},
    {'id': 'c4', 'label': 'C4 的羧酸根', 'forms': ['C4A', 'C4B'], 'weights': {'C4A': 0.5, 'C4B': 0.5}},
    {'id': 'his', 'label': 'His（接了 H⁺）', 'forms': ['HA', 'HB'], 'weights': {'HA': 0.5, 'HB': 0.5}},
]
pi = [{'id': 'ring', 'atoms': ['N1', 'C2', 'C3', 'C4', 'C5', 'C6']}, {'id': 'mal', 'atoms': ['C2m', 'O2m']},
      {'id': 'amd', 'atoms': ['O7', 'C7', 'N7']}, {'id': 'c1', 'atoms': ['O1a', 'C1m', 'O1b']}, {'id': 'c4', 'atoms': ['O4a', 'C4m', 'O4b']},
      {'id': 'his', 'atoms': ['CG', 'CD2', 'NE2', 'CE1', 'ND1']}]

say = [
    [0, 'NAD⁺：菸鹼醯胺環有 6 個 π 電子，整個環是一條 π 雲（芳香環）。環帶 +1，但正電其實攤在 C2、C6、C4 上（藍色的空位）；C4 正對著 N，是接 H⁻ 的地方。蘋果酸停在 C4 的上方，它的 C2–H 對著 C4；His177 的 N 對著蘋果酸的 OH。'],
    [0.03, '幾乎同時：蘋果酸的 C2–H 把 H 連同那對電子交出來（H⁻，橘），從環的上方接到 C4；His177 的 N 拿走 O–H 的 H⁺，那對電子留在 O 上；O 另一對立著、和 C2–H 鍵平行的孤電子對，變成 C=O 的 π 鍵（C2 交出 H⁻ 之後才有這個 p 軌域）。'],
    [0.42, '新的 C4–H 鍵正在形成。環的 π 電子往 N 推：C4–C5 的 π 電子移到 C5=C6，C6–N 的 π 電子回到 N 上。C4 從 sp² 變 sp³，原本的 H 被擠到環的下方；蘋果酸的 C2 從 sp³ 變平，成為草醯乙酸的 C=O。'],
    [0.93, 'NADH：C4 變成 CH₂，π 雲被 C4 切斷，不再是芳香環，環的正電不見了。蘋果酸變成草醯乙酸。His177 接了 H⁺，正電分在它的兩個 N 上（看「His（接了 H⁺）」的共振畫法）。'],
]
# the ribose's stereocentres, declared so the engine checks them (G5) in 3D and in 2D. The wedge on each one (toward you or away)
# is chosen here the way the engine reads it: the 2D directions, ±0.8 out of the page for a wedge, a folded H opposite the rest.
NB2 = {'C1p': ['N1', 'C2p', 'O4p', 'H1p'], 'C2p': ['C1p', 'C3p', 'O2p', 'H2p'], 'C3p': ['C2p', 'C4p', 'O3p', 'H3p'], 'C4p': ['C3p', 'O4p', 'RP', 'H4p']}
WEDGE_TO = {'C1p': 'N1', 'C2p': 'O2p', 'C3p': 'O3p', 'C4p': 'RP'}
def vec2(ctr, kind):
    v = {}
    for nb_ in NB2[ctr]:
        if nb_ not in XY: continue
        dx, dy = XY[nb_][0] - XY[ctr][0], XY[nb_][1] - XY[ctr][1]; L = math.hypot(dx, dy)
        v[nb_] = [dx / L, dy / L, (0.8 if kind == '前' else -0.8) if nb_ == WEDGE_TO[ctr] else 0]
    miss = [x for x in NB2[ctr] if x not in v]
    sm = [sum(v[k][i] for k in v) for i in range(3)]; v[miss[0]] = mul(sm, -1)
    return v
def conf(vecs, order):
    va, vb, vc, vd = [vecs[x] for x in order]
    return dot(sub(va, vd), cross(sub(vb, vd), sub(vc, vd))) < 0
STEREO = []
for ctr in ('C1p', 'C2p', 'C3p', 'C4p'):
    for kind in ('前', '後'):
        v2 = vec2(ctr, kind)
        if ctr != 'C4p':
            if ('R' if conf(v2, CIP_RIB[ctr]) else 'S') == WANT[ctr]:
                STEREO.append({'atom': ctr, 'cip': WANT[ctr], 't': [0, 1], 'wedge': {ctr + '-' + WEDGE_TO[ctr]: kind}, 'text': ''}); break
        else:
            srt = sorted(NB2[ctr]); v3 = {x: sub(P[x], P[ctr]) for x in srt}
            if conf(v2, srt) == conf(v3, srt):
                STEREO.append({'atom': ctr, 't': [0, 1], 'wedge': {ctr + '-' + WEDGE_TO[ctr]: kind}}); break
assert len(STEREO) == 4
# malate's C2 is S (L-malate) until the H⁻ leaves; the wedge says so, so the cross in 2D is not read as a Fischer projection
v0 = {k: XY[k] for k in ('C2m', 'O2m', 'C1m', 'C3m')}; v0['Hh'] = XYH['Hh'][0][1]
QM = dict(P); QM.update(MAL0); QM['Hh'] = add(P['C2m'], mul(d, -1.09))      # malate as it starts
for kind in ('前', '後'):
    vv = {k: [v0[k][0] - v0['C2m'][0], v0[k][1] - v0['C2m'][1], 0] for k in ('O2m', 'C1m', 'C3m', 'Hh')}
    for k in vv: L = math.hypot(vv[k][0], vv[k][1]); vv[k] = [vv[k][0] / L, vv[k][1] / L, (0.8 if kind == '前' else -0.8) if k == 'O2m' else 0]
    if conf(vv, ['O2m', 'C1m', 'C3m', 'Hh']) == (cip(QM, 'C2m', ['O2m', 'C1m', 'C3m', 'Hh']) == 'R'):
        STEREO.append({'atom': 'C2m', 'cip': cip(QM, 'C2m', ['O2m', 'C1m', 'C3m', 'Hh']), 't': [0, 0.35], 'wedge': {'C2m-O2m': kind}, 'at': [16, -14]}); break
assert len(STEREO) == 5 and STEREO[-1]['cip'] == 'S', 'malate C2 should be S (L-malate)'
NB2['CA'] = ['CB', 'RN', 'RC', 'HA']; WEDGE_TO['CA'] = 'RN'
for kind in ('前', '後'):
    v2 = vec2('CA', kind); srt = sorted(NB2['CA']); v3 = {x: sub(P[x], P['CA']) for x in srt}
    if conf(v2, srt) == conf(v3, srt): STEREO.append({'atom': 'CA', 't': [0, 1], 'wedge': {'CA-RN': kind}}); break
assert len(STEREO) == 6

POT = json.loads(json.dumps(OLD['potential']))
POT['note'] = '這一步電子往上（往負）走＝上坡：ΔE°′ −0.154 V → ΔG°′ +29.7'
POT['cp'][1]['eq'] = 'FAD + H⁻ + H⁺ → FADH₂（沒接在酵素上，對照用）　−0.22'
form = {
    'standard': 3, 'lang': 'zh', 'view': FORM_VIEW,
    'title': 'NAD⁺ 接住 H⁻（兩個電子）變成 NADH：正電消失，芳香環被切斷',
    'hint': '拉下面的滑桿；按住拖曳可以往任何方向旋轉',
    'type': '氧化還原',
    'equation': '蘋果酸 + NAD⁺ + His177 → 草醯乙酸 + NADH + His177–H⁺',
    'charge': -1,
    'mols': [{'id': 'N', 'role': '輔酶', 'name': [[0, 'NAD⁺'], [0.5, 'NADH']], 'nameX': -1.0},
             {'id': 'M', 'role': '受質', 'name': [[0, '蘋果酸'], [0.5, '草醯乙酸']], 'nameX': 3.0},
             {'id': 'E', 'role': '酵素殘基', 'name': [[0, 'His177'], [0.6, 'His177–H⁺']], 'nameX': 7.2}],
    'controls': [{'id': 'p', 'kind': '反應', 'label': '接上 H⁻', 'stages': [[0, '反應前'], [0.03, '轉換中'], [0.97, '反應後']]}],
    'count': 'π 電子：NAD⁺ 的環 6 個，分在 6 個原子；NADH 分在 5 個原子（C4 不在了）。環的電荷：NAD⁺ 的 +1 加 H⁻ 的 −1 ＝ 0',
    'footer': ('照省略標準第 2 版畫：NAD⁺ 畫出菸鹼醯胺環、CONH₂、整個核糖環和兩個 OH，從核糖 5′ 的 CH₂ 起收成一張牌子（CH₂–二磷酸–腺苷）；蘋果酸整個畫出；'
               '接走 H⁺ 的是蘋果酸脫氫酶的組胺酸（大腸桿菌酵素的編號 His177），畫出它的環、Cβ、Cα，兩段肽鏈收成牌子。'
               '和 His177 成對的 Asp150 只靠氫鍵扶著它，照第 2 版的規則算不到要畫的原子，收在 N 端那張肽鏈牌子裡；只靠氫鍵和電荷的基團要怎麼表示，標準還沒定（第 3 版）。'
               '牌子後面的二磷酸帶的負電沒有畫出，所以畫面上的總電荷是 −1（NAD⁺ 的環 +1、蘋果酸 −2）。'
               '小視窗：右邊是還原電位 E°′，每一格寫成接到 H⁻（＝H⁺＋兩個電子）的反應，上面越負、下面越正，電子往下走是下坡、往上走是上坡。'
               '自由能視窗的 ΔG°′ 是整體反應（蘋果酸＋NAD⁺ → 草醯乙酸＋NADH＋H⁺，H⁺ 最後交給 pH 7 的溶液）的值，不是只到 His177 為止；兩者的關係是 ΔG°′ ＝ −2 × 96.5 × ΔE°′（kJ/mol）。電子從蘋果酸那一格（−0.17 V）往上搬到 NAD⁺ 那一格（−0.32 V），所以是 +29.7 kJ/mol 的上坡；'
               '細胞裡草醯乙酸一生成就被下一步用掉、濃度很低，所以實際上還是往前走。山的高度只是示意。'),
    'legend': ['牌子：鍵的末端畫波浪線（課本的截斷記號），表示後面還接著沒畫出來的部分，名字寫在旁邊；2D 圖裡的 ⊕ ⊖ 是形式電荷'],
    'stereo': STEREO,
    'atoms': A, 'bonds': bonds, 'electrons': E, 'resonance': res, 'pi': pi, 'say': say,
    'twoD': {'wide': True, 'height': 230, 'scale': 30, 'marks': {'NE2': {'charge': [-2, 14]}, 'ND1': {'charge': [12, -10]}}, 'sides': {'N1-C2': [-0.0, 0.0], 'C2-C3': [0, 0], 'C3-C4': [0, 0], 'C4-C5': [0, 0], 'C5-C6': [0, 0], 'C6-N1': [0, 0]}},
    'energy': dict(OLD['energy'], title='自由能 ΔG°′（kJ/mol）：整體反應（H⁺ 最後交給溶液）', right='NADH＋草醯乙酸＋H⁺'), 'potential': POT,
    'sources': OLD['sources'] + [{'id': 'mdh', 'text': '大腸桿菌蘋果酸脫氫酶（PDB 1EMD）的催化殘基：His177 是接走 C2 上 OH 的 H⁺ 的鹼，Asp150 和它成對、調整它的 pKa（M-CSA 條目 527）', 'url': 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/527'}],
}
out = os.path.join(HERE, '..', 'examples', 'nad.json')
open(out, 'w', encoding='utf-8').write(json.dumps(form, ensure_ascii=False, indent=1) + '\n')
print('wrote', os.path.normpath(out), '; malate turned', BETA, GM, '(screen, 3D):', bestM[0], '; His clearance (3D ok, screen):', CLEAR)
