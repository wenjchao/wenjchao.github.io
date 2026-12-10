# Places the atom names and notes of a form where they cover the least: atoms, charge circles, δ+ marks, hybridisation badges,
# label words, bonds and each other, as the engine draws the model from its default angle, at several moments of the reaction.
# usage: python3 src/place_names.py examples/nad.json [more forms]     (edits the forms in place; needs Python Playwright and Chrome)
# It only moves names, notes, placard words and hybridisation badges ("at", "anchor", "labelAt", "hybAt"); it never changes chemistry.
# Run it after a form's generator.
import asyncio, json, math, os, sys
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
OF = 1.12                                  # the kit scales a name's offset by this
STATES = [0, 0.25, 0.5, 0.75, 1]
def tw(text, fs): return sum(fs if ord(c) > 11904 else 0.62 * fs for c in str(text))
def text_at(v, p):
    if isinstance(v, list): out = ''; [out := x[1] for x in v if x[0] <= p + 1e-9]; return out
    return v or ''
def overlap(a, b): return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
def seg_in_box(x1, y1, x2, y2, bx):
    n = 0
    for i in range(11):
        x, y = x1 + (x2 - x1) * i / 10, y1 + (y2 - y1) * i / 10
        if bx[0] <= x <= bx[2] and bx[1] <= y <= bx[3]: n += 1
    return n * math.hypot(x2 - x1, y2 - y1) / 10
JS = """([form, tab, p]) => {
  const box = document.getElementById('m'); box.innerHTML = '';
  const inst = ECloud.create(box, form, {theme: 'light', state: {tab}}); inst.set({tab, p});
  const f = inst.frame(), D = inst.derive();
  const bonds = Object.keys(D.sig).filter(k => D.sig[k] + (D.pi[k] || 0) > 0.5).map(k => k.split('|'));
  const out = {box: f.box, atoms: f.atoms, est: D.estS, formal: D.formalS, bonds}; inst.destroy(); return out; }"""
async def place(path):
    form = json.load(open(path, encoding='utf-8'))
    tabs = form.get('tabs') or [form]
    eng = open(os.path.join(ROOT, 'ecloud.js'), encoding='utf-8').read()
    pf = os.path.join('/tmp' if not os.environ.get('TMPDIR') else os.environ['TMPDIR'], 'place_names.html')
    open(pf, 'w', encoding='utf-8').write('<!doctype html><html><head><meta charset="utf-8"></head><body><div id="m" style="width:800px"></div><script>%s</script></body></html>' % eng)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome'); pg = await b.new_page(); await pg.goto('file://' + pf)
        for ti, T in enumerate(tabs):
            atoms = {a['id']: a for a in T['atoms']}
            frames = {p: await pg.evaluate(JS, [form, ti, p]) for p in STATES}
            # what is already on the screen at each moment
            obs = {}
            for p, F in frames.items():
                pos = {a['key'][1:]: a for a in F['atoms'] if not a['key'].endswith('#words')}
                O = []
                for k, a in pos.items():
                    O.append(('atom', [a['x'] - a['r'], a['y'] - a['r'], a['x'] + a['r'], a['y'] + a['r']]))
                    at = atoms.get(k, {}); q = F['est'].get(k, 0); f = F['formal'].get(k, 0)
                    if at.get('el') not in ('H', 'R') and abs(q) >= 0.1:
                        R = max(7 + 8 * min(1, abs(q)), 0 if abs(abs(q) - round(abs(q))) < 0.05 else 13); cy = a['y'] - (a['r'] + R + 3)
                        O.append(('chg', [a['x'] - R, cy - R, a['x'] + R, cy + R]))
                    if at.get('el') == 'H' and abs(f) < 0.05 and q - f >= 0.1:
                        O.append(('delta', [a['x'] + 16 * OF - 2, a['y'] - 8 * OF - 10, a['x'] + 16 * OF + 16, a['y'] - 8 * OF + 4]))
                for a in F['atoms']:
                    if a['key'].endswith('#words'): O.append(('words:' + a['key'][1:-6], [a['x'] - a['r'], a['y'] - 9, a['x'] + a['r'], a['y'] + 5]))
                # a label (R) has no ball: where its words hang from
                for a in F['atoms']:
                    if a['key'].endswith('#words'): pos[a['key'][1:-6]] = {'x': a['ax'], 'y': a['ay'], 'r': 0, 'label': True}
                segs = [(pos[u]['x'], pos[u]['y'], pos[v]['x'], pos[v]['y'], u, v) for u, v in F['bonds'] if u in pos and v in pos]
                obs[p] = (O, segs, pos, F['box'])
            # the labels to place: atom names, then notes
            labels = []
            for a in T['atoms']:
                if 'name' not in a: continue
                nmv = a['name'] if isinstance(a['name'], dict) else {'text': a['name']}
                labels.append({'kind': 'name', 'atom': a['id'], 'obj': a, 'text': nmv.get('text'), 'fs': 11.5, 'scale': OF, 'win': nmv.get('t')})
            for a in T['atoms']:
                if a['el'] == 'R' and a.get('label'):
                    labels.append({'kind': 'placard', 'atom': a['id'], 'obj': a, 'text': a['label'], 'fs': 13, 'scale': 1, 'win': None})
            for a in T['atoms']:                    # the sp²/sp³ badge moves too (0.8.0): placed like a name, as a fixed-size box
                if a['el'] in ('C', 'N', 'O') and a.get('hyb') is not False:
                    labels.append({'kind': 'hyb', 'atom': a['id'], 'obj': a, 'text': 'sp³', 'fs': 11, 'scale': OF, 'win': None})
            for n in T.get('notes') or []:
                labels.append({'kind': 'note', 'atom': n['atom'], 'obj': n, 'text': n.get('text'), 'fs': 13, 'scale': 1, 'win': n.get('t')})
            def boxes(L, dx, dy, anc):
                out = []
                for p, (O, segs, pos, fb) in obs.items():
                    w = L['win']
                    if w and not (w[0] - 1e-9 <= p <= w[1] + 1e-9): continue
                    tx = text_at(L['text'], p); a = pos.get(L['atom'])
                    if not tx or not a: continue
                    if L['kind'] == 'hyb':
                        X, Y = a['x'] + dx, a['y'] + dy; out.append((p, [X - 2, Y - 13, X + 30, Y + 4], (X + 14, Y - 4.5))); continue
                    width = tw(tx, L['fs']); x = a['x'] + dx; y = a['y'] + dy
                    x0 = x - width / 2 if anc == 'middle' else (x - width if anc == 'end' else x)
                    # where the eye takes the label to be: the middle of its first two characters on the side it hangs from
                    hw = min(width, 2 * L['fs']) / 2
                    hx = x0 + width / 2 if anc == 'middle' else (x0 + width - hw if anc == 'end' else x0 + hw)
                    out.append((p, [x0 - 2, y - L['fs'] * 0.9, x0 + width + 2, y + L['fs'] * 0.3], (hx, y - 0.3 * L['fs'])))
                return out
            def cost(L, dx, dy, anc, placed):
                c = 0
                for p, bx, head in boxes(L, dx, dy, anc):
                    O, segs, pos, fb = obs[p]
                    for kind, ob in O:
                        if kind == 'words:' + L['atom']: continue
                        c += overlap(bx, ob) * (2 if kind == 'atom' or kind.startswith('words') else 1)
                    # a name must sit nearer its own atom than any other atom, or it reads as the other atom's name
                    if L['kind'] != 'placard':
                        a = pos.get(L['atom'])
                        dist = lambda q: (head[0] - q['x']) ** 2 + (head[1] - q['y']) ** 2
                        own = dist(a)
                        own_h = atoms.get(L['atom'], {}).get('el') == 'H'
                        rivals = [dist(q) for k2, q in pos.items() if k2 != L['atom'] and not q.get('label') and (own_h or atoms.get(k2, {}).get('el') != 'H')]
                        near = min(rivals, default=1e9)                       # (squared distances from the label's head to each atom)
                        if near + 36 < own: c += 300                          # nearer another atom: reads as that atom's name
                        elif own > 0.36 * near: c += 600                       # about as near another atom: you cannot tell whose (worse than covering an H)
                    for s in segs:                                            # a name lying on another atom's bond hides it (its own bonds
                        if L['atom'] in s[4:]: continue                       # are not counted: a C with three bonds has no other room)
                        c += 6 * seg_in_box(*s[:4], bx)
                    for pb in placed.get(p, []): c += 20 * overlap(bx, pb)          # words on words cannot be read at all
                    if bx[0] < fb[0] + 4 or bx[2] > fb[0] + fb[2] - 4 or bx[1] < fb[1] + 4 or bx[3] > fb[1] + fb[3] - 4: c += 400
                return c
            def best_for(L, placed):
                r = 16 if atoms.get(L['atom'], {}).get('el') not in ('H', 'R') else (9 if atoms.get(L['atom'], {}).get('el') == 'H' else 4)
                best = None
                for deg in range(0, 360, 15):
                    th = math.radians(deg); cx, cy = math.cos(th), -math.sin(th)
                    anc = 'start' if cx > 0.35 else ('end' if cx < -0.35 else 'middle')
                    for dist in ((r + 4, r + 10, r + 18) if L['kind'] == 'hyb' else (r + 6, r + 14, r + 24, r + 36, r + 50)):
                        if L['kind'] == 'hyb':                       # the badge's box centre goes out along the direction
                            dx = dist * cx - 14 + 16 * cx; dy = dist * cy + 4.5 - 8.5 * cy
                        else: dx = dist * cx; dy = dist * cy + 0.3 * L['fs']
                        c = cost(L, dx, dy, anc, placed) + 0.4 * dist
                        if best is None or c < best[0]: best = (c, dx, dy, anc)
                return best
            placed = {}
            todo = list(labels)
            while todo:
                first = [L for L in todo if L['kind'] != 'hyb'] or todo       # names, notes and placards first; the sp badges fit around them
                scored = [(best_for(L, placed), L) for L in first]
                (c, dx, dy, anc), L = max(scored, key=lambda x: x[0][0])        # the most crowded label first
                todo.remove(L)
                for p, bx, head in boxes(L, dx, dy, anc): placed.setdefault(p, []).append(bx)
                at = [round(dx / L['scale']), round(dy / L['scale'])]
                if L['kind'] == 'placard':
                    L['obj']['labelAt'] = at; L['obj']['labelAnchor'] = anc
                elif L['kind'] == 'hyb':
                    L['obj']['hybAt'] = at
                elif L['kind'] == 'name':
                    nmv = L['obj']['name'] if isinstance(L['obj']['name'], dict) else {'text': L['obj']['name']}
                    nmv['at'] = at; nmv['anchor'] = anc; L['obj']['name'] = nmv
                else:
                    L['obj']['at'] = at; L['obj']['anchor'] = anc
                print('  tab %d %-5s %-12s → at %s %-6s (left over: %.0f)' % (ti, L['kind'], L['atom'], at, anc, c))
        await b.close()
    open(path, 'w', encoding='utf-8').write(json.dumps(form, ensure_ascii=False, indent=1) + '\n')
    print('placed the names in', path)
for f in sys.argv[1:]: asyncio.run(place(f))
