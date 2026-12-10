# Screenshots of a form as the engine draws it.
# usage: ~/Courses/.ecloud-venv/bin/python src/shoot.py forms/x.json OUTDIR "tab|p|{}|name" ["tab|p|{\"ctl\":1}|name" …]
#   tab from 0; p = progress 0–1; the third field sets the other controls (and {"_view":{"yaw":..,"pitch":..}} turns the model).
#   writes OUTDIR/name.png: the whole model with its windows and captions.
import asyncio, json, os, sys
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ENG = os.path.join(HERE, '..', '..', '草稿_v0.8.0', 'ecloud.js')
formf, outd = sys.argv[1:3]; shots = sys.argv[3:]; os.makedirs(outd, exist_ok=True)
html = '<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;font-family:system-ui,sans-serif;background:#fff}main{width:800px;padding:10px}</style></head><body><main><div id="m"></div></main><script>%s</script><script>window.__i=ECloud.create("#m",%s,{theme:"light"});</script></body></html>' % (open(ENG, encoding='utf-8').read(), open(formf, encoding='utf-8').read())
pf = os.path.join(outd, '_page.html'); open(pf, 'w', encoding='utf-8').write(html)
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 820, 'height': 1400})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.abspath(pf)); await pg.wait_for_timeout(400)
        for sh in shots:
            tab, p, ctl, name = sh.split('|'); c = json.loads(ctl); view = c.pop('_view', None)
            st = {'tab': int(tab), 'p': float(p), 'ctl': c}
            await pg.evaluate('(s)=>window.__i.set(s)', st)
            if view: await pg.evaluate('(s)=>window.__i.set(s)', view)
            await pg.wait_for_timeout(150); await pg.locator('#m').screenshot(path=os.path.join(outd, name + '.png'))
        print('page errors:', errs[:3]); await b.close()
asyncio.run(main())
