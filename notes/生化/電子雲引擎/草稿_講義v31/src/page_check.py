# Opens 講義.html: every model drawn? any error, any refused form, anything wider than the page?  usage: python src/page_check.py [OUTDIR for screenshots] [dark]
import asyncio, os, sys
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1] if len(sys.argv) > 1 else None
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 1280, 'height': 900}, color_scheme='dark' if 'dark' in sys.argv else 'light')
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('file://' + os.path.abspath(os.path.join(HERE, '..', '講義.html'))); await pg.wait_for_selector('html[data-ready="1"]', timeout=120000)
        r = await pg.evaluate("""() => ({n: document.querySelectorAll('.model').length, drawn: window.__models.length, refused: [...document.querySelectorAll('.ec-issues')].map(x => x.closest('.model').dataset.form), h: document.body.scrollHeight, wide: document.documentElement.scrollWidth, dead: [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).filter(k => !document.getElementById(k)), dup: [...document.querySelectorAll('[id]')].map(e => e.id).filter((x, i, a) => a.indexOf(x) !== i).slice(0, 5)})""")
        print(r, 'errors:', errs[:5])
        if out:
            os.makedirs(out, exist_ok=True); step = 1800
            await pg.set_viewport_size({'width': 1280, 'height': step})
            for i in range(0, r['h'], step):
                await pg.evaluate('y => scrollTo(0, y)', i); await pg.wait_for_timeout(120); await pg.screenshot(path=os.path.join(out, 'p%02d.png' % (i // step)), clip={'x': 270, 'y': 0, 'width': 900, 'height': step})
        await b.close()
asyncio.run(main())
