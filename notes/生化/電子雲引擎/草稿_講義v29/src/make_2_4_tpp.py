# Writes forms/2.4_tpp.json: how TPP decarboxylates α-ketoglutarate (lesson 2, step 4; E1 of α-ketoglutarate dehydrogenase). Omission standard v2.
# Three tabs: ① N4′ of TPP's own ring takes the H⁺ of C2; ② C2 attacks the keto carbon, whose O takes that H⁺ from N4′; ③ CO₂ leaves, the pair goes into the ring.
# usage: python3 src/make_2_4_tpp.py, then ../草稿_v0.8.0/src/place_names.py (see 填表須知.md). The sources are in forms/2.4_tpp_記錄.md.
from tpp_parts import *
X, Y, Z = [1, 0, 0], [0, 1, 0], [0, 0, 1]
# ---------------- the substrate: where the keto carbon (CA) sits on C2 and how its three bonds point ----------------
BEND = 10                                # degrees: in the crystal structures the C2–CA bond dips below the ring's plane, away from the pyrimidine
AX = unit(add(rot(X, Y, BEND), [0, 0.07, 0]))      # C2 → CA (dips toward −z, and 4° toward S)
Y1 = unit(sub(Y, mul(AX, dot(Y, AX)))); E2 = cross(AX, Y1)
TH = 12                                  # the O sits this far above the ring's plane, on N3's side (next to N4′); COO⁻ 120° further down, the chain 120° further round
def az(deg): return add(mul(Y1, -math.cos(math.radians(deg))), mul(E2, math.sin(math.radians(deg))))
def sp3(deg): return unit(add(mul(AX, 0.3338), mul(az(deg), 0.9426)))
AZ = {'O2': TH, 'C1': TH - 120, 'C3': TH + 120}
def kg(stage, tw=60, t3=180, t4=180):
    """substrate positions. stage: 'ketone' (2.9 Å from C2, flat), 'adduct' (on C2, sp³), 'enamine' (flat, in the ring's plane; the CO₂ part is placed by its own path)"""
    Q = {}
    if stage == 'ketone': Q['CA'] = mul(AX, 2.9); d = {k: unit(az(AZ[k])) for k in AZ}; L = (1.22, 1.54, 1.52)
    elif stage == 'adduct': Q['CA'] = mul(AX, 1.52); d = {k: sp3(AZ[k]) for k in AZ}; L = (1.43, 1.55, 1.53)
    else:
        Q['CA'] = mul(X, 1.38); d = {'O2': ang(-60), 'C3': ang(60), 'C1': mul(Z, -1)}; L = (1.39, 1.55, 1.51)
    Q['O2'] = add(Q['CA'], mul(d['O2'], L[0])); Q['C1'] = add(Q['CA'], mul(d['C1'], L[1])); Q['C3'] = add(Q['CA'], mul(d['C3'], L[2]))
    ref = {'ketone': add(Q['CA'], AX), 'adduct': P['C2'], 'enamine': Q['O2']}[stage]
    up = add(Q['CA'], mul(AX, -1)) if stage == 'ketone' else (P['C2'] if stage == 'adduct' else Q['O2'])
    Q['O1a'] = zs(Q['C1'], Q['CA'], 118, up, tw, 1.25); Q['O1b'] = zs(Q['C1'], Q['CA'], 118, up, tw + 180, 1.25)
    base = P['C2'] if stage != 'ketone' else add(Q['CA'], mul(AX, -1))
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
TW, T3, T4 = 10, 175, 270                 # picked so that, from the form's own angle, nothing lands on anything else and no two atoms touch
K0, K1, K2 = kg('ketone', TW, T3, T4), kg('adduct', TW, T3, T4), kg('enamine', TW, T3, T4)
# the H⁺: on C2, on N4′ (along its lone pair), on the substrate's O (tilted toward N4′)
HT_C2 = [1.08, 0, 0]; HT_N4 = add(P['N4p'], mul(D['lpN4'], 1.01))
def oh(Q):
    o, b = Q['O2'], unit(sub(Q['CA'], Q['O2'])); w = sub(P['N4p'], o); w = unit(sub(w, mul(b, dot(w, b))))
    return add(o, mul(add(mul(b, math.cos(math.radians(107))), mul(w, math.sin(math.radians(107)))), 0.97))
HT_O1 = oh(K1); K1['HT'] = HT_O1; K2['HT'] = oh(K2)

# ---------------- rows ----------------
NAMES = {'CA': '酮基碳', 'O2': '酮基的 O', 'C1': '羧基碳'}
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
LP_S = [{'at': {'lp': 'S1', 'dir': {'tri': 'C2', 'side': 1}}}]
def lp_s1():
    b = unit(add(unit(sub(P['C2'], P['S1'])), unit(sub(P['C5'], P['S1'])))); return {'at': lp('S1', mul(b, -1))}
THZ = [{'id': 'ta', 'at': TA0}, {'id': 'ts', 'at': TS0}, {'id': 'tc', 'at': 'pi:C4-C5'}]
COMMON = [LP_N3P, lp_s1()]
A_T = {'C2': {'name': {'text': 'C2', 'at': [0, 30]}}, 'N4p': {'name': {'text': 'N4′', 'at': [0, -30]}}, 'N3': {'name': {'text': 'N⁺', 'at': [0, 30]}}}
HTROW = {'id': 'HT', 'el': 'H', 'mol': 'T'}
# ---------------- ① ----------------
t0, t1 = 0.1, 0.8
tab1 = {'label': '① C2 去質子', 'type': '酸鹼', 'equation': 'TPP（亞胺形）→ TPP（C2 帶一對電子，H⁺ 在 N4′ 上）', 'charge': 1,
        'mols': [{'id': 'T', 'role': '輔酶', 'name': 'TPP', 'nameX': 1.2}],
        'controls': [{'id': 'p', 'kind': '反應', 'label': 'H⁺ 搬家', 'stages': [[0, '還沒動'], [t0, 'H⁺ 搬家'], [t1, '完成']]}],
        'atoms': atoms_tpp(**A_T) + [dict(HTROW, pos=[[t0, {'from': 'C2', 'dir': [1, 0, 0], 'len': 1.08}], [t1, {'from': 'N4p', 'dir': r4(D['lpN4']), 'len': 1.01}]], xy=[[t0, HT2['C2']], [t1, HT2['N4']]])],
        'bonds': BONDS_TPP, 'pi': [PI_THZ, PI_PYR],
        'electrons': [{'id': 'n4', 'path': [[t0, lp('N4p', D['lpN4'])], [t1, 'bond:N4p-HT']]}, {'id': 'ch', 'path': [[t0, 'bond:C2-HT'], [t1, lp('C2', X)]]}]
                     + THZ + E_PYR + COMMON,
        'resonance': [T_FORMS, P_FORMS], 'say': [
            [0, 'TPP 有兩個環。下面的噻唑鎓環帶 +1，C2 夾在 N⁺ 和 S 中間。上面的胺基嘧啶環折過來，N4′ 的孤電子對伸到 C2–H 旁邊。'],
            [t0, 'N4′ 的孤電子對拿走 C2 的 H⁺，C–H 鍵的兩個電子留給 C2。當鹼的就是 TPP 自己的 N4′，不是外面來的分子。'],
            [t1, 'C2 帶著一對電子，可以去攻擊別人了。帶 +1 的環拉住這對電子，它才待得住。H⁺ 停在 N4′ 上，下一步還要用。', 'good']],
        'notes': [{'atom': 'HT', 'text': 'H⁺（沒帶電子）', 't': [0.2, 0.7], 'at': [0, 34]}],
        'twoD': {'wide': True, 'height': 270, 'scale': 40, 'marks': {}},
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
A_T3 = dict(A_T, N3={'name': {'text': [[0, 'N⁺'], [0.5, 'N']], 'at': [0, 30]}}, S1={'name': {'text': 'S', 'at': [0, 30]}}, N4p={})
tab2 = {'label': '② 攻擊酮基碳', 'type': '加成', 'equation': 'TPP（C2 帶一對電子）＋ α-酮戊二酸 → TPP 和受質接在一起', 'charge': 0,
        'mols': [{'id': 'S', 'role': '受質', 'name': [[0, 'α-酮戊二酸'], [0.6, '接上的受質']], 'nameX': -0.9}, {'id': 'T', 'role': '輔酶', 'name': 'TPP', 'nameX': 2.4}],
        'controls': [{'id': 'p', 'kind': '反應', 'label': '接上去', 'stages': [[0, '還沒接'], [t0, 'C–C 形成'], [t1, '接好了']]}],
        'atoms': atoms_tpp(**A_T) + [dict(HTROW, pos=[[t0, {'from': 'N4p', 'dir': r4(D['lpN4']), 'len': 1.01}], [t1, fromp(K1, 'HT')]], xy=[[t0, HT2['N4']], [t1, HT2['O']]])] + sub_rows(pos2, xy2, {k: NAMES[k] for k in ('CA', 'O2')}),
        'bonds': BONDS_TPP + BONDS_S + [['CA', 'C1']], 'pi': [PI_THZ, PI_PYR, {'id': 'co', 'atoms': ['CA', 'O2']}, {'id': 'coo', 'atoms': ['O1a', 'C1', 'O1b']}],
        'electrons': [{'id': 'c2', 'path': [[t0, lp('C2', X)], [t1, 'bond:C2-CA']]}, {'id': 'pk', 'path': [[t0, 'pi:CA-O2'], [t1, 'bond:O2-HT']]}, {'id': 'nh', 'path': [[t0, 'bond:N4p-HT'], [t1, lp('N4p', D['lpN4'])]]}]
                     + [{'id': 'ol%d' % i, 'path': [[t0, {'lp': 'O2', 'dir': {'tri': 'CA', 'side': sd}}], [t1, {'lp': 'O2', 'dir': L1[i]}]]} for i, sd in enumerate((1, -1))]
                     + THZ + E_PYR + COO + COMMON,
        'resonance': [T_FORMS, P_FORMS, R_COO], 'stereo': [{'atom': 'CA', 'cip': 'S', 't': 1, 'wedge': {'CA-C2': '後'}, 'text': ''}], 'say': [
            [0, 'C2 的電子對指著 α-酮戊二酸的酮基碳，那裡缺電子（藍色空位）。N4′ 上的 H⁺ 在酮基的 O 旁邊等著。–COO⁻ 那根鍵現在和 C=O 躺在同一個平面，所以還脫不了羧（第 0 課 0.9）。'],
            [t0, 'C2 的電子對接上酮基碳，形成新的 C–C 鍵。C=O 的 π 電子被擠到 O 那邊，接走 N4′ 的 H⁺。N4′ 把那對電子收回來。'],
            [t1, '酮基碳變成四面體（sp³）。看 –COO⁻：它現在立在噻唑環的下方，和環的平面接近垂直。下一步靠的就是這個方向。', 'good']],
        'notes': [{'atom': 'HT', 'text': 'H⁺（沒帶電子）', 't': [0.2, 0.7], 'at': [0, 34]}],
        'twoD': {'wide': True, 'height': 340, 'scale': 40, 'marks': {}},
        'energy': {'sketch': True, 'title': '自由能（示意）', 'g1': -8, 'humps': [[0.5, 24, 0.16]], 'lo': -20, 'hi': 40, 'left': '分開的兩個分子', 'right': '接在一起', 'endLab': '略低', 'badge': '示意'}}
# ---------------- ③ ----------------
s0, s1 = 0.1, 0.55
pos3 = {k: move(k, K1, K2, s0, s1) for k in EL}
d1 = fromp(K1, 'C1'); pos3['C1'] = {'from': 'CA', 'dir': d1['dir'], 'len': [[s0, d1['len']], [s1, 2.5], [1, 3.2]]}
wa = dih(K1['O1a'], K1['C1'], K1['CA'], P['C2'])
for k, ph in (('O1a', wa), ('O1b', wa + 180)): pos3[k] = {'from': 'C1', 'zm': ['CA', [[s0, 118], [s1, 90]], 'C2', round(ph, 2)], 'len': [[s0, 1.25], [s1, 1.18]]}
off = lambda v, d: [round(v[0] + d[0], 3), round(v[1] + d[1], 3)]
xy3 = {k: [[s0, XK[k]], [s1, XE[k]]] for k in XK}
for k in ('C1',): xy3[k] = [[s0, XK[k]], [s1, off(XK['C1'], (0.5, 0.75))]]
c1e = xy3['C1'][1][1]
xy3['O1a'] = [[s0, XK['O1a']], [s1, off(c1e, (1, 0))]]; xy3['O1b'] = [[s0, XK['O1b']], [s1, off(c1e, (-1, 0))]]
NAMES3 = {'CA': '原本的酮基碳', 'O2': 'OH', 'C1': [[0, '羧基碳'], [0.5, 'CO₂']], 'O1a': [[0, '羧基氧'], [0.5, '']], 'O1b': [[0, '羧基氧'], [0.5, '']]}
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
        'atoms': atoms_tpp(**A_T3) + [dict(HTROW, mol='S', pos=move('HT', K1, K2, s0, s1), xy=[[s0, HT2['O']], [s1, f(40, 0.75, XE['O2'])]])] + sub_rows(pos3, xy3, NAMES3),
        'bonds': BONDS_TPP + BONDS_S + [['C2', 'CA'], ['O2', 'HT']], 'pi': [PI_THZ_CA, PI_PYR, {'id': 'a', 'atoms': ['O1a', 'C1', 'O1b']}, {'id': 'b', 'atoms': ['O1a', 'C1', 'O1b']}],
        'electrons': [{'id': 'cc', 'path': [[s0, 'bond:CA-C1'], [s1, {'EA': 'pi:CA-C2', 'EB': 'p:CA', 'EC': 'p:CA'}]]},
                      {'id': 'ta', 'path': [[s0, TA0], [s1, {'EA': 'p:N3', 'EB': 'pi:C2-N3', 'EC': 'p:N3'}]]}, {'id': 'ts', 'path': [[s0, TS0], [s1, {'EA': 'p:S1', 'EB': 'p:S1', 'EC': 'pi:C2-S1'}]]}, {'id': 'tc', 'at': 'pi:C4-C5'}]
                     + CO2E + [{'id': 'ol%d' % i, 'path': [[s0, {'lp': 'O2', 'dir': L1[i]}], [s1, {'lp': 'O2', 'dir': L2[i]}]]} for i in (0, 1)] + E_PYR + [{'id': 'n4', 'at': lp('N4p', D['lpN4'])}] + COMMON,
        'resonance': [T_FORMS, E_FORMS, P_FORMS, R_COO], 'stereo': [{'atom': 'CA', 'cip': 'S', 't': 0, 'wedge': {'CA-C1': '後'}, 'text': ''}], 'say': [
            [0, '–COO⁻ 那根 C–C 鍵立在環的下方，和噻唑環的 π 雲方向一致。α-酮酸自己做不到：它的 –COO⁻ 永遠躺在平面裡，電子流不出去（第 0 課 0.9）。'],
            [s0, '羧基一個 O 的電子推進來，補成 CO₂。C–C 鍵的兩個電子留給中間的碳，流進噻唑環；C2＝N⁺ 的 π 電子被擠到 N 上。'],
            [s1, 'CO₂ 離開。中間的碳變平（sp³ → sp²），和噻唑環連成一條 π 雲。N 收下一對電子，不再帶 +1：它就是「電子槽」。'],
            [0.9, '得到烯胺，也叫 Breslow 中間物。原本缺電子的酮基碳，現在分到一點負電，換它會去攻擊別人。下一步，它攻擊硫辛醯胺。', 'good']],
        'notes': [{'atom': 'C1', 'text': 'C–COO⁻ 鍵立著，和 π 雲同方向', 't': [0, 0.2], 'at': [0, 60], 'color': 'purple'}],
        'twoD': {'wide': True, 'height': 340, 'scale': 40, 'marks': {}},
        'energy': {'sketch': True, 'title': '自由能（示意）：整個脫羧最高的山在這裡', 'g1': 8, 'humps': [[0.45, 42, 0.16]], 'lo': -8, 'hi': 62, 'left': '接在一起', 'right': '烯胺＋CO₂', 'endLab': '略高', 'badge': '示意'}}
FOOT = ('圈裡的數字是估計電荷：形式電荷加上每根鍵的偏移（C–O、O–H 的 O 拿走約 0.3，C–N、N–H 的 N 拿走約 0.2，C=O 的 π 再偏約 0.2；C–C、C–H、C–S 當成不偏），共振的照份量平均。'
        '照省略標準第 2 版：TPP 的噻唑環、胺基嘧啶環整個畫出，焦磷酸收成牌子；受質另一端的 –COO⁻ 離反應處三步，也收成牌子。牌子帶的電荷沒有算進去。Mg²⁺ 只抓著焦磷酸，不畫。噻唑環 S 的角真實約 91°，畫成約 98°。'
        '誰搬 H⁺：「N4′ 從 C2 拿走，再交給受質的 O」根據丙酮酸脫氫酶（和這個酵素同一類）的光譜和計算；M-CSA 寫的是 Glu 拿走、His 交出。讓嘧啶環保持亞胺形的 Glu（大腸桿菌的 Glu580）在這三步前後一樣，沒有畫。'
        '③ 得到烯胺之後，光譜看到嘧啶環換成胺基形，那一步沒有畫。接上去的形狀（–COO⁻ 在下、OH 靠 N4′）照 PDB 6R2B、2G25 兩個結構。自由能都是示意。')
SRC = [('nemeria2007', 'Nemeria 等，The 1′,4′-iminopyrimidine tautomer of thiamin diphosphate is poised for catalysis，PNAS 104:78（2007）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1765481'),
       ('nemeria2009', 'Nemeria 等，Reaction mechanisms of thiamin diphosphate enzymes: defining states of ionization and tautomerization，FEBS J 276:2432（2009）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2795322'),
       ('balakrishnan2012', 'Balakrishnan 等，Bifunctionality of the thiamin diphosphate cofactor，J Am Chem Soc 134:3873（2012）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3295232'),
       ('sheng2013', 'Sheng、Liu，Theoretical study of the catalytic mechanism of E1 subunit of pyruvate dehydrogenase multienzyme complex，Biochemistry 52:8079（2013）', 'https://pubmed.ncbi.nlm.nih.gov/24171427/'),
       ('6r2b', 'Wagner 等，J Struct Biol 208:182（2019）：E1o，TPP 上接著 α-酮戊二酸的類似物', 'https://www.rcsb.org/structure/6R2B'),
       ('2g25', 'Arjunan 等，J Biol Chem 281:15296（2006）：丙酮酸脫氫酶 E1，TPP 上接著丙酮酸的類似物', 'https://www.rcsb.org/structure/2G25'),
       ('frank2007', 'Frank 等，Crystal structure of the E1 component of the E. coli 2-oxoglutarate dehydrogenase complex，J Mol Biol（2007）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7611002'),
       ('mcsa106', 'M-CSA 106：丙酮酸脫氫酶（不同的寫法）', 'https://www.ebi.ac.uk/thornton-srv/m-csa/entry/106')]
form = {'standard': 3, 'lang': 'zh', 'title': 'TPP 怎麼幫 α-酮戊二酸丟掉 CO₂', 'hint': '照 ①②③ 的順序看；拉下面的滑桿；按住拖曳可以旋轉', 'view': {'yaw': 2.2, 'pitch': 0.55},
        'legend': ['牌子：鍵的末端畫波浪線，表示後面還接著沒畫出來的部分，名字寫在旁邊'], 'footer': FOOT, 'sources': [{'id': i, 'text': t, 'url': u} for i, t, u in SRC], 'tabs': [tab1, tab2, tab3]}
if __name__ == '__main__': save('2.4_tpp.json', form)
