# checks that belong to the eight examples (new in 0.5.0), through the real page with real clicks: each tab's own viewing angle;
# the choice buttons inside a tab; the strips and the series windows.   usage: uitest3.py <pages/test_all.html>
import asyncio, sys, json, os
from playwright.async_api import async_playwright
SRC='file://'+sys.argv[1]
async def main():
    async with async_playwright() as pw:
        b=None
        for kw in ([{'executable_path':os.environ['ECLOUD_CHROME']}] if os.environ.get('ECLOUD_CHROME') else [])+([{'executable_path':'/usr/bin/google-chrome'}] if os.path.exists('/usr/bin/google-chrome') else [])+[{'channel':'chrome'},{}]:
            try: b=await pw.chromium.launch(args=['--no-sandbox'],**kw); break
            except Exception: pass
        if b is None: print('開不了 Chrome（可以用環境變數 ECLOUD_CHROME 指定路徑）'); print('有問題 1 項'); return
        pg=await b.new_page(viewport={'width':840,'height':1100})
        logs=[]
        pg.on('pageerror',lambda e: logs.append('PAGEERR '+str(e)))
        pg.on('console',lambda m: logs.append(m.type+': '+m.text) if m.type in('error','warning') else None)
        await pg.goto(SRC); await pg.wait_for_timeout(600)
        tops=await pg.locator('.pick button').all_text_contents()
        bad=0
        def chk(ok,msg):
            nonlocal bad
            print(('ok  ' if ok else 'BAD ')+msg); bad+=0 if ok else 1
        st=lambda: pg.evaluate("(()=>{const s=window.__inst.state; return JSON.stringify({p:s.p,tab:s.tab,ctl:s.ctl});})()")
        # --- 0.7: tab views and the choice
        i=[k for k,t in enumerate(tops) if t.startswith('0.7')][0]
        await pg.locator('.pick button').nth(i).click(); await pg.wait_for_timeout(350)
        box=pg.locator('#m%d'%i)
        async def viewIs(y,pt):
            m1=await pg.evaluate("JSON.stringify(window.__inst.state.M)")
            m2=await pg.evaluate("(a)=>{window.__inst.look(a[0],a[1]); return JSON.stringify(window.__inst.state.M);}",[y,pt])
            return m1==m2
        await box.get_by_role('button',name='② 鹼拔走 α-H',exact=True).click(); await pg.wait_for_timeout(300)
        chk(await viewIs(0.1,0.24),'0.7 按分頁 ②：視角換成這個分頁自己的（yaw 0.10）')
        await box.get_by_role('button',name='③ 烯醇負離子攻擊甲醛',exact=True).click(); await pg.wait_for_timeout(300)
        chk(await viewIs(0.08,0.24),'0.7 按分頁 ③：視角 yaw 0.08')
        await box.get_by_role('button',name='① OH⁻ 攻擊羰基碳',exact=True).click(); await pg.wait_for_timeout(300)
        chk(await viewIs(0.32,0.24),'0.7 回分頁 ①：視角回到整份表單的（yaw 0.32）')
        await box.get_by_role('button',name='③ 烯醇負離子攻擊甲醛',exact=True).click(); await pg.wait_for_timeout(300)
        # drag the reaction slider to the end, then press the other choice: progress must go back to 0 and the case must change
        sl=box.locator('input[type=range]').first; await sl.scroll_into_view_if_needed(); await pg.wait_for_timeout(120); bb=await sl.bounding_box()
        await pg.mouse.move(bb['x']+3,bb['y']+bb['height']/2); await pg.mouse.down(); await pg.mouse.move(bb['x']+bb['width']-2,bb['y']+bb['height']/2,steps=12); await pg.mouse.up(); await pg.wait_for_timeout(250)
        s4=json.loads(await st()); chk(s4['p']>0.97,'0.7 ③ 反應拉到底（p=%.2f）'%s4['p'])
        t1=await box.locator('svg.ec-svg').first.text_content()
        chk('新的 C–C 長出來' in t1 or '完成' in t1,'0.7 ③ CH₂ 端：走到底，階段寫「完成」')
        await box.get_by_role('button',name='改用 O 端去碰',exact=True).click(); await pg.wait_for_timeout(300)
        s5=json.loads(await st()); chk(s5['p']==0 and (s5['ctl'] or {}).get('end')==1,'按「改用 O 端去碰」：進度回到 0、換成 O 端（p=%s, end=%s）'%(s5['p'],(s5['ctl'] or {}).get('end')))
        sl=box.locator('input[type=range]').first; await sl.scroll_into_view_if_needed(); await pg.wait_for_timeout(120); bb=await sl.bounding_box()
        await pg.mouse.move(bb['x']+3,bb['y']+bb['height']/2); await pg.mouse.down(); await pg.mouse.move(bb['x']+bb['width']-2,bb['y']+bb['height']/2,steps=12); await pg.mouse.up(); await pg.wait_for_timeout(250)
        t2=await box.locator('svg.ec-svg').first.text_content()
        chk('到不了' in t2 and '山太高' in t2,'O 端拉到底：能量小視窗寫「山太高」「到不了」')
        dot=await box.locator('svg.ec-svg').first.evaluate("(sv)=>{const w=[...sv.querySelectorAll('text')].find(t=>t.textContent.includes('自由能')); return w?1:0}")
        await box.get_by_role('button',name='用 CH₂ 端去碰',exact=True).click(); await pg.wait_for_timeout(300)
        s6=json.loads(await st()); chk(s6['p']==0 and (s6['ctl'] or {}).get('end')==0,'按回「用 CH₂ 端去碰」：進度回到 0')
        # --- strips and series: the words that must be on screen
        async def model(prefix):
            k=[j for j,t in enumerate(tops) if t.startswith(prefix)][0]
            await pg.locator('.pick button').nth(k).click(); await pg.wait_for_timeout(350); return pg.locator('#m%d'%k)
        box=await model('0.8'); tx=await box.locator('svg.ec-svg').first.text_content()
        chk('兩個分子並排' in tx,'0.8：3D 下面有兩個分子並排')
        box=await model('丙二醛'); await box.get_by_role('button',name='④ 二醛 ⇌ 烯醇：怎麼轉換',exact=True).click(); await pg.wait_for_timeout(300)
        tx=await box.locator('svg.ec-svg').first.text_content(); chk('兩步反應' in tx and '二醛式' in tx and '烯醇式' in tx,'丙二醛 ④：3D 下面有各站並排')
        box=await model('0.10')
        for lab,need in [('① 甲烷 CH₄',['起點','四步加起來 −818','碳的估計電荷']),('④ 甲酸 HCOOH',['第 3 步','+ ½O₂','−251','ΔE +1.30 V','氧化數 +2'])]:
            await box.get_by_role('button',name=lab,exact=True).click(); await pg.wait_for_timeout(300)
            tx=await box.locator('svg.ec-svg').first.text_content()
            miss=[n for n in need if n not in tx]; chk(not miss,'0.10 %s：%s'%(lab,'該有的字都在' if not miss else '少了 '+'、'.join(miss)))
        print('有問題 %d 項；瀏覽器錯誤 %s'%(bad,logs[:5]))
        await b.close()
asyncio.run(main())
