/* R125 收合的一區群組縮排後面的距離；R126 相鄰兩個清單之間的距離＝項目之間的距離 */
const L = require('./lib.cjs');
(async () => {
  const { browser, page, errs } = await L.launch(); const R = L.runner('t_gap');
  const id = L.uid('G');
  for (const n of ['一區', '二區', '三區', '四區']) L.write(`${id}/${n}.md`, L.modFile(n, '- 甲\n- 乙'));
  L.write(id + '.md', L.modFile(id, `[[${id}/一區|群組縮排]]\n\n普通段落\n\n[[${id}/二區|群組縮排]]\n\n[[${id}/三區|群組縮排]]\n\n## 標題\n\n尾段\n\n[[${id}/四區|全文|群組縮排]]\n\n展開群組後的段落`));
  const measure = () => page.evaluate(() => [...document.querySelectorAll('.root > .root-body > .card.group')].map(g => { const n = g.nextElementSibling; const r = g.getBoundingClientRect(), rn = n.getBoundingClientRect(); return { title: g.querySelector('.card-title').textContent.trim(), mode: g.dataset.mode, next: n.tagName + (n.className ? '.' + n.className.split(' ').join('.') : ''), mb: getComputedStyle(g).marginBottom, nextMt: getComputedStyle(n).marginTop, gap: Math.round(rn.top - r.bottom) }; }));
  await L.open(page, id, { edit: false }); await page.waitForSelector('.root > .root-body > .card.group');
  const read = await measure(); console.log('閱讀模式', JSON.stringify(read));
  const by = t => read.find(x => x.title === t);
  R.ok('R125 閱讀：收合群組 margin-bottom=20px（一區／二區／三區）', ['一區', '二區', '三區'].every(t => by(t).mb === '20px'), read);
  R.ok('R125 閱讀：收合群組→段落 的距離在 20～39（不是 0、不是 40）', by('一區').gap >= 20 && by('一區').gap < 40, by('一區'));
  R.ok('R125 閱讀：收合群組→另一個收合群組 距離 20', by('二區').gap === 20, by('二區'));
  R.ok('R125 閱讀：收合群組→標題 距離＝max(20, 標題上邊距)、不疊加', by('三區').gap === Math.max(20, Math.round(parseFloat(by('三區').nextMt))), by('三區'));
  R.ok('R125 閱讀：展開的群組不受影響（margin-bottom 不是 20px）', by('四區').mb !== '20px', by('四區'));
  await page.click('.toolbar >> text=編輯'); await page.waitForSelector('.root > .root-body.wy-field[contenteditable="true"]'); await page.waitForTimeout(200);
  const edit = await measure(); console.log('編輯模式', JSON.stringify(edit));
  const byE = t => edit.find(x => x.title === t);
  R.ok('R125 編輯：收合群組→段落 的距離在 20～39', byE('一區').gap >= 20 && byE('一區').gap < 40, byE('一區'));
  R.ok('R125 編輯：收合群組→（wy-sp）→收合群組 距離 20～39', byE('二區').gap >= 20 && byE('二區').gap < 40, byE('二區'));
  // 相鄰清單間距
  const gaps = sel => page.evaluate(s => { const lis = [...document.querySelectorAll(s + ' li')].filter(l => !l.querySelector('li')); const o = []; for (let i = 1; i < lis.length; i++) o.push(Math.round(lis[i].getBoundingClientRect().top - lis[i - 1].getBoundingClientRect().bottom)); return o; }, sel);
  for (const [name, body, text, btn] of [['OL 中間項換成符號', '1. a\n2. b\n3. c\n4. d', 'b', '• 項目符號'], ['UL 中間項換成編號', '- a\n- b\n- c\n- d', 'c', '1. 項目編號'], ['OL 最後項換成符號', '1. a\n2. b\n3. c', 'c', '• 項目符號'], ['巢狀中間項換成符號', '1. a\n   1. x\n   2. y\n   3. z', 'y', '• 項目符號']]) {
    const id2 = L.uid('GL'); L.write(id2 + '.md', L.modFile(id2, body));
    await L.open(page, id2); const g0 = await gaps(L.ROOT);
    await L.caret(page, L.ROOT, text, 0); await L.tool(page, btn);
    const g1 = await gaps(L.ROOT); const nLists = await page.evaluate(s => document.querySelectorAll(s + ' ul, ' + s + ' ol').length, L.ROOT);
    const ref = g0[0]; const bad = g1.filter(g => Math.abs(g - ref) > 1);
    R.ok(`相鄰清單間距（編輯）：${name}：換種類前 ${JSON.stringify(g0)} → 後 ${JSON.stringify(g1)}（清單數 ${nLists}）`, !bad.length && g0.every(g => Math.abs(g - ref) <= 1), { g0, g1 });
    await L.saveNow(page); await L.open(page, id2, { edit: false }); const g2 = await gaps('.root > .root-body');
    R.ok(`相鄰清單間距（閱讀，存檔重讀）：${name}：${JSON.stringify(g2)}`, g2.every(g => Math.abs(g - ref) <= 1), { g0, g2 });
  }
  if (errs.length) R.ok('無 JS 錯誤', false, errs.join(' | '));
  await browser.close(); process.exit(R.done() ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
