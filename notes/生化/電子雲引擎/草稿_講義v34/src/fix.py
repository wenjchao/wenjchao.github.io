# v34 = v33 with four models changed. Reads the forms of 草稿_講義v33 (left alone) and writes forms/ here.
# All four are the same question: a C=O with a –COO⁻ right beside it. Lying in one plane → one π cloud; turned away → two clouds.
#   0.8 ②, 0.9 ② : free pyruvate: the –COO⁻ is turned to 80° (as in 1_route ① of v33)
#   3_citrate_synthase ② : oxaloacetate held by the enzyme: 30° → 14° (5CTS: 15°), and one cloud
#   2.4_tpp ② : α-ketoglutarate before it is bound: 26° → 0°, and one cloud
# usage: python3 src/fix.py
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'forms'); SRC = os.path.join(HERE, '..', '..', '草稿_講義v33', 'forms')
sub = lambda a, b: [x - y for x, y in zip(a, b)]; dot = lambda a, b: sum(x * y for x, y in zip(a, b)); r4 = lambda v: [round(x, 4) for x in v]
cross = lambda a, b: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def unit(v): n = math.sqrt(dot(v, v)); return [x / n for x in v]
def dih(b1, b2, b3):
    n1, n2 = cross(b1, b2), cross(b2, b3); return math.degrees(math.atan2(dot(cross(n1, n2), b2) / math.sqrt(dot(b2, b2)), dot(n1, n2)))
def spin(v, u, deg):
    th = math.radians(deg); c, s, k, d = math.cos(th), math.sin(th), cross(u, v), dot(u, v); return [v[i] * c + k[i] * s + u[i] * d * (1 - c) for i in range(3)]
def first(A, i): return A[i]['pos'][0][1]                        # how the form places atom i at the first stop
def turn(A, o, k, c, oa, ob, to):
    """turns the –COO⁻ (c, oa, ob) beside the ketone (k, o) at the first stop, until o–k–c–ob is `to` degrees"""
    u = unit(first(A, c)['dir']); now = dih([-x for x in first(A, o)['dir']], u, first(A, ob)['dir'])
    for q in (oa, ob): first(A, q)['dir'] = r4(spin(first(A, q)['dir'], u, to - now))
atoms = lambda t: {a['id']: a for a in t['atoms']}
def f08(f):
    A = atoms(f['tabs'][1])
    for o, d in (('KO1', -80), ('KO2', 100)): A[o]['pos'] = {'from': 'K', 'zm': ['C0', 120, 'O1', d], 'len': 1.2}
    A['K']['name']['at'] = [-24, 44]; n = f['tabs'][1]['notes'][0]; assert n['text'].startswith('羧基碳'); n['at'] = [56, 14]      # the two captions at the carboxyl C: off the clouds that are there now
    f['footer'] += '。丙酮酸的 –COO⁻ 和 C=O 差 80°：照計算擺的（Schmidt、Gready 2000，只讀到摘要）。'
def f09(f):
    c = next(c for c in f['tabs'][1]['controls'] if c['id'] == 'rot'); assert c['start'] == 90; c['start'] = 10
    f['footer'] += '丙酮酸一開始的 –COO⁻ 和 C=O 差 80°（滑桿的 10°），照計算擺的（Schmidt、Gready 2000，只讀到摘要）。轉到兩邊躺在同一個平面時（90°），兩片 π 雲應該連起來；引擎不能跟著滑桿換，所以還是畫成分開。'
def cs(f):
    t = f['tabs'][1]; A = atoms(t)
    nk = unit(cross(first(A, 'XO')['dir'], first(A, 'X3')['dir']))                              # nudges that keep Arg329's hydrogen bond from getting too short: the carbon 3° inside the ketone's plane …
    for q in ('X1', 'X1a', 'X1b'): first(A, q)['dir'] = r4(spin(first(A, q)['dir'], nk, -3))
    turn(A, 'XO', 'X2', 'X1', 'X1a', 'X1b', -14)
    nc = unit(cross(first(A, 'X1a')['dir'], first(A, 'X1b')['dir']))                            # … and the two O 2° inside their own plane
    for q in ('X1a', 'X1b'): first(A, q)['dir'] = r4(spin(first(A, q)['dir'], nc, 2))
    t['pi'] = [{'id': 'x', 'atoms': ['XO', 'X2', 'X1', 'X1a', 'X1b']} if p['id'] == 'x' else p for p in t['pi'] if p['id'] != 'c1']
    f['footer'] += '② 的草醯乙酸，酮和旁邊的 –COO⁻ 差 14°，照 5CTS（15°）；雞的其他晶體（1CSH、1CSI、1AL6）還更平，所以 π 雲連成一片。'
def tpp(f):
    t = f['tabs'][1]; A = atoms(t); turn(A, 'O2', 'CA', 'C1', 'O1a', 'O1b', 0)
    t['pi'] = [{'id': 'co', 'atoms': ['O2', 'CA', 'C1', 'O1a', 'O1b']} if p['id'] == 'co' else p for p in t['pi'] if p['id'] != 'coo']
    f['footer'] += '② 開頭的 α-酮戊二酸，酮和旁邊的 –COO⁻ 擺在同一個平面，π 雲連成一片：這個酵素沒找到還沒接上的晶體，照另一種也用 TPP 的酵素（PDB 6N2O，解析度 2.8 Å，差 0°）。'
FIX = {'0.8.json': f08, '0.9.json': f09, '3_citrate_synthase.json': cs, '2.4_tpp.json': tpp}
for fn in sorted(os.listdir(SRC)):
    if not fn.endswith('.json'): continue
    f = json.load(open(os.path.join(SRC, fn), encoding='utf-8'))
    if fn in FIX: FIX[fn](f)
    json.dump(f, open(os.path.join(OUT, fn), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
