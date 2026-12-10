# Writes forms/2.6_fad.json: succinate + FAD → fumarate + FADH⁻ inside succinate dehydrogenase (E. coli numbering), omission standard v2.
# usage: python3 src/make_2_6_fad.py      (run from 草稿_講義v30; then place_names.py on the form; then: python3 src/make_2_6_fad.py names)
# What is drawn (standard v2):
#   FAD       the whole isoalloxazine (16 atoms), both carbons on C7 and C8, C1′ and C2′ (with its OH); one label from C3′ on
#   His45     FAD's 8α carbon is bound to its N: that N is two steps from the flavin (rule 2), so its ring is drawn (rule 3)
#   succinate all of it
#   Arg286    the base that takes the H⁺: guanidine (one piece), Cδ, Cγ; a label from Cβ on
# Where things sit comes from PDB 2WDQ (E. coli succinate dehydrogenase with a malate-like ligand in the active site), tidied up:
#   origin N5, x toward the pyrimidine ring, y from N10 to N5, z toward the substrate. There: ligand C2 (0.8, 0.6, 2.9), C3 (2.2, −0.1, 3.0),
#   the C4 carboxylate flat over the pyrimidine, the C1 carboxylate upright; Arg286 NH2 (2.2, −0.3, 5.9) right over C3.
import math
from geo import *

Z = [0, 0, 1]
# How it is placed and from where it is seen. x0, y0: the substrate's C2 sits over the flavin where 2WDQ has its ligand's C2 (0.80, 0.63); z: 0.5 Å higher
# than there (2.9), so that the succinate does not cover the flavin; Arg286 is raised with it. rho, c1: small turns of the succinate. turn: the guanidine (2WDQ 75°).
# chi1, chi2: Arg286's Cζ–Nε–Cδ–Cγ and Nε–Cδ–Cγ–Cβ (2WDQ 179°, −173°; chi2 is 62° here so that the wavy end of the bond can be seen; Cβ stays 5 Å from both Nη).
# yaw, pitch: searched for the least overlap of atoms and charge circles on screen, with N5 (its empty site) clear of its neighbours' circles.
PLACE = dict(yaw=1.53, pitch=0.64, rho=24, x0=0.75, y0=0.65, z=3.4, c1=30, nx=0.45, ny=0.7, chi1=178, chi2=62, turn=53, psi=0)
def vadd(*vs):
    s = [0, 0, 0]
    for v in vs: s = add(s, v)
    return s
P = {}                                                                  # positions that never change
# ---------------- FAD ----------------
a_, s3 = 1.40, math.sqrt(3) / 2                                           # three regular hexagons, 1.40 Å
P.update(N5=[0, 0, 0], C4a=[a_*s3, -a_/2, 0], C10a=[a_*s3, -1.5*a_, 0], N10=[0, -2*a_, 0], C9a=[-a_*s3, -1.5*a_, 0], C5a=[-a_*s3, -a_/2, 0],
         C4=[2*a_*s3, 0, 0], N3=[3*a_*s3, -a_/2, 0], C2=[3*a_*s3, -1.5*a_, 0], N1=[2*a_*s3, -2*a_, 0],
         C6=[-2*a_*s3, 0, 0], C7=[-3*a_*s3, -a_/2, 0], C8=[-3*a_*s3, -1.5*a_, 0], C9=[-2*a_*s3, -2*a_, 0])
P['O4'] = add(P['C4'], [0, 1.22, 0]); P['O2'] = add(P['C2'], mul([s3, -0.5, 0], 1.22)); P['HN3'] = add(P['N3'], mul([s3, 0.5, 0], 1.01))
P['H6'] = add(P['C6'], [0, 1.08, 0]); P['H9'] = add(P['C9'], mul([-math.sin(math.radians(4)), -math.cos(math.radians(4)), 0], 1.08))     # leans 4° away from the ribityl chain, as it must
P['C7m'] = add(P['C7'], mul([-s3, 0.5, 0], 1.50)); P['C8m'] = add(P['C8'], mul([-s3, -0.5, 0], 1.50))
for k, v in enumerate(tetra(sub(P['C7'], P['C7m']), [0, 0, 1], 20)): P['H7m' + 'abc'[k]] = add(P['C7m'], mul(v, 1.09))
t8 = tetra(sub(P['C8'], P['C8m']), [0, 0, -1], 0)                          # the bond to His45 hangs below the plane (as in 2WDQ)
P['H8ma'] = add(P['C8m'], mul(t8[1], 1.09)); P['H8mb'] = add(P['C8m'], mul(t8[2], 1.09))
# the ribityl chain, below the plane
d1 = [math.sin(math.radians(3)), -math.cos(math.radians(3)), 0]                        # leans 3° away from C9–H
P['C1p'] = add(P['N10'], mul(d1, 1.47))
t1 = tetra(mul(d1, -1), [-0.12, 0, -1], 0)                                          # turned so that C1′'s H and C9's H keep 2 Å apart
P['C2p'] = add(P['C1p'], mul(t1[0], 1.53)); P['H1pa'] = add(P['C1p'], mul(t1[1], 1.09)); P['H1pb'] = add(P['C1p'], mul(t1[2], 1.09))
t2 = tetra(sub(P['C1p'], P['C2p']), [-0.62, 1.04, -0.72], 0)               # first direction: where 2WDQ has O2′
P['O2p'] = add(P['C2p'], mul(t2[0], 1.43))
pdbC3 = unit([-0.75, -1.2, -0.5]); order_ = sorted(t2[1:], key=lambda v: -dot(v, pdbC3))
P['RP'] = add(P['C2p'], mul(order_[0], 1.52)); P['H2p'] = add(P['C2p'], mul(order_[1], 1.09))
def cip(ctr, order):
    va, vb, vc, vd = [sub(P[x], P[ctr]) for x in order]
    return 'R' if dot(sub(va, vd), cross(sub(vb, vd), sub(vc, vd))) < 0 else 'S'
assert cip('C2p', ['O2p', 'RP', 'C1p', 'H2p']) == 'S', 'ribitol C2′ should be S'      # riboflavin is (2S,3S,4R)
tO = tetra(sub(P['C2p'], P['O2p']), [0, 0, -1], 60)
P['HO2p'] = add(P['O2p'], mul(tO[0], 0.97)); LPO2 = [tO[1], tO[2]]
# His45: its N (Nε2) on the 8α carbon
def his(psi):
    H = {}; ax = t8[0]; H['hN3'] = add(P['C8m'], mul(ax, 1.47))
    R = 1.37 / (2 * math.sin(math.radians(36))); cen = add(H['hN3'], mul(ax, R))
    b = [0.70, -0.68, -0.22]; b = unit(sub(b, mul(ax, dot(b, ax)))); b = rot(b, ax, psi)      # 2WDQ: Cδ2 on the +b side
    for k, nm in enumerate(['hN3', 'hC2', 'hN1', 'hC4', 'hC5']):
        th = math.radians(180 + 72 * k); H[nm] = add(cen, mul(add(mul(ax, math.cos(th)), mul(b, math.sin(th))), R))
    ext = {nm: unit(sub(H[nm], cen)) for nm in ('hC2', 'hN1', 'hC4', 'hC5')}
    H['hH2'] = add(H['hC2'], mul(ext['hC2'], 1.08)); H['hH5'] = add(H['hC5'], mul(ext['hC5'], 1.08)); H['RH'] = add(H['hC4'], mul(ext['hC4'], 1.50))
    return H
P.update(his(PLACE['psi']))

# ---------------- succinate → (carbanion) → fumarate, over the flavin ----------------
u, w = [s3, -0.5, 0], [0.5, s3, 0]                                           # C2→C3 runs along N5→C4a (2WDQ; Tomasiak 2011)
fC1 = add(mul(u, -0.5), mul(w, s3)); fH2 = add(mul(u, -0.5), mul(w, -s3)); fC4 = add(mul(u, 0.5), mul(w, -s3)); fH3 = add(mul(u, 0.5), mul(w, s3))
def carboxylate(C, c, up, other):
    """the two O of a carboxylate on C: c = the bond it hangs from; `up` = the way its π cloud should point as nearly as it can"""
    n = unit(sub(up, mul(c, dot(up, c)))); p = cross(n, c)
    if dot(p, other) < 0: p = mul(p, -1)
    return add(C, mul(add(mul(c, 0.5), mul(p, s3)), 1.26)), add(C, mul(sub(mul(c, 0.5), mul(p, s3)), 1.26))
def substrate(rho, C2S, c1turn):
    """rho: the whole molecule turned a little about C2–C3, so the C4 carboxylate clears the flavin; c1turn: which way the upright C1 carboxylate faces"""
    zr = add(mul(Z, math.cos(math.radians(rho))), mul(w, math.sin(math.radians(rho)))); wr = sub(mul(w, math.cos(math.radians(rho))), mul(Z, math.sin(math.radians(rho))))
    def sp3(base, ph_z, ph_w): return unit(add(mul(base, -1/3), mul(add(mul(zr, ph_z), mul(wr, ph_w)), 0.9428)))
    d = dict(Hh=sp3(u, -1, 0), C1=sp3(u, 0.5, s3), H2=sp3(u, 0.5, -s3),                              # C2: the H that leaves as H⁻ points down, at N5
             Hp=sp3(mul(u, -1), 1, 0), C4=sp3(mul(u, -1), -0.5, -s3), H3=sp3(mul(u, -1), -0.5, s3))       # C3: the H that leaves as H⁺ points up, at Arg286
    out = []
    for stage in (0, 1, 2):
        S = {'C2s': C2S}; flat2, flat3 = stage == 2, stage >= 1
        S['C3s'] = add(C2S, mul(u, [1.53, 1.50, 1.34][stage]))
        S['C1s'] = add(C2S, mul(fC1 if flat2 else d['C1'], 1.52)); S['H2s'] = add(C2S, mul(fH2 if flat2 else d['H2'], 1.09)); S['Hh'] = add(C2S, mul(d['Hh'], 1.09))
        S['C4s'] = add(S['C3s'], mul(fC4 if flat3 else d['C4'], [1.53, 1.42, 1.48][stage])); S['H3s'] = add(S['C3s'], mul(fH3 if flat3 else d['H3'], 1.09)); S['Hp'] = add(S['C3s'], mul(d['Hp'], 1.09))
        S['O4sa'], S['O4sb'] = carboxylate(S['C4s'], unit(sub(S['C4s'], S['C3s'])), Z, u)        # lies flat: its π cloud lines up with the C3–H that breaks
        S['O1sa'], S['O1sb'] = carboxylate(S['C1s'], unit(sub(S['C1s'], C2S)), rot([1, -0.3, 0], unit(sub(S['C1s'], C2S)), c1turn), mul(Z, -1))  # stands upright (2WDQ)
        out.append(S)
    return out, d['Hh'], d['Hp']
(S0, S1, S2), dHh, dHp = substrate(PLACE['rho'], [PLACE['x0'], PLACE['y0'], PLACE['z']], PLACE['c1'])

# ---------------- Arg286, over C3 ----------------
def onto(a, b, c, angle, torsion, length):
    """a new atom on c: the angle new–c–b, the torsion new–c–b–a"""
    bc = unit(sub(c, b)); n = unit(cross(sub(b, a), bc)); m = cross(n, bc); th, ph = math.radians(angle), math.radians(torsion)
    return add(c, mul(add(mul(bc, -math.cos(th)), sub(mul(m, math.sin(th) * math.cos(ph)), mul(n, math.sin(th) * math.sin(ph)))), length))
def arg(NB, chi1, chi2, turn):
    """chi1 = Cζ–Nε–Cδ–Cγ, chi2 = Nε–Cδ–Cγ–Cβ (2WDQ: 179°, −173°: the side chain is stretched out)"""
    h = [math.cos(math.radians(turn)), math.sin(math.radians(turn)), 0]          # 2WDQ: 75°; the guanidine stands on edge over C3, its other N over the C4 carboxylate
    A = {'NB': NB}; A['CZ'] = sub(NB, mul(add(mul(h, s3), mul(Z, -0.5)), 1.34)); A['NA'] = add(A['CZ'], mul(add(mul(h, -s3), mul(Z, -0.5)), 1.34)); A['NE'] = add(A['CZ'], mul(Z, 1.34))
    A['HB'] = add(A['NB'], mul(add(mul(h, s3), mul(Z, 0.5)), 1.01)); A['HA1'] = add(A['NA'], mul(Z, -1.01)); A['HA2'] = add(A['NA'], mul(add(mul(h, -s3), mul(Z, 0.5)), 1.01))
    A['CD'] = add(A['NE'], mul(add(mul(h, -s3), mul(Z, 0.5)), 1.46)); A['HE'] = add(A['NE'], mul(add(mul(h, s3), mul(Z, 0.5)), 1.01))
    A['CG'] = onto(A['CZ'], A['NE'], A['CD'], 111, chi1, 1.53); A['RA'] = onto(A['NE'], A['CD'], A['CG'], 112, chi2, 1.53)
    for k, dl in ((1, 121), (2, -121)):
        A['HD%d' % k] = onto(A['CZ'], A['NE'], A['CD'], 109, chi1 + dl, 1.09); A['HG%d' % k] = onto(A['NE'], A['CD'], A['CG'], 109, chi2 + dl, 1.09)
    return A
ARG = arg(add(S0['C3s'], [PLACE['nx'], PLACE['ny'], 2.85]), PLACE['chi1'], PLACE['chi2'], PLACE['turn'])
P.update(ARG)

# ---------------- atoms ----------------
T1, T2, T3, T4, T5 = 0.08, 0.36, 0.46, 0.74, 0.84     # step 1 from T1 to T2; step 2 from T3 to T4 (the H lands on N5), N5 flattens by T5
A = []
def at(**kw): A.append({k: v for k, v in kw.items() if v is not None}); return A[-1]
def nm(text, x=0, y=30, anchor='middle'): return {'text': text, 'at': [x, y], 'anchor': anchor}
# 2D: the flavin as the textbook draws it, turned a quarter turn clockwise, so N5 faces the succinate on its right
def q(x, y): return [round(y, 3), round(-x, 3)]
c30 = 0.866
XY = {'N5': q(0, 1), 'C4a': q(c30, .5), 'C10a': q(c30, -.5), 'N10': q(0, -1), 'C9a': q(-c30, -.5), 'C5a': q(-c30, .5), 'C4': q(2*c30, 1), 'N3': q(3*c30, .5), 'C2': q(3*c30, -.5), 'N1': q(2*c30, -1),
      'O4': q(2*c30, 2), 'O2': q(4*c30, -1), 'C6': q(-2*c30, 1), 'C7': q(-3*c30, .5), 'C8': q(-3*c30, -.5), 'C9': q(-2*c30, -1), 'C7m': q(-4*c30, 1), 'C8m': q(-4*c30, -1),
      'C1p': [-2, 0], 'C2p': [-2.5, -c30], 'O2p': [-3.366, -0.366], 'RP': [-2.5, -1.866],
      'hN3': [-2.0, 3.46], 'hC2': [-2.588, 2.652], 'hN1': [-3.539, 2.961], 'hC4': [-3.539, 3.961], 'hC5': [-2.588, 4.27], 'RH': [-4.35, 4.55],
      'C2s': [3.5, 0], 'C3s': [4.0, c30], 'C4s': [3.5, 2*c30], 'O4sa': [2.5, 2*c30], 'O4sb': [4.0, 3*c30], 'C1s': [4.0, -c30], 'O1sa': [3.5, -2*c30], 'O1sb': [5.0, -c30],
      'NB': [6.3, c30], 'CZ': [6.8, 2*c30], 'NA': [6.3, 3*c30], 'NE': [7.8, 2*c30], 'CD': [8.3, c30], 'CG': [9.3, c30], 'RA': [9.8, 2*c30]}
XYH = {'Hh': [[T3, [2.55, 0]], [T4, [1.9, 0]]], 'Hp': [[T1, [4.95, c30]], [T2, [5.45, c30]]]}
# The succinate carbons keep the short names (they are what the words talk about); the flavin's own C2 and C4 say 環 (ring) in front.
NAMES = {'N5': 'N5', 'N1': 'N1', 'C4a': 'C4a', 'C10a': 'C10a', 'O2': '環 C2 的 O', 'O4': '環 C4 的 O', 'C2': '環 C2', 'C4': '環 C4', 'NB': 'Arg286 的 N', 'CZ': 'Cζ', 'NA': 'Nη', 'NE': 'Nε',
         'C2s': 'C2', 'C3s': 'C3', 'C4s': 'C', 'O4sa': '羧基的 O', 'O4sb': 'O', 'C1s': 'C', 'O1sa': 'O', 'O1sb': '羧基的 O'}
SITES = {'N5', 'CZ', 'C10a', 'C2s', 'C3s', 'C4s', 'C4', 'C2', 'N1'}
HYB = {'C2s', 'C3s'}
def atom(i, el, mol, pos, **kw):
    if el != 'H':
        kw.setdefault('xy', XY[i])
        if i in NAMES: kw['name'] = nm(NAMES[i])
        if i in SITES: kw['site'] = True
        if i == 'N5': kw['site'] = [[T3, 0.8], [T4, 0]]          # filled in by hand (the rule gives N5 none): it is where the H⁻ lands
        if el != 'R' and i not in HYB: kw['hyb'] = False
    elif i in XYH: kw['xy'] = XYH[i]
    return at(id=i, el=el, mol=mol, pos=pos, **kw)
def el_of(i): return 'H' if i[0] == 'H' else (i[1] if i[0] == 'h' and i[1] in 'CN' else ('H' if i[0] == 'h' else i[0]))
for i in ('N5', 'C4a', 'C10a', 'N10', 'C9a', 'C5a', 'C4', 'N3', 'C2', 'N1', 'O4', 'O2', 'C6', 'C7', 'C8', 'C9', 'C7m', 'C8m', 'C1p', 'C2p', 'O2p', 'HN3', 'H6', 'H9', 'H7ma', 'H7mb', 'H7mc', 'H8ma', 'H8mb', 'H1pa', 'H1pb', 'H2p', 'HO2p'):
    atom(i, el_of(i), 'F', r4(P[i]))
atom('RP', 'R', 'F', r4(P['RP']), label='核糖醇–ADP', labelAt=[6, 14], label2D='核糖醇–ADP', anchor2D='end')
for i in ('hN3', 'hC2', 'hN1', 'hC4', 'hC5', 'hH2', 'hH5'): atom(i, el_of(i), 'H', r4(P[i]))
atom('RH', 'R', 'H', r4(P['RH']), label='His45 肽鏈', labelAt=[6, 14], label2D='肽鏈', anchor2D='end')
def strack(i): return [[T1, r4(S0[i])], [T2, r4(S1[i])], [T3, r4(S1[i])], [T4, r4(S2[i])]]
for i in ('C2s', 'C3s', 'C4s', 'O4sa', 'O4sb', 'C1s', 'O1sa', 'O1sb', 'H2s', 'H3s'):
    atom(i, el_of(i), 'S', r4(S0[i]) if i == 'C2s' else strack(i))
tilt = unit([0, 0.70, 0.714])
atom('Hh', 'H', 'S', [[T3, {'from': 'C2s', 'dir': r4(dHh), 'len': 1.09}], [T4, {'from': 'N5', 'dir': r4(tilt), 'len': 1.01}], [T5, {'from': 'N5', 'dir': [0, 1, 0], 'len': 1.01}]],
     name={'text': [[0, ''], [T3, 'H⁻'], [T4, '']], 'at': [-18, -4], 'anchor': 'end'})
atom('Hp', 'H', 'S', [[T1, {'from': 'C3s', 'dir': r4(dHp), 'len': 1.09}], [T2, {'from': 'NB', 'dir': [0, 0, -1], 'len': 1.01}]],
     name={'text': [[0, ''], [T1, 'H⁺'], [T2, '']], 'at': [-18, -4], 'anchor': 'end'})
for i in ('NB', 'CZ', 'NA', 'NE', 'CD', 'CG', 'HB', 'HA1', 'HA2', 'HE', 'HD1', 'HD2', 'HG1', 'HG2'): atom(i, el_of(i), 'A', r4(P[i]))
atom('RA', 'R', 'A', r4(P['RA']), label='Arg286 肽鏈', labelAt=[6, 4], label2D='肽鏈', anchor2D='start')

bonds = [x.split('-') for x in ('N5-C4a C4a-C10a C10a-N10 N10-C9a C9a-C5a C5a-N5 C4a-C4 C4-N3 N3-C2 C2-N1 N1-C10a C4-O4 C2-O2 C5a-C6 C6-C7 C7-C8 C8-C9 C9-C9a C7-C7m C8-C8m N10-C1p C1p-C2p C2p-O2p C2p-RP '
         'N3-HN3 C6-H6 C9-H9 C7m-H7ma C7m-H7mb C7m-H7mc C8m-H8ma C8m-H8mb C1p-H1pa C1p-H1pb C2p-H2p O2p-HO2p '
         'C8m-hN3 hN3-hC2 hC2-hN1 hN1-hC4 hC4-hC5 hC5-hN3 hC2-hH2 hC5-hH5 hC4-RH '
         'C1s-C2s C2s-C3s C3s-C4s C1s-O1sa C1s-O1sb C4s-O4sa C4s-O4sb C2s-H2s C3s-H3s '
         'NB-CZ CZ-NA CZ-NE NE-CD CD-CG CG-RA NB-HB NA-HA1 NA-HA2 NE-HE CD-HD1 CD-HD2 CG-HG1 CG-HG2').split()]

# ---------------- electrons ----------------
def lp(a, v): return {'at': {'lp': a, 'dir': r4(v)}}
def moves(id_, start, mid, end): return {'id': id_, 'path': [[T1, start], [T2, mid], [T3, mid], [T4, end]]}
E = [
    # step 1: Arg286 takes the H⁺ of C3; that pair joins the π cloud of the C4 carboxylate
    {'id': 'b', 'path': [[T1, 'lp:NB'], [T2, 'bond:NB-Hp']]},
    moves('ch', 'bond:C3s-Hp', {'I1': 'pi:C3s-C4s', 'I4': 'pi:C3s-C4s', 'I2': 'p:C3s', 'I3': 'p:C3s'}, 'pi:C2s-C3s'),
    moves('x', {'S1': 'pi:C4s-O4sa', 'S2': 'p:O4sa'}, {'I1': 'p:O4sa', 'I4': 'p:O4sa', 'I2': 'pi:C4s-O4sa', 'I3': 'p:O4sa'}, {'F1': 'pi:C4s-O4sa', 'F2': 'p:O4sa'}),
    moves('y', {'S1': 'p:O4sb', 'S2': 'pi:C4s-O4sb'}, {'I1': 'p:O4sb', 'I4': 'p:O4sb', 'I2': 'p:O4sb', 'I3': 'pi:C4s-O4sb'}, {'F1': 'p:O4sb', 'F2': 'pi:C4s-O4sb'}),
    moves('c1x', *[{f: 'pi:C1s-O1sa' if f in ('S1', 'I1', 'I2', 'F1') else 'p:O1sa' for f in fs} for fs in (('S1', 'S2'), ('I1', 'I4', 'I2', 'I3'), ('F1', 'F2'))]),
    moves('c1y', *[{f: 'p:O1sb' if f in ('S1', 'I1', 'I2', 'F1') else 'pi:C1s-O1sb' for f in fs} for fs in (('S1', 'S2'), ('I1', 'I4', 'I2', 'I3'), ('F1', 'F2'))]),
    {'id': 'g1', 'path': [[T1, 'pi:CZ-NB'], [T2, {'R1': 'pi:CZ-NB', 'R2': 'p:NB', 'R3': 'p:NB'}]]},
    {'id': 'g2', 'path': [[T1, 'p:NA'], [T2, {'R1': 'p:NA', 'R2': 'pi:CZ-NA', 'R3': 'p:NA'}]]},
    {'id': 'g3', 'path': [[T1, 'p:NE'], [T2, {'R1': 'p:NE', 'R2': 'p:NE', 'R3': 'pi:CZ-NE'}]]},
    # step 2: C2=C3 forms and pushes the H⁻ of C2 onto N5; the π pairs of the flavin move along to N1 (and, by resonance, to O2 and O4)
    {'id': 'hh', 'path': [[T3, 'bond:C2s-Hh'], [T4, 'bond:N5-Hh']], 'settle': 0.1},
    {'id': 'p1', 'path': [[T3, 'pi:N5-C4a'], [T4, {'G1': 'pi:C4a-C10a', 'G2': 'pi:C4a-C10a', 'G3': 'pi:C4a-C4'}]]},
    {'id': 'p2', 'path': [[T3, 'pi:C10a-N1'], [T4, {'G1': 'p:N1', 'G2': 'pi:N1-C2', 'G3': 'pi:C10a-N1'}]]},
    {'id': 'p3', 'path': [[T3, 'pi:C2-O2'], [T4, {'G1': 'pi:C2-O2', 'G2': 'p:O2', 'G3': 'pi:C2-O2'}]]},
    {'id': 'p4', 'path': [[T3, 'pi:C4-O4'], [T4, {'G1': 'pi:C4-O4', 'G2': 'pi:C4-O4', 'G3': 'p:O4'}]]},
    # N5's own pair: in the plane at first; as the H⁻ lands from above it is pushed below the plane; when N5 flattens it joins the π cloud
    {'id': 'n5', 'path': [[T3, {'lp': 'N5', 'dir': [0, 1, 0]}], [T4 - 0.08, {'lp': 'N5', 'dir': r4(unit([0, 0.42, -0.91]))}], [T5, 'p:N5']], 'arrow': {'show': False}},
    {'at': 'p:N3'}, {'at': 'p:N10'},
    {'at': 'pi:C5a-C9a'}, {'at': 'pi:C6-C7'}, {'at': 'pi:C8-C9'},                # the benzene ring: the drawing that the bond lengths of flavins favour (it takes no part)
    # His45 (neutral imidazole, its Nε2 on the flavin)
    {'at': 'pi:hC4-hC5'}, {'at': 'pi:hC2-hN1'}, {'at': 'p:hN3'}, {'at': {'lp': 'hN1', 'dir': r4(unit(sub(P['hN1'], mul(vadd(P['hN3'], P['hC2'], P['hN1'], P['hC4'], P['hC5']), 0.2))))}},
    lp('N1', [0, -1, 0]), lp('O2p', LPO2[0]), lp('O2p', LPO2[1]),
]
for o, c_ in (('O1sa', 'C1s'), ('O1sb', 'C1s'), ('O4sa', 'C4s'), ('O4sb', 'C4s'), ('O2', 'C2'), ('O4', 'C4')):
    for sd in (1, -1): E.append({'at': {'lp': o, 'dir': {'tri': c_, 'side': sd}}})

res = [
    {'id': 'fadh', 'label': 'FADH⁻', 'forms': ['G1', 'G2', 'G3'], 'weights': {'G1': 0.5, 'G2': 0.3, 'G3': 0.2},
     'title': 'FADH⁻（反應後）的共振畫法：多出來的 −1 攤在三個地方',
     'say': {'G1': '主要畫法：H⁻ 的電子擠過來，π 電子沿著 N5–C4a–C10a 一路推到 N1：N1 帶 −1（約佔一半）。之後接 H⁺ 的就是 N1。',
             'G2': 'N1 的那對電子推進來形成 N1＝環 C2，環 C2＝O 的 π 電子推到 O 上：環 C2 的 O 帶 −1（約三成）。',
             'G3': '電子往另一邊走，形成 C4a＝環 C4，環 C4＝O 的 π 電子推到 O 上：環 C4 的 O 帶 −1（約兩成）。三個環連成一片，負電才攤得這麼開。'}},
    {'id': 'suc', 'label': '琥珀酸', 'forms': ['S1', 'S2'], 'weights': {'S1': 0.5, 'S2': 0.5},
     'title': '琥珀酸的共振畫法：兩個羧基各有兩種畫法', 'say': {'S1': '羧基的雙鍵畫在一個 O 上，另一個 O 帶 −1。兩端的羧基都一樣。', 'S2': '換過來。兩張一樣重要：每個 O 各帶約 −½。'}},
    {'id': 'mid', 'label': '中間物', 'forms': ['I1', 'I4', 'I2', 'I3'], 'weights': {'I1': 0.3, 'I4': 0.3, 'I2': 0.2, 'I3': 0.2},
     'title': '中間物的共振畫法：留下來的那對電子在哪裡',
     'say': {'I1': '主要畫法：那對電子流進 C3＝C4，旁邊羧基的兩個 O 都帶 −1。O 最愛電子，所以這種畫法最重要。', 'I4': '和上一張一樣，只是另一端羧基的雙鍵換到另一個 O。',
             'I2': '那對電子留在 C3 上，C3 帶 −1（碳負離子）。', 'I3': '一樣留在 C3 上，羧基的雙鍵換到另一個 O。'}},
    {'id': 'arg', 'label': 'Arg286–H⁺', 'forms': ['R1', 'R2', 'R3'], 'weights': {'R1': 1, 'R2': 1, 'R3': 1},
     'title': 'Arg286 接了 H⁺ 之後：正電平分給三個 N', 'say': {'R1': '雙鍵畫在剛接到 H⁺ 的 N 上，正電在這個 N。', 'R2': '雙鍵換到旁邊的 N（Nη），正電跟著過去。', 'R3': '雙鍵換到接著碳鏈的 N（Nε）。三張一樣重要，所以正電攤得很開。'}},
    {'id': 'fum', 'label': '延胡索酸', 'forms': ['F1', 'F2'], 'weights': {'F1': 0.5, 'F2': 0.5},
     'title': '延胡索酸的共振畫法：兩個羧基各有兩種畫法', 'say': {'F1': 'C2＝C3 已經形成。羧基的雙鍵畫在一個 O 上，另一個 O 帶 −1。C3 旁邊的羧基是平的，和 C2＝C3 連成一片；C2 旁邊的羧基被酵素扭成立著的，沒有連上。', 'F2': '換過來。兩張一樣重要：每個 O 各帶約 −½。'}},
]
pi = [{'id': 'fl', 'atoms': ['C5a', 'C6', 'C7', 'C8', 'C9', 'C9a', 'N10', 'C10a', 'N1', 'C2', 'N3', 'C4', 'C4a', 'N5', 'O2', 'O4']},
      {'id': 'su', 'atoms': ['C2s', 'C3s', 'C4s', 'O4sa', 'O4sb']}, {'id': 'c1', 'atoms': ['O1sa', 'C1s', 'O1sb']},
      {'id': 'gu', 'atoms': ['NB', 'CZ', 'NA', 'NE']}, {'id': 'hi', 'atoms': ['hN3', 'hC2', 'hN1', 'hC4', 'hC5']}]

say = [
    [0, '琥珀酸夾在 FAD 和 Arg286 中間：C2 的一個 H 朝下對著 N5，C3 的一個 H 朝上對著 Arg286。N5 的圈是負的，因為 N 從單鍵拉電子；但 H⁻ 要進的是立著的桿子（藍色空位），那裡的電子被 C＝O 一路拉走，所以容得下。'],
    [T1, '第 1 步：Arg286 的 N 用孤電子對拿走 C3 的 H⁺（這個 Arg 一開始是中性的，理由在最下面的說明）。C–H 的那對電子留在琥珀酸上：這根鍵立著，和旁邊羧基的 π 雲同方向（0.9 的連通規則），所以流得進去，再推到 O 上。'],
    [T2, '中間物：多出來的一對電子分在 C3 和羧基的兩個 O 上。Arg286 接了 H⁺，帶 +1，就壓在上方，把這些電子穩住。'],
    [T3, '第 2 步：電子回頭形成 C2＝C3，把 C2 下方的 H 連同兩個電子（H⁻）推出去，接到 N5。N5＝C4a 的 π 電子被擠走，一路推到 N1。兩個 H 從相反的兩面離開，兩端的羧基也在相反的兩側：產物是反式的延胡索酸。'],
    [T5, 'FADH⁻：N5 接上 H，又變平，它的孤電子對也加入 π 雲。多出來的 −1 沒有卡住，攤到 N1（約 0.5）、環 C2 的 O（0.3）、環 C4 的 O（0.2）。之後 N1 再接一個 H⁺，就是 FADH₂。'],
    [0.93, '為什麼不用 NAD⁺？琥珀酸的電子不夠有力（+0.03 V），推不動 NAD⁺（−0.32 V）。FAD 沒接在酵素上時是 −0.22 V；接上 His45，再加上周圍的蛋白質，把電位拉到接近琥珀酸，才接得住。FAD 之後還能把兩個電子分兩次，一次一個交給呼吸鏈。', 'good'],
]
assert all(len(x[1]) <= 150 for x in say), [len(x[1]) for x in say]
# ribitol C2′: the wedge in 2D, checked against the 3D hand (no R/S written: telling C1′ from the label needs what is inside the label)
order4 = ['C1p', 'O2p', 'RP']
def hand(v): return dot(v[0], cross(v[1], v[2])) > 0
v3d = [sub(P[x], P['C2p']) for x in order4]
def v2d(kind): return [[XY[x][0] - XY['C2p'][0], XY[x][1] - XY['C2p'][1], (0.8 if kind == '前' else -0.8) if x == 'O2p' else 0] for x in order4]
WK = [k for k in ('前', '後') if hand(v2d(k)) == hand(v3d)]; assert len(WK) == 1
STEREO = [{'atom': 'C2p', 't': [0, 1], 'wedge': {'C2p-O2p': WK[0]}}]
ctr = {'m': [0, 0], 'p': q(2*c30, 0), 'b': q(-2*c30, 0)}                       # ring centres in 2D: the second line of a double bond goes inside
SIDES = {'N5-C4a': ctr['m'], 'C4a-C10a': ctr['m'], 'C10a-N1': ctr['p'], 'N1-C2': ctr['p'], 'C4a-C4': ctr['p'], 'C5a-C9a': ctr['b'], 'C6-C7': ctr['b'], 'C8-C9': ctr['b'], 'C9-C9a': ctr['b'], 'C5a-C6': ctr['b'], 'C7-C8': ctr['b'],
         'hC4-hC5': [-2.85, 3.46], 'hC2-hN1': [-2.85, 3.46], 'C2s-C3s': [3.2, c30], 'C3s-C4s': [3.3, c30]}
# the hills and the dip between them are a sketch; only the two ends carry a number
HUMPS = [[0.22, 22, 0.07], [0.33, 12.5, 0.1], [0.51, 12.5, 0.1], [0.62, 22, 0.07]]
FOOTER = ('圈裡的數字是估計的電荷：每根 C–N、N–H 的 N 拉走約 0.2，C–O、O–H 的 O 拉走約 0.3，C＝O 的 π 再偏約 0.2，再照共振畫法平均。N5 的空位（藍色）是手填的示意。'
          'Arg 平常帶 +1；這個酶量得到一個 pKa 約 7.5 的基團，推測就是 Arg286，所以它在這裡可以先是中性的，空出一對電子去拿 H⁺。'
          '照省略標準第 2 版，核糖醇從 C3′ 起、His45 和 Arg286 的肽鏈收成牌子（兩張其實是同一條肽鏈）；只靠氫鍵和電荷扶住琥珀酸的 Arg399、His242、His354、Thr254 沒有畫。'
          '位置照大腸桿菌的酶（PDB 2WDQ）。那個晶體裡夾著的不是琥珀酸，是像蘋果酸的類似物（TEO），琥珀酸的位置是借它的；琥珀酸和 Arg286 再拉高了約 0.5 Å。'
          '先交 H⁺、再交 H⁻，是從做反方向的同類酶推的；M-CSA 條目 294 寫的也是反方向（延胡索酸 → 琥珀酸），寫成同時。'
          '自由能和電位講的是做到 FADH₂ 的整體反應；酵素上的 FAD，課本列 0～+0.09 V，實測從約 −0.1 到約 0 V。兩座山的高低是示意。')
SOURCES = [
    {'id': 'lt', 'text': '琥珀酸＋FAD → 延胡索酸＋FADH₂ 的 ΔG°′ 約 0：Jakubowski、Flatt，Fundamentals of Biochemistry 16.2（LibreTexts）', 'url': 'https://bio.libretexts.org/Bookshelves/Biochemistry/Fundamentals_of_Biochemistry_(Jakubowski_and_Flatt)/02%3A_Unit_II-_Bioenergetics_and_Metabolism/16%3A_The_Citric_Acid_Cycle/16.02%3A__Reactions_of_the_Citric_Acid_Cycle'},
    {'id': 'karp', 'text': '還原電位 E°′（NAD⁺ −0.320、延胡索酸／琥珀酸 +0.031、½O₂／H₂O +0.816 V）：HyperPhysics 的表，資料取自 Karp《Cell and Molecular Biology》表 5.1', 'url': 'https://hyperphysics.gsu.edu/hbase/chemical/redoxp.html'},
    {'id': 'flavin', 'text': 'FAD／FADH₂：沒接在酵素上約 −0.22 V，在黃素蛋白裡約 0 V（Biotechnology for Biofuels 2019, 12:271 表 3）', 'url': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6859638/table/Tab3'},
    {'id': 'bound', 'text': '有活性的琥珀酸脫氫酶，FAD 的電位 −3 ± 15 mV（夠高，琥珀酸才還原得了它）；沒有活性的是 −196 mV：Gutman 等，Biochim. Biophys. Acta 591:400（1980）', 'url': 'https://doi.org/10.1016/0005-2728(80)90171-1'},
    {'id': 'cheng', 'text': '大腸桿菌琥珀酸脫氫酶：FAD 接在 SdhA-His45；Arg286 是 H⁺ 的接受者；還原後是 FADH⁻；這裡量到的 FAD 是 −100 mV，拿掉 His45 那根鍵降到 −187 mV：Cheng 等，Biochemistry 54:1043（2015）', 'url': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4731035'},
    {'id': 'iverson', 'text': '複合體 II 的催化機制回顧（H⁻ 在 N5 和 C2 之間、H⁺ 在 Arg 和 C3 之間；兩步；琥珀酸方向是倒著走；pKa 7.5 的基團推測是 Arg）：Iverson，Biochim. Biophys. Acta 1827:648（2013）', 'url': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3537904'},
    {'id': 'lucas', 'text': '延胡索酸還原酶的計算：兩步，先 H⁻ 後 H⁺：Lucas、Ramos，J. Phys. Chem. B 110:10550（2006）', 'url': 'https://doi.org/10.1021/jp057456t'},
    {'id': 'huang', 'text': '雞的粒線體複合體 II 結構：Arg297 是從琥珀酸拿 H⁺ 的鹼：Huang 等，J. Biol. Chem. 281:5965（2006）', 'url': 'https://doi.org/10.1074/jbc.M511270200'},
    {'id': 'trans', 'text': '琥珀酸脫氫酶：琥珀酸變成延胡索酸時兩個 H 是反式離開（摘要）：Hüfner、Hollocher，J. Biol. Chem. 243:3482（1968）', 'url': 'https://scholarworks.brandeis.edu/esploro/outputs/journalArticle/Studies-on-the-mechanism-of-hydrogen/9923987125901921'},
    {'id': 'mcsa', 'text': 'M-CSA 條目 294：琥珀酸脫氫酶（寫的是反方向，延胡索酸 → 琥珀酸；H⁻ 和 H⁺ 同時轉移）', 'url': 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/294'},
    {'id': 'po', 'text': '每個 FADH₂ 約做 1.5 個 ATP：BIOC 2580（eCampusOntario），The Overall Efficiency of Oxidative Phosphorylation', 'url': 'https://ecampusontario.pressbooks.pub/bioc2580/chapter/the-overall-efficiency-of-oxidative-phosphorylation/'},
    {'id': 'pdb', 'text': 'PDB 2WDQ：大腸桿菌琥珀酸脫氫酶的晶體結構（2.4 Å；活性位置裡是 TEO，像蘋果酸的類似物）', 'url': 'https://www.rcsb.org/structure/2WDQ'},
]
form = {
    'standard': 3, 'lang': 'zh', 'view': {'yaw': PLACE['yaw'], 'pitch': PLACE['pitch']},
    'title': '琥珀酸交出 H⁺ 和 H⁻，變成延胡索酸；FAD 接住 H⁻',
    'hint': '拉下面的滑桿；按住拖曳可以往任何方向旋轉',
    'type': '氧化還原', 'equation': '琥珀酸 + FAD + Arg286 → 延胡索酸 + FADH⁻ + Arg286–H⁺', 'charge': -2,
    'mols': [{'id': 'F', 'role': '輔酶', 'name': [[0, 'FAD'], [0.6, 'FADH⁻']], 'nameX': 0.1}, {'id': 'H', 'role': '酵素殘基', 'name': 'His45', 'nameX': -3.2},
             {'id': 'S', 'role': '受質', 'name': [[0, '琥珀酸'], [0.22, '中間物'], [0.6, '延胡索酸']], 'nameX': 3.9}, {'id': 'A', 'role': '酵素殘基', 'name': [[0, 'Arg286'], [0.22, 'Arg286–H⁺']], 'nameX': 7.2}],
    'controls': [{'id': 'p', 'kind': '反應', 'label': '交出兩個 H', 'stages': [[0, '反應前'], [T1, '拿走 H⁺'], [T2, '中間物'], [T3, '交出 H⁻'], [T5, '反應後']]}],
    'count': 'FAD 的 π 雲：16 個原子，18 個 π 電子 → FADH⁻ 20 個。總電荷一直是 −2：琥珀酸 −2 → 延胡索酸 −2、FADH⁻ −1、Arg286 +1',
    'footer': FOOTER,
    'legend': ['牌子：鍵的末端畫波浪線（課本的截斷記號），表示後面還接著沒畫出來的部分，名字寫在旁邊；2D 圖裡的 ⊕ ⊖ 是形式電荷'],
    'stereo': STEREO, 'atoms': A, 'bonds': bonds, 'electrons': E, 'resonance': res, 'pi': pi, 'say': say,
    'twoD': {'wide': True, 'height': 330, 'scale': 34, 'sides': SIDES,
             'marks': {'N5': {'lp': [8, -13], 'charge': [0, -14]}, 'NB': {'lp': [-12, 4], 'charge': [2, 16]}, 'N1': {'charge': [-12, -7]}, 'O4sa': {'charge': [-4, -13]}, 'C3s': {'charge': [12, 10]}, 'O1sa': {'charge': [-12, 4]}, 'O2': {'charge': [-12, 4]}, 'O4': {'charge': [12, -8]}},
             'stages': {'title': '平面圖：兩步（框起來的是目前走到哪）', 'mol': 'S', 'names': ['琥珀酸', '中間物', '延胡索酸'], 'steps': ['− H⁺', '− H⁻'], 'join': '→'}},
    'energy': {'title': '自由能 ΔG°′（kJ/mol）：整體反應（做到 FADH₂）', 'g1': 0, 'humps': HUMPS, 'lo': -6, 'hi': 36, 'left': '琥珀酸＋FAD', 'right': '延胡索酸＋FADH₂', 'endLab': '≈ 0', 'badge': '幾乎持平', 'mid': [0.42, '中間物'],
               'source': 'lt', 'condition': 'pH 7，25 °C，各 1 M（標準狀態）'},
    'potential': {'source': ['karp', 'flavin', 'bound', 'po'], 'condition': 'pH 7，25 °C', 'n': 2, 'title': '還原電位 E°′（V）：上面越負、下面越正', 'head': '接到 H⁻（＝H⁺＋兩個電子）的反應',
                  'lo': -0.4, 'hi': 0.9, 'ticks': [-0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8], 'tl': ['−0.4', '−0.2', '0', '+0.2', '+0.4', '+0.6', '+0.8'],
                  'cp': [{'E': -0.32, 'ly': -0.33, 'eq': 'NAD⁺ + H⁻ → NADH　−0.32'},
                         {'E': -0.22, 'ly': -0.22, 'eq': 'FAD（沒接在酵素上，對照用）　−0.22'},
                         {'E': 0.031, 'ly': 0.0, 'eq': '延胡索酸 + H⁻ + H⁺ → 琥珀酸　+0.03'},
                         {'E': 0.047, 'ly': 0.09, 'R': [0.003, 0.09], 'eq': '酵素上的 FAD + H⁻ + H⁺ → FADH₂　0～+0.09'},
                         {'E': 0.816, 'ref': True, 'eq': '½O₂ + H⁻ + H⁺ → H₂O　+0.82（電子的終點）'}],
                  'don': 2, 'acc': 3, 'after': {'E0': 0.047, 'E1': 0.816, 't1': '之後 FADH₂ 交給 O₂：約 −150 kJ/mol', 't2': '電子傳遞鏈用這段下坡做約 1.5 個 ATP'},
                  'adj': {'E0': -0.22, 'E1': 0.047, 't': '酵素把它拉到這裡'},
                  'note': '這一步幾乎同高：ΔE°′ ≈ 0 → ΔG°′ ≈ 0；改給 NAD⁺ 會是約 +68', 'color': 'good'},
    'sources': SOURCES,
}
# Where the words go, by hand. place_names.py cannot place them all here: at this size (about 38 px to an Å) many atoms have no spot that is
# clearly theirs, and it then moves a name to a far one that is clearly someone else's. So after place_names.py run
#     python3 src/make_2_6_fad.py names
# which puts these back (names and placards: offset, anchor; sp badges: offset). It changes nothing but where the words sit.
HAND = {'N5': ([-17, 13], 'end'), 'C4a': ([6, -8], 'start'), 'C10a': ([-12, 23], 'end'), 'C4': ([-19, 22], 'end'), 'C2': ([-12, 23], 'end'), 'N1': ([16, 3], 'start'), 'O4': ([-12, 25], 'end'), 'O2': ([16, 3], 'start'),
        'C2s': ([-9, -17], 'middle'), 'C3s': ([18, -14], 'start'), 'C4s': ([-15, 15], 'end'), 'O4sa': ([17, -7], 'start'), 'O4sb': ([-14, 13], 'end'), 'C1s': ([8, 22], 'start'), 'O1sa': ([-16, 3], 'end'), 'O1sb': ([-16, 3], 'end'),
        'Hh': ([6, -14], 'start'), 'Hp': ([-11, 5], 'end'), 'NB': ([-16, 3], 'end'), 'CZ': ([0, 23], 'middle'), 'NA': ([16, -13], 'start'), 'NE': ([-17, -7], 'end'),
        'RP': ([2, 4], 'start'), 'RH': ([2, 4], 'start'), 'RA': ([2, 4], 'start')}
HAND_SP = {'C2s': [-26, -29], 'C3s': [-1, 26]}
def by_hand(fm):
    for a in fm['atoms']:
        if a['id'] in HAND and 'name' in a:
            if not isinstance(a['name'], dict): a['name'] = {'text': a['name']}
            a['name']['at'], a['name']['anchor'] = HAND[a['id']]
        if a['id'] in HAND and 'label' in a: a['labelAt'], a['labelAnchor'] = HAND[a['id']]
        if a['id'] in HAND_SP: a['hybAt'] = HAND_SP[a['id']]
    return fm
if __name__ == '__main__':
    import sys
    if sys.argv[1:] == ['names']: save('2.6_fad.json', by_hand(json.load(open(os.path.join(HERE, '..', 'forms', '2.6_fad.json'), encoding='utf-8'))))
    else:
        print('C2–H···N5 %.2f Å, C3–H···N(Arg286) %.2f Å (H to N, at the start)' % (norm(S0['Hh']), norm(sub(S0['Hp'], P['NB']))))
        save('2.6_fad.json', by_hand(form))
