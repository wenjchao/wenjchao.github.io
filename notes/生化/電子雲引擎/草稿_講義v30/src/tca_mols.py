# The carboxylic acids of the cycle that have neither phosphorus nor a metal, as whole molecules that stand still (used by make_1b_tour.py).
# Carbons are numbered as in citrate: C1–C2 = the acetyl arm, C3 = the middle, C4–C5 = the other arm, C6 = the carboxylate on the middle.
from geo import *
import itertools
UP, DN = [0, 0.577, 0.816], [0, 0.577, -0.816]
def vol(P, c, a, b, d): return dot(cross(sub(P[a], P[c]), sub(P[b], P[c])), sub(P[d], P[c]))       # > 0: S, < 0: R (priorities a > b > d)
def two_more(P, c, a, b):
    """the two other tetrahedral directions at c, given neighbours a and b"""
    u, v = unit(sub(P[a], P[c])), unit(sub(P[b], P[c])); m = unit(add(u, v)); n = unit(cross(u, v))
    return [add(mul(m, -0.577), mul(n, 0.816)), add(mul(m, -0.577), mul(n, -0.816))]
XY = {'C1': [-1.73, 0], 'O1a': [-1.73, 1], 'O1b': [-2.6, -0.5], 'C2': [-0.87, -0.5], 'C3': [0, 0], 'O3': [0, -1], 'C4': [0.87, -0.5], 'O4': [0.87, -1.5],
      'C5': [1.73, 0], 'O5a': [1.73, 1], 'O5b': [2.6, -0.5], 'C6': [0, 1], 'O6a': [-0.87, 1.5], 'O6b': [0.87, 1.5]}
BS = None
def frame(kind):
    """the molecule without its carboxylate O and O–H hydrogens"""
    P, H, bonds, oh, dbl = {'C3': [0, 0, 0]}, {}, [], [], None
    P['C4'] = mul(ang(325.5), 1.53)
    ket = {'oaa': ('C3', 'O3'), 'oxs': ('C4', 'O4'), 'akg': ('C4', 'O4')}.get(kind)
    if kind == 'aco':                                    # cis-aconitate: flat at C3=C4, the two carboxylates C5 and C6 on the same side
        P['C2'], P['C4'], P['C6'] = mul(ang(150), 1.51), mul(ang(30), 1.34), mul(ang(270), 1.50); P['C5'] = add(P['C4'], mul(ang(330), 1.50))
        P['C1'] = add(P['C2'], mul(ang(219), 1.53)); H['H4'] = ('C4', ang(90)); dbl = ('C3', 'C4')
        bonds += [['C1', 'C2'], ['C2', 'C3'], ['C3', 'C4'], ['C4', 'C5'], ['C3', 'C6']]
        for k, v in enumerate(two_more(P, 'C2', 'C3', 'C1')): H['H2%s' % 'ab'[k]] = ('C2', v)
        coos = [('C1', 'C2'), ('C5', 'C4'), ('C6', 'C3')]
    else:
        sp2 = ket and ket[0] == 'C4'
        P['C5'] = add(P['C4'], mul(ang(25.5 if sp2 else 34.5), 1.53)); bonds += [['C3', 'C4'], ['C4', 'C5']]; coos = [('C5', 'C4')]
        if kind != 'oaa':
            P['C2'] = mul(ang(214.5), 1.54); P['C1'] = add(P['C2'], mul(ang(145.5), 1.53)); bonds += [['C1', 'C2'], ['C2', 'C3']]; coos.append(('C1', 'C2'))
            for k, v in enumerate(two_more(P, 'C2', 'C3', 'C1')): H['H2%s' % 'ab'[k]] = ('C2', v)
        # which side of the chain C6 is on: the acetyl arm of citrate is the pro-S one; C3 of D-isocitrate is S; oxaloacetate keeps citrate's place
        if kind == 'akg':
            for k, v in enumerate((UP, DN)): H['H3%s' % 'ab'[k]] = ('C3', v)
        else:
            Q = dict(P); Q['C2'] = mul(ang(214.5), 1.54)
            for a, b in ((UP, DN), (DN, UP)):
                Q['C6'] = mul(a, 1.53); Q['x'] = b
                if (vol(Q, 'C3', 'x', 'C6', 'C2') if kind in ('cit', 'oaa') else vol(Q, 'C3', 'C6', 'C4', 'C2')) > 0: break
            P['C6'] = Q['C6']; bonds.append(['C3', 'C6']); coos.append(('C6', 'C3'))
            if kind == 'cit': P['O3'] = mul(b, 1.43); oh.append(('O3', 'C3')); bonds.append(['C3', 'O3'])
            elif kind == 'oaa': P['O3'] = mul(unit(add(unit(P['C4']), unit(P['C6']))), -1.22); bonds.append(['C3', 'O3'])
            else: H['H3'] = ('C3', b)
        if sp2: P['O4'] = add(P['C4'], mul(ang(265.5), 1.22)); bonds.append(['C4', 'O4'])
        else:
            m = two_more(P, 'C4', 'C3', 'C5')
            if kind == 'iso':
                for a, b in (m, m[::-1]):
                    P['O4'] = add(P['C4'], mul(a, 1.43))
                    if vol(P, 'C4', 'O4', 'C5', 'C3') < 0: break              # O > C5 (O,O,O) > C3 (C,C,H): R
                H['H4'] = ('C4', b); oh.append(('O4', 'C4')); bonds.append(['C4', 'O4'])
            else:
                for k, v in enumerate(m): H['H4%s' % 'ab'[k]] = ('C4', v)
    for h, (c, v) in H.items(): P[h] = add(P[c], mul(v, 1.09)); bonds.append([c, h])
    cob = [['C%s' % c[1], 'O%s%s' % (c[1], k)] for c, _ in coos for k in 'ab']
    return P, bonds + cob + [[o, 'HO'] for o, _ in oh], coos, oh, ket, dbl
def full(P, coos, oh, ts, hs):
    Q = dict(P)
    for (c, n), t in zip(coos, ts):
        u = unit(sub(P[c], P[n])); e1 = unit(cross(u, [0, 0, 1] if abs(u[2]) < 0.9 else [1, 0, 0])); e2 = cross(u, e1)
        w = add(mul(e1, math.cos(math.radians(t))), mul(e2, math.sin(math.radians(t))))
        for s, k in ((1, 'a'), (-1, 'b')): Q['O%s%s' % (c[1], k)] = add(P[c], mul(add(mul(u, 0.5), mul(w, s * 0.866)), 1.25))
    for (o, c), t in zip(oh, hs): Q['HO'] = zm(Q[o], P[c], 109, P['C5'] if c == 'C4' else P['C6'], t, 0.97)
    return {k: [v[0], -v[1], -v[2]] for k, v in Q.items()}              # turned over about the chain, so that C6 is up in 3D as it is in 2D
def crowd(Q, bonds, yaw, pitch):
    """how much the atoms (and the charge circles above the O and the C of C–O) cover each other, other bonds included, on the engine's screen"""
    S = {k: scr(v, yaw, pitch) for k, v in Q.items()}; R = {k: 9 if k[0] == 'H' else 17 for k in Q}; near = {frozenset(b) for b in bonds}; tot = 0
    chg = {k: (S[k][0], S[k][1] - 33) for k in Q if k[0] == 'O' or (k[0] == 'C' and any(x[0] == 'O' for b in bonds if k in b for x in b))}
    ks = list(Q)
    for a in range(len(ks)):
        for b in range(a):
            d = math.dist(S[ks[a]], S[ks[b]]) - R[ks[a]] - R[ks[b]] - (2 if frozenset((ks[a], ks[b])) in near else 8)
            if d < 0: tot += d * d
        for k, q in chg.items():
            if k != ks[a]:
                d = math.dist(S[ks[a]], q) - R[ks[a]] - 14
                if d < 0: tot += 0.6 * d * d
        for x, y in bonds:
            if ks[a] in (x, y): continue
            ax, ay = S[x]; bx, by = S[y]; px, py = S[ks[a]]; L2 = (bx - ax) ** 2 + (by - ay) ** 2 or 1; t = max(0, min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / L2))
            d = math.dist((px, py), (ax + t * (bx - ax), ay + t * (by - ay))) - R[ks[a]] - 3
            if d < 0: tot += 0.5 * d * d
    return tot
def build(kind):
    P, bonds, coos, oh, ket, dbl = frame(kind); bset = {frozenset(x) for x in bonds}
    ok = []
    for ts in itertools.product(range(0, 180, 30), repeat=len(coos)):
        for hs in itertools.product(range(0, 360, 90), repeat=len(oh)):
            Q = full(P, coos, oh, ts, hs); ids = list(Q); nb = {i: {j for x in bset if i in x for j in x if j != i} for i in ids}; d = 9; oo = 9
            for a in range(len(ids)):
                for b in range(a):
                    i, j = ids[a], ids[b]
                    if frozenset((i, j)) in bset or nb[i] & nb[j]: continue
                    e = norm(sub(Q[i], Q[j])); d = min(d, e)
                    if i[0] == j[0] == 'O': oo = min(oo, e)
            ok.append((min(d / 2.2, oo / 2.9, 1), oo, d, ts, hs))
    best3 = max(x[0] for x in ok); good = [x for x in ok if x[0] >= best3 - 0.02]
    flat = kind in ('aco', 'oxs', 'akg', 'oaa')
    best = None
    for _, oo, d, ts, hs in good:
        Q = full(P, coos, oh, ts, hs)
        for yaw in (-0.5, -0.35, -0.2, -0.05, 0.1, 0.25, 0.4, 0.55):
            for pitch in (0.25, 0.35, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2):
                c = crowd(Q, bonds, yaw, pitch)
                if best is None or c < best[0]: best = (c, yaw, pitch, Q, oo, d)
    print('%s: crowding %.0f at yaw %.2f pitch %.2f; nearest O···O %.2f Å, nearest pair %.2f Å' % (kind, best[0], best[1], best[2], best[4], best[5]))
    Q = best[3]; E, pi = [], []
    for c, _ in coos:
        a, b = 'O%sa' % c[1], 'O%sb' % c[1]
        E.extend([{'at': {'A': 'pi:%s-%s' % (c, a), 'B': 'p:' + a}}, {'at': {'A': 'p:' + b, 'B': 'pi:%s-%s' % (c, b)}}])
        for o in (a, b):
            for sd in (1, -1): E.append({'at': {'lp': o, 'dir': {'tri': c, 'side': sd}}})
        pi.append({'atoms': [a, c, b]})
    if ket:
        E.append({'at': 'pi:%s-%s' % ket}); pi.append({'atoms': [ket[1], ket[0]]})
        for sd in (1, -1): E.append({'at': {'lp': ket[1], 'dir': {'tri': ket[0], 'side': sd}}})
    if dbl: E.append({'at': 'pi:%s-%s' % dbl}); pi.append({'atoms': list(dbl)})
    for o, c in oh:
        for v in two_more(Q, o, c, 'HO'): E.append({'at': {'lp': o, 'dir': r4(v)}})
    atoms = []
    for i in sorted(Q, key=lambda k: (k[0] == 'H', k)):
        a = {'id': i, 'el': i[0], 'mol': 'M', 'pos': r4(Q[i])}
        if i[0] != 'H':
            a['xy'] = XY[i]; a['hyb'] = False
            if kind == 'oaa' and i == 'O3': a['xy'] = [-0.87, -0.5]
            if i in ('C1', 'C2'): a['ring'] = True
        atoms.append(a)
    return {'atoms': atoms, 'bonds': bonds, 'electrons': E, 'pi': pi, 'charge': -len(coos), 'view': {'yaw': best[1], 'pitch': best[2]}}
NAME = {'oaa': '草醯乙酸', 'cit': '檸檬酸', 'aco': '順烏頭酸', 'iso': '異檸檬酸', 'oxs': '草醯琥珀酸', 'akg': 'α-酮戊二酸'}
NC = {'oaa': '四', 'akg': '五'}
MADE = {}
def tab(kind, label, say, names={}):
    m = MADE.setdefault(kind, None) or build(kind); MADE[kind] = m; m = json.loads(json.dumps(m)); A = {a['id']: a for a in m['atoms']}
    for k, v in names.items(): A[k]['name'] = {'text': v}
    if kind == 'oaa': A['C3']['site'] = True
    if kind in ('oxs', 'akg'): A['C4']['site'] = True
    if kind == 'oxs': A['C3']['sub'] = 'α'; A['C4']['sub'] = 'β'
    t = dict(m, label=label, type='其他', equation='%s%s（%s個碳）' % (NAME[kind], {-2: '²⁻', -3: '³⁻'}[m['charge']], NC.get(kind, '六')), mols=[{'id': 'M', 'role': '受質', 'name': NAME[kind]}],
             resonance=[{'forms': ['A', 'B'], 'weights': {'A': 0.5, 'B': 0.5}, 'label': '羧酸根', 'title': '每個 –COO⁻ 的兩個 O 平分負電',
                         'say': {'A': '每個 –COO⁻ 都是一個 O 畫雙鍵、另一個 O 帶 −1。', 'B': '左右換過來。每個 –COO⁻ 其實各換各的，這裡讓它們一起換。'}}],
             twoD={'title': '2D 結構式', 'scale': 38, 'marks': {'O1b': {'charge': [-12, 4]}, 'O5b': {'charge': [12, 4]}, 'O6b': {'charge': [12, -4]}}}, say=[[0, say]])
    t['twoD']['marks'] = {k: v for k, v in t['twoD']['marks'].items() if k in A}
    if kind == 'iso': t['stereo'] = [{'atom': 'C4', 'cip': 'R', 't': [0, 1], 'wedge': {'C4-O4': '後'}, 'text': ''}, {'atom': 'C3', 'cip': 'S', 't': [0, 1], 'wedge': {'C3-C6': '後'}, 'text': ''}]
    if kind == 'oxs': t['stereo'] = [{'atom': 'C3', 'cip': 'S', 't': [0, 1], 'wedge': {'C3-C6': '後'}, 'text': ''}]
    return t
FOOT = '圈裡的數字是估計的電荷：每根 C–O 單鍵 O 拉走約 0.3、C=O 的 π 再偏約 0.2、O–H 的 O 再拉走約 0.3；C–H、C–C 當成不偏；–COO⁻ 的 −1 由兩個 O 平分。這裡只展示分子，沒有畫電子怎麼搬。黃圈：乙醯基帶來的兩個碳。'
def form(fname, title, hint, tabs, ctitle):
    d = {'standard': 3, 'lang': 'zh', 'title': title, 'hint': hint, 'view': tabs[0]['view'], 'footer': FOOT, 'compare': {'kind': '分子', 'title': ctitle, 'names': [t['mols'][0]['name'] for t in tabs]}, 'tabs': tabs}
    if not ctitle: del d['compare']
    save(fname, d)
