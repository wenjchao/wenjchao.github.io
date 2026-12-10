# Writes forms/2.4_tpp.json: how TPP decarboxylates α-ketoglutarate (lesson 2, step 4; E1 of α-ketoglutarate dehydrogenase). Omission standard v2.
# Three tabs: ① N4′ of TPP's own ring takes the H⁺ of C2; ② C2 attacks the keto carbon, whose O takes that H⁺ from N4′; ③ CO₂ leaves, the pair goes into the ring.
# usage: python3 src/make_2_4_tpp.py, then ../草稿_v0.8.0/src/place_names.py (see 填表須知.md). The sources are in forms/2.4_tpp_記錄.md.
from tpp_parts import *
X, Y, Z = [1, 0, 0], [0, 1, 0], [0, 0, 1]
# ---------------- the substrate: where the keto carbon (CA) sits on C2 and how its three bonds point ----------------
# As in the two crystal structures of this stage: the C2–CA bond dips below the ring, away from the pyrimidine (here 16°; 2G25 16°, 6R2B 37°); the O stands
# 48° up from N3 (2G25 44°, 6R2B 77°), 2.5 Å from N4′ (2.5, 2.9 Å); COO⁻ points down, 5° off the ring's normal (6°, 14°); the chain lies by S. The carbon is S.
BEND, LEAN, TH = 16, 0.10, 35
AX = unit(add(rot(X, Y, BEND), [0, LEAN, 0]))                                  # C2 → CA
Y1 = unit(sub(Y, mul(AX, dot(Y, AX)))); E2 = cross(AX, Y1)
def az(deg): return add(mul(Y1, -math.cos(math.radians(deg))), mul(E2, math.sin(math.radians(deg))))
def sp3(deg): return unit(add(mul(AX, 0.3338), mul(az(deg), 0.9426)))
AZ = {'O2': TH, 'C1': TH - 120, 'C3': TH + 120}
BD = 12                                                                        # the free ketone's O leans away from C2 by this much: C2···C=O is 102°, not 90° (an attack comes in from behind the O)
def flat(deg): return rot(unit(az(deg)), unit(cross(az(TH), AX)), BD)
def kg(stage, tw=60, t3=180, t4=180, dist=3.0):
    """substrate positions. stage: 'ketone' (dist Å from C2, flat), 'adduct' (on C2, sp³), 'enamine' (flat, nearly in the ring's plane; the CO₂ part is placed by its own path)"""
    Q = {}
    if stage == 'ketone': Q['CA'] = mul(AX, dist); d = {k: flat(AZ[k]) for k in AZ}; L = (1.22, 1.54, 1.52)
    elif stage == 'adduct': Q['CA'] = mul(AX, 1.52); d = {k: sp3(AZ[k]) for k in AZ}; L = (1.43, 1.55, 1.53)
    else:
        e = ang(4); Q['CA'] = mul(e, 1.38); d = {'O2': rot(ang(-56), e, -10), 'C3': rot(ang(64), e, -10), 'C1': mul(Z, -1)}; L = (1.39, 1.55, 1.51)   # turned 10° about C2=CA, O up: more room beside the bridge's CH₂ (2YID is turned 37°)
    Q['O2'] = add(Q['CA'], mul(d['O2'], L[0])); Q['C1'] = add(Q['CA'], mul(d['C1'], L[1])); Q['C3'] = add(Q['CA'], mul(d['C3'], L[2]))
    base = P['C2'] if stage != 'ketone' else add(Q['CA'], mul(AX, -1)); up = base if stage != 'enamine' else Q['O2']
    Q['O1a'] = zs(Q['C1'], Q['CA'], 118, up, tw, 1.25); Q['O1b'] = zs(Q['C1'], Q['CA'], 118, up, tw + 180, 1.25)
    Q['C4s'] = zs(Q['C3'], Q['CA'], 112, base, t3, 1.53)
    Q['H3a'] = zs(Q['C3'], Q['CA'], 109, base, t3 + 120, 1.09); Q['H3b'] = zs(Q['C3'], Q['CA'], 109, base, t3 - 120, 1.09)
    Q['RC'] = zs(Q['C4s'], Q['C3'], 111, Q['CA'], t4, 1.52)
    Q['H4a'] = zs(Q['C4s'], Q['C3'], 109.5, Q['CA'], t4 + 120, 1.09); Q['H4b'] = zs(Q['C4s'], Q['C3'], 109.5, Q['CA'], t4 - 120, 1.09)
    return Q
PAR = {'CA': 'C2', 'O2': 'CA', 'C1': 'CA', 'C3': 'CA', 'O1a': 'C1', 'O1b': 'C1', 'C4s': 'C3', 'H3a': 'C3', 'H3b': 'C3', 'RC': 'C4s', 'H4a': 'C4s', 'H4b': 'C4s', 'HT': 'O2'}
def fromp(Q, k):
    par = Q.get(PAR[k], P.get(PAR[k])); v = sub(Q[k], par); return {'from': PAR[k], 'dir': r4(unit(v)), 'len': round(norm(v), 3)}
def move(k, Qa, Qb, t0, t1): return [[t0, fromp(Qa, k)], [t1, fromp(Qb, k)]]
EL = {'CA': 'C', 'O2': 'O', 'C1': 'C', 'O1a': 'O', 'O1b': 'O', 'C3': 'C', 'C4s': 'C', 'RC': 'R', 'H3a': 'H', 'H3b': 'H', 'H4a': 'H', 'H4b': 'H'}
# the turns of the carboxylate and the chain, and the form's view: found together by a search that keeps atoms apart in 3D and on screen (charges readable)
TW, VIEW = 106, {'yaw': 2.58, 'pitch': 0.74}
K0, K1, K2 = kg('ketone', TW, 190, 298), kg('adduct', TW, 175, 270), kg('enamine', TW, 111, 342)
# the H⁺: on C2, on N4′ (along its lone pair), on the substrate's O (tilted toward N4′)
HT_C2 = [1.08, 0, 0]; HT_N4 = add(P['N4p'], mul(D['lpN4'], 1.01))
def oh(Q):
    o, b = Q['O2'], unit(sub(Q['CA'], Q['O2'])); w = sub(P['N4p'], o); w = unit(sub(w, mul(b, dot(w, b))))
    return add(o, mul(add(mul(b, math.cos(math.radians(107))), mul(w, math.sin(math.radians(107)))), 0.97))
def oh_adduct(Q): return zs(Q['O2'], Q['CA'], 104, P['C2'], -14, 0.97)             # points at N4′ (O–H···N4′ about 160°), and within 32° of the C=O π cloud it is made from and turns back into
K1['HT'] = oh_adduct(K1); K2['HT'] = oh(K2)

# ---------------- rows ----------------
XK = {}                                                                         # 2D of the substrate on C2 (end of ②, start of ③)
def f(a, r, c): return [round(c[0] + r * math.cos(math.radians(a)), 3), round(c[1] + r * math.sin(math.radians(a)), 3)]
XK['CA'] = f(72, 1, XY['C2']); XK['O2'] = f(-18, 1, XK['CA']); XK['C1'] = f(72, 1, XK['CA']); XK['C3'] = f(162, 1, XK['CA'])
XK['O1a'] = f(12, 1, XK['C1']); XK['O1b'] = f(132, 1, XK['C1']); XK['C4s'] = f(222, 1, XK['C3']); XK['RC'] = f(162, 1, XK['C4s'])
XK['C4s'] = f(190, 1, XK['C3']); XK['RC'] = f(140, 1, XK['C4s'])
XS = {}                                                                         # 2D of the free ketone (start of ②)
c0 = f(72, 2.0, XY['C2']); XS['CA'] = c0; XS['O2'] = f(-40, 1, c0); XS['C1'] = f(80, 1, c0); XS['C3'] = f(200, 1, c0)
XS['O1a'] = f(20, 1, XS['C1']); XS['O1b'] = f(140, 1, XS['C1']); XS['C4s'] = f(190, 1, XS['C3']); XS['RC'] = f(140, 1, XS['C4s'])
XE = dict(XK); XE['CA'] = XK['CA']; XE['O2'] = f(12, 1, XK['CA']); XE['C3'] = f(132, 1, XK['CA']); XE['C4s'] = f(190, 1, XE['C3']); XE['RC'] = f(140, 1, XE['C4s'])   # 2D of the enamine
HT2 = {'C2': f(72, 0.8, XY['C2']), 'N4': f(190, 0.75, XY['N4p']), 'O': f(40, 0.75, XK['O2'])}
def lp_s1():
    b = unit(add(unit(sub(P['C2'], P['S1'])), unit(sub(P['C5'], P['S1'])))); return {'at': lp('S1', mul(b, -1))}
COMMON = [LP_N3P, lp_s1()]
A_T = dict(PYR_NAMES, C2={'name': {'text': 'C2', 'at': [0, 30]}}, N4p={'name': {'text': 'N4′', 'at': [0, -30]}}, N3={'name': {'text': 'N⁺', 'at': [0, 30]}}, S1=BLANK, N1p={'name': {'text': 'N1′', 'at': [0, 30]}})
HTROW = {'id': 'HT', 'el': 'H', 'mol': 'T'}
# ---------------- ① ----------------
t0, t1 = 0.1, 0.8
tab1 = {'label': '① C2 去質子', 'type': '酸鹼', 'equation': 'TPP（亞胺形）→ TPP（C2 帶一對電子，H⁺ 在 N4′ 上）', 'charge': 1,
        'mols': [{'id': 'T', 'role': '輔酶', 'name': 'TPP', 'nameX': 1.2}],
        'controls': [{'id': 'p', 'kind': '反應', 'label': 'H⁺ 搬家', 'stages': [[0, '還沒動'], [t0, 'H⁺ 搬家'], [t1, '完成']]}],
        'atoms': atoms_tpp(**dict(A_T, C2={'name': {'text': '噻唑環的 C2', 'at': [0, 30]}})) + [dict(HTROW, pos=[[t0, {'from': 'C2', 'dir': [1, 0, 0], 'len': 1.08}], [t1, {'from': 'N4p', 'dir': r4(D['lpN4']), 'len': 1.01}]], xy=[[t0, HT2['C2']], [t1, HT2['N4']]])],
        'bonds': BONDS_TPP, 'pi': [PI_THZ, PI_PYR],
        'electrons': [{'id': 'n4', 'path': [[t0, lp('N4p', D['lpN4'])], [t1, 'bond:N4p-HT']]}, {'id': 'ch', 'path': [[t0, 'bond:C2-HT'], [t1, lp('C2', X)]]}]
                     + thz_rows((t0, TA0, TS0), (t1, YA0, YS0)) + pyr_rows((t0, PYR_I), (t1, PYR_H)) + COMMON,
        'resonance': [T_FORMS, Y_FORMS, P_FORMS, Q_FORMS], 'say': [
            [0, 'TPP 有兩個環。下面的噻唑鎓環帶 +1，C2 夾在 N⁺ 和 S 中間。上面的嘧啶環折過來，N4′ 停在 C2–H 旁邊。課本的 TPP，N4′ 是 –NH₂；酶的 Glu（沒有畫）先幫它變成 ＝NH（亞胺形），它才空得出一對孤電子對來拿 H⁺。'],
            [t0, 'N4′ 的孤電子對拿走 C2 的 H⁺，C–H 鍵的兩個電子留給 C2。當鹼的就是 TPP 自己的 N4′，不是外面來的分子。'],
            [t1, 'C2 帶著一對電子，可以去攻擊別人了。帶 +1 的環拉住這對電子，它才待得住。N4′ 接了 H⁺，變回 –NH₂；這個 H⁺ 下一步還要用。', 'good']],
        'notes': [{'atom': 'HT', 'text': 'H⁺（沒帶電子）', 't': [0.2, 0.7], 'at': [0, 34]}],
        'twoD': {'wide': True, 'height': 270, 'scale': 40, 'marks': {'C2': {'lp': [4, -13], 'charge': [-12, -9]}, 'N4p': {'lp': [-15, 2]}}},
        'energy': {'sketch': True, 'title': '自由能（示意）：略上坡', 'g1': 10, 'humps': [[0.5, 22, 0.16]], 'lo': -8, 'hi': 48, 'left': 'C2–H', 'right': 'C2 帶電子對', 'endLab': '略高', 'badge': '略上坡（示意）'}}
# ---------------- ② ----------------
def sub_rows(pos, xy, names):
    rows = []
    for k in EL:
        row = {'id': k, 'el': EL[k], 'mol': 'S', 'pos': pos[k]}
        if k in xy: row['xy'] = xy[k]
        if k == 'RC': row.update(label='COO⁻', label2D='COO⁻', anchor2D='end')
        if k in names: row['name'] = {'text': names[k], 'at': [0, 30]}
        if k in ('CA', 'C1'): row['site'] = True
        if k == 'CA': row['ring'] = True                                              # the yellow ring marks the keto carbon (its name is left empty: there is no room for words beside it)
        if k in ('C3', 'C4s', 'C1', 'O1a', 'O1b', 'O2'): row['hyb'] = False
        rows.append(row)
    return rows
COO = [{'id': 'c1x', 'at': {'CX': 'pi:C1-O1a', 'CY': 'p:O1a'}}, {'id': 'c1y', 'at': {'CX': 'p:O1b', 'CY': 'pi:C1-O1b'}}] + [{'at': {'lp': o, 'dir': {'tri': 'C1', 'side': sd}}} for o in ('O1a', 'O1b') for sd in (1, -1)]
R_COO = {'id': 'coo', 'label': '羧酸根', 'forms': ['CX', 'CY'], 'weights': {'CX': 0.5, 'CY': 0.5}}
BONDS_S = [['CA', 'O2'], ['CA', 'C3'], ['C3', 'C4s'], ['C4s', 'RC'], ['C1', 'O1a'], ['C1', 'O1b'], ['C3', 'H3a'], ['C3', 'H3b'], ['C4s', 'H4a'], ['C4s', 'H4b']]
pos2 = {k: move(k, K0, K1, t0, t1) for k in EL}
xy2 = {k: [[t0, XS[k]], [t1, XK[k]]] for k in XK}
def o_lps(Q, flat):
    """the two lone pairs of the substrate's O: flat (C=O) or tetrahedral (C–O–H)"""
    if flat: return [{'tri': 'CA', 'side': 1}, {'tri': 'CA', 'side': -1}]
    o = Q['O2']; b, h = unit(sub(Q['CA'], o)), unit(sub(Q['HT'], o)); m = unit(mul(add(b, h), -1)); n = unit(cross(b, h))
    return [r4(unit(add(mul(m, 0.58), mul(n, s * 0.81)))) for s in (1, -1)]
L1 = o_lps(K1, False); L2 = o_lps(K2, False)
A_T3 = dict(A_T, N3={'name': {'text': [[0, 'N⁺'], [0.5, 'N']], 'at': [0, 30]}}, N4p={}, N1p=BLANK)
tab2 = {'label': '② 攻擊酮基碳', 'type': '加成', 'equation': 'TPP（C2 帶一對電子）＋ α-酮戊二酸 → TPP 和受質接在一起', 'charge': 0,
        'mols': [{'id': 'S', 'role': '受質', 'name': [[0, 'α-酮戊二酸'], [0.6, '接上的受質']], 'nameX': -0.9}, {'id': 'T', 'role': '輔酶', 'name': 'TPP', 'nameX': 2.4}],
        'controls': [{'id': 'p', 'kind': '反應', 'label': '接上去', 'stages': [[0, '還沒接'], [t0, 'C–C 形成'], [t1, '接好了']]}],
        'atoms': atoms_tpp(**A_T) + [dict(HTROW, pos=[[t0, {'from': 'N4p', 'dir': r4(D['lpN4']), 'len': 1.01}], [t1, fromp(K1, 'HT')]], xy=[[t0, HT2['N4']], [t1, HT2['O']]])] + sub_rows(pos2, xy2, {'CA': '', 'O2': '酮基的 O'}),
        'bonds': BONDS_TPP + BONDS_S + [['CA', 'C1']], 'pi': [PI_THZ, PI_PYR, {'id': 'co', 'atoms': ['CA', 'O2']}, {'id': 'coo', 'atoms': ['O1a', 'C1', 'O1b']}],
        'electrons': [{'id': 'c2', 'path': [[t0, lp('C2', X)], [t1, 'bond:C2-CA']]}, {'id': 'pk', 'path': [[t0, 'pi:CA-O2'], [t1, 'bond:O2-HT']]}, {'id': 'nh', 'path': [[t0, 'bond:N4p-HT'], [t1, lp('N4p', D['lpN4'])]]}]
                     + [{'id': 'ol%d' % i, 'path': [[t0, {'lp': 'O2', 'dir': {'tri': 'CA', 'side': sd}}], [t1, {'lp': 'O2', 'dir': L1[i]}]]} for i, sd in enumerate((1, -1))]
                     + thz_rows((t0, YA0, YS0), (t1, TA0, TS0)) + pyr_rows((t0, PYR_H), (t1, PYR_I)) + COO + COMMON,
        'resonance': [Y_FORMS, T_FORMS, Q_FORMS, P_FORMS, R_COO], 'say': [
            [0, 'C2 的電子對指著 α-酮戊二酸的酮基碳（黃圈），那裡缺電子（藍色空位）。N4′ 上的 H⁺ 在酮基的 O 旁邊等著。再看要丟掉的 –COO⁻：之後要斷的那根 C–C 鍵，現在躺在 C=O 的平面裡，和 π 雲垂直，電子流不過去（0.9），還脫不了羧。'],
            [t0, 'C2 的電子對接上酮基碳，形成新的 C–C 鍵。C=O 的 π 電子被擠到 O 那邊，接走 N4′ 的 H⁺。N4′ 把那對電子收回來。'],
            [t1, '–COO⁻ 沒有轉，換的是隔壁的 π 雲。酮基碳變成 sp³，隔壁換成噻唑環的 C2＝N⁺，方向對了。–COO⁻ 接在 sp³ 碳上、隔壁是 C=N⁺：這就是 0.9 的 β-酮酸，只是 C=O 換成了 C=N⁺。', 'good']],
        'notes': [{'atom': 'HT', 'text': 'H⁺（沒帶電子）', 't': [0.2, 0.7], 'at': [0, 34]}],
        'twoD': {'wide': True, 'height': 340, 'scale': 40, 'marks': {'C2': {'lp': [4, -13], 'charge': [-12, -9]}, 'O2': {'lp': [11, 8]}}},
        'energy': {'sketch': True, 'title': '自由能（示意）', 'g1': -8, 'humps': [[0.5, 24, 0.16]], 'lo': -20, 'hi': 40, 'left': '分開的兩個分子', 'right': '接在一起', 'endLab': '略低', 'badge': '示意'}}
# ---------------- ③ ----------------
s0, s1 = 0.1, 0.55
pos3 = {k: move(k, K1, K2, s0, s1) for k in EL}
d1 = fromp(K1, 'C1'); away = cross(d1['dir'], ang(118))                                  # CO₂ leaves along the bond that breaks, then swings out from under the ring so that it can be seen
pos3['C1'] = [[s0, d1]] + [[t, {'from': 'CA', 'dir': r4(rot(d1['dir'], away, w)), 'len': L}] for t, w, L in ((s1, 8, 2.9), (1, 35, 3.7))]
wa = dih(K1['O1a'], K1['C1'], K1['CA'], P['C2'])
for k, ph in (('O1a', wa), ('O1b', wa + 180)): pos3[k] = {'from': 'C1', 'zm': ['CA', [[s0, 118], [s1, 90]], 'C2', round(ph, 2)], 'len': [[s0, 1.25], [s1, 1.18]]}
off = lambda v, d: [round(v[0] + d[0], 3), round(v[1] + d[1], 3)]
xy3 = {k: [[s0, XK[k]], [s1, XE[k]]] for k in XK}
for k in ('C1',): xy3[k] = [[s0, XK[k]], [s1, off(XK['C1'], (0.5, 0.75))]]
c1e = xy3['C1'][1][1]
xy3['O1a'] = [[s0, XK['O1a']], [s1, off(c1e, (1, 0))]]; xy3['O1b'] = [[s0, XK['O1b']], [s1, off(c1e, (-1, 0))]]
NAMES3 = {'CA': '', 'O2': 'OH', 'C1': [[0, '羧基碳'], [0.5, 'CO₂']], 'O1a': '', 'O1b': ''}
CO2E = [{'id': 'c1x', 'at': {'CX': 'pi:C1-O1a@a', 'CY': 'p:O1a@a'}}, {'id': 'c1y', 'at': {'CX': 'p:O1b@a', 'CY': 'pi:C1-O1b@a'}},
        {'id': 'q1', 'path': [[s0, {'lp': 'O1a', 'dir': {'tri': 'C1', 'nearer': ['CA', 'C1']}}], [s1, {'CX': 'p:O1a@b', 'CY': 'pi:C1-O1a@b'}]], 'arrow': {'show': False}},
        {'id': 'q2', 'path': [[s0, {'lp': 'O1b', 'dir': {'tri': 'C1', 'nearer': ['CA', 'C1']}}], [s1, {'CX': 'pi:C1-O1b@b', 'CY': 'p:O1b@b'}]]},
        {'id': 'r1', 'path': [[s0, {'lp': 'O1a', 'dir': {'tri': 'C1', 'farther': ['CA', 'C1']}}], [s1, {'lp': 'O1a', 'dir': {'along': ['C1', 'O1a']}}]], 'settle': 0, 'arrow': {'show': False}},
        {'id': 'r2', 'path': [[s0, {'lp': 'O1b', 'dir': {'tri': 'C1', 'farther': ['CA', 'C1']}}], [s1, {'lp': 'O1b', 'dir': {'along': ['C1', 'O1b']}}]], 'settle': 0, 'arrow': {'show': False}}]
E_FORMS = {'id': 'ena', 'label': '烯胺', 'forms': ['EA', 'EB', 'EC'], 'weights': {'EA': 0.6, 'EB': 0.25, 'EC': 0.15}, 'title': '烯胺（Breslow 中間物）的共振畫法',
           'say': {'EA': '主要的畫法：C2＝C 雙鍵，N 上有一對電子，沒有誰帶電。', 'EB': 'N 的電子對推回 C2＝N⁺，C2＝C 的 π 電子退到外面那個碳上：它帶 −1。這張說明它為什麼會去攻擊別人。', 'EC': '換 S 的電子對推回來（C2＝S⁺），外面那個碳一樣帶 −1。'}}
tab3 = {'label': '③ 脫羧', 'type': '消去', 'equation': 'TPP＋受質 → 烯胺（Breslow 中間物）＋ CO₂', 'charge': 0,
        'mols': [{'id': 'S', 'role': '受質', 'name': [[0, '接上的受質'], [0.5, '留下的部分＋CO₂']], 'nameX': -0.9}, {'id': 'T', 'role': '輔酶', 'name': 'TPP', 'nameX': 2.4}],
        'controls': [{'id': 'p', 'kind': '反應', 'label': 'CO₂ 離開', 'stages': [[0, '還沒斷'], [s0, 'C–C 斷開'], [s1, 'CO₂ 離開'], [1, '烯胺']]}],
        'atoms': atoms_tpp(**A_T3) + [dict(HTROW, mol='S', pos=move('HT', K1, K2, s0, s1), xy=[[s0, HT2['O']], [s1, f(40, 0.75, XE['O2'])]])] + [dict(r, hyb=False) for r in sub_rows(pos3, xy3, NAMES3)],
        'bonds': BONDS_TPP + BONDS_S + [['C2', 'CA'], ['O2', 'HT']], 'pi': [PI_THZ_CA, PI_PYR, {'id': 'a', 'atoms': ['O1a', 'C1', 'O1b']}, {'id': 'b', 'atoms': ['O1a', 'C1', 'O1b']}],
        'electrons': [{'id': 'cc', 'path': [[s0, 'bond:CA-C1'], [s1, {'EA': 'pi:CA-C2', 'EB': 'p:CA', 'EC': 'p:CA'}]]},
                      {'id': 'ta', 'path': [[s0, TA0], [s1, {'EA': 'p:N3', 'EB': 'pi:C2-N3', 'EC': 'p:N3'}]]}, {'id': 'ts', 'path': [[s0, TS0], [s1, {'EA': 'p:S1', 'EB': 'p:S1', 'EC': 'pi:C2-S1'}]]}, {'id': 'tc', 'at': 'pi:C4-C5'}]
                     + CO2E + [{'id': 'ol%d' % i, 'path': [[s0, {'lp': 'O2', 'dir': L1[i]}], [s1, {'lp': 'O2', 'dir': L2[i]}]]} for i in (0, 1)] + pyr_rows(PYR_I) + [{'id': 'n4', 'at': lp('N4p', D['lpN4'])}] + COMMON,
        'resonance': [T_FORMS, E_FORMS, P_FORMS, R_COO], 'stereo': [{'atom': 'CA', 'cip': 'S', 't': 0, 'wedge': {'CA-C1': '後'}, 'text': ''}], 'say': [
            [0, '現在和 0.9 的 β-酮酸一樣了：–COO⁻ 接在 sp³ 碳上，隔壁是 C2＝N⁺ 的 π 雲。要斷的 C–C 鍵立在環的下方，和這片 π 雲同方向，電子流得過去。'],
            [s0, '羧基一個 O 的電子推進來，補成 CO₂。C–C 鍵的兩個電子留給酮基碳（黃圈），流進噻唑環；C2＝N⁺ 的 π 電子被擠到 N 上。'],
            [s1, 'CO₂ 離開。酮基碳變平（sp³ → sp²），和噻唑環連成一條 π 雲。N 收下一對電子，不再帶 +1：它就是「電子槽」。'],
            [0.9, '得到烯胺，也叫 Breslow 中間物。酮基碳原本缺電子，現在分到一點負電，換它會去攻擊別人。下一步，它攻擊硫辛醯胺。', 'good']],
        'twoD': {'wide': True, 'height': 340, 'scale': 40, 'marks': {'O2': {'lp': [4, 12]}, 'O1a': {'lp': [12, 6]}, 'O1b': {'lp': [-12, 4]}}},
        'energy': {'sketch': True, 'title': '自由能（示意）：整個脫羧最高的山在這裡', 'g1': 8, 'humps': [[0.45, 42, 0.16]], 'lo': -8, 'hi': 62, 'left': '接在一起', 'right': '烯胺＋CO₂', 'endLab': '略高', 'badge': '示意'}}
FOOT = ('圈裡的數字是估計電荷：形式電荷加上每根鍵的偏移（C–O、O–H 的 O 拿走約 0.3，C–N、N–H 的 N 拿走約 0.2，C=O 的 π 再偏約 0.2；C–C、C–H、C–S 當成不偏），共振的照份量平均（份量是估計的）。'
        '噻唑環的 N⁺ 在 3D 沒有 + 圈：它的 +1 有一部分分給 S 和 C2，剩下的被三根 C–N 鍵的偏移抵掉；2D 有 ⊕。'
        '照省略標準第 2 版：TPP 的噻唑環、胺基嘧啶環整個畫出，焦磷酸收成牌子；受質另一端的 –COO⁻ 離反應處三步，也收成牌子。牌子帶的電荷沒有算進去。Mg²⁺ 只抓著焦磷酸，不畫。噻唑環 S 的角真實約 91°，畫成約 98°。'
        '誰搬 H⁺：「N4′ 從 C2 拿走，再交給受質的 O」根據丙酮酸脫氫酶等同類酵素的光譜和計算；M-CSA 寫的是 Glu 拿走、His 交出。幫 N4′ 變成亞胺形的 Glu（大腸桿菌的 Glu580），在 ① 有沒有再接走 H⁺，文獻說法不一（Frank 等 2008 說 H⁺ 最後傳到 Glu）；這裡當成沒有，所以不畫。'
        '③ 的烯胺那一站，光譜上沒有看到亞胺形，推測是胺基形再帶一個 H⁺（Nemeria 等 2009）；換過去的那一步沒有畫，所以畫面上還是亞胺形。'
        '接上去的形狀（–COO⁻ 在下、OH 靠 N4′）照 PDB 6R2B、2G25 兩個結構。自由能都是示意。')
SRC = [('nemeria2007', 'Nemeria 等，The 1′,4′-iminopyrimidine tautomer of thiamin diphosphate is poised for catalysis，PNAS 104:78（2007）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1765481'),
       ('nemeria2009', 'Nemeria 等，Reaction mechanisms of thiamin diphosphate enzymes: defining states of ionization and tautomerization，FEBS J 276:2432（2009）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2795322'),
       ('balakrishnan2012', 'Balakrishnan 等，Bifunctionality of the thiamin diphosphate cofactor，J Am Chem Soc 134:3873（2012）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3295232'),
       ('sheng2013', 'Sheng、Liu，Theoretical study of the catalytic mechanism of E1 subunit of pyruvate dehydrogenase multienzyme complex，Biochemistry 52:8079（2013）', 'https://pubmed.ncbi.nlm.nih.gov/24171427/'),
       ('frank2008', 'Frank 等，Off-pathway, oxygen-dependent thiamine radical in the Krebs cycle，J Am Chem Soc 130:1662（2008）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7610923'),
       ('6r2b', 'Wagner 等，J Struct Biol 208:182（2019）：E1o，TPP 上接著 α-酮戊二酸的類似物', 'https://www.rcsb.org/structure/6R2B'),
       ('2g25', 'Arjunan 等，J Biol Chem 281:15296（2006）：丙酮酸脫氫酶 E1，TPP 上接著丙酮酸的類似物', 'https://www.rcsb.org/structure/2G25'),
       ('2yid', 'PDB 2YID：E1o，TPP 上接著烯胺', 'https://www.rcsb.org/structure/2YID'),
       ('frank2007', 'Frank 等，Crystal structure of the E1 component of the E. coli 2-oxoglutarate dehydrogenase complex，J Mol Biol（2007）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7611002'),
       ('mcsa106', 'M-CSA 106：丙酮酸脫氫酶（不同的寫法）', 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/106')]
form = {'standard': 3, 'lang': 'zh', 'title': 'TPP 怎麼幫 α-酮戊二酸丟掉 CO₂', 'hint': '照 ①②③ 的順序看；拉下面的滑桿；按住拖曳可以旋轉', 'view': VIEW,
        'legend': ['牌子：鍵的末端畫波浪線，表示後面還接著沒畫出來的部分，名字寫在旁邊'], 'footer': FOOT, 'sources': [{'id': i, 'text': t, 'url': u} for i, t, u in SRC], 'tabs': [tab1, tab2, tab3]}
if __name__ == '__main__': save('2.4_tpp.json', form)
