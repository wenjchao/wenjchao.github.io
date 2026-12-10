/* 邊角：鬆散項目多段退出、摘要欄位裡的清單、卡片摘要欄位、選取跨兩個清單按 Tab／重新編號、退出後相鄰清單 */
const L = require('./lib.cjs');
(async () => {
  const { browser, page, errs } = await L.launch(); const R = L.runner('t_edge');
  const run = async (name, body, fn, expect, F = L.ROOT, pos = 'A') => {
    const id = L.uid('E'), child = id + '/子';
    if (pos === 'A') L.write(id + '.md', L.modFile(id, body)); else { L.write(id + '.md', L.modFile(id, `[[${child}|全文]]`)); L.write(child + '.md', L.modFile('子', body, pos === 'BS' ? body : '')); }
    try { await L.open(page, id); await page.waitForSelector(F); await fn(F); const got = await L.md(page, F); if (expect != null) R.check(name, got, expect); else { R.ok(name, true); console.log(name, '→', JSON.stringify(got)); }
      const h = await L.hygiene(page, F); if (h.filter(x => !/殘留 data-[nb]/.test(x)).length) R.ok(name + '｜DOM', false, h.filter(x => !/殘留 data-[nb]/.test(x)).join('、'));
      if (expect != null) R.check(name + '｜往返', await L.rt(page, got), got);
    } catch (e) { R.ok(name, false, '例外：' + e.message.split('\n')[0]); }
    if (errs.length) { R.ok(name + '｜無 JS 錯誤', false, errs.join(' | ')); errs.length = 0; }
  };
  await run('鬆散項目有兩段：Shift+Tab 退出 → 兩段都保留', '- a\n\n  b\n- c', async F => { await L.caret(page, F, 'a', 0); await L.key(page, 'Shift+Tab'); }, 'a\n\nb\n\n- c');
  await run('鬆散項目有兩段：Backspace 退出', '- a\n\n  b\n- c', async F => { await L.caret(page, F, 'a', 0); await L.key(page, 'Backspace'); }, 'a\n\nb\n\n- c');
  await run('退出後兩個編號清單相鄰：畫面要和重讀一致（合併編號）', '1. a\n   1. x\n   2. y\n2. b', async F => { await L.caret(page, F, 'a', 0); await L.key(page, 'Shift+Tab'); }, null);
  await run('選取跨兩個清單按 Tab：不動不壞', '1. a\n2. b\n\n- c\n- d', async F => { await L.caret(page, F, 'b', 0, 'c', 'end'); await L.key(page, 'Tab'); }, '1. a\n2. b\n\n- c\n- d');
  await run('選取跨兩個清單按「重新編號」：不動', '2. a\n3. b\n\n- c', async F => { await L.caret(page, F, 'b', 0, 'c', 'end'); await L.tool(page, '重新編號'); }, '2. a\n3. b\n\n- c');
  await run('卡片摘要欄位裡的清單換種類', '1. a\n2. b', async F => { await L.caret(page, F, 'b', 0); await L.tool(page, '• 項目符號'); }, '1. a\n- b', '.card.wy-live > .card-summary.wy-field', 'BS');
  await run('卡片摘要欄位裡 Tab', '- a\n- b', async F => { await L.caret(page, F, 'b', 0); await L.key(page, 'Tab'); }, '- a\n  - b', '.card.wy-live > .card-summary.wy-field', 'BS');
  await run('頂層的摘要欄位（根模組）清單換種類', '內', async F => { const S = '.root .root-summary.wy-field, .root > .card-summary.wy-field, .root .summary.wy-field'; const ok = await page.evaluate(s => !!document.querySelector(s), S); if (!ok) throw new Error('找不到根摘要欄位：' + await page.evaluate(() => [...document.querySelectorAll('.wy-field')].map(x => x.className).join(' | '))); await page.evaluate(s => { const f = document.querySelector(s); f.focus(); f.innerHTML = '<ol><li>a</li><li>b</li></ol>'; Cards.numberListCards(f); }, S); await page.evaluate(s => __caret(s, 'b', 0), S); await L.tool(page, '• 項目符號'); }, '1. a\n- b', '.root .root-summary.wy-field, .root > .card-summary.wy-field, .root .summary.wy-field');
  await run('含子清單的項目 Enter 在中間：後半段連同子清單搬到新項目', '1. ab\n   1. x\n2. c', async F => { await L.caret(page, F, 'ab', 1); await L.key(page, 'Enter'); }, '1. a\n2. b\n   1. x\n3. c');
  await run('空項目 Enter（巢狀）＝退一層', '- a\n  - b', async F => { await L.caret(page, F, 'b', 'end'); await L.key(page, 'Enter'); await L.key(page, 'Enter'); await page.keyboard.type('c'); }, '- a\n  - b\n- c');
  await run('最後一項全選 Delete 再打字', '1. a\n2. b', async F => { await L.caret(page, F, 'b', 0, 'b', 'end'); await page.keyboard.press('Delete'); await page.keyboard.type('z'); }, '1. a\n2. z');
  await run('鬆散清單：改種類後 Enter 產生的新項目也是 li>p（往返不變）', '1. a\n\n2. b', async F => { await L.caret(page, F, 'b', 0); await L.tool(page, '• 項目符號'); await L.caret(page, F, 'b', 'end'); await L.key(page, 'Enter'); await page.keyboard.type('c'); }, '1. a\n\n- b\n\n- c');
  await browser.close(); process.exit(R.done() ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
