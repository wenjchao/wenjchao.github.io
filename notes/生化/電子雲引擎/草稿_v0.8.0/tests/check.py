# One command for every check.
#
#   python3 tests/check.py                  everything about this version folder: the examples, the broken forms that must be
#                                           caught, the rebuild, and the checks after drawing (needs Python Playwright and Chrome)
#   python3 tests/check.py my.json [...]    your own form(s): validation, then the checks after drawing
#   options:  --no-browser   skip the checks after drawing        --skip-drag   skip the mouse-drag check (the slowest part)
#             --root DIR     the version folder (default: the folder above this script)
#
# Exit code 0 only when everything passed.
import asyncio, glob, json, math, os, random, subprocess, sys, tempfile, functools
print = functools.partial(print, flush=True)
HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]
def opt(name, has_value=False):
    if name not in args: return None if has_value else False
    i = args.index(name); args.pop(i)
    return args.pop(i) if has_value else True
ROOT = os.path.abspath(opt('--root', True) or os.path.join(HERE, '..'))
NO_BROWSER, SKIP_DRAG = opt('--no-browser'), opt('--skip-drag')
OWN = [os.path.abspath(a) for a in args]
first = lambda *ps: next((p for p in ps if os.path.exists(p)), ps[0])
ENGINE, VALIDATE = os.path.join(ROOT, 'ecloud.js'), os.path.join(ROOT, 'validate.js')
EXAMPLES, BAD = first(os.path.join(ROOT, 'examples'), os.path.join(ROOT, 'forms')), first(os.path.join(ROOT, 'examples_bad'), os.path.join(ROOT, 'bad'))
results = []                                   # (section, name, ok, detail)
def note(section, name, ok, detail=''):
    results.append((section, name, ok, detail)); print(('ok   ' if ok else 'FAIL ') + section + '｜' + name + ('：' + detail if detail else ''))
def run(cmd): return subprocess.run(cmd, capture_output=True, text=True)

# ---------- 1. validation ----------
def validate(path):
    out = run(['node', VALIDATE, ENGINE, path]).stdout.strip().split('\n')
    errs = [l for l in out if l.startswith('ERROR')]; warns = [l for l in out if l.startswith('warn')]
    return errs, warns
forms = OWN or sorted(glob.glob(os.path.join(EXAMPLES, '*.json')))
good = []
for f in forms:
    errs, warns = validate(f)
    note('驗證', os.path.basename(f), not errs, (str(len(errs)) + ' 個錯誤，第一個：' + errs[0][:150]) if errs else (str(len(warns)) + ' 個警告' if warns else ''))
    if not errs: good.append(f)

if not OWN:
    # ---------- 2. broken forms that the validator has to catch ----------
    for m in sorted(glob.glob(os.path.join(HERE, 'mutate*.js'))):
        # the first of these tests takes the 0.6 form itself; the later ones take the folder of examples
        second = os.path.join(EXAMPLES, '0.6.json') if os.path.basename(m) == 'mutate.js' else EXAMPLES
        last = (run(['node', m, ENGINE, second]).stdout.strip().split('\n') or [''])[-1]
        parts = last.split(' / ')
        ok = len(parts) == 2 and parts[0].strip() == parts[1].split(' ')[0] and parts[0].strip().isdigit()
        note('故意改壞的表單', os.path.basename(m), ok, last)
    # ---------- 3. models that are wrong as a whole: each must be turned away, by the rules listed for it ----------
    expect = {}
    if os.path.exists(os.path.join(BAD, 'expect.json')): expect = json.load(open(os.path.join(BAD, 'expect.json'), encoding='utf-8'))
    for f in sorted(glob.glob(os.path.join(BAD, '*.json'))):
        if os.path.basename(f) == 'expect.json': continue
        errs, _ = validate(f)
        rules = sorted(set(l.split()[1] for l in errs)); miss = [r for r in expect.get(os.path.basename(f), []) if r not in rules]
        note('反例', os.path.basename(f), bool(errs) and not miss, '被擋下，' + str(len(errs)) + ' 個錯誤：' + '、'.join(rules) + ('；但少了預期的 ' + '、'.join(miss) if miss else '') if errs else '沒有被擋下')
    # ---------- 4. the engine can be rebuilt from its source, byte for byte ----------
    b = os.path.join(ROOT, 'src', 'build.py')
    if os.path.exists(b):
        tmp = os.path.join(tempfile.mkdtemp(), 'rebuilt.js'); run([sys.executable, b, tmp])
        same = os.path.exists(tmp) and open(tmp, 'rb').read() == open(ENGINE, 'rb').read()
        note('重建', 'src/build.py', same, '和 ecloud.js 完全相同' if same else '和 ecloud.js 不一樣')

# ---------- 5. after drawing ----------
PAGE = '''<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><style>body{margin:0;font-family:system-ui,sans-serif}main{max-width:800px;margin:0 auto;padding:16px}</style></head><body><main>
<div class="pick">%s</div>%s
%s<script>%s</script>
<script>(function(){var made={};window.__insts={};window.__show=function(i){document.querySelectorAll('.model').forEach(function(d){d.hidden=d.id!=='m'+i;});if(!made[i]){made[i]=true;window.__insts[i]=ECloud.create('#m'+i,JSON.parse(document.getElementById('f'+i).textContent));}window.__inst=window.__insts[i];};window.__show(0);})();</script>
</main></body></html>'''
JS_PLAN = """(i)=>{const f=JSON.parse(document.getElementById('f'+i).textContent),m=ECloud.compile(JSON.parse(JSON.stringify(f))),n=m.tabs?m.tabs.length:1,combos=[],cands=[],labels=m.tabs?m.tabs.map(t=>t.label):[''];
for(let t=0;t<n;t++){const vary=[{}];(m.controls({tab:t,p:0,ctl:{}})||[]).forEach(c=>{if(c.key==='p'||c.key==='rv'||c.key==='rvc'||c.key==='rvOpen')return;if(c.type==='range')vary.push({[c.key]:c.min});if(c.type==='steps')c.options.forEach((_,k)=>{if(k)vary.push({[c.key]:k});});});
 vary.forEach(ctl=>{combos.push({tab:t,ctl});for(let k=0;k<8;k++){const s={tab:t,p:0,ctl:Object.assign({},ctl)};m.setControl(s,'rvc',k);if(s.ctl.rv===undefined)break;const r=m.controls(s).find(c=>c.key==='rv'),key=[t,k,s.p,r.max,JSON.stringify(ctl)].join('|');if(!cands.some(x=>x.key===key))cands.push({key,tab:t,rvc:k,p:s.p,n:r.max+1,ctl});}});}
return {labels,combos,cands};}"""
JS_STEP = """([t,ctl,n])=>{const out=[];let prev=null;const root=window.__inst.root,svg=root.querySelector('svg.ec-svg');
for(let i=0;i<=n;i++){const p=i/n;window.__inst.set({tab:t,p,ctl});const fr=window.__inst.frame(),D=window.__inst.derive(),dots=svg.querySelectorAll('circle[r="3.3"]').length,pos={};fr.atoms.forEach(a=>{pos[a.key]=[a.x,a.y]});
 let jump=0,jq=0;if(prev){Object.keys(pos).forEach(k=>{if(prev.pos[k])jump=Math.max(jump,Math.hypot(pos[k][0]-prev.pos[k][0],pos[k][1]-prev.pos[k][1]));});Object.keys(D.estS).forEach(k=>{jq=Math.max(jq,Math.abs(D.estS[k]-prev.q[k]));});}
 prev={pos,q:Object.assign({},D.estS)};out.push([p,dots,jump,jq,root.querySelector('.ec-err').textContent]);}return out;}"""
JS_FRAME = """([t,p,ctl,yaw,pitch])=>{window.__inst.set({tab:t,p,ctl,yaw,pitch});const fr=window.__inst.frame(),b=fr.box;let bad=0;fr.atoms.forEach(a=>{if(a.x-a.r<b[0]||a.x+a.r>b[0]+b[2]||a.y-a.r<b[1]||a.y+a.r>b[1]+b[3])bad++;});return bad;}"""
JS_RES = """([t,p,ctl,rvc,n,steps])=>{const out=[];let prev=null;const root=window.__inst.root,svg=root.querySelector('svg.ec-svg');
for(let i=0;i<=steps;i++){const v=(n-1)*i/steps;window.__inst.set({tab:t,p,ctl:Object.assign({},ctl,{rv:v,rvc})});const fr=window.__inst.frame(),D=window.__inst.derive(),dots=svg.querySelectorAll('circle[r="3.3"]').length,pos={};fr.atoms.forEach(a=>{pos[a.key]=[a.x,a.y]});
 let jump=0;if(prev)Object.keys(pos).forEach(k=>{if(prev[k])jump=Math.max(jump,Math.hypot(pos[k][0]-prev[k][0],pos[k][1]-prev[k][1]));});prev=pos;let tot=0;Object.keys(D.formal).forEach(k=>{tot+=D.formal[k]});
 const strip=[...svg.querySelectorAll('text')].filter(x=>x.textContent.indexOf('平面圖的共振畫法')===0).length;out.push([dots,jump,Math.round(tot*1000)/1000,strip,root.querySelector('.ec-err').textContent]);}
window.__inst.set({tab:t,p,ctl:Object.assign({},ctl,{rv:null})});return out;}"""
JS_RESVIEW = """([t,p,ctl,rvc,yaw,pitch])=>{window.__inst.set({tab:t,p,ctl:Object.assign({},ctl,{rv:0.5,rvc}),yaw,pitch});const fr=window.__inst.frame(),b=fr.box;let o=0;fr.atoms.forEach(a=>{if(a.x<b[0]+4||a.x>b[0]+b[2]-4||a.y<b[1]+4||a.y>b[1]+b[3]-4)o++;});window.__inst.set({ctl:Object.assign({},ctl,{rv:null})});return o;}"""

async def drag(pg, rng):
    await rng.scroll_into_view_if_needed(); await pg.wait_for_timeout(120)
    await rng.evaluate("el=>{el.dataset.mark='1'}")
    info = await rng.evaluate("el=>({min:+el.min,max:+el.max,val:+el.value})"); bb = await rng.bounding_box(); r = 8
    x0 = bb['x'] + r + (bb['width'] - 2 * r) * (info['val'] - info['min']) / ((info['max'] - info['min']) or 1); y = bb['y'] + bb['height'] / 2
    x1 = bb['x'] + bb['width'] - 2 if info['val'] <= (info['min'] + info['max']) / 2 else bb['x'] + 2
    await pg.mouse.move(x0, y); await pg.mouse.down()
    for i in range(1, 25): await pg.mouse.move(x0 + (x1 - x0) * i / 24, y); await pg.wait_for_timeout(12)
    await pg.wait_for_timeout(80)
    alive = await pg.evaluate("()=>{const e=document.querySelector('input[data-mark]');return !!e&&e.isConnected}")
    end = await pg.evaluate("()=>{const e=document.querySelector('input[data-mark]');return e?+e.value:null}")
    await pg.mouse.up(); await pg.wait_for_timeout(80)
    await pg.evaluate("()=>document.querySelectorAll('input[data-mark]').forEach(e=>delete e.dataset.mark)")
    want = info['max'] if x1 > x0 else info['min']
    return alive and end is not None and abs(end - want) < 1e-6

async def browser_checks(files):
    from playwright.async_api import async_playwright
    eng = open(ENGINE, encoding='utf-8').read(); texts = [open(f, encoding='utf-8').read() for f in files]
    html = PAGE % (''.join('<button data-i="%d">%s</button>' % (i, os.path.basename(f)) for i, f in enumerate(files)), ''.join('<div class="model" id="m%d" hidden></div>' % i for i in range(len(files))),
                   ''.join('<script type="application/json" id="f%d">%s</script>\n' % (i, t) for i, t in enumerate(texts)), eng)
    page_path = os.path.join(tempfile.mkdtemp(), 'check_page.html'); open(page_path, 'w', encoding='utf-8').write(html)
    async with async_playwright() as pw:
        b = None
        for kw in ([{'executable_path': os.environ['ECLOUD_CHROME']}] if os.environ.get('ECLOUD_CHROME') else []) + ([{'executable_path': '/usr/bin/google-chrome'}] if os.path.exists('/usr/bin/google-chrome') else []) + [{'channel': 'chrome'}, {}]:
            try: b = await pw.chromium.launch(args=['--no-sandbox'], **kw); break
            except Exception: pass
        if b is None: note('畫完之後', '瀏覽器', False, '開不了 Chrome（可以用環境變數 ECLOUD_CHROME 指定路徑）'); return
        pg = await b.new_page(viewport={'width': 840, 'height': 1100}); logs = []
        pg.on('pageerror', lambda e: logs.append(str(e)))
        await pg.goto('file://' + page_path); await pg.wait_for_timeout(500)
        rnd = random.Random(7)
        for i, f in enumerate(files):
            name = os.path.basename(f); await pg.evaluate("(i)=>window.__show(i)", i); await pg.wait_for_timeout(250)
            if not await pg.evaluate("(i)=>!!document.querySelector('#m'+i+' svg.ec-svg')", i): note('畫完之後', name, False, '沒有畫出來'); continue
            plan = await pg.evaluate(JS_PLAN, i); box = pg.locator('#m%d' % i)
            # R1–R4: every tab, every setting of its other controls, the progress in steps of 1 %
            bad = []; views = 0; out_of_box = 0
            for c in plan['combos']:
                rows = await pg.evaluate(JS_STEP, [c['tab'], c['ctl'], 100]); tag = '分頁 %d %s' % (c['tab'] + 1, json.dumps(c['ctl'], ensure_ascii=False) if c['ctl'] else '')
                if any(r[4] for r in rows): bad.append(tag + ' 有錯誤訊息：' + [r[4] for r in rows if r[4]][0][:80])
                if len(set(r[1] for r in rows)) != 1: bad.append(tag + ' 電子黑點的數目會變：' + str(sorted(set(r[1] for r in rows))))
                if max(r[2] for r in rows) > 15: bad.append(tag + ' 原子位置跳了 %.0f px' % max(r[2] for r in rows))
                if max(r[3] for r in rows) > 0.12: bad.append(tag + ' 電荷跳了 %.2f' % max(r[3] for r in rows))
                for p in (0, 0.5, 1):
                    for _ in range(40): out_of_box += await pg.evaluate(JS_FRAME, [c['tab'], p, c['ctl'], rnd.uniform(-math.pi, math.pi), rnd.uniform(-1.5, 1.5)]); views += 1
            if out_of_box: bad.append('隨機視角有 %d 個原子出框' % out_of_box)
            note('畫完之後 R1–R4', name, not bad, '；'.join(bad[:3]) if bad else '%d 種設定、%d 個隨機視角' % (len(plan['combos']), views))
            # R5: every structure whose resonance drawings can be looked at
            bad = []
            for c in plan['cands']:
                rows = await pg.evaluate(JS_RES, [c['tab'], c['p'], c['ctl'], c['rvc'], c['n'], 20 * (c['n'] - 1)]); tag = '分頁 %d 第 %d 個結構' % (c['tab'] + 1, c['rvc'] + 1)
                outside = 0
                for _ in range(30): outside += await pg.evaluate(JS_RESVIEW, [c['tab'], c['p'], c['ctl'], c['rvc'], rnd.uniform(-math.pi, math.pi), rnd.uniform(-1.3, 1.3)])
                if any(r[4] for r in rows): bad.append(tag + ' 有錯誤訊息')
                if len(set(r[0] for r in rows)) != 1: bad.append(tag + ' 黑點數會變')
                if max(r[1] for r in rows) > 0.01: bad.append(tag + ' 原子動了')
                if len(set(r[2] for r in rows)) != 1: bad.append(tag + ' 形式電荷總和會變')
                if set(r[3] for r in rows) != {1}: bad.append(tag + ' 下面那一排畫法不見了')
                if outside: bad.append(tag + ' 有原子出框')
            note('畫完之後 R5 看共振畫法', name, not bad, '；'.join(bad[:3]) if bad else '%d 個結構' % len(plan['cands']))
            await pg.evaluate("()=>window.__inst.set({tab:0,p:0,ctl:{}})")
            # R7: press what can be pressed; R6: drag every slider with the mouse held down
            bad = []; drags = 0; presses = 0
            for ti, tn in enumerate(plan['labels']):
                if tn:
                    await box.get_by_role('button', name=tn, exact=True).first.click(); await pg.wait_for_timeout(220); presses += 1
                    st = await pg.evaluate("()=>({tab:window.__inst.state.tab,err:window.__inst.root.querySelector('.ec-err').textContent})")
                    if st['tab'] != ti or st['err']: bad.append('按分頁「%s」之後不對' % tn)
                # choice buttons inside the tab
                rows_ = box.locator('.ec-ctl .ec-row'); nrow = await rows_.count()
                for r in range(nrow):
                    btns = rows_.nth(r).locator('button'); nb = await btns.count()
                    if nb < 2: continue
                    for k in list(range(nb)) + [0]:
                        await btns.nth(k).click(); await pg.wait_for_timeout(180); presses += 1
                        if await pg.evaluate("()=>window.__inst.root.querySelector('.ec-err').textContent"): bad.append('分頁 %d 按第 %d 個選項之後有錯誤訊息' % (ti + 1, k + 1))
                if SKIP_DRAG: continue
                cnt = await box.locator('.ec-ctl input[type=range]').count()
                for k in range(cnt):
                    for _ in range(2):
                        drags += 1
                        if not await drag(pg, box.locator('.ec-ctl input[type=range]').nth(k)): bad.append('分頁 %d 第 %d 根拉桿拖不到底' % (ti + 1, k + 1))
                for goto in ('0', '1'):
                    if cnt: await box.locator('.ec-ctl input[type=range]').last.evaluate("(el,v)=>{el.value=el[v==='0'?'min':'max'];el.dispatchEvent(new Event('input',{bubbles:true}))}", goto); await pg.wait_for_timeout(200)
                    opn = box.locator('.ec-ctl button:visible').filter(has_text='共振畫法')
                    if not await opn.count(): continue
                    await opn.first.click(); await pg.wait_for_timeout(280); presses += 1
                    sl = box.locator('.ec-ctl .ec-slider').filter(has_text='共振畫法').locator('input')
                    if not await sl.count(): bad.append('分頁 %d 按了「看共振畫法」沒有出現拉桿' % (ti + 1)); break
                    for _ in range(2):
                        drags += 1
                        if not await drag(pg, sl): bad.append('分頁 %d 的共振畫法拉桿拖不到底' % (ti + 1))
                    back = box.locator('.ec-ctl button').filter(has_text='回到真實')
                    if await back.count(): await back.first.click(); await pg.wait_for_timeout(200); presses += 1
                    break
            note('畫完之後 R6–R7 用滑鼠', name, not bad, '；'.join(bad[:3]) if bad else '按了 %d 下、拖了 %d 次' % (presses, drags))
        note('畫完之後', '瀏覽器的錯誤訊息', not logs, logs[0][:160] if logs else '沒有')
        await b.close()

if good and not NO_BROWSER:
    try:
        import playwright  # noqa: F401
        asyncio.run(browser_checks(good))
        # checks written for these particular examples (tab angles, the choice in 0.7 ③, the strips, the series of 0.10)
        ex, pagef = os.path.join(HERE, 'uitest3.py'), os.path.join(ROOT, 'pages', 'test_all.html')
        if not OWN and os.path.exists(ex) and os.path.exists(pagef):
            last = (run([sys.executable, ex, pagef]).stdout.strip().split('\n') or [''])[-1]
            note('畫完之後', '八個範例專屬的點按檢查', last.startswith('有問題 0 項'), last[:120])
    except ImportError:
        note('畫完之後', 'Playwright', False, '沒有安裝 Python 的 Playwright，畫完之後的檢查沒有做（pip install playwright；或加 --no-browser 明確跳過）')
elif NO_BROWSER: print('（照 --no-browser 跳過畫完之後的檢查）')

bad = [r for r in results if not r[2]]
print('\n結果：%d 項檢查，%d 項沒過' % (len(results), len(bad)))
for r in bad: print('  沒過：' + r[0] + '｜' + r[1] + ('：' + r[3] if r[3] else ''))
sys.exit(1 if bad else 0)
