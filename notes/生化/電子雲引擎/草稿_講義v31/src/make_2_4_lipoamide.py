# Writes forms/2.4_lipoamide.json: lipoamide takes the acyl group off TPP and hands it to CoA (lesson 2, step 4; α-ketoglutarate dehydrogenase). Omission standard v2.
# Three tabs: ① the enamine carbon attacks S8, S–S opens, S6 takes the enzyme's H⁺; ② C=O comes back and TPP leaves (E1); ③ CoA's S takes the acyl group (E2).
# usage: python3 src/make_2_4_lipoamide.py, then ../草稿_v0.8.0/src/place_names.py (see 填表須知.md). The sources are in forms/2.4_lipoamide_記錄.md.
# TPP and the substrate stand as in make_2_4_tpp.py; only the substrate's chain is turned a little differently.
from make_2_4_tpp import *
KEYS = ('CA', 'O2', 'C3', 'C4s', 'RC', 'H3a', 'H3b', 'H4a', 'H4b')
# the turns below, and the form's view, were found by a search: atoms kept apart in 3D (van der Waals) and on screen, at the start and the end of ① and ②
ENA, ADD, FREE = (95, 345), (60, 85), (115, 70)               # the substrate chain's two turns: enamine, adduct, thioester let go
OM, ST, ARM, DL = 6, 3.4, 77, 144                            # the closed ring: turned about the S8–S6 line; S8 starts 3.4 Å under the enamine carbon; the arm; the enzyme's acid
TAU = (173, 171, 87, 271, 22, 295)                            # the open chain: C2–C–S8–C8 (outward), then the next turns; the arm; the new S–H
OFF, RMT = 3.8, 200                                           # ②'s end: how far the acyl carbon is from C2; the turn of the rest of lipoamide there
VIEW = {'yaw': 2.54, 'pitch': 0.78}
Kena, Kadd, Kfree0 = kg('enamine', TW, *ENA), kg('adduct', TW, *ADD), kg('ketone', TW, *FREE, dist=OFF)
Kena['HT'] = oh(Kena); Kadd['HT'] = oh_adduct(Kadd)
d8 = unit(sub(Kadd['C1'], Kadd['CA']))                         # where COO⁻ was: the side the pyrimidine leaves open
def is_R(Q):
    """natural lipoamide is R at C6: S6 > C7 (its next carbon carries S) > C5 (the arm) > H"""
    a, b, c, d = [sub(Q[x], Q['L6']) for x in ('SB', 'L7', 'L5', 'H6')]; return dot(sub(a, d), cross(sub(b, d), sub(c, d))) < 0
def two(Q, k, a, b):
    u1, u2 = unit(sub(Q[a], Q[k])), unit(sub(Q[b], Q[k])); c = unit(mul(add(u1, u2), -1)); n = unit(cross(u1, u2)); t = math.radians(54.74)
    return unit(add(mul(c, math.cos(t)), mul(n, math.sin(t)))), unit(sub(mul(c, math.cos(t)), mul(n, math.sin(t))))
def ch2(Q):
    for k, a, b, h1, h2 in (('L8', 'SA', 'L7', 'H8a', 'H8b'), ('L7', 'L8', 'L6', 'H7c', 'H7d')):
        x, y = two(Q, k, a, b); Q[h1], Q[h2] = add(Q[k], mul(x, 1.09)), add(Q[k], mul(y, 1.09))
def arm(Q, ta):
    Q['RL'] = zs(Q['L5'], Q['L6'], 112, Q['L7'], ta, 1.53); Q['H5a'] = zs(Q['L5'], Q['L6'], 109, Q['L7'], ta + 120, 1.09); Q['H5b'] = zs(Q['L5'], Q['L6'], 109, Q['L7'], ta - 120, 1.09)
def lip_ring(om, st, ta, dl):
    """closed five-membered ring: S8–S6 2.05 Å in line with the attack, C–S 1.82, C–C 1.53; the angle at S is 98°"""
    Q = {}; e1 = unit(sub(Y, mul(d8, dot(Y, d8)))); e2 = cross(d8, e1); w = add(mul(e1, math.cos(math.radians(om))), mul(e2, math.sin(math.radians(om))))
    s, c = math.sin(math.radians(98)), math.cos(math.radians(98))
    Q['SA'] = add(Kena['CA'], mul(d8, st)); Q['SB'] = add(Q['SA'], mul(d8, 2.05))
    Q['L8'] = add(Q['SA'], mul(add(mul(d8, c), mul(w, s)), 1.82)); Q['L6'] = add(Q['SB'], mul(add(mul(d8, -c), mul(w, s)), 1.82))
    m = mul(add(Q['L8'], Q['L6']), 0.5); h = norm(sub(Q['L8'], m)); Q['L7'] = add(m, mul(w, math.sqrt(1.53 ** 2 - h * h))); ch2(Q)
    x, y = two(Q, 'L6', 'SB', 'L7')
    for p, q in ((x, y), (y, x)):
        Q['L5'], Q['H6'] = add(Q['L6'], mul(p, 1.53)), add(Q['L6'], mul(q, 1.09))
        if is_R(Q): break
    arm(Q, ta); h = unit(sub(zs(Q['SB'], Q['L6'], 97, Q['L7'], dl, 1.0), Q['SB'])); Q['RA'] = add(Q['SB'], mul(h, 3.1)); Q['HA'] = add(Q['RA'], mul(h, -1.09)); return Q
def lip_open(v):
    Q = {'SA': add(Kadd['CA'], mul(d8, 1.82))}; Q['L8'] = zs(Q['SA'], Kadd['CA'], 101, P['C2'], v[0], 1.82); Q['L7'] = zs(Q['L8'], Q['SA'], 113, Kadd['CA'], v[1], 1.53); Q['L6'] = zs(Q['L7'], Q['L8'], 113, Q['SA'], v[2], 1.53)
    Q['SB'] = zs(Q['L6'], Q['L7'], 111, Q['L8'], v[3], 1.82)
    for s in (120, -120):
        Q['L5'], Q['H6'] = zs(Q['L6'], Q['L7'], 111, Q['L8'], v[3] + s, 1.53), zs(Q['L6'], Q['L7'], 108, Q['L8'], v[3] - s, 1.09)
        if is_R(Q): break
    ch2(Q); arm(Q, v[4]); Q['HA'] = zs(Q['SB'], Q['L6'], 97, Q['L7'], v[5], 1.34); return Q
L0, Lend = lip_ring(OM, ST, ARM, DL), lip_open(TAU); assert is_R(L0) and is_R(Lend); Lend['RA'] = L0['RA']
PARL = {'SA': 'CA', 'L8': 'SA', 'L7': 'L8', 'H8a': 'L8', 'H8b': 'L8', 'L6': 'L7', 'H7c': 'L7', 'H7d': 'L7', 'SB': 'L6', 'H6': 'L6', 'L5': 'L6', 'RL': 'L5', 'H5a': 'L5', 'H5b': 'L5', 'HA': 'SB'}
PAR2 = dict(PAR, **PARL)
def fr(Q, k):
    par = PAR2[k]; a = Q[par] if par in Q else P[par]; v = sub(Q[k], a); return {'from': par, 'dir': r4(unit(v)), 'len': round(norm(v), 3)}
def tr(k, stops): return [[t, fr(Q, k)] for t, Q in stops]
LEL = {'SA': 'S', 'SB': 'S', 'L8': 'C', 'L7': 'C', 'L6': 'C', 'L5': 'C', 'RL': 'R', 'H8a': 'H', 'H8b': 'H', 'H7c': 'H', 'H7d': 'H', 'H6': 'H', 'H5a': 'H', 'H5b': 'H'}
# ---------------- 2D: thiazolium in the middle, pyrimidine to the upper right, lipoamide to the left ----------------
XL = {}
def _xl():
    R = 0.851; o = [0, 0]
    for a, k in ((144, 'C2'), (72, 'N3'), (0, 'C4'), (-72, 'C5'), (216, 'S1')): XL[k] = f(a, R, o)
    XL['CM4'] = f(0, 1, XL['C4']); XL['C6'] = f(-72, 1, XL['C5']); XL['C7'] = f(-12, 1, XL['C6']); XL['RP'] = f(30, 1, XL['C7'])
    XL['C7p'] = f(72, 1, XL['N3']); XL['C5p'] = f(42, 1, XL['C7p']); c = f(42, 1, XL['C5p'])
    for a, k in ((162, 'C4p'), (102, 'N3p'), (42, 'C2p'), (-18, 'N1p'), (-78, 'C6p')): XL[k] = f(a, 1, c)
    XL['N4p'] = f(162, 1, XL['C4p']); XL['CM2'] = f(42, 1, XL['C2p'])
_xl()
CAx = f(144, 1, XL['C2'])
Xena = {'CA': CAx, 'O2': f(84, 1, CAx), 'C3': f(204, 1, CAx)}; Xena['C4s'] = f(264, 1, Xena['C3']); Xena['RC'] = f(204, 1, Xena['C4s']); Xena['HT'] = f(40, 0.75, Xena['O2'])
Xadd = {'CA': CAx, 'O2': f(54, 1, CAx), 'C3': f(234, 1, CAx)}; Xadd['C4s'] = f(264, 1, Xadd['C3']); Xadd['RC'] = f(204, 1, Xadd['C4s']); Xadd['HT'] = f(40, 0.75, Xadd['O2'])
XR = {'SA': f(144, 2.0, CAx)}; XR['SB'] = f(144, 1, XR['SA']); XR['L6'] = f(216, 1, XR['SB']); XR['L7'] = f(288, 1, XR['L6']); XR['L8'] = f(0, 1, XR['L7']); XR['L5'] = f(150, 1, XR['L6']); XR['RL'] = f(210, 1, XR['L5'])
XR['RA'] = f(60, 1.75, XR['SB']); XR['HA'] = f(60, 1.05, XR['SB'])
XO = {'SA': f(144, 1, CAx)}; XO['L8'] = f(190, 1, XO['SA']); XO['L7'] = f(150, 1, XO['L8']); XO['L6'] = f(200, 1, XO['L7']); XO['SB'] = f(95, 1, XO['L6']); XO['L5'] = f(220, 1, XO['L6']); XO['RL'] = f(170, 1, XO['L5']); XO['HA'] = f(35, 0.75, XO['SB']); XO['RA'] = XR['RA']
def over2d(extra):
    o = {k: {'xy': XL[k]} for k in XL}; o['RP'] = {'xy': XL['RP'], 'anchor2D': 'start'}
    for k, v in extra.items(): o.setdefault(k, {}).update(v)
    return o
def nm(t, at=(0, 30)): return {'name': {'text': t, 'at': list(at)}}
def s_lps(Q, k, a, b): x, y = two(Q, k, a, b); return [r4(x), r4(y)]
# ---------------- ① ----------------
t0, t1 = 0.1, 0.8
st1 = [(t0, {**Kena, **L0}), (t1, {**Kadd, **Lend})]
rows1 = atoms_tpp(**over2d({'C2': nm('C2'), 'N3': nm([[0, 'N'], [0.45, 'N⁺']]), 'S1': BLANK}))
for k in KEYS:
    row = {'id': k, 'el': EL[k], 'mol': 'S', 'pos': tr(k, st1), 'hyb': False}
    if k in Xena: row['xy'] = [[t0, Xena[k]], [t1, Xadd[k]]]
    if k == 'RC': row.update(label='COO⁻', label2D='COO⁻', anchor2D='end')
    if k == 'CA': row.update(BLANK, ring=True)                       # its name is the yellow ring: the words say 圈起來的碳
    if k == 'O2': row.update(nm('OH'))
    rows1.append(row)
rows1.append({'id': 'HT', 'el': 'H', 'mol': 'S', 'pos': tr('HT', st1)})
NAMEL = {'SA': 'S8', 'SB': 'S6'}
for k in LEL:
    row = {'id': k, 'el': LEL[k], 'mol': 'L', 'pos': tr(k, st1), 'hyb': False}
    if k in XR: row['xy'] = [[t0, XR[k]], [t1, XO[k]]]
    if k in NAMEL: row.update(nm(NAMEL[k]), label2D=NAMEL[k])
    if k == 'L5': row.update(label2D='CH₂', anchor2D='end')
    if k == 'RL': row.update(label='長手臂（接在 E2 上）', label2D='長手臂', anchor2D='end')
    rows1.append(row)
rows1.append({'id': 'RA', 'el': 'R', 'mol': 'E', 'pos': r4(L0['RA']), 'xy': XR['RA'], 'label': '酵素的酸', 'label2D': '酵素的酸', 'hand': True})
rows1.append({'id': 'HA', 'el': 'H', 'mol': 'E', 'pos': [[t0, {'from': 'RA', 'toward': 'SB', 'len': 1.09}], [t1, fr({**Kadd, **Lend}, 'HA')]], 'xy': [[t0, XR['HA']], [t1, XO['HA']]]})
BOND_L = [['SA', 'L8'], ['L8', 'L7'], ['L7', 'L6'], ['L6', 'SB'], ['L6', 'L5'], ['L5', 'RL'], ['L8', 'H8a'], ['L8', 'H8b'], ['L7', 'H7c'], ['L7', 'H7d'], ['L6', 'H6'], ['L5', 'H5a'], ['L5', 'H5b']]
BOND_S = [['CA', 'O2'], ['CA', 'C3'], ['C3', 'C4s'], ['C4s', 'RC'], ['C3', 'H3a'], ['C3', 'H3b'], ['C4s', 'H4a'], ['C4s', 'H4b'], ['O2', 'HT']]
ola, olb = o_lps(Kena, False), o_lps(Kadd, False)
QA, QB = {**Kena, **L0}, {**Kadd, **Lend}
SLP = [{'id': 'sa%d' % i, 'path': [[t0, {'lp': 'SA', 'dir': s_lps(QA, 'SA', 'SB', 'L8')[i]}], [t1, {'lp': 'SA', 'dir': s_lps(QB, 'SA', 'CA', 'L8')[i]}]]} for i in (0, 1)] + \
      [{'id': 'sb%d' % i, 'path': [[t0, {'lp': 'SB', 'dir': s_lps(QA, 'SB', 'SA', 'L6')[i]}], [t1, {'lp': 'SB', 'dir': s_lps(QB, 'SB', 'HA', 'L6')[i]}]]} for i in (0, 1)]
tab1 = {'label': '① 接走醯基', 'type': '取代', 'equation': '烯胺＋硫辛醯胺（S–S）＋H⁺ → 醯基同時接著 TPP 和 S8，另一個 S 變成 –SH', 'charge': 0,
        'mols': [{'id': 'L', 'role': '輔酶', 'name': '硫辛醯胺', 'nameX': -4.6}, {'id': 'E', 'role': '酵素殘基', 'name': '酵素的酸', 'nameX': -2.6}, {'id': 'S', 'role': '受質', 'name': '醯基', 'nameX': -1.2}, {'id': 'T', 'role': '輔酶', 'name': 'TPP', 'nameX': 0.8}],
        'controls': [{'id': 'p', 'kind': '反應', 'label': '碳攻擊 S8', 'stages': [[0, '還沒接'], [t0, 'S–S 斷開'], [t1, '接好了']]}],
        'atoms': rows1, 'bonds': BONDS_TPP + BOND_L + BOND_S + [['C2', 'CA']], 'pi': [PI_THZ_CA, PI_PYR],
        'electrons': [{'id': 'en', 'path': [[t0, {'EA': 'pi:CA-C2', 'EB': 'p:CA', 'EC': 'p:CA'}], [t1, 'bond:CA-SA']]},
                      {'id': 'ta', 'path': [[t0, {'EA': 'p:N3', 'EB': 'pi:C2-N3', 'EC': 'p:N3'}], [t1, TA0]]}, {'id': 'ts', 'path': [[t0, {'EA': 'p:S1', 'EB': 'p:S1', 'EC': 'pi:C2-S1'}], [t1, TS0]]}, {'id': 'tc', 'at': 'pi:C4-C5'},
                      {'id': 'ss', 'path': [[t0, 'bond:SA-SB'], [t1, 'bond:SB-HA']]}, {'id': 'ra', 'path': [[t0, 'bond:RA-HA'], [t1, 'lp:RA']]}]
                     + SLP + [{'id': 'ol%d' % i, 'path': [[t0, {'lp': 'O2', 'dir': ola[i]}], [t1, {'lp': 'O2', 'dir': olb[i]}]]} for i in (0, 1)] + pyr_rows(PYR_I) + [{'id': 'n4', 'at': lp('N4p', D['lpN4'])}] + COMMON,
        'resonance': [E_FORMS, T_FORMS, P_FORMS], 'stereo': [{'atom': 'L6', 't': [0, 1], 'wedge': {'L6-L5': '前'}}],
        'say': [[0, '這是上一步留下的烯胺。圈起來的碳分到一點負電，會去攻擊別人。硫辛醯胺靠一條長手臂伸進來，手臂接在 E2（負責把醯基交給 CoA 的酶）上。它的環有兩個 S：離手臂遠的叫 S8，近的叫 S6。S8 停在碳的下方。'],
                [t0, '碳用 C＝C 的 π 電子攻擊 S8。S–S 鍵比較弱，斷開了，那對電子跟著 S6，接走酵素給的 H⁺。噻唑環的 N 把電子推回來，補成 C2＝N⁺。'],
                [t1, '碳接上 S8，S6 變成 –SH。碳交出兩個電子（被氧化），S–S 收下兩個電子（被還原）。', 'good']],
        'notes': [{'atom': 'HA', 'text': 'H⁺（沒帶電子）', 't': [0.2, 0.7], 'at': [0, 34]}],
        'twoD': {'wide': True, 'height': 330, 'scale': 40, 'marks': {'SA': {'lp': [9, -11]}, 'SB': {'lp': [-10, -10]}, 'O2': {'lp': [-14, -4]}}},
        'energy': {'sketch': True, 'title': '自由能（示意）：往下走', 'g1': -14, 'humps': [[0.5, 26, 0.16]], 'lo': -26, 'hi': 40, 'left': '烯胺＋S–S', 'right': '接好了', 'endLab': '較低', 'badge': '示意'}}
# ---------------- ② : on E1, TPP leaves. Only S8 and C8 of lipoamide are within two steps of what changes; the rest is one label ----------------
Kt = dict(Kadd); Kt['SA'], Kt['L8'], Kt['RM'] = Lend['SA'], Lend['L8'], Lend['L7']; Kt['H8a'], Kt['H8b'] = Lend['H8a'], Lend['H8b']
PAR2['RM'] = 'L8'
def thio_free(K, rm):
    """the thioester let go: flat, the S where COO⁻ would be, C8 on the same side as the O (a thioester is flat: O=C–S–C 0°)"""
    Q = {k: K[k] for k in KEYS}; Q['SA'] = add(Q['CA'], mul(unit(sub(K['C1'], K['CA'])), 1.76))
    Q['L8'] = zs(Q['SA'], Q['CA'], 101, Q['O2'], 0, 1.82); Q['RM'] = zs(Q['L8'], Q['SA'], 113, Q['CA'], rm, 1.53)
    x, y = two(Q, 'L8', 'SA', 'RM'); Q['H8a'], Q['H8b'] = add(Q['L8'], mul(x, 1.09)), add(Q['L8'], mul(y, 1.09)); return Q
Kfree = thio_free(Kfree0, RMT); st2 = [(t0, Kt), (t1, Kfree)]
CAe = f(144, 2.1, XL['C2'])
X2a = dict(Xadd, SA=XO['SA'], L8=XO['L8'], RM=f(150, 1, XO['L8']))
X2b = {'CA': CAe, 'O2': f(34, 1, CAe), 'C3': f(264, 1, CAe), 'SA': f(154, 1, CAe)}; X2b['C4s'] = f(204, 1, X2b['C3']); X2b['RC'] = f(264, 1, X2b['C4s']); X2b['RC'] = f(234, 1, X2b['C4s']); X2b['L8'] = f(200, 1, X2b['SA']); X2b['RM'] = f(150, 1, X2b['L8'])
HTn = f(200, 0.75, XL['N4p'])
rows2 = atoms_tpp(**over2d(dict(PYR_NAMES, C2=nm('C2'), N4p=nm('N4′'), N3=nm('N⁺'), S1=BLANK, N1p=BLANK)))
for k in KEYS + ('SA', 'L8', 'RM', 'H8a', 'H8b'):
    row = {'id': k, 'el': {'SA': 'S', 'L8': 'C', 'RM': 'R', 'H8a': 'H', 'H8b': 'H'}.get(k) or EL[k], 'mol': 'L' if k in ('SA', 'L8', 'RM', 'H8a', 'H8b') else 'S', 'pos': tr(k, st2), 'hyb': False}
    if k in X2a: row['xy'] = [[t0, X2a[k]], [t1, X2b[k]]]
    if k == 'RC': row.update(label='COO⁻', label2D='COO⁻', anchor2D='end')
    if k == 'RM': row.update(label='硫辛醯胺其餘', label2D='硫辛醯胺', anchor2D='end')
    if k == 'CA': row.update(BLANK, ring=True, site=True)
    if k == 'O2': row.update(nm('O'))
    if k == 'SA': row.update(nm('S8'), label2D='S8')
    rows2.append(row)
rows2.append({'id': 'HT', 'el': 'H', 'mol': 'S', 'pos': [[t0, fr(Kadd, 'HT')], [t1, {'from': 'N4p', 'dir': r4(D['lpN4']), 'len': 1.01}]], 'xy': [[t0, Xadd['HT']], [t1, HTn]]})
tab2 = {'label': '② 放開 TPP', 'type': '消去', 'equation': '醯基同時接著 TPP 和 S8 → 硫酯（醯基在 S8 上）＋ TPP（C2 帶一對電子）', 'charge': 1,
        'mols': [{'id': 'L', 'role': '輔酶', 'name': '硫辛醯胺', 'nameX': -4.0}, {'id': 'S', 'role': '受質', 'name': '醯基', 'nameX': -1.6}, {'id': 'T', 'role': '輔酶', 'name': 'TPP', 'nameX': 0.8}],
        'controls': [{'id': 'p', 'kind': '反應', 'label': 'TPP 離開', 'stages': [[0, '還接著'], [t0, 'C–C 斷開'], [t1, '放開了']]}],
        'atoms': rows2, 'bonds': BONDS_TPP + [b for b in BOND_S if b != ['O2', 'HT']] + [['CA', 'SA'], ['SA', 'L8'], ['L8', 'RM'], ['L8', 'H8a'], ['L8', 'H8b']], 'pi': [PI_THZ, PI_PYR, {'id': 'co', 'atoms': ['CA', 'O2']}],
        'electrons': [{'id': 'cc', 'path': [[t0, 'bond:C2-CA'], [t1, lp('C2', X)]]}, {'id': 'oh', 'path': [[t0, 'bond:O2-HT'], [t1, 'pi:CA-O2']]}, {'id': 'n4', 'path': [[t0, lp('N4p', D['lpN4'])], [t1, 'bond:N4p-HT']]}]
                     + [{'id': 'ol%d' % i, 'path': [[t0, {'lp': 'O2', 'dir': olb[i]}], [t1, {'lp': 'O2', 'dir': {'tri': 'CA', 'side': sd}}]]} for i, sd in enumerate((1, -1))]
                     + [{'id': 'sa%d' % i, 'path': [[t0, {'lp': 'SA', 'dir': s_lps(Kt, 'SA', 'CA', 'L8')[i]}], [t1, {'lp': 'SA', 'dir': s_lps(Kfree, 'SA', 'CA', 'L8')[i]}]]} for i in (0, 1)]
                     + thz_rows((t0, TA0, TS0), (t1, YA0, YS0)) + pyr_rows((t0, PYR_I), (t1, PYR_H)) + COMMON,
        'resonance': [T_FORMS, Y_FORMS, P_FORMS, Q_FORMS], 'stereo': [{'atom': 'CA', 'cip': 'S', 't': 0, 'wedge': {'CA-C2': '後'}, 'text': ''}],
        'say': [[0, '圈起來的碳現在接著 TPP、OH 和 S8。TPP 的工作做完了，該離開了。N4′ 的孤電子對正對著 OH 的 H。'],
                [t0, 'N4′ 的孤電子對接走 OH 的 H⁺；O–H 的電子做回 C＝O；C–C2 的兩個電子留給 C2。這三根箭頭，和 TPP 當初接上來（TPP 的 ②）的三根剛好相反。'],
                [t1, '醯基留在 S8 上，這是硫酯（第 1 步講過）。TPP 帶著 C2 的電子對離開，可以去接下一個 α-酮戊二酸。', 'good']],
        'notes': [{'atom': 'HT', 'text': 'H⁺（沒帶電子）', 't': [0.2, 0.7], 'at': [0, 34]}],
        'twoD': {'wide': True, 'height': 330, 'scale': 40, 'marks': {'C2': {'lp': [-13, -3], 'charge': [-4, -15]}, 'O2': {'lp': [11, 8]}, 'N4p': {'lp': [-2, 12]}}},
        'energy': {'sketch': True, 'title': '自由能（示意）', 'g1': -6, 'humps': [[0.5, 24, 0.16]], 'lo': -18, 'hi': 40, 'left': '接著 TPP 和 S8', 'right': '硫酯＋TPP', 'endLab': '略低', 'badge': '示意'}}
# ---------------- ③ : on E2, CoA's S takes the acyl group. The frame here is its own: the thioester lies in the x–y plane, CoA comes from above (+z) ----------------
# the turns of the chains and the view: found together by a search. A thioester is flat (O=C–S–C 0°), so S8's chain starts at 0° and CoA's ends at 0°
C3T, C4T, L8T, K1T = 174, 276, 161, 229; S8T = {'a': 0, 'b': 0, 'c': 0}; SCT = {'a': -22, 'b': 0, 'c': 0}; VIEW3 = {'yaw': -0.77, 'pitch': 0.55}
FLAT = {'O2': ang(90), 'C3': ang(210), 'SA': ang(-30)}
def low(d): return unit(add(mul(d, 0.943), [0, 0, -0.333]))
MS = low(FLAT['SA'])                                                                # the way S8 leaves
def coa(stage):
    """'a': CoA's S 3.3 Å above the flat thioester; 'b': tetrahedral, both S on the carbon; 'c': flat again, now CoA's thioester, S8 3.4 Å away"""
    c3, c4, l8, k1, s8, sc = C3T, C4T, L8T, K1T, S8T[stage], SCT[stage]; Q = {'CA': [0.0, 0.0, 0.0]}
    if stage == 'a': d, L = {**FLAT, 'SC': Z}, {'O2': 1.22, 'C3': 1.52, 'SA': 1.76, 'SC': 3.3}
    elif stage == 'b': d, L = {**{k: low(FLAT[k]) for k in FLAT}, 'SC': Z}, {'O2': 1.36, 'C3': 1.53, 'SA': 1.84, 'SC': 1.84}
    else:
        m = {**{k: low(FLAT[k]) for k in FLAT}, 'SC': Z}; d = {'SA': MS, **{k: unit(sub(m[k], mul(MS, dot(m[k], MS)))) for k in ('O2', 'C3', 'SC')}}; L = {'O2': 1.22, 'C3': 1.52, 'SA': 3.4, 'SC': 1.76}
    for k in d: Q[k] = mul(d[k], L[k])
    def grow(new, par, up, ref, angle, turn, length, h1, h2):
        Q[new] = zs(Q[par], Q[up], angle, Q[ref], turn, length)
        if h1: Q[h1], Q[h2] = zs(Q[par], Q[up], 109, Q[ref], turn + 120, 1.09), zs(Q[par], Q[up], 109, Q[ref], turn - 120, 1.09)
    grow('C4s', 'C3', 'CA', 'O2', 112, c3, 1.53, 'H3a', 'H3b'); grow('RC', 'C4s', 'C3', 'CA', 112, c4, 1.52, 'H4a', 'H4b')
    grow('L8', 'SA', 'CA', 'O2', 101, s8, 1.82, None, None); grow('L7', 'L8', 'SA', 'CA', 112, l8, 1.53, 'H8a', 'H8b'); grow('RM', 'L7', 'L8', 'SA', 112, 180, 1.53, 'H7c', 'H7d')
    grow('K1', 'SC', 'CA', 'O2', 101, sc, 1.82, None, None); grow('K2', 'K1', 'SC', 'CA', 112, k1, 1.53, 'HK1', 'HK2'); grow('RK', 'K2', 'K1', 'SC', 112, 180, 1.50, 'HK3', 'HK4')
    return Q
Ca, Cb, Cc = coa('a'), coa('b'), coa('c')
P3 = {'O2': 'CA', 'C3': 'CA', 'SA': 'CA', 'SC': 'CA', 'C4s': 'C3', 'H3a': 'C3', 'H3b': 'C3', 'RC': 'C4s', 'H4a': 'C4s', 'H4b': 'C4s', 'L8': 'SA', 'L7': 'L8', 'H8a': 'L8', 'H8b': 'L8', 'RM': 'L7', 'H7c': 'L7', 'H7d': 'L7',
      'K1': 'SC', 'K2': 'K1', 'HK1': 'K1', 'HK2': 'K1', 'RK': 'K2', 'HK3': 'K2', 'HK4': 'K2'}
a0, a1, b0, b1 = 0.1, 0.42, 0.55, 0.88
def fr3(Q, k): v = sub(Q[k], Q[P3[k]]); return {'from': P3[k], 'dir': r4(unit(v)), 'len': round(norm(v), 3)}
def stops(x, y, z): return [[a0, x], [a1, y], [b0, y], [b1, z]]
def g2(c, **kw): return {k: f(v[0], v[1], c) for k, v in kw.items()}
Xa = {'CA': [0, 0], 'O2': [0, 1], 'C3': [-0.87, -0.5], 'SA': [0.87, -0.5], 'SC': [0.25, -2.1]}; Xb = {'CA': [0, 0], 'O2': [0, 1], 'C3': [-1, 0], 'SA': [1, 0], 'SC': [0, -1]}; Xc = {'CA': [0, 0], 'O2': [0, 1], 'C3': [-0.87, -0.5], 'SA': [2.2, 0.5], 'SC': [0.87, -0.5]}
for q in (Xa, Xb, Xc):
    q['C4s'] = f(150, 1, q['C3']); q['RC'] = f(90, 1, q['C4s']); q['L8'] = f(30, 1, q['SA']); q['L7'] = f(90, 1, q['L8']); q['RM'] = f(30, 1, q['L7']); q['K1'] = f(-30, 1, q['SC']); q['K2'] = f(-90, 1, q['K1']); q['RK'] = f(-30, 1, q['K2'])
rows3 = []
for k in ['CA'] + list(P3):
    el = 'S' if k in ('SA', 'SC') else 'O' if k == 'O2' else 'R' if k[0] == 'R' else 'H' if k[0] == 'H' else 'C'
    mol = 'L' if k in ('SA', 'L8', 'L7', 'RM', 'H8a', 'H8b', 'H7c', 'H7d') else 'K' if k in ('SC', 'K1', 'K2', 'RK', 'HK1', 'HK2', 'HK3', 'HK4') else 'S'
    row = {'id': k, 'el': el, 'mol': mol, 'pos': [0, 0, 0] if k == 'CA' else stops(fr3(Ca, k), fr3(Cb, k), fr3(Cc, k)), 'hyb': False}
    if k in Xa: row['xy'] = Xa[k] if Xa[k] == Xb[k] == Xc[k] else stops(Xa[k], Xb[k], Xc[k])
    if k == 'CA': row.update(nm('醯基碳'), site=True)
    if k == 'O2': row.update(nm('O'))
    if k == 'SA': row.update(nm('S8'), label2D='S8')
    if k == 'SC': row.update(nm('CoA 的 S'))
    if k == 'RC': row.update(label='COO⁻', label2D='COO⁻')
    if k == 'RM': row.update(label='硫辛醯胺其餘', label2D='硫辛醯胺', anchor2D='start')
    if k == 'RK': row.update(label='CoA 其餘部分', label2D='CoA', anchor2D='start')
    rows3.append(row)
oA = r4(mul(MS, -1))                                                                 # the O's pair that stands opposite the bond S8 leaves by: the one that makes C=O again
def around(Q, turn): return r4(unit(sub(zs(Q['O2'], Q['CA'], 109.5, Q['SA'], turn, 1), Q['O2'])))
def slp(k, i, other): return {'id': k.lower() + str(i), 'path': stops({'lp': k, 'dir': s_lps(Ca, k, *other)[i]}, {'lp': k, 'dir': s_lps(Cb, k, *other)[i]}, {'lp': k, 'dir': s_lps(Cc, k, *other)[i]})}
tab3 = {'label': '③ 交給 CoA', 'type': '取代', 'equation': '硫酯（醯基在 S8 上）＋ CoA–S⁻ → 琥珀醯-CoA ＋ 硫辛醯胺的 S⁻（之後接 H⁺ 變成 –SH）', 'charge': -1, 'view': VIEW3,
        'mols': [{'id': 'S', 'role': '受質', 'name': '醯基', 'nameX': -1.2}, {'id': 'K', 'role': '輔酶', 'name': 'CoA', 'nameX': 1.0}, {'id': 'L', 'role': '輔酶', 'name': '硫辛醯胺', 'nameX': 3.4}],
        'controls': [{'id': 'p', 'kind': '反應', 'label': '換到 CoA', 'stages': [[0, '在 S8 上'], [a0, 'CoA 接上'], [a1, '四面體'], [b0, 'S8 離開'], [b1, '在 CoA 上']]}],
        'atoms': rows3, 'bonds': [[v, k] for k, v in P3.items() if k not in ('SA', 'SC')], 'pi': [{'id': 'co', 'atoms': ['CA', 'O2']}],
        'electrons': [{'id': 'sc', 'path': [[a0, lp('SC', mul(Z, -1))], [a1, 'bond:SC-CA']]}, {'id': 'cs', 'path': [[b0, 'bond:CA-SA'], [b1, lp('SA', mul(MS, -1))]]},
                      {'id': 'pk', 'path': [[a0, 'pi:CA-O2'], [a1, {'lp': 'O2', 'dir': oA}], [b0, {'lp': 'O2', 'dir': oA}], [b1, 'pi:CA-O2']]}]
                     + [{'id': 'ol%d' % i, 'path': stops({'lp': 'O2', 'dir': {'tri': 'CA', 'side': sd}}, {'lp': 'O2', 'dir': around(Cb, tn)}, {'lp': 'O2', 'dir': {'tri': 'CA', 'side': sd}})} for i, (sd, tn) in enumerate(((1, 60), (-1, -60)))]
                     + [slp('SC', i, ('K1', 'CA')) for i in (0, 1)] + [slp('SA', i, ('L8', 'CA')) for i in (0, 1)],
        'say': [[0, '手臂把醯基帶到 E2。CoA 原本是 CoA–SH；它可能先交出 H⁺ 變成 S⁻，停在硫酯的碳上方。這個碳缺電子（藍色空位），等著被攻擊。'],
                [a0, 'CoA 的 S 用一對孤電子對接上這個碳，C＝O 的 π 電子被擠到 O 上。'],
                [a1, '四面體中間物：碳上同時接著兩個 S，O 帶負電。酶用兩個氫鍵扶住這個 O（沒有畫）。兩根 C–S 鍵差不多，哪一根斷都可以。'],
                [b0, '這次斷的是 C–S8。O 的電子回來做 C＝O，S8 帶著 C–S 鍵的兩個電子離開。'],
                [b1, '得到琥珀醯-CoA，第 4 步的產物。S8 帶著 −1，可能很快從旁邊接一個 H⁺，硫辛醯胺就有兩個 –SH；它再把電子交給 FAD，變回 S–S。', 'good']],
        'twoD': {'wide': True, 'height': 290, 'scale': 40, 'marks': {'SA': {'charge': [-10, -9], 'lp': [0, 13]}, 'O2': {'lp': [13, 2], 'charge': [-11, -8]}, 'SC': {'lp': [-12, -6], 'charge': [-12, 8]}}, 'stages': {'title': '平面圖：兩步（框起來的是目前走到哪）', 'mol': 'S', 'names': ['硫酯（在 S8 上）', '四面體中間物', '琥珀醯-CoA'], 'steps': ['CoA 接上', 'S8 離開'], 'join': '→'}},
        'energy': {'sketch': True, 'title': '自由能（示意）：硫酯換硫酯，高低差不多', 'g1': -2, 'humps': [[0.28, 24, 0.08], [0.4, 14, 0.1], [0.58, 14, 0.1], [0.7, 24, 0.08]], 'lo': -10, 'hi': 46, 'left': '醯基在 S8', 'right': '醯基在 CoA', 'endLab': '差不多', 'badge': '示意'}}
FOOT = ('圈裡的數字是估計電荷：形式電荷加上每根鍵的偏移（C–O、O–H 的 O 拿走約 0.3，C–N、N–H 的 N 拿走約 0.2，C=O 的 π 再偏約 0.2；C–C、C–H、C–S、S–S、S–H 當成不偏），共振的照份量平均（份量是估計的）。'
        '噻唑環的 N⁺ 在 3D 沒有 + 圈：它的 +1 有一部分分給 S 和 C2，剩下的被三根 C–N 鍵的偏移抵掉；2D 有 ⊕。'
        '照省略標準第 2 版：① 的硫辛醯胺畫出 S–S 環和手臂的第一個碳；②③ 只畫到離反應處兩步，其餘收成牌子。焦磷酸、受質另一端的 –COO⁻、CoA 的其餘部分也是牌子。牌子帶的電荷沒有算進去。硫酯裡 S 和 C=O 的共振很弱，沒有畫。'
        '① 兩個電子一起搬、一步接上 S8，是模型反應比較支持的說法（Pan、Jordan 1998；Nemeria 等 2021）。也有人主張先轉電子再轉醯基。Frank 等 2008 認為一次一個電子、經過自由基可能更好走，但說沒有直接證據；Nemeria 等 2014 測到的自由基來自和 O₂ 的副反應，量很少，他們認為主路不太可能是自由基。還沒有定論。'
        '給 S6 的 H⁺ 應該來自一個組胺酸，這個酵素裡是哪一個還沒確定，所以只寫「酵素的酸」，不標電荷。S8 從環的下面來是推測（上面被胺基嘧啶環擋住）。'
        '烯胺那一站，光譜上沒有看到亞胺形，推測胺基嘧啶環是胺基形再帶一個 H⁺（Nemeria 等 2009）；換過去的那一步沒有畫，所以 ① 的環還是亞胺形。'
        '② 收回 H⁺ 的是 N4′，這是推測（Frank 等 2008 說是 TPP 的胺基嘧啶環；M-CSA 寫的是組胺酸）。'
        '③ 照 Chakraborty 等 2018 對這個酵素 E2 的研究（圖 9）：速率決定步驟沒有 H⁺ 轉移，CoA 的 S⁻（或 SH）直接攻擊，Asp374、His375 只用氫鍵扶住 O，沒有畫；H⁺ 去了哪、最後從哪來，沒有定論。另一條路是 His375 先拿走 CoA–SH 的 H⁺。自由能都是示意。')
SRC = [('nemeria2021', 'Nemeria 等，Toward an understanding of the structural and mechanistic aspects of protein-protein interactions in 2-oxoacid dehydrogenase complexes，Life 11:407（2021）：S8、兩種機制的比較', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8146983'),
       ('pan1998', 'Pan、Jordan，Biochemistry 37:1357（1998）：兩電子的攻擊、H⁺ 給 S6', 'https://doi.org/10.1021/bi971835y'),
       ('yang1986', 'Yang、Frey，Biochemistry 25:8173（1986）：醯基在 S8 上', 'https://pubmed.ncbi.nlm.nih.gov/3101735/'),
       ('nemeria2014', 'Nemeria 等，J Biol Chem 289:29859（2014）：人的 E1o，烯胺和 O₂ 的副反應會產生少量自由基；作者認為主路不太可能是自由基', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4207997'),
       ('frank2008', 'Frank 等，J Am Chem Soc 130:1662（2008）：給 H⁺ 的是組胺酸，收回 H⁺ 的是 TPP 的胺基嘧啶環；也討論自由基的路', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7610923'),
       ('nemeria2009', 'Nemeria 等，FEBS J 276:2432（2009）：每一站的嘧啶環是哪一種形式', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2795322'),
       ('sheng2013', 'Sheng、Liu，Biochemistry 52:8079（2013）：丙酮酸脫氫酶的計算', 'https://pubmed.ncbi.nlm.nih.gov/24171427/'),
       ('e2o2018', 'Chakraborty 等，FEBS Open Bio 8:880（2018）：CoA 的 S⁻ 直接攻擊，Asp374、His375 扶住 O', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5986005'),
       ('mcsa106', 'M-CSA 106：丙酮酸脫氫酶（不同的寫法）', 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/106')]
form = {'standard': 3, 'lang': 'zh', 'title': '硫辛醯胺怎麼接走醯基，再交給 CoA', 'hint': '照 ①②③ 的順序看；拉下面的滑桿；按住拖曳可以旋轉', 'view': VIEW,
        'legend': ['牌子：鍵的末端畫波浪線，表示後面還接著沒畫出來的部分，名字寫在旁邊'], 'footer': FOOT, 'sources': [{'id': i, 'text': t, 'url': u} for i, t, u in SRC], 'tabs': [tab1, tab2, tab3]}
if __name__ == '__main__': save('2.4_lipoamide.json', form)
