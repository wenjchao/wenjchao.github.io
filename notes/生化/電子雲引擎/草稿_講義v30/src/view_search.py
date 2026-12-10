# Which angle shows a tab with the least overlap (atom circles, charge circles and δ+ marks of different atoms, at progress 0, .25, .5, .75, 1)?
# usage: ~/Courses/.ecloud-venv/bin/python src/view_search.py forms/x.json TAB        (prints the form's own view first, then the 12 best)
import asyncio, json, math, os, sys, tempfile
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ENG = os.path.join(HERE, '..', '..', '草稿_v0.8.0', 'ecloud.js')
formf, ti = sys.argv[1], int(sys.argv[2]); OF = 1.12; PS = [0, 0.25, 0.5, 0.75, 1]
pf = os.path.join(tempfile.mkdtemp(), 'v.html')
open(pf, 'w', encoding='utf-8').write('<!doctype html><html><head><meta charset="utf-8"></head><body><div id="m" style="width:800px"></div><script>%s</script></body></html>' % open(ENG, encoding='utf-8').read())
JS = """([form, tab, views, PS]) => { const box = document.getElementById('m'); box.innerHTML = '';
  const inst = ECloud.create(box, form, {theme: 'light', state: {tab}}); inst.set({tab}); const out = [];
  for (const v of views) { const row = []; for (const p of PS) { inst.set(v ? {p, yaw: v[0], pitch: v[1]} : {p}); const F = inst.frame(), D = inst.derive();
    row.push({atoms: F.atoms.filter(a => !a.key.endsWith('#words')).map(a => [a.key.slice(1), a.x, a.y, a.r]), est: D.estS, formal: D.formalS}); } out.push(row); }
  inst.destroy(); return out; }"""
def ov(a, b): return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
def clutter(row, atoms):
    tot = 0; worst = {}
    for F in row:
        O = []
        for k, x, y, r in F['atoms']:
            at = atoms.get(k, {}); q = F['est'].get(k, 0); fq = F['formal'].get(k, 0); O.append((k, 'atom', [x - r, y - r, x + r, y + r]))
            if at.get('el') not in ('H', 'R') and abs(q) >= 0.1:
                R = max(7 + 8 * min(1, abs(q)), 0 if abs(abs(q) - round(abs(q))) < 0.05 else 13); cy = y - (r + R + 3); O.append((k, '電荷', [x - R, cy - R, x + R, cy + R]))
            if at.get('el') == 'H' and abs(fq) < 0.05 and q - fq >= 0.1: O.append((k, 'δ+', [x + 16 * OF - 2, y - 8 * OF - 10, x + 16 * OF + 16, y - 8 * OF + 4]))
        for i in range(len(O)):
            for j in range(i + 1, len(O)):
                if O[i][0] == O[j][0]: continue
                a = ov(O[i][2], O[j][2])
                if a > 0: tot += a; w = '%s %s / %s %s' % (O[i][:2] + O[j][:2]); worst[w] = max(worst.get(w, 0), a)
    return tot, sorted(((v, k) for k, v in worst.items()), reverse=True)[:8]
async def main():
    form = json.load(open(formf, encoding='utf-8')); T = form['tabs'][ti] if 'tabs' in form else form; atoms = {a['id']: a for a in T['atoms']}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome'); pg = await b.new_page(); await pg.goto('file://' + pf)
        own = (await pg.evaluate(JS, [form, ti, [None], PS]))[0]; t, w = clutter(own, atoms); print('現在的視角', T.get('view') or form.get('view'), '重疊 %.0f' % t); [print('   %5.0f  %s' % x) for x in w]
        views = [[y / 10, p / 10] for y in range(-31, 32) for p in (-6, -4, -2, 2, 3, 4, 5, 6, 7, 8)]
        rows = await pg.evaluate(JS, [form, ti, views, PS]); res = sorted((clutter(r, atoms)[0], v) for r, v in zip(rows, views))
        for t, v in res[:12]: print('  重疊 %5.0f  yaw %.1f  pitch %.1f' % (t, v[0], v[1]))
        await b.close()
asyncio.run(main())
