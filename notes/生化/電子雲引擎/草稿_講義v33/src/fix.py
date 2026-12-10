# v33 = v32 with two models changed. Reads the forms of 草稿_講義v32 (left alone) and writes forms/ here.
#   1_route ① : the –COO⁻ beside the ketone of free oxaloacetate is turned to 80° out of the ketone's plane (v32: 31°, picked only to keep the atoms from crowding).
#   nad       : what lies in one plane is one π cloud: ketone + the –COO⁻ beside it (oxaloacetate), and the ring + CONH₂ (NAD). Positions and electrons are the same.
# usage: python3 src/fix.py
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'forms'); SRC = os.path.join(HERE, '..', '..', '草稿_講義v32', 'forms')
sub = lambda a, b: [x - y for x, y in zip(a, b)]; dot = lambda a, b: sum(x * y for x, y in zip(a, b))
cross = lambda a, b: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def dih(p, q, r, s):
    b1, b2, b3 = sub(q, p), sub(r, q), sub(s, r); n1, n2 = cross(b1, b2), cross(b2, b3)
    return math.degrees(math.atan2(dot(cross(n1, n2), b2) / math.sqrt(dot(b2, b2)), dot(n1, n2)))
def spin(v, u, th):
    c, s, k, d = math.cos(th), math.sin(th), cross(u, v), dot(u, v); return [v[i] * c + k[i] * s + u[i] * d * (1 - c) for i in range(3)]
def route(f):
    t = f['tabs'][0]; A = {a['id']: a for a in t['atoms']}; P = {k: a['pos'] for k, a in A.items()}
    ax = sub(P['C6'], P['C3']); u = [x / math.sqrt(dot(ax, ax)) for x in ax]; th = math.radians(80 - dih(P['O3'], P['C3'], P['C6'], P['O6b']))
    for o in ('O6a', 'O6b'): A[o]['pos'] = [round(c + x, 4) for c, x in zip(P['C6'], spin(sub(P[o], P['C6']), u, th))]
    t['view'] = {'yaw': 0.1, 'pitch': 0.2}; A['C3']['name']['at'] = [20, -17]      # seen from where nothing hides anything else; the name off the C–C bond
    f['footer'] += '草醯乙酸的酮和旁邊的 –COO⁻ 差 80°：照丙酮酸的計算擺的（Schmidt、Gready 2000，只讀到摘要），草醯乙酸自己沒找到數據。被酶抓住時會躺平，見 NAD⁺ 的模型。'
def nad(f):
    f['pi'] = [{'id': 'ring', 'atoms': ['N1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'O7', 'N7']}, {'id': 'mal', 'atoms': ['O2m', 'C2m', 'C1m', 'O1a', 'O1b']}] + [p for p in f['pi'] if p['id'] in ('c4', 'his')]
    f['footer'] += '躺在同一個平面的連成一片 π 雲：草醯乙酸的酮和旁邊的 –COO⁻（PDB 4WLO，人的酵素，解析度 2.5 Å，差 1° 左右）、NADH 的環和 CONH₂（同一個結構，差 2°）。'
for fn in sorted(os.listdir(SRC)):
    if not fn.endswith('.json'): continue
    f = json.load(open(os.path.join(SRC, fn), encoding='utf-8'))
    if fn == '1_route.json': route(f)
    if fn == 'nad.json': nad(f)
    json.dump(f, open(os.path.join(OUT, fn), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
