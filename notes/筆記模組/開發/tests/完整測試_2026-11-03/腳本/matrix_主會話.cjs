const { chromium } = require('playwright-core'); const fs = require('fs');
const S = process.env.S, P = S + '/preview', U = 'http://localhost:8832/index.html?m=' + Date.now() + '#/';
const norm = t => t.replace(/[ \t]+$/gm, '').replace(/\n{2,}/g, '\n').trim();
const cases = [
  ['最後一項：編號→符號→編號', '1. a\n2. b\n3. c', [['sel','c','c'],['type','UL'],['type','OL']], '1. a\n2. b\n3. c'],
  ['第一項：編號→符號→編號', '1. a\n2. b\n3. c', [['sel','a','a'],['type','UL'],['type','OL']], '1. a\n2. b\n3. c'],
  ['中間一項：編號→符號', '1. a\n2. b\n3. c', [['sel','b','b'],['type','UL']], '1. a\n- b\n3. c'],
  ['中間一項：編號→符號→編號', '1. a\n2. b\n3. c', [['sel','b','b'],['type','UL'],['type','OL']], '1. a\n2. b\n3. c'],
  ['全部：編號→符號→編號', '1. a\n2. b\n3. c', [['sel','a','c'],['type','UL'],['type','OL']], '1. a\n2. b\n3. c'],
  ['帶子清單的項目來回', '1. a\n   1. x\n   2. y\n2. b', [['sel','a','a'],['type','UL'],['type','OL']], '1. a\n   1. x\n   2. y\n2. b'],
  ['使用者情況①：符號項含編號子清單→編號', '- a\n  1. x\n  2. y', [['sel','a','a'],['type','OL']], '1. a\n   1. x\n   2. y'],
  ['使用者情況①再換回符號', '- a\n  1. x\n  2. y', [['sel','a','a'],['type','OL'],['type','UL']], '- a\n  1. x\n  2. y'],
  ['使用者情況②：巢狀最後一項 編號→符號→編號', '1. a\n   1. x\n   2. y\n   3. z', [['sel','z','z'],['type','UL'],['type','OL']], '1. a\n   1. x\n   2. y\n   3. z'],
  ['巢狀中間一項 編號→符號→編號', '1. a\n   1. x\n   2. y\n   3. z', [['sel','y','y'],['type','UL'],['type','OL']], '1. a\n   1. x\n   2. y\n   3. z'],
  ['選中間兩項來回', '1. a\n2. b\n3. c\n4. d', [['sel','b','c'],['type','UL'],['type','OL']], '1. a\n2. b\n3. c\n4. d'],
  ['從 2 開始的清單按「重新編號」', '2. a\n3. b', [['sel','a','a'],['renumber']], '1. a\n2. b'],
  ['巢狀編號從 3 開始按「重新編號」只動那一層', '1. a\n   3. x\n   4. y\n2. b', [['sel','x','x'],['renumber']], '1. a\n   1. x\n   2. y\n2. b'],
  ['編號清單再按「1. 項目編號」＝退出清單', '1. a\n2. b', [['sel','b','b'],['type','OL']], '1. a\nb'],
  ['符號清單再按「• 項目符號」＝退出清單', '- a\n- b', [['sel','b','b'],['type','UL']], '- a\nb'],
  ['巢狀項目再按同種類＝往外一層', '1. a\n   1. x\n   2. y', [['sel','x','x'],['type','OL']], '1. a\n2. x\n   1. y'],
  ['Tab 最後一項，再 Shift+Tab', '1. a\n2. b', [['sel','b','b'],['tab'],['check','1. a\n   1. b'],['shift-tab']], '1. a\n2. b'],
  ['Tab 進到不同種類子清單旁：保持編號', '1. a\n   - x\n2. b', [['sel','b','b'],['tab']], '1. a\n   - x\n   1. b'],
  ['選多項 Tab，再 Shift+Tab', '1. a\n2. b\n3. c\n4. d', [['sel','b','c'],['tab'],['check','1. a\n   1. b\n   2. c\n2. d'],['shift-tab']], '1. a\n2. b\n3. c\n4. d'],
  ['整項連子項 Tab', '1. a\n   1. x\n2. b\n   1. y\n   2. z', [['sel','b','z'],['tab']], '1. a\n   1. x\n   2. b\n      1. y\n      2. z'],
  ['第一項 Tab 不動', '1. a\n2. b', [['sel','a','a'],['tab']], '1. a\n2. b'],
  ['Shift+Tab 頂層兩項＝變段落', '1. a\n2. b\n3. c', [['sel','a','b'],['shift-tab']], 'a\nb\n3. c'],
];
(async () => {
  const browser = await chromium.launch({ headless: true, timeout: 30000 });
  const page = await (await browser.newContext({ viewport: { width: 1180, height: 900 } })).newPage(); page.on('dialog', d => d.accept());
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  const settle = ms => page.waitForTimeout(ms);
  const md = () => page.evaluate(() => Wysi.toMarkdown(document.querySelector('.root > .root-body.wy-field')));
  let k = 0; const open = async body => { const name = '矩陣' + (++k); fs.writeFileSync(P + '/' + name + '.md', '# ' + name + '\n\n## 內文\n' + body + '\n'); await page.goto('about:blank'); await settle(800); await page.goto(U + encodeURI(name), { waitUntil: 'networkidle' }); await page.waitForSelector('.root'); await settle(300); if (!(await page.$('.editor'))) await page.click('.toolbar >> text=編輯'); await page.waitForSelector('.root > .root-body.wy-field[contenteditable="true"]'); await settle(200); };
  const sel = (a, b) => page.evaluate(([a, b]) => { const ft = li => { const w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.nodeValue.trim()) return n; return null; }; const lis = [...document.querySelectorAll('.root > .root-body.wy-field li')]; const A = lis.find(l => ft(l).nodeValue.trim() === a), B = lis.find(l => ft(l).nodeValue.trim() === b); const r = document.createRange(); r.setStart(ft(A), 0); r.setEnd(ft(B), ft(B).length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, [a, b]);
  let fail = 0;
  for (const [name, body, steps, expect] of cases) {
    await open(body); let bad = null;
    for (const st of steps) {
      if (st[0] === 'sel') await sel(st[1], st[2]);
      else if (st[0] === 'type') { await page.click('.wy-tools >> text=' + (st[1] === 'OL' ? '1. 項目編號' : '• 項目符號')); await settle(120); }
      else if (st[0] === 'renumber') { await page.click('.wy-tools >> text=重新編號'); await settle(120); }
      else if (st[0] === 'tab') { await page.keyboard.press('Tab'); await settle(120); }
      else if (st[0] === 'shift-tab') { await page.keyboard.press('Shift+Tab'); await settle(120); }
      else if (st[0] === 'check') { const got = norm(await md()); if (got !== norm(st[1])) { bad = '中途：' + JSON.stringify(got); break; } }
    }
    const got = norm(await md());
    if (!bad && got !== norm(expect)) bad = JSON.stringify(got);
    console.log((bad ? '✗ ' : '✓ ') + name + (bad ? '\n    得到 ' + bad + '\n    預期 ' + JSON.stringify(norm(expect)) : ''));
    if (bad) fail++;
  }
  // 抽出：第一項當標題，剩下的編號從 1 重排
  fs.writeFileSync(P + '/抽出矩陣.md', '# 抽出矩陣\n\n## 內文\n1. Title\n2. a\n3. b\n'); try { fs.rmSync(P + '/抽出矩陣', { recursive: true }); } catch {}
  await page.goto('about:blank'); await settle(2300); await page.goto(U + encodeURI('抽出矩陣'), { waitUntil: 'networkidle' }); await page.waitForSelector('.root'); await settle(300);
  if (!(await page.$('.editor'))) await page.click('.toolbar >> text=編輯'); await page.waitForSelector('.editor'); await page.click('.ed-bar .mode-seg button[data-mode="source"]'); await page.waitForSelector('.editor textarea');
  await page.evaluate(() => { const ta = document.querySelector('.editor textarea'); const a = ta.value.indexOf('1. Title'), b = ta.value.indexOf('3. b') + 4; ta.focus(); ta.setSelectionRange(a, b); });
  await page.click('.ex-btn'); await settle(1000);
  const t = fs.readFileSync(P + '/抽出矩陣/Title.md', 'utf8'); const ok = norm(t) === norm('# Title\n\n1. a\n2. b'); if (!ok) fail++;
  console.log((ok ? '✓ ' : '✗ ') + '抽出：Title 當標題，剩下從 1 重排' + (ok ? '' : '\n    得到 ' + JSON.stringify(t)));
  console.log('pageerrors:', errs.length, errs.slice(0, 3)); console.log(fail ? `FAIL ${fail}` : 'ALL PASS');
  await browser.close();
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
