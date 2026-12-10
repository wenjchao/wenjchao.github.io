# 0.8.0: omission standard v1 — the water that takes the H⁺ is a participant (標準「用的時候要注意」), so it is drawn in 3D too.
# Run from the version folder: python3 src/redraw_06.py   (edits examples/0.6.json in place; running it twice gives the same file)
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(HERE, '..', 'examples', '0.6.json')
d = json.load(open(F, encoding='utf-8'))
OFF = [60, 90, 0]      # the water's turn about its axis, picked on screen so its H do not cover other atoms (default view)
for ti, t in enumerate(d['tabs']):
    ids = {a['id']: a for a in t['atoms']}
    for m in t['mols']:
        if m['id'] == 'W': m.pop('stage', None)
    H = ids['H']
    start, end = H['pos'][0][1], H['pos'][-1][1]          # the H leaves its atom along one fixed direction
    X = start['from']
    # a C–H is hardly polar: its H sits 2.4 Å from the water's O at the start, not in a strong hydrogen bond (the O–H of acetic acid does H-bond)
    if X != 'O2': end['len'] = 2.5
    ow = {k: v for k, v in end.items()}
    ow['len'] = round(end['len'] + 0.97, 3)                 # the water's O waits where the H ends up, one O–H length further out
    ids['Ow']['pos'] = ow
    ids['Hw1']['pos'] = {'from': 'Ow', 'tet': X, 'phi': OFF[ti], 'len': 0.97}
    ids['Hw2']['pos'] = {'from': 'Ow', 'tet': X, 'phi': OFF[ti] + 120, 'len': 0.97}
    for e in t['electrons']:
        if e.get('at') == 'lp:Ow' or (isinstance(e.get('at'), dict) and e['at'].get('lp') == 'Ow'):
            e['at'] = {'lp': 'Ow', 'dir': {'tet': X, 'phi': OFF[ti] + 240}}
    ids['Ow']['name'] = {'text': '水的 O', 'at': [26, -14], 'anchor': 'start'}
    ids['Ow']['hybAt'] = [-34, 8]
# tab ① (ethane): from the page's default angle one H sat right behind its C (you would count CH₂ and read CH⁻);
# its own angle, found on screen so that no two atoms come closer than 55 px at the start, middle and end
d['tabs'][0]['view'] = {'yaw': -0.65, 'pitch': 0.42}
for sy in d['tabs'][2]['say']:
    sy[1] = sy[1].replace('拔完：乙酸根（0.5 的那個）。', '拔完：乙酸根（和講義 0.5 節是同一個離子）。').replace('拔完：乙酸根（和 0.5 那一頁是同一個離子）。', '拔完：乙酸根（和講義 0.5 節是同一個離子）。')
open(F, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
print('0.6.json: water drawn in 3D in', len(d['tabs']), 'tabs')
