# TPP (thiamine diphosphate) as drawn by the omission standard v2: shared by make_2_4_tpp.py and make_2_4_lipoamide.py.
# Frame (Å): the thiazolium ring lies in the x–y plane, C2 at the origin, its outward bond along +x; N3 on the −y side, S1 on the +y side;
# the aminopyrimidine ring stands above the ring (+z), in the V shape every thiamin enzyme holds (C5′–C7′–N3–C2 = +106°, N3–C7′–C5′–C4′ = −67°: PDB 2YID, E1o's enamine, has 106° and −67°).
# Both angles, the side the pyrimidine is on, and where the substrate sits (COO⁻ on the other side, OH next to N4′, chain next to S) are read off
# two crystal structures of the tetrahedral stage: PDB 6R2B (E1o with a 2-oxoglutarate analogue on TPP) and 2G25 (E1p with a pyruvate analogue on TPP).
from geo import *
def zs(A, B, angle, C, dihedral, length):
    """a new atom on A: angle new–A–B, ordinary (IUPAC) dihedral new–A–B–C"""
    return zm(A, B, angle, C, 180 - dihedral, length)
def dih(p, q, r, s):
    b1, b2, b3 = sub(q, p), sub(r, q), sub(s, r); n1, n2 = cross(b1, b2), cross(b2, b3)
    return math.degrees(math.atan2(dot(cross(n1, n2), unit(b2)), dot(n1, n2)))
def two_circles(A, ra, B, rb, away):
    d = norm(sub(B, A)); a = (ra * ra - rb * rb + d * d) / (2 * d); h = math.sqrt(ra * ra - a * a); u = unit(sub(B, A)); n = [-u[1], u[0], 0]
    return max((add(add(A, mul(u, a)), mul(n, s * h)) for s in (1, -1)), key=lambda p: norm(sub(p, away)))
PHI_T, PHI_P = 106, -67
def tpp(tail=(-90, 180), imine_up=True):
    """positions of TPP: {atom: [x, y, z]} plus the directions the moving H needs"""
    P = {'C2': [0.0, 0.0, 0.0]}; Z = [0, 0, 1]
    # thiazolium: C–S 1.72, C2–N3 1.36, N3–C4 1.40, C4–C5 1.38; the angle at S is drawn 98.5° (91° in reality: the engine asks for 96–120°)
    P['N3'] = mul(ang(180 + 53), 1.36); P['S1'] = mul(ang(180 - 53), 1.72)
    v = unit(sub(P['C2'], P['S1'])); P['C5'] = min((add(P['S1'], mul(rot(v, Z, s * 98.5), 1.72)) for s in (1, -1)), key=lambda p: p[1])
    P['C4'] = two_circles(P['N3'], 1.40, P['C5'], 1.38, P['C2'])
    def out(a, b, c): return unit(mul(add(unit(sub(P[b], P[a])), unit(sub(P[c], P[a]))), -1))
    P['CM4'] = add(P['C4'], mul(out('C4', 'N3', 'C5'), 1.50)); P['C6'] = add(P['C5'], mul(out('C5', 'C4', 'S1'), 1.50)); P['C7p'] = add(P['N3'], mul(out('N3', 'C2', 'C4'), 1.48))
    for i, d in enumerate(tetra(sub(P['C4'], P['CM4']), Z, 80)): P['HM%d' % (i + 1)] = add(P['CM4'], mul(d, 1.09))
    P['C7'] = zs(P['C6'], P['C5'], 111, P['C4'], tail[0], 1.53)
    P['H6a'] = zs(P['C6'], P['C5'], 109.5, P['C4'], tail[0] + 120, 1.09); P['H6b'] = zs(P['C6'], P['C5'], 109.5, P['C4'], tail[0] - 120, 1.09)
    P['RP'] = zs(P['C7'], P['C6'], 110, P['C5'], tail[1], 1.43)
    P['H7a'] = zs(P['C7'], P['C6'], 109.5, P['C5'], tail[1] + 120, 1.09); P['H7b'] = zs(P['C7'], P['C6'], 109.5, P['C5'], tail[1] - 120, 1.09)
    # bridge and aminopyrimidine
    P['C5p'] = zs(P['C7p'], P['N3'], 113, P['C2'], PHI_T, 1.50)
    P['H7p1'] = zs(P['C7p'], P['N3'], 109, P['C2'], PHI_T + 121, 1.09); P['H7p2'] = zs(P['C7p'], P['N3'], 109, P['C2'], PHI_T - 121, 1.09)
    P['C4p'] = zs(P['C5p'], P['C7p'], 120, P['N3'], PHI_P, 1.40); P['C6p'] = zs(P['C5p'], P['C7p'], 120, P['N3'], PHI_P + 180, 1.40)
    c = sub(add(P['C4p'], P['C6p']), P['C5p'])                              # the middle of the ring
    for a, b in (('N1p', 'C4p'), ('N3p', 'C6p'), ('C2p', 'C5p')): P[a] = sub(mul(c, 2), P[b])
    def rad(a): return unit(sub(P[a], c))
    P['N4p'] = add(P['C4p'], mul(rad('C4p'), 1.33)); P['CM2'] = add(P['C2p'], mul(rad('C2p'), 1.50)); P['H1p'] = add(P['N1p'], mul(rad('N1p'), 1.01)); P['H6p'] = add(P['C6p'], mul(rad('C6p'), 1.08))
    nrm = unit(cross(sub(P['C4p'], P['C5p']), sub(P['C6p'], P['C5p'])))
    for i, d in enumerate(tetra(sub(P['C2p'], P['CM2']), nrm, 0)): P['HQ%d' % (i + 1)] = add(P['CM2'], mul(d, 1.09))
    back = mul(rad('C4p'), -1); two = [rot(back, nrm, s * 120) for s in (1, -1)]; two.sort(key=lambda d: dot(d, sub(P['C5p'], P['C4p'])))
    P['HN'] = add(P['N4p'], mul(two[0], 1.01))                                # on the N3′ side
    D = {'lpN4': two[1], 'pyr': nrm}                                             # on the C5′ side: the pair that reaches C2–H
    return P, D
P, D = tpp()
def mols_tpp(name='TPP'): return {'id': 'T', 'role': '輔酶', 'name': name, 'nameX': 0.9}
XY = {}
def _xy():
    f = lambda a, r=1.0, c=(0, 0): [c[0] + r * math.cos(math.radians(a)), c[1] + r * math.sin(math.radians(a))]
    R = 0.851
    for a, k in ((72, 'C2'), (0, 'N3'), (-72, 'C4'), (216, 'C5'), (144, 'S1')): XY[k] = f(a, R)
    XY['C7p'] = f(0, 1, XY['N3']); XY['C5p'] = f(0, 1, XY['C7p']); c = f(0, 1, XY['C5p'])
    for a, k in ((120, 'C4p'), (60, 'N3p'), (0, 'C2p'), (-60, 'N1p'), (-120, 'C6p')): XY[k] = f(a, 1, c)
    XY['N4p'] = f(120, 1, XY['C4p']); XY['CM2'] = f(0, 1, XY['C2p']); XY['CM4'] = f(-72, 1, XY['C4'])
    XY['C6'] = f(216, 1, XY['C5']); XY['C7'] = f(156, 1, XY['C6']); XY['RP'] = f(216, 1, XY['C7'])
    for k in XY: XY[k] = [round(x, 3) for x in XY[k]]
_xy()
def atoms_tpp(**over):
    """the atom rows of TPP (over: extra cells per atom)"""
    A = []
    def at(i, el, **kw):
        row = {'id': i, 'el': el, 'mol': 'T', 'pos': r4(P[i])}
        if i in XY: row['xy'] = XY[i]
        row.update(kw); row.update(over.get(i, {})); A.append(row)
    at('C2', 'C', site=True, hyb=False); at('N3', 'N', hyb=False); at('C4', 'C', hyb=False); at('C5', 'C', hyb=False); at('S1', 'S', hyb=False)
    at('CM4', 'C', hyb=False); at('C6', 'C', hyb=False); at('C7', 'C', hyb=False); at('RP', 'R', label='焦磷酸', label2D='焦磷酸', anchor2D='end'); at('C7p', 'C', hyb=False)
    for a, e in (('C5p', 'C'), ('C4p', 'C'), ('N3p', 'N'), ('C2p', 'C'), ('N1p', 'N'), ('C6p', 'C')): at(a, e, hyb=False)
    at('N4p', 'N', hyb=False); at('CM2', 'C', hyb=False)
    for h in ('HM1', 'HM2', 'HM3', 'H6a', 'H6b', 'H7a', 'H7b', 'H7p1', 'H7p2', 'H6p', 'H1p', 'HQ1', 'HQ2', 'HQ3', 'HN'): at(h, 'H')
    return A
BONDS_TPP = [['C2', 'N3'], ['N3', 'C4'], ['C4', 'C5'], ['C5', 'S1'], ['S1', 'C2'], ['C4', 'CM4'], ['C5', 'C6'], ['C6', 'C7'], ['C7', 'RP'], ['N3', 'C7p'], ['C7p', 'C5p'],
             ['C5p', 'C4p'], ['C4p', 'N3p'], ['N3p', 'C2p'], ['C2p', 'N1p'], ['N1p', 'C6p'], ['C6p', 'C5p'], ['C4p', 'N4p'], ['C2p', 'CM2'],
             ['CM4', 'HM1'], ['CM4', 'HM2'], ['CM4', 'HM3'], ['C6', 'H6a'], ['C6', 'H6b'], ['C7', 'H7a'], ['C7', 'H7b'], ['C7p', 'H7p1'], ['C7p', 'H7p2'], ['C6p', 'H6p'], ['N1p', 'H1p'],
             ['CM2', 'HQ1'], ['CM2', 'HQ2'], ['CM2', 'HQ3'], ['N4p', 'HN']]
PI_THZ = {'id': 'thz', 'atoms': ['S1', 'C2', 'N3', 'C4', 'C5']}
PI_THZ_CA = {'id': 'thz', 'atoms': ['S1', 'C2', 'N3', 'C4', 'C5', 'CA']}          # with the carbon that C2 carries
PI_PYR = {'id': 'pyr', 'atoms': ['N1p', 'C2p', 'N3p', 'C4p', 'C5p', 'C6p', 'N4p']}
# ---------------- resonance ----------------
# The thiazolium ring: three drawings, told by where N3–C2–S1 keep their two π pairs. "ta" starts as C2=N3, "ts" as the pair on S1.
#   TN → TS: the pair on S1 makes C2=S1, the C2=N3 pair goes back to N3.    TS → TC: the C2=S1 pair goes back to S1; C2 is left with none.
# The ring with its H on C2 (or with a carbon there) and the ring whose C2 carries a lone pair are two different things, so each has its own group:
# the third drawing is C2 + in the first, a neutral carbene in the second. The weights are estimates (a full octet counts for more).
T_FORMS = {'id': 'thz', 'label': '噻唑鎓環', 'forms': ['TN', 'TS', 'TC'], 'weights': {'TN': 0.55, 'TS': 0.3, 'TC': 0.15},
           'title': '噻唑鎓環的共振畫法：+1 分在 N、S、C2 上', 'atomNames': {'TN': {'N3': 'N⁺'}, 'TS': {'N3': 'N', 'S1': 'S⁺'}, 'TC': {'N3': 'N', 'C2': 'C2⁺'}},
           'say': {'TN': '主要的畫法：C2＝N⁺。N 有四根鍵，帶 +1。課本畫 TPP 用的是這一張。',
                   'TS': 'S 的孤電子對推進來變成 C2＝S⁺，C2＝N 的 π 電子退回 N 上：換 S 帶 +1。',
                   'TC': 'C2＝S 的 π 電子再退回 S 上：N、S 都不帶電了，C2 帶 +1，只剩六個電子，所以份量最小。但它說明 C2 上為什麼有一點空位，電子可以流進來。'}}
Y_FORMS = {'id': 'yld', 'label': '噻唑環（C2 帶電子對）', 'forms': ['YN', 'YS', 'YC'], 'weights': {'YN': 0.5, 'YS': 0.2, 'YC': 0.3},
           'title': 'C2 帶一對電子時的共振畫法：平面裡的那一對沒有動，換的是 π 電子', 'atomNames': {'YN': {'N3': 'N⁺', 'C2': 'C2⁻'}, 'YS': {'N3': 'N', 'S1': 'S⁺', 'C2': 'C2⁻'}, 'YC': {'N3': 'N', 'C2': 'C2'}},
           'say': {'YN': '主要的畫法：C2 帶 −1，N 帶 +1，一正一負緊挨著。',
                   'YS': 'S 的孤電子對推進來變成 C2＝S⁺，C2＝N 的 π 電子退回 N 上：換 S 帶 +1，C2 還是 −1。',
                   'YC': 'π 電子都退回 N 和 S 上，誰都不帶電。C2 只有兩根鍵，加上躺在平面裡的一對電子，這種碳叫「卡賓」。'}}
def three(x, y, z, names): return dict(zip(names, (x, y, z)))
TA0, TS0 = three('pi:C2-N3', 'p:N3', 'p:N3', T_FORMS['forms']), three('p:S1', 'pi:C2-S1', 'p:S1', T_FORMS['forms'])
YA0, YS0 = three('pi:C2-N3', 'p:N3', 'p:N3', Y_FORMS['forms']), three('p:S1', 'pi:C2-S1', 'p:S1', Y_FORMS['forms'])
# The aminopyrimidine, two states. Imino (N1′–H, C4′=N4′–H, neutral): the drawing without charges is the main one. With N4′ holding a second H⁺
# the ring is +1, and the two aromatic drawings (+ on N1′, N4′ a plain –NH₂) are the main ones. The weights are estimates.
P_FORMS = {'id': 'pyr', 'label': '胺基嘧啶環（＝NH）', 'forms': ['PN', 'PA', 'PB'], 'weights': {'PN': 0.6, 'PA': 0.2, 'PB': 0.2},
           'title': '亞胺形的胺基嘧啶環：N4′ 和 N1′ 連在同一條 π 雲上',
           'say': {'PN': '主要的畫法：C4′＝N4′ 雙鍵，N1′ 有一對立著的電子，誰都不帶電。',
                   'PA': 'N1′ 的電子對推進環裡，C4′＝N4′ 的 π 電子被推到 N4′ 上：N1′ 帶 +1，N4′ 帶 −1。所以 N4′ 特別想抓 H⁺。',
                   'PB': '同一件事的另一種排法：雙鍵換了位置，多的那一對一樣在 N4′。'}}
Q_FORMS = {'id': 'pyh', 'label': '胺基嘧啶環（接了 H⁺）', 'forms': ['QA', 'QB', 'QN'], 'weights': {'QA': 0.4, 'QB': 0.4, 'QN': 0.2},
           'title': '胺基嘧啶環接了 H⁺：+1 主要在 N1′，N4′ 是普通的 –NH₂',
           'say': {'QA': '主要的畫法：整個環是芳香環，N4′ 是 –NH₂，+1 在 N1′。',
                   'QB': '芳香環的另一種排法，+1 也在 N1′。這兩張一樣重要。',
                   'QN': '–NH₂ 的孤電子對推進環裡，變成 C4′＝N4′：+1 跑到 N4′。環不再是芳香環，所以份量比較小。'}}
PYR_I = {'y1': three('pi:C5p-C6p', 'pi:C4p-C5p', 'pi:C5p-C6p', P_FORMS['forms']), 'y2': three('pi:C2p-N3p', 'pi:C2p-N3p', 'pi:C4p-N3p', P_FORMS['forms']),
         'y3': three('pi:C4p-N4p', 'p:N4p', 'p:N4p', P_FORMS['forms']), 'y4': three('p:N1p', 'pi:N1p-C6p', 'pi:N1p-C2p', P_FORMS['forms'])}
PYR_H = {k: dict(zip(('QN', 'QA', 'QB'), PYR_I[k].values())) for k in PYR_I}
def pyr_rows(*stops):
    """the four π pairs of the pyrimidine. pyr_rows(PYR_I): that form all the way; pyr_rows((t0, PYR_I), (t1, PYR_H)): it takes the H⁺ in between.
    The arrows of that change are hidden (y1, y3, y4): the N4′ pair that takes the H⁺ lies in the ring's plane and has its own arrow;
    these three only redraw the ring from one resonance drawing to another."""
    if isinstance(stops[0], dict): return [{'id': k, 'at': stops[0][k]} for k in PYR_I]
    return [{'id': k, 'path': [[t, S[k]] for t, S in stops], 'arrow': {'show': False}} for k in PYR_I]
def thz_rows(*stops):
    """the thiazolium's π pairs: thz_rows((TA0, TS0)) or thz_rows((t0, TA0, TS0), (t1, YA0, YS0))"""
    if len(stops) == 1: return [{'id': 'ta', 'at': stops[0][0]}, {'id': 'ts', 'at': stops[0][1]}, {'id': 'tc', 'at': 'pi:C4-C5'}]
    return [{'id': 'ta', 'path': [[t, A] for t, A, S in stops]}, {'id': 'ts', 'path': [[t, S] for t, A, S in stops]}, {'id': 'tc', 'at': 'pi:C4-C5'}]
BLANK = {'name': {'text': ''}}                          # an atom whose π pairs are redrawn, but which the words never mention: the engine asks for a name, so it gets an empty one
PYR_NAMES = {k: BLANK for k in ('C2p', 'N3p', 'C4p', 'C5p', 'C6p')}
def lp(a, d): return {'lp': a, 'dir': r4(d)}
LP_N3P = {'at': lp('N3p', unit(sub(P['N3p'], mul(add(P['N3p'], P['C6p']), 0.5))))}
def ang3(a, b, c): return math.degrees(math.acos(max(-1, min(1, dot(unit(sub(a, b)), unit(sub(c, b)))))))
if __name__ == '__main__':
    for t in (('S1', 'C2', 'N3'), ('C2', 'N3', 'C4'), ('N3', 'C4', 'C5'), ('C4', 'C5', 'S1'), ('C5', 'S1', 'C2')): print('角', t, round(ang3(*(P[x] for x in t)), 1))
    print('C2–N4′ %.2f Å' % norm(P['N4p']), 'N4p', r4(P['N4p']), 'ΦT %.0f ΦP %.0f' % (dih(P['C5p'], P['C7p'], P['N3'], P['C2']), dih(P['N3'], P['C7p'], P['C5p'], P['C4p'])))
    ks = list(P); print('最近的不相連原子', sorted((round(norm(sub(P[a], P[b])), 2), a, b) for i, a in enumerate(ks) for b in ks[i+1:] if norm(sub(P[a], P[b])) > 1.85)[:6])
