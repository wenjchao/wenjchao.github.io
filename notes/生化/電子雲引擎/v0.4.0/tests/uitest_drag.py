# drag every slider with a real mouse (button held down) from one end to the other; the slider must follow all the way
# usage: python3 uitest_drag.py <absolute path of pages/test_all.html> [which models, e.g. 4,6,7]
# needs Python with Playwright, and Chrome at /usr/bin/google-chrome (change the path below if yours is elsewhere)
import asyncio, sys, json, functools
print=functools.partial(print,flush=True)
from playwright.async_api import async_playwright
SRC='file://'+sys.argv[1]
ONLY=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
async def drag(pg, box, rng, label):
    await rng.scroll_into_view_if_needed(); await pg.wait_for_timeout(120)
    await rng.evaluate("el=>{el.dataset.mark='1'}")
    info=await rng.evaluate("el=>({min:+el.min,max:+el.max,val:+el.value})")
    bb=await rng.bounding_box()
    r=8                                              # the thumb is about 16 px wide
    x0=bb['x']+r+(bb['width']-2*r)*(info['val']-info['min'])/(info['max']-info['min']); y=bb['y']+bb['height']/2
    x1=bb['x']+bb['width']-2 if info['val']<=(info['min']+info['max'])/2 else bb['x']+2
    await pg.mouse.move(x0,y); await pg.mouse.down()
    for i in range(1,25):
        await pg.mouse.move(x0+(x1-x0)*i/24,y); await pg.wait_for_timeout(12)
    await pg.wait_for_timeout(80)
    alive=await pg.evaluate("()=>{const e=document.querySelector('input[data-mark]');return !!e&&e.isConnected}")
    end=await pg.evaluate("()=>{const e=document.querySelector('input[data-mark]');return e?+e.value:null}")
    await pg.mouse.up(); await pg.wait_for_timeout(80)
    await pg.evaluate("()=>document.querySelectorAll('input[data-mark]').forEach(e=>delete e.dataset.mark)")
    want=info['max'] if x1>x0 else info['min']
    ok=alive and end is not None and abs(end-want)<1e-6
    print(('ok  ' if ok else 'BAD ')+label+f"：從 {info['val']} 拖到 {end}（應該到 {want}）"+('' if alive else '；拉桿在拖的途中被換掉了'))
    return ok
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':840,'height':1100}); logs=[]
        pg.on('pageerror',lambda e: logs.append(str(e)))
        await pg.goto(SRC); await pg.wait_for_timeout(500)
        names=await pg.locator('.pick button').all_text_contents(); bad=0; n=0
        for i,name in enumerate(names):
            if ONLY is not None and i not in ONLY: continue
            await pg.locator('.pick button').nth(i).click(); await pg.wait_for_timeout(300)
            box=pg.locator('#m%d'%i)
            fj=json.loads(await pg.locator('#f%d'%i).text_content())
            tabs=[t.get('label','') for t in fj['tabs']] if 'tabs' in fj else ['']
            for tn in tabs:
                if tn: await box.get_by_role('button',name=tn,exact=True).first.click(); await pg.wait_for_timeout(250)
                cnt=await box.locator('.ec-ctl input[type=range]').count()
                for k in range(cnt):
                    lab=await box.locator('.ec-ctl .ec-slider span').nth(2*k).text_content()
                    for way in ('去','回'):
                        n+=1; bad+=0 if await drag(pg,box,box.locator('.ec-ctl input[type=range]').nth(k),f"{name} {tn}「{lab}」{way}") else 1
                # the slider of the resonance view, when the tab has one (go to the end first so the button is there)
                for goto in ('0','1'):
                    if cnt: await box.locator('.ec-ctl input[type=range]').last.evaluate("(el,v)=>{el.value=el[v==='0'?'min':'max'];el.dispatchEvent(new Event('input',{bubbles:true}))}",goto); await pg.wait_for_timeout(200)
                    opn=box.get_by_role('button',name='看它由哪些共振畫法組成',exact=True)
                    if not await opn.count(): opn=box.get_by_role('button',name='看共振畫法',exact=True)
                    if not await opn.count(): continue
                    await opn.first.click(); await pg.wait_for_timeout(300)
                    for way in ('去','回'):
                        n+=1; bad+=0 if await drag(pg,box,box.locator('.ec-ctl .ec-slider').filter(has_text='共振畫法').locator('input'),f"{name} {tn}「共振畫法」{way}") else 1
                    back=box.locator('.ec-ctl button').filter(has_text='回到真實')
                    await back.first.click(); await pg.wait_for_timeout(200)
                    break
        print('拖了',n,'次；有問題',bad,'次；瀏覽器錯誤',logs[:3])
        await b.close()
asyncio.run(main())
