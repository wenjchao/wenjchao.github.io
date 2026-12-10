/* 其他：Enter 後自畫記號有沒有重畫（畫面上會不會兩個同號）；改種類後 Tab；段落夾在兩個清單中間按編號；核取方塊鈕與清單鈕交互 */
const L = require('./lib.cjs');
(async () => {
  const { browser, page, errs } = await L.launch(); const R = L.runner('t_misc');
  const markers = F => page.evaluate(f => [...document.querySelector(f).querySelectorAll('li')].map(li => ({ t: li.textContent.trim().slice(0, 8), n: li.dataset.n, b: li.dataset.b, ls: getComputedStyle(li).listStyleType, before: getComputedStyle(li, '::before').content.replace(/"/g, '') })), F);
  for (const pos of ['A', 'B']) {
    const id = L.uid('M' + pos), child = id + '/子'; const body = '1. a\n2. b\n3. c';
    if (pos === 'A') L.write(id + '.md', L.modFile(id, body)); else { L.write(id + '.md', L.modFile(id, `[[${child}|全文]]`)); L.write(child + '.md', L.modFile('子', body)); }
    const F = pos === 'A' ? L.ROOT : L.CARD;
    await L.open(page, id); await page.waitForSelector(F); await L.caret(page, F, 'a', 'end'); await L.key(page, 'Enter');
    const m = await markers(F); console.log(pos, 'Enter 後記號', JSON.stringify(m));
    const native = m.filter(x => x.ls !== 'none').length, dup = new Set(m.map(x => x.before)).size !== m.length;
    R.ok(`[${pos}] Enter 產生新項目後，記號立刻重畫（沒有原生記號露出、沒有兩個同號）`, native === 0 && !dup, m);
    await page.screenshot({ path: `${L.S}/pw/agent/out/misc_enter_${pos}.png`, clip: { x: 280, y: 180, width: 900, height: 420 } });
    await page.keyboard.type('n'); const m2 = await markers(F); R.ok(`[${pos}] 打字後記號正常`, m2.every(x => x.ls === 'none') && new Set(m2.map(x => x.before)).size === m2.length, m2);
    await L.key(page, 'Backspace'); await L.key(page, 'Backspace');   // 回到空項目再退出
    const m3 = await markers(F); R.ok(`[${pos}] Backspace 退出後剩下的項目記號連號`, m3.every(x => x.ls === 'none') && m3.map(x => x.n).join(',') === '1,3,4' || m3.map(x => x.n).join(',') === '1,2,3', m3);
  }
  // 改種類後 Tab：b 在獨立的 UL 裡，上一項在前一個清單
  { const id = L.uid('MT'); L.write(id + '.md', L.modFile(id, '1. a\n2. b\n3. c')); await L.open(page, id); await L.caret(page, L.ROOT, 'b', 0); await L.tool(page, '• 項目符號'); await L.key(page, 'Tab');
    R.check('改種類後按 Tab：b 應掛到 a 底下（c 接回 a 的清單＝2.）', await L.md(page, L.ROOT), '1. a\n   - b\n2. c'); }
  // 段落夾在兩個清單中間按「項目編號」
  { const id = L.uid('MP'); L.write(id + '.md', L.modFile(id, '1. a\n\n段落\n\n3. c')); await L.open(page, id); await L.caret(page, L.ROOT, '段落', 0); await L.tool(page, '1. 項目編號');
    const got = await L.md(page, L.ROOT); R.check('段落夾在 1. a 與 3. c 之間按「項目編號」：合併成 1、2、3', got, '1. a\n2. 段落\n3. c');
    const h = await L.hygiene(page, L.ROOT); if (h.length) R.ok('…DOM', false, h.join('、')); }
  // 核取鈕 → 編號鈕 → 核取鈕
  { const id = L.uid('MC'); L.write(id + '.md', L.modFile(id, '- a\n- b')); await L.open(page, id); await L.caret(page, L.ROOT, 'b', 0); await L.tool(page, '☑ 核取'); R.check('核取鈕', await L.md(page, L.ROOT), '- a\n- [ ] b');
    await L.tool(page, '1. 項目編號'); R.check('核取項改編號', await L.md(page, L.ROOT), '- a\n\n1. [ ] b'); const h = await L.hygiene(page, L.ROOT); if (h.length) R.ok('核取項改編號｜DOM', false, h.join('、'));
    await L.tool(page, '☑ 核取'); R.check('再按核取鈕＝拿掉方塊', await L.md(page, L.ROOT), '- a\n\n1. b'); }
  // 選取範圍從段落到清單：按清單鈕交給瀏覽器
  { const id = L.uid('MS'); L.write(id + '.md', L.modFile(id, '段落\n\n- a\n- b')); await L.open(page, id); await L.caret(page, L.ROOT, '段落', 0, 'a', 'end'); await L.tool(page, '1. 項目編號');
    const got = await L.md(page, L.ROOT); R.ok('選取從段落跨到清單按「項目編號」：不丟字、不壞', got.includes('段落') && got.includes('a') && got.includes('b'), got); const h = await L.hygiene(page, L.ROOT); if (h.length) R.ok('…DOM', false, h.join('、')); console.log('段落跨清單 →', JSON.stringify(got)); }
  // 清單裡的卡片（li > card）：游標在卡片內文的清單裡按鈕，動的是卡片內的清單
  { const id = L.uid('MK'), child = id + '/子'; L.write(id + '.md', L.modFile(id, `- 外一\n- [[${child}|全文]]\n- 外三`)); L.write(child + '.md', L.modFile('子', '1. 內a\n2. 內b')); await L.open(page, id); await page.waitForSelector(L.CARD); await L.caret(page, L.CARD, '內b', 0); await L.tool(page, '• 項目符號');
    R.check('清單項目裡的卡片：卡片內文的清單換種類', await L.md(page, L.CARD), '1. 內a\n- 內b'); R.check('…外層清單不動', await L.md(page, L.ROOT), `- 外一\n- [[${child}|全文]]\n- 外三`);
    await L.key(page, 'Tab'); R.check('…卡片內 Tab', await L.md(page, L.CARD), '1. 內a\n   - 內b'); }
  if (errs.length) R.ok('無 JS 錯誤', false, errs.join(' | '));
  await browser.close(); process.exit(R.done() ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
