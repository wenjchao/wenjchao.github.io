# Writes examples/fumarate.json: fumarate + water → L-malate (fumarase), drawn by the omission standard v1.
# usage: python3 src/make_fumarate.py      (run from the version folder; it overwrites examples/fumarate.json)
# Positions are worked out here (Å; x right, y up, z out of the page) so that the geometry rules hold at every stop.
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
Z = [0, 0, 1]
# tetrahedral directions: given one direction t1, the other three at 109.47°, turned by phase about t1
def tetra(t1, ref, phase):
    t1 = unit(t1); e1 = unit(sub(ref, mul(t1, dot(ref, t1)))); e2 = cross(t1, e1)
    c, s = math.cos(math.radians(109.47)), math.sin(math.radians(109.47))
    return [unit(add(mul(t1, c), add(mul(e1, s * math.cos(math.radians(phase + 120 * k))), mul(e2, s * math.sin(math.radians(phase + 120 * k)))))) for k in range(3)]

def geometry(side):
    """side = +1: water from above (z > 0), Ser318 from below; side = −1: the mirror (hypothetical)."""
    g = {}
    C2 = [-0.67, 0, 0]
    C3_end = add(C2, [1.50, 0, 0])
    # sp² directions in the plane; sp³ ones tilted out of it by the attacking side
    b2 = ang(120)                     # C2: away from C1 (240°) and C3 (0°)
    b3 = ang(300)                     # C3: away from C2 (180°) and C4 (60°)
    up = mul(Z, side)
    OWdir = unit(add(mul(up, 0.811), mul(b2, 0.585)))          # where the water's O ends up on C2
    H2end = unit(add(mul(up, -0.811), mul(b2, 0.585)))
    HGdir = unit(add(mul(up, -0.811), mul(b3, 0.585)))         # where Ser318's H ends up on C3 (the other face)
    H3end = unit(add(mul(up, 0.811), mul(b3, 0.585)))
    g.update(OWdir=OWdir, H2end=H2end, HGdir=HGdir, H3end=H3end, b2=b2, b3=b3)
    # water: its O comes in along OWdir; the four tetrahedral directions at the O stay fixed
    OW0 = add(C2, mul(OWdir, 2.7)); OW1 = add(C2, mul(OWdir, 1.43))
    t1 = mul(OWdir, -1)
    tHW2, tHW1, tLP = tetra(t1, [-0.3, 0.2, side * 1.0], 190 if side > 0 else 170)
    g.update(tHW2=tHW2, tHW1=tHW1, tLP=tLP, OW0=OW0, OW1=OW1)
    RB = add(OW0, mul(tHW1, 2.5))
    g['RB'] = RB
    # Ser318: its O sits on the far side of C3, along HGdir; the turns of its chain are picked to keep it clear of everything else
    OG = add(C3_end, mul(HGdir, 2.8))
    u1 = mul(HGdir, -1)                                           # from OG toward C3
    fixed = [[-0.67, 0, 0], C3_end, add([-0.67, 0, 0], mul(ang(240), 1.48)), add(C3_end, mul(ang(60), 1.48)), OW0, OW1, RB,
             add(add([-0.67, 0, 0], mul(ang(240), 1.48)), mul(ang(180), 1.26)), add(add([-0.67, 0, 0], mul(ang(240), 1.48)), mul(ang(300), 1.26)),
             add(add(C3_end, mul(ang(60), 1.48)), mul(ang(0), 1.26)), add(add(C3_end, mul(ang(60), 1.48)), mul(ang(120), 1.26)),
             add(C3_end, mul(H3end, 1.09)), add([-0.67, 0, 0], mul(H2end, 1.09)), add([-0.67, 0, 0], mul(b2, 1.08)), add(C3_end, mul(b3, 1.08))]
    best = None
    for p1 in range(0, 360, 30):
        for p2 in range(0, 360, 30):
            for p3 in range(0, 360, 30):
                tCB, tLPa, tLPb = tetra(u1, [1, 0, 0], p1)
                CB = add(OG, mul(tCB, 1.43)); c1 = unit(sub(OG, CB))
                tCA, tHB1, tHB2 = tetra(c1, [1, 0, 0], p2)
                CA = add(CB, mul(tCA, 1.54)); a1 = unit(sub(CB, CA))
                tHA, tRN, tRC = tetra(a1, [1, 0, 0], p3)
                pts = [CB, CA, add(CB, mul(tHB1, 1.09)), add(CB, mul(tHB2, 1.09)), add(CA, mul(tHA, 1.09)), add(CA, mul(tRN, 1.54)), add(CA, mul(tRC, 1.54))]
                dmin = min(norm(sub(a, b)) for a in pts for b in fixed)
                # then: as the case's own view shows it, nothing of the chain lands on anything else on screen
                # (yaw −1.07, pitch 0.36 for the real case; the hypothetical one is seen from the other side of the table, yaw +2.07)
                scr = (lambda v: (33.6 * v[0] + 62.6 * v[1], 21.6 * v[0] - 11.7 * v[1] - 66.2 * v[2])) if side > 0 else (lambda v: (-33.6 * v[0] - 62.6 * v[1], -21.6 * v[0] + 11.7 * v[1] - 66.2 * v[2]))
                chain = [OG, add(OG, mul(u1, 0.97))] + pts
                bonded = {(0, 2), (2, 3), (2, 4), (2, 5), (3, 6), (3, 7), (3, 8), (3, 9), (0, 1)}
                sp = [scr(v) for v in chain]
                d2 = min([math.dist(a, scr(b)) for a in sp for b in fixed] + [math.dist(sp[i], sp[j]) for i in range(len(sp)) for j in range(i + 1, len(sp)) if (i, j) not in bonded])
                key = (dmin >= 2.3, round(d2, 1) if dmin >= 2.3 else dmin)
                if best is None or key > best[4]: best = (dmin, p1, p2, p3, key)
    _, p1, p2, p3, _ = best
    tCB, tLPa, tLPb = tetra(u1, [1, 0, 0], p1)
    CB = add(OG, mul(tCB, 1.43)); c1 = unit(sub(OG, CB))
    tCA, tHB1, tHB2 = tetra(c1, [1, 0, 0], p2)
    CA = add(CB, mul(tCA, 1.54)); a1 = unit(sub(CB, CA))
    tHA, tRN, tRC = tetra(a1, [1, 0, 0], p3)
    g.update(OG=OG, CB=CB, CA=CA, tLPa=tLPa, tLPb=tLPb, HB1=add(CB, mul(tHB1, 1.09)), HB2=add(CB, mul(tHB2, 1.09)),
             HA=add(CA, mul(tHA, 1.09)), RN=add(CA, mul(tRN, 1.54)), RC=add(CA, mul(tRC, 1.54)), clear=best[0])
    return g

G = {1: geometry(1), -1: geometry(-1)}

def atoms_for(side):
    g = G[side]
    A = []
    def at(**kw): A.append(kw)
    # ---- fumarate (all 8 heavy atoms: they are one conjugated piece; standard rule 1(3)) ----
    at(id='C2', el='C', mol='S', pos=[-0.67, 0, 0], xy=[-0.433, 0.5], name={'text': 'C2', 'at': [-14, 34]}, site=True, hybAt=[-26, -20])
    at(id='C3', el='C', mol='S', pos={'from': 'C2', 'dir': [1, 0, 0], 'len': [[0.1, 1.34], [0.45, 1.50]]}, xy=[0.433, 0], name={'text': 'C3', 'at': [16, 34]}, site=True, hybAt=[22, -22])
    at(id='C1', el='C', mol='S', pos={'from': 'C2', 'dir': r4(ang(240)), 'len': 1.48}, xy=[-1.299, 0], name={'text': 'C1', 'at': [16, 22]}, hyb=False)
    at(id='O1a', el='O', mol='S', pos={'from': 'C1', 'dir': r4(ang(180)), 'len': 1.26}, xy=[-2.165, 0.5], name={'text': 'O', 'at': [-14, 18]}, hyb=False)
    at(id='O1b', el='O', mol='S', pos={'from': 'C1', 'dir': r4(ang(300)), 'len': 1.26}, xy=[-1.299, -1.0], name={'text': 'O', 'at': [14, 18]}, hyb=False)
    at(id='C4', el='C', mol='S', pos={'from': 'C3', 'dir': r4(ang(60)), 'len': 1.48}, xy=[1.299, 0.5], name={'text': 'C4', 'at': [-16, -18]}, site=True, hyb=False)
    at(id='O4a', el='O', mol='S', pos={'from': 'C4', 'dir': r4(ang(0)), 'len': 1.26}, xy=[2.165, 0], name={'text': 'O', 'at': [16, -14]}, hyb=False)
    at(id='O4b', el='O', mol='S', pos={'from': 'C4', 'dir': r4(ang(120)), 'len': 1.26}, xy=[1.299, 1.5], name={'text': 'O', 'at': [-14, -14]}, hyb=False)
    at(id='H2', el='H', mol='S', pos=[[0.1, {'from': 'C2', 'dir': r4(g['b2']), 'len': 1.08}], [0.45, {'from': 'C2', 'dir': r4(g['H2end']), 'len': 1.09}]])
    at(id='H3', el='H', mol='S', pos=[[0.55, {'from': 'C3', 'dir': r4(g['b3']), 'len': 1.08}], [0.9, {'from': 'C3', 'dir': r4(g['H3end']), 'len': 1.09}]])
    # ---- water: O and both H are drawn (its bonds change) ----
    at(id='OW', el='O', mol='W', pos={'from': 'C2', 'dir': r4(g['OWdir']), 'len': [[0.1, 2.7], [0.45, 1.43]]}, xy=[[0.1, [-1.05, 1.75]], [0.45, [-0.433, 1.5]]], name={'text': '水的 O', 'at': [-30, -10] if side > 0 else [-26, 24], 'anchor': 'end'}, hybAt=[20, -18])
    at(id='HW2', el='H', mol='W', pos={'from': 'OW', 'dir': r4(g['tHW2']), 'len': 0.97})
    at(id='HW1', el='H', mol='W', pos=[[0.1, {'from': 'OW', 'dir': r4(g['tHW1']), 'len': 0.97}], [0.45, {'from': 'RB', 'dir': r4(mul(g['tHW1'], -1)), 'len': 1.09}]], xy=[[0.1, [-1.75, 1.75]], [0.45, [-2.35, 1.75]]])
    # ---- the base that takes the water's H⁺: the literature does not settle which group it is (a label that hands H⁺ on) ----
    at(id='RB', el='R', mol='B', pos=r4(g['RB']), xy=[-2.95, 1.75], label='酵素的鹼', labelAt=[10, -4], label2D='鹼', hand=True)
    # ---- Ser318: its O gives the H to C3; Cβ and Cα are two steps out (rule 2); the chain on either side is a label (rule 5) ----
    at(id='OG', el='O', mol='E', pos=r4(g['OG']), xy=[1.3, -0.95], name={'text': 'Ser318 的 O', 'at': [18, 26], 'anchor': 'start'}, hybAt=[-22, 26])
    at(id='HG', el='H', mol='E', pos=[[0.55, {'from': 'OG', 'toward': 'C3', 'len': 0.97}], [0.9, {'from': 'C3', 'dir': r4(g['HGdir']), 'len': 1.09}]], xy=[[0.55, [0.95, -0.55]], [0.9, [0.433, -0.75]]])
    at(id='CB', el='C', mol='E', pos=r4(g['CB']), xy=[2.17, -1.45], sub='β', hyb=False)
    at(id='HB1', el='H', mol='E', pos=r4(g['HB1']))
    at(id='HB2', el='H', mol='E', pos=r4(g['HB2']))
    at(id='CA', el='C', mol='E', pos=r4(g['CA']), xy=[3.04, -0.95], sub='α', hyb=False)
    at(id='HA', el='H', mol='E', pos=r4(g['HA']))
    at(id='RN', el='R', mol='E', pos=r4(g['RN']), xy=[3.04, 0.05], label='肽鏈', labelAt=[6, 12], label2D='肽鏈', anchor2D='start')
    at(id='RC', el='R', mol='E', pos=r4(g['RC']), xy=[3.91, -1.45], label='肽鏈（含 Lys324、Asn326）', labelAt=[8, 4] if side > 0 else [-8, -6], labelAnchor='start' if side > 0 else 'end', label2D='肽鏈', anchor2D='start')
    return A

def lp(a, dirv): return {'lp': a, 'dir': r4(dirv)}
def electrons(side):
    g = G[side]
    S = ['A', 'B', 'P2a', 'P2b', 'P3a', 'P3b']
    def forms(**kw): return {k: kw[k] for k in kw}
    E = [
        # the C2=C3 π pair: pushed on to C3–C4 when the O of water lands on C2, then it takes Ser318's H
        {'id': 'cc', 'path': [[0.1, forms(A='pi:C2-C3', B='pi:C2-C3', P2a='pi:C3-C4', P2b='pi:C3-C4', P3a='pi:C1-C2', P3b='pi:C1-C2')],
                              [0.45, forms(I1='pi:C3-C4', I2='p:C3', I3='p:C3')], [0.55, forms(I1='pi:C3-C4', I2='p:C3', I3='p:C3')], [0.9, 'bond:C3-HG']]},
        # the C4 carboxylate: the pair that is pushed out onto O, and comes back
        {'id': 'x', 'path': [[0.1, forms(A='pi:C4-O4a', B='p:O4a', P2a='p:O4a', P2b='p:O4a', P3a='pi:C4-O4a', P3b='p:O4a')],
                             [0.45, forms(I1='p:O4a', I2='pi:C4-O4a', I3='p:O4a')], [0.55, forms(I1='p:O4a', I2='pi:C4-O4a', I3='p:O4a')], [0.9, forms(MA='pi:C4-O4a', MB='p:O4a')]]},
        {'id': 'y', 'path': [[0.1, forms(A='p:O4b', B='pi:C4-O4b', P2a='p:O4b', P2b='p:O4b', P3a='p:O4b', P3b='pi:C4-O4b')],
                             [0.45, forms(I1='p:O4b', I2='p:O4b', I3='pi:C4-O4b')], [0.55, forms(I1='p:O4b', I2='p:O4b', I3='pi:C4-O4b')], [0.9, forms(MA='p:O4b', MB='pi:C4-O4b')]]},
        # the C1 carboxylate: it takes no part, but it is in the same conjugated piece at the start
        {'id': 'c1x', 'path': [[0.1, forms(A='pi:C1-O1a', B='p:O1a', P2a='pi:C1-O1a', P2b='p:O1a', P3a='p:O1a', P3b='p:O1a')], [0.45, forms(KA='pi:C1-O1a', KB='p:O1a')]]},
        {'id': 'c1y', 'path': [[0.1, forms(A='p:O1b', B='pi:C1-O1b', P2a='p:O1b', P2b='pi:C1-O1b', P3a='p:O1b', P3b='p:O1b')], [0.45, forms(KA='p:O1b', KB='pi:C1-O1b')]]},
        # water: one lone pair of its O goes to C2; the O–H that the base breaks stays on the O as a lone pair
        {'id': 'w1', 'path': [[0.1, 'lp:OW'], [0.45, 'bond:OW-C2']]},
        {'id': 'wh', 'path': [[0.1, 'bond:OW-HW1'], [0.45, 'lp:OW']]},
        {'id': 'wl', 'at': lp('OW', g['tLP'])},
        # the base's pair takes the H⁺
        {'id': 'b', 'path': [[0.1, 'lp:RB'], [0.45, 'bond:RB-HW1']]},
        # Ser318: the O–H pair stays on the O when the H goes to C3
        {'id': 'sh', 'path': [[0.55, 'bond:OG-HG'], [0.9, 'lp:OG']]},
        {'id': 'sl1', 'at': lp('OG', g['tLPa'])}, {'id': 'sl2', 'at': lp('OG', g['tLPb'])},
    ]
    # in-plane lone pairs of the four carboxylate O (two each)
    for o, c in (('O1a', 'C1'), ('O1b', 'C1'), ('O4a', 'C4'), ('O4b', 'C4')):
        for sd in (1, -1): E.append({'at': {'lp': o, 'dir': {'tri': c, 'side': sd}}})
    return E

def stereo(side):
    if side > 0: return [{'atom': 'C2', 'cip': 'S', 't': [0.45, 1], 'wedge': {'C2-OW': '前'}, 'at': [-22, -10]},
                         {'atom': 'C3', 't': [0.9, 1], 'wedge': {'C3-HG': '後'}}]
    return [{'atom': 'C2', 'cip': 'R', 't': [0.45, 1], 'wedge': {'C2-OW': '後'}, 'at': [-22, -10]},
            {'atom': 'C3', 't': [0.9, 1], 'wedge': {'C3-HG': '前'}}]

def case_atoms(side):
    base = {a['id']: a for a in atoms_for(1)}
    out = []
    for a in atoms_for(side):
        b = base[a['id']]
        diff = {k: a[k] for k in a if k not in ('el', 'mol') and a.get(k) != b.get(k)}
        if diff: diff['id'] = a['id']; out.append(diff)
    return out

say_up = [
    [0, '延胡索酸是平的，C2＝C3 的 π 雲上下兩面都露在外面。兩端的羧酸根能把 π 電子拉過去（共振畫法有 C2⁺、C3⁺ 兩張），所以 C2、C3 有一點空位（藍）。延胡索酸自己帶 −2，不太接得住電子；是口袋裡帶正電的基團（例如 Lys324，沒有畫）扶住羧酸根，它才接得住。'],
    [0.05, '酵素讓水停在 C2 的上方，旁邊的「酵素的鹼」準備拿它的 H⁺；Ser318 的 O–H 在 C3 的下方。'],
    [0.1, '酵素的鹼拿走水的 H⁺，水的 O 同時帶著一對電子從上方接到 C2，所以水的 O 一直沒有帶負電。C2＝C3 的 π 電子被擠開，流到 C3–C4 之間；C4＝O 的 π 電子再退到 O 上。'],
    [0.45, '中間物：OH 接在 C2 上，C2 變成四面體（sp³），是 S 型，已經定了。被擠開的電子暫時存在 C4 這一端：C3＝C4 是雙鍵，C4 的兩個 O 都帶 −1。鹼接了 H⁺ 多了 +1（牌子不標），所以畫面上看得到的電荷從 −2 變成 −3。'],
    [0.55, '電子回頭：O 的電子回到 C4＝O，C3＝C4 的 π 電子轉去接 Ser318 的 H。H 從下方接到 C3，和 OH 在相反的兩面（2D 畫成虛楔形）；Ser318 的 O 留下那對電子，帶 −1。'],
    [0.9, '完成：L-蘋果酸（C2 是 S 型）。C2 的型只看 OH 從哪一面來；H 從哪一面來，要把水換成 D₂O、看 C3 上的 D 在哪一面才分得出來。按「下面（假想）」看鏡像。', 'good'],
]
say_down = [
    [0, '假想：水停在 C2 的下方（酵素實際上不這樣擺）。上下兩面的電子一樣多，但兩面互為鏡像：從下面接，得到的是鏡像的產物。Ser318 換到 C3 的上方。畫面轉到桌子的另一邊，水才不會擋住 C3。'],
    [0.1, '水的 O 從下方接到 C2，鹼同時拿走它的 H⁺。電子的走法和上面那一種完全一樣，只是整個上下顛倒。'],
    [0.45, '中間物：OH 在 C2 的下方，C2 是 R 型。被擠開的電子一樣存在 C4 那一端。'],
    [0.55, 'H 從上方接到 C3，仍然和 OH 在相反的兩面。'],
    [0.9, '得到 D-蘋果酸（C2 是 R 型），是 L-蘋果酸的鏡像。延胡索酸酶只做出 L 型：決定哪一面的，是酵素把水和 Ser318 擺在哪裡。自由能畫得和真的一樣，前提是整個口袋（包括沒畫的基團）也換成鏡像。', 'red'],
]
HUMPS = [[0.28, 24, 0.07], [0.4, 14, 0.1], [0.6, 14, 0.1], [0.72, 20, 0.07]]   # the intermediate is the valley between the two hills

tab = {
    'label': '延胡索酸加水',
    'type': '加成',
    'equation': '延胡索酸²⁻ ＋ H₂O → L-蘋果酸²⁻',
    'charge': -3,
    'view': {'yaw': -1.07, 'pitch': 0.36},
    'mols': [
        {'id': 'S', 'role': '受質', 'name': [[0, '延胡索酸'], [0.3, '中間物'], [0.75, 'L-蘋果酸']], 'nameX': 0.2},
        {'id': 'W', 'role': '受質', 'name': [[0, '水'], [0.3, '']], 'nameX': -1.6},
        {'id': 'B', 'role': '酵素殘基', 'name': '酵素的鹼', 'nameX': -2.95},
        {'id': 'E', 'role': '酵素殘基', 'name': 'Ser318', 'nameX': 3.0},
    ],
    'controls': [
        {'id': 'p', 'kind': '反應', 'label': '加水', 'stages': [[0, '還沒加'], [0.1, '水接到C2'], [0.45, '中間物'], [0.55, 'C3拿H⁺'], [0.9, '完成']]},
        {'id': 'face', 'kind': '條件', 'label': '水從哪一面來', 'options': ['上面（L）', '下面（假想）']},
    ],
    'cases': {'by': 'face', 'when': [[0, 'up'], [1, 'down']], 'list': [
        {'id': 'up', 'stereo': stereo(1), 'say': say_up},
        {'id': 'down', 'atoms': case_atoms(-1), 'stereo': stereo(-1), 'say': say_down, 'view': {'yaw': 2.07, 'pitch': 0.36},
         'mols': [{'id': 'S', 'role': '受質', 'name': [[0, '延胡索酸'], [0.3, '中間物'], [0.75, 'D-蘋果酸']], 'nameX': 0.2},
                  {'id': 'W', 'role': '受質', 'name': [[0, '水'], [0.3, '']], 'nameX': -1.6},
                  {'id': 'B', 'role': '酵素殘基', 'name': '酵素的鹼', 'nameX': -2.95},
                  {'id': 'E', 'role': '酵素殘基', 'name': 'Ser318', 'nameX': 3.0}],
         'equation': '延胡索酸²⁻ ＋ H₂O → D-蘋果酸²⁻（假想）',
         'twoD': {'stages': {'title': '平面圖：兩步（假想的那一面）', 'mol': 'S', 'names': ['延胡索酸', '中間物', 'D-蘋果酸'], 'steps': ['水的 O 接到 C2', 'C3 拿 H⁺'], 'join': '→'}},
         'energy': {'sketch': True, 'title': '自由能（示意）：假設口袋也換成鏡像', 'g1': -4, 'humps': HUMPS,
                    'lo': -10, 'hi': 34, 'left': '延胡索酸＋水', 'right': 'D-蘋果酸（假想）', 'endLab': '略低', 'badge': '略下坡（示意）'}},
    ]},
    'atoms': atoms_for(1),
    'bonds': [['C1', 'O1a'], ['C1', 'O1b'], ['C1', 'C2'], ['C2', 'H2'], ['C2', 'C3'], ['C3', 'H3'], ['C3', 'C4'], ['C4', 'O4a'], ['C4', 'O4b'],
              ['OW', 'HW2'], ['OG', 'CB'], ['CB', 'HB1'], ['CB', 'HB2'], ['CB', 'CA'], ['CA', 'HA'], ['CA', 'RN'], ['CA', 'RC']],
    'electrons': electrons(1),
    'resonance': [
        {'id': 'S', 'label': '延胡索酸', 'forms': ['A', 'B', 'P2a', 'P2b', 'P3a', 'P3b'], 'weights': {'A': 0.4, 'B': 0.4, 'P2a': 0.05, 'P2b': 0.05, 'P3a': 0.05, 'P3b': 0.05},
         'say': {'P2a': 'C2 帶 +1：C2＝C3 的 π 電子被 C4 那一端的羧酸根拉過去，C4 的兩個 O 都帶 −1。份量很小：延胡索酸自己帶 −2，羧酸根不太接得住。在酵素裡，口袋的正電基團扶住羧酸根，這張畫法才變得重要。',
                 'P3a': 'C3 帶 +1：電子被 C1 那一端拉過去。延胡索酸左右對稱，C3 和 C2 一樣。OH 接到哪一個碳都一樣（接上的那個就叫 C2），真正要選的是從哪一面接。'}},
        {'id': 'I', 'label': '中間物', 'forms': ['I1', 'I2', 'I3'], 'weights': {'I1': 0.6, 'I2': 0.2, 'I3': 0.2}},
        {'id': 'K', 'label': 'C1 的羧酸根', 'forms': ['KA', 'KB'], 'weights': {'KA': 0.5, 'KB': 0.5}},
        {'id': 'M', 'label': 'C4 的羧酸根', 'forms': ['MA', 'MB'], 'weights': {'MA': 0.5, 'MB': 0.5}},
    ],
    'pi': [{'id': 'f', 'atoms': ['O1a', 'C1', 'O1b', 'C2', 'C3', 'C4', 'O4a', 'O4b']}],
    'notes': [
        {'atom': 'HW1', 'text': 'H⁺（沒帶電子）', 't': [0.15, 0.4], 'at': [14, -22]},
        {'atom': 'HG', 'text': 'H⁺（沒帶電子）', 't': [0.6, 0.85], 'at': [14, 18]},
    ],
    'twoD': {
        'stages': {'title': '平面圖：兩步（框起來的是目前走到哪）', 'mol': 'S', 'names': ['延胡索酸', '中間物', 'L-蘋果酸'], 'steps': ['水的 O 接到 C2', 'C3 拿 H⁺'], 'join': '→'},
        'marks': {},
    },
    'energy': {'sketch': True, 'title': '自由能（示意）：中間物在兩座山之間', 'g1': -4, 'humps': HUMPS,
               'lo': -10, 'hi': 34, 'left': '延胡索酸＋水', 'right': 'L-蘋果酸', 'endLab': '略低', 'badge': '略下坡（示意）'},
}
form = {
    'standard': 3, 'lang': 'zh',
    'title': '延胡索酸加水：OH 從一面來，H 從另一面來',
    'hint': '拉「加水」看電子怎麼走；上面的按鈕換水從哪一面來；按住拖曳可以旋轉',
    'view': {'yaw': -1.07, 'pitch': 0.36},
    'footer': ('圈裡的數字是估計值：每根 C–O 單鍵 O 拉走約 0.3、C=O 的 π 再偏約 0.2、O–H 的 O 再拉走約 0.3；C–H、C–C 當成不偏；'
               '多出來的電荷照共振畫法分。照省略標準第 1 版：延胡索酸、水、Ser318 的 O、Cβ、Cα 畫出原子，兩段肽鏈收成牌子。'
               '從水拿走 H⁺ 的基團文獻沒有定論，這裡寫成「酵素的鹼」牌子，不標電荷（標準沒有涵蓋的例外）；它接了 H⁺ 之後多 +1，所以畫面上看得到的電荷從 −2 變成 −3。'
               'Ser318 把 H⁺ 給 C3，照 Puthan Veetil 等人 2012 年提出的共同機制（Biochemistry 51:4237）；M-CSA 的寫法不同：Ser318 管 C2 上的 OH，C3 的 H⁺ 經過水交給 His188。'
               '扶住 C4 羧酸根的 Lys324、Asn326 等基團只靠電荷和氫鍵：照標準第 1 版，它們收在 Ser318 後面那張肽鏈牌子裡，牌子不畫這種接觸。'
               '自由能是示意：整個反應略為下坡，中間物在兩座山之間的谷。'),
    'sources': [{'id': 'pv2012', 'text': 'Puthan Veetil V 等，Aspartase/fumarase superfamily: a common catalytic strategy involving general base-catalyzed formation of a highly stabilized aci-carboxylate intermediate，Biochemistry 51:4237–4243（2012）', 'url': 'https://doi.org/10.1021/bi300430j'}],
    'tabs': [tab],
}
out = os.path.join(HERE, '..', 'examples', 'fumarate.json')
open(out, 'w', encoding='utf-8').write(json.dumps(form, ensure_ascii=False, indent=1) + '\n')
print('wrote', os.path.normpath(out))
