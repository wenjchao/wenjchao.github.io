/* R124／R112 抽成模組：直觀編輯（頁面本體／子模組卡片）與原始碼模式；各種選取；預設名稱；結果檔、原位置連結、圖片相對路徑 */
const L = require('./lib.cjs');
const LONG = '一二三四五六七八九十一二三四五六七八九十一二三四五六七八九十一二三四五六七八九十甲乙丙丁戊';   // 45 字
(async () => {
  const { browser, page, errs, dialogs } = await L.launch(); const R = L.runner('t_extract');
  const lastPrompt = () => [...dialogs].reverse().find(d => d.type === 'prompt');
  /* 直觀編輯 */
  const W = [
    // name, body, select [textA, offA, textB, offB] or 'fromStart', promptValue(null=預設), expectDefault, expectFile(含 # 標題), expectParentBody, pos
    ['一段：名稱＝那段 → 內文空', '甲段落\n\n乙段落', ['甲段落', 0, '甲段落', 'end'], null, '甲段落', '# 甲段落\n', '[[{id}/甲段落]]\n\n乙段落'],
    ['兩段：第一段當標題、第二段當內文', '甲段落\n\n乙段落', ['甲段落', 0, '乙段落', 'end'], null, '甲段落', '# 甲段落\n\n乙段落\n', '[[{id}/甲段落]]'],
    ['一個清單項目含子項：項目當標題、子項退回左邊', '1. a\n   1. x\n   2. y\n2. b', ['a', 0, 'a', 'end'], null, 'a', '# a\n\n1. x\n2. y\n', '1. [[{id}/a]]\n2. b'],
    ['連續兩個項目：第一項當標題、剩下從 1 重排', '1. a\n2. b\n3. c', ['a', 0, 'b', 'end'], null, 'a', '# a\n\n1. b\n', '1. [[{id}/a]]\n2. c'],
    ['連續兩個項目（符號）', '- a\n- b\n- c', ['a', 0, 'b', 'end'], null, 'a', '# a\n\n- b\n', '- [[{id}/a]]\n- c'],
    ['第一行是 ### 標題', '### 標題\n\n內容', ['標題', 0, '內容', 'end'], null, '標題', '# 標題\n\n內容\n', '[[{id}/標題]]'],
    ['第一行超過 40 字：預設名稱截斷、那行不可刪', LONG + '\n\n第二段', [LONG, 0, '第二段', 'end'], null, LONG.slice(0, 40), '# ' + LONG.slice(0, 40) + '\n\n' + LONG + '\n\n第二段\n', '[[{id}/' + LONG.slice(0, 40) + ']]'],
    ['名稱改掉：整段照搬', '甲段落\n\n乙段落', ['甲段落', 0, '甲段落', 'end'], '新名', '甲段落', '# 新名\n\n甲段落\n', '[[{id}/新名]]\n\n乙段落'],
    ['項目含粗體：預設名稱去掉標記後仍應把那行當標題', '1. **a** b\n2. c', ['b', 0, 'b', 'end'], null, 'a b', '# a b\n', '1. [[{id}/a b]]\n2. c'],
    ['核取方塊項目', '- [ ] 待辦一\n- [x] 待辦二', ['待辦一', 0, '待辦一', 'end'], null, '待辦一', '# 待辦一\n', '- [[{id}/待辦一]]\n- [x] 待辦二'],
    ['圖片相對路徑改寫', '![](圖片/a.png)\n\n說明', 'fromStart:說明', '圖文', '(圖片/a.png)', '# 圖文\n\n![](../圖片/a.png)\n\n說明\n', '[[{id}/圖文]]'],
    ['子模組卡片裡抽出：放在子模組底下、連結相對於子模組', '甲段落\n\n乙段落', ['甲段落', 0, '甲段落', 'end'], null, '甲段落', '# 甲段落\n', '[[子/甲段落]]\n\n乙段落', 'B'],
  ];
  for (const [name, body, sel, pv, expDef, expFile, expParent, pos = 'A'] of W) {
    const id = L.uid('X'), child = id + '/子';
    L.write('圖片/a.png', 'png'); L.write(id + '/圖片/a.png', 'png');
    if (pos === 'A') L.write(id + '.md', L.modFile(id, body)); else { L.write(id + '.md', L.modFile(id, `[[${child}|全文]]`)); L.write(child + '.md', L.modFile('子', body)); }
    const F = pos === 'A' ? L.ROOT : L.CARD, owner = pos === 'A' ? id : child;
    try {
      await L.open(page, id); await page.waitForSelector(F);
      if (typeof sel === 'string') { const t = sel.split(':')[1]; await page.evaluate(([f, t]) => { const F = document.querySelector(f); F.focus(); const [n, i] = __find(F, t); const r = document.createRange(); r.setStart(F.firstElementChild, 0); r.setEnd(n, i + t.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, [F, t]); }
      else await L.caret(page, F, sel[0], sel[1], sel[2], sel[3]);
      page.__promptValue = pv == null ? undefined : pv;
      await page.click('.ex-btn'); await page.waitForTimeout(900);
      const pr = lastPrompt(); R.check(`[直觀${pos}] ${name}｜預設名稱`, pr ? pr.def : '(沒有 prompt)', expDef);
      const nm = pv || expDef, file = owner + '/' + nm + '.md';
      R.ok(`[直觀${pos}] ${name}｜建了檔案 ${file}`, L.exists(file), '沒有這個檔');
      if (L.exists(file)) R.check(`[直觀${pos}] ${name}｜新模組內容`, L.read(file), expFile);
      await L.saveNow(page);
      const parentBody = (L.read(owner + '.md').split('## 內文\n')[1] || '');
      R.check(`[直觀${pos}] ${name}｜原位置`, parentBody, expParent.replace(/\{id\}/g, id));
      const h = await L.hygiene(page, F); if (h.length) R.ok(`[直觀${pos}] ${name}｜DOM`, false, h.join('、'));
      if (errs.length) { R.ok(`[直觀${pos}] ${name}｜無 JS 錯誤`, false, errs.join(' | ')); errs.length = 0; }
    } catch (e) { R.ok(`[直觀${pos}] ${name}`, false, '例外：' + e.message.split('\n')[0]); }
  }
  /* 原始碼模式 */
  const Sc = [
    ['選一段（不從項目開頭）', '甲段落\n\n乙段落', ['乙段落', '乙段落'], null, '乙段落', '# 乙段落\n', '甲段落\n\n[[{id}/乙段落]]'],
    ['從項目開頭選到子項結尾：整項連子項', '1. a\n   1. x\n   2. y\n2. b', ['1. a', '2. y'], null, 'a', '# a\n\n1. x\n2. y\n', '1. [[{id}/a]]\n2. b'],
    ['從項目開頭選兩項', '1. a\n2. b\n3. c', ['1. a', '2. b'], null, 'a', '# a\n\n1. b\n', '1. [[{id}/a]]\n3. c'],
    ['選兩段', '甲段落\n\n乙段落', ['甲段落', '乙段落'], null, '甲段落', '# 甲段落\n\n乙段落\n', '[[{id}/甲段落]]'],
    ['第一行是 ### 標題', '### 標題\n\n內容', ['### 標題', '內容'], null, '標題', '# 標題\n\n內容\n', '[[{id}/標題]]'],
    ['第一行超過 40 字', LONG + '\n\n第二段', [LONG, '第二段'], null, LONG.slice(0, 40), '# ' + LONG.slice(0, 40) + '\n\n' + LONG + '\n\n第二段\n', '[[{id}/' + LONG.slice(0, 40) + ']]'],
    ['名稱改掉', '甲段落\n\n乙段落', ['甲段落', '甲段落'], '新名', '甲段落', '# 新名\n\n甲段落\n', '[[{id}/新名]]\n\n乙段落'],
    ['圖片相對路徑', '![](圖片/a.png)\n\n說明', ['![](圖片/a.png)', '說明'], '圖文', '(圖片/a.png)', '# 圖文\n\n![](../圖片/a.png)\n\n說明\n', '[[{id}/圖文]]'],
    ['巢狀子項從開頭選：退到項目的層級', '1. a\n   1. x\n      - deep\n   2. y', ['1. x', 'deep'], null, 'x', '# x\n\n- deep\n', '1. a\n   1. [[{id}/x]]\n   2. y'],
  ];
  for (const [name, body, [from, to], pv, expDef, expFile, expParent] of Sc) {
    const id = L.uid('XS'); L.write(id + '.md', L.modFile(id, body)); L.write(id + '/圖片/a.png', 'png');
    try {
      await L.open(page, id, { mode: 'source' });
      await page.evaluate(([from, to]) => { const ta = document.querySelector('.editor textarea'); const a = ta.value.indexOf(from), b = ta.value.indexOf(to, a) + to.length; ta.focus(); ta.setSelectionRange(a, b); }, [from, to]);
      page.__promptValue = pv == null ? undefined : pv;
      await page.click('.ex-btn'); await page.waitForTimeout(900);
      const pr = lastPrompt(); R.check(`[原始碼] ${name}｜預設名稱`, pr ? pr.def : '(沒有 prompt)', expDef);
      const nm = pv || expDef, file = id + '/' + nm + '.md';
      R.ok(`[原始碼] ${name}｜建了檔案`, L.exists(file), file);
      if (L.exists(file)) R.check(`[原始碼] ${name}｜新模組內容`, L.read(file), expFile);
      const ta = await page.evaluate(() => document.querySelector('.editor textarea').value);
      R.check(`[原始碼] ${name}｜原位置（文字框）`, ta.split('## 內文\n')[1] || '', expParent.replace(/\{id\}/g, id));
      if (errs.length) { R.ok(`[原始碼] ${name}｜無 JS 錯誤`, false, errs.join(' | ')); errs.length = 0; }
    } catch (e) { R.ok(`[原始碼] ${name}`, false, '例外：' + e.message.split('\n')[0]); }
  }
  await browser.close(); process.exit(R.done() ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
