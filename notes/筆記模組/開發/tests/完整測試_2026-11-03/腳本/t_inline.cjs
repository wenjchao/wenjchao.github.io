/* R124 併回：flat／item 兩種版面 × 獨立卡片／清單項目裡（有無子清單）／摘要（無、一行、多行）／不同資料夾／別的模組連到它；面板預覽＝結果 */
const L = require('./lib.cjs');
const CHILD = { none: ['', '內容一\n\n內容二'], one: ['一句摘要', '內容一\n\n內容二'], multi: ['摘一\n摘二', '內容一\n\n內容二'], list: ['', '1. x\n2. y'] };
const cases = [
  ['flat 獨立卡片 無摘要', 'flat', 'none', '前\n\n[[{c}|全文]]\n\n後', '前\n\n**子**\n\n內容一\n\n內容二\n\n後'],
  ['item 獨立卡片 無摘要', 'item', 'none', '前\n\n[[{c}|全文]]\n\n後', '前\n\n- 子\n\n  內容一\n\n  內容二\n\n後'],
  ['flat 一行摘要', 'flat', 'one', '[[{c}|全文]]', '**子**：一句摘要\n\n內容一\n\n內容二'],
  ['item 一行摘要', 'item', 'one', '[[{c}|全文]]', '- 子：一句摘要\n\n  內容一\n\n  內容二'],
  ['flat 多行摘要', 'flat', 'multi', '[[{c}|全文]]', '**子**\n\n摘一\n摘二\n\n內容一\n\n內容二'],
  ['item 多行摘要', 'item', 'multi', '[[{c}|全文]]', '- 子\n\n  摘一\n  摘二\n\n  內容一\n\n  內容二'],
  ['flat 清單項目裡（無子清單）', 'flat', 'none', '- 甲\n- [[{c}|全文]]\n- 丙', '- 甲\n- **子**\n\n  內容一\n\n  內容二\n- 丙'],
  ['item 清單項目裡（無子清單）：用那一項', 'item', 'none', '- 甲\n- [[{c}|全文]]\n- 丙', '- 甲\n- 子\n\n  內容一\n\n  內容二\n- 丙'],
  ['item 編號清單項目裡：縮三格', 'item', 'one', '1. 甲\n2. [[{c}|全文]]\n3. 丙', '1. 甲\n2. 子：一句摘要\n\n   內容一\n\n   內容二\n3. 丙'],
  ['flat 清單項目裡（有子清單）', 'flat', 'none', '- 甲\n- [[{c}|全文]]\n  - 子項\n- 丙', '- 甲\n- **子**\n\n  內容一\n\n  內容二\n  - 子項\n- 丙'],
  ['item 清單項目裡（有子清單）', 'item', 'none', '- 甲\n- [[{c}|全文]]\n  - 子項\n- 丙', '- 甲\n- 子\n\n  內容一\n\n  內容二\n  - 子項\n- 丙'],
  ['item 內文是清單', 'item', 'list', '[[{c}|全文]]', '- 子\n\n  1. x\n  2. y'],
  ['flat 內文是清單、在項目裡', 'flat', 'list', '- 甲\n- [[{c}|全文]]', '- 甲\n- **子**\n\n  1. x\n  2. y'],
  ['膠囊外觀的卡片（flat 樣式）也能併回', 'flat', 'one', '[[{c}|全文|膠囊]]', '**子**：一句摘要\n\n內容一\n\n內容二'],
];
(async () => {
  const { browser, page, errs } = await L.launch(); const R = L.runner('t_inline');
  for (const [name, layout, kind, parentBody, expect] of cases) {
    const id = L.uid('I'), c = id + '/子'; const [sum, body] = CHILD[kind];
    L.write(id + '.md', L.modFile(id, parentBody.replace(/\{c\}/g, c))); L.write(c + '.md', L.modFile('子', body, sum));
    try {
      await L.open(page, id, { edit: false }); await page.waitForSelector(`.card[data-id="${c}"]`);
      await page.click(`.card[data-id="${c}"] > .card-head .icon-btn.merge`, { force: true }); await page.waitForSelector('.wy-panel .inl-opt');
      const prev = await page.evaluate(i => document.querySelectorAll('.wy-panel .inl-opt .inl-prev')[i].textContent, layout === 'flat' ? 0 : 1);
      await page.click('.wy-panel .inl-opt >> nth=' + (layout === 'flat' ? 0 : 1));
      await page.waitForFunction(c => !document.querySelector(`.card[data-id="${c}"]`), c, { timeout: 8000 }); await page.waitForTimeout(400);
      const got = L.read(id + '.md').split('## 內文\n')[1] || '';
      R.check(name + '｜併回後的上層內文', got, expect);
      R.ok(name + '｜子模組檔已刪', !L.exists(c + '.md'), '還在');
      R.ok(name + '｜面板預覽文字是結果的一部分', got.replace(/^ +/gm, '').includes(prev.trim().replace(/^ +/gm, '')), { prev, got });
      await L.open(page, id, { edit: false }); const txt = await page.evaluate(() => document.querySelector('.root-body').textContent);
      R.ok(name + '｜重新載入看得到內容', txt.includes('內容一') || txt.includes('x'), txt.slice(0, 120));
      await page.click('.toolbar >> text=編輯'); await page.waitForSelector(L.ROOT); const md = await L.md(page, L.ROOT);
      R.check(name + '｜重新載入後序列化＝檔案', md, got);
      if (errs.length) { R.ok(name + '｜無 JS 錯誤', false, errs.join(' | ')); errs.length = 0; }
    } catch (e) { R.ok(name, false, '例外：' + e.message.split('\n')[0]); }
  }
  // 不同資料夾：相對路徑改寫（圖片、同資料夾的 [[D]]）
  {
    const id = L.uid('IR'); L.write(id + '.md', L.modFile(id, `[[其他/${id}子|全文]]`)); L.write(`其他/${id}子.md`, L.modFile(id + '子', `![](img.png)\n\n連到 [[${id}D]]`)); L.write(`其他/${id}D.md`, L.modFile(id + 'D', 'D')); L.write('其他/img.png', 'png');
    await L.open(page, id, { edit: false }); await page.waitForSelector(`.card[data-id="其他/${id}子"]`);
    await page.click(`.card[data-id="其他/${id}子"] > .card-head .icon-btn.merge`, { force: true }); await page.waitForSelector('.wy-panel .inl-opt'); await page.click('.wy-panel .inl-opt >> nth=0');
    await page.waitForFunction(c => !document.querySelector(`.card[data-id="${c}"]`), `其他/${id}子`, { timeout: 8000 }); await page.waitForTimeout(400);
    R.check('不同資料夾：圖片與 [[D]] 的相對路徑改寫到上層資料夾', L.read(id + '.md').split('## 內文\n')[1], `**${id}子**\n\n![](其他/img.png)\n\n連到 [[其他/${id}D]]`);
  }
  // 別的模組連到它：面板要提醒
  {
    const id = L.uid('IB'); L.write(id + '.md', L.modFile(id, `[[${id}/子|全文]]`)); L.write(id + '/子.md', L.modFile('子', '內容')); L.write(id + '旁.md', L.modFile(id + '旁', `[[${id}/子]]`));
    await L.open(page, id, { edit: false }); await page.waitForSelector(`.card[data-id="${id}/子"]`);
    await page.click(`.card[data-id="${id}/子"] > .card-head .icon-btn.merge`, { force: true }); await page.waitForSelector('.wy-panel .inl-opt');
    const msg = await page.evaluate(() => document.querySelector('.wy-panel').textContent);
    R.ok('別的模組連到它：面板提醒「另有 1 個模組連到它」', msg.includes('另有 1 個模組連到它'), msg.slice(0, 200));
    await page.click('.wy-panel >> text=取消');
  }
  // 膠囊就地展開的卡片：不能併回（提示）
  {
    const id = L.uid('IC'); L.write(id + '.md', L.modFile(id, `前言 [[${id}/子|全文]] 後文`)); L.write(id + '/子.md', L.modFile('子', '內容'));
    await L.open(page, id, { edit: false }); await page.waitForSelector('.card.inline-expand');
    const has = await page.evaluate(() => { const b = document.querySelector('.card.inline-expand > .card-head .icon-btn.merge'); if (b) b.click(); return !!b; });
    if (has) { await page.waitForTimeout(400); const t = await page.evaluate(() => document.body.textContent); R.ok('膠囊就地展開的卡片按併回：提示不能併回、檔案還在', (t.includes('不能併回') || t.includes('對不到')) && L.exists(id + '/子.md'), t.slice(0, 100)); }
    else R.ok('膠囊就地展開的卡片沒有併回鈕', true);
  }
  if (errs.length) R.ok('無 JS 錯誤', false, errs.join(' | '));
  await browser.close(); process.exit(R.done() ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
