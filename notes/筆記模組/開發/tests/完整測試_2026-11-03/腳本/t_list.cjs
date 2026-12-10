/* R126 清單操作矩陣：三種位置（頁面本體 A／展開的子模組卡片 B／膠囊就地展開 C）× 緊湊／鬆散清單
   用法：node t_list.cjs [A|B|C|ABC] [loose|compact|both] [篩選字串]   環境變數 BROWSER=chromium|webkit */
const L = require('./lib.cjs');
const POS = (process.argv[2] || 'ABC').toUpperCase(), LOOSE = process.argv[3] || 'both', FILTER = process.argv[4] || '';
const loosen = md => md.split('\n').map((l, i, a) => (i < a.length - 1 && /^\s*(?:[-*+]|\d+[.)]) /.test(a[i + 1])) ? l + '\n' : l).join('\n');
const C = [
  // name, body, steps, expect, opts
  ['OL 第一項 →符號→編號', '1. a\n2. b\n3. c', [['sel', 'a'], ['ul'], ['check', '- a\n2. b\n3. c'], ['ol']], '1. a\n2. b\n3. c'],
  ['OL 中間項 →符號→編號', '1. a\n2. b\n3. c', [['sel', 'b'], ['ul'], ['check', '1. a\n- b\n3. c'], ['ol']], '1. a\n2. b\n3. c'],
  ['OL 最後項 →符號→編號', '1. a\n2. b\n3. c', [['sel', 'c'], ['ul'], ['check', '1. a\n2. b\n- c'], ['ol']], '1. a\n2. b\n3. c'],
  ['OL 全部 →符號→編號', '1. a\n2. b\n3. c', [['sel', 'a', 0, 'c', 'end'], ['ul'], ['check', '- a\n- b\n- c'], ['ol']], '1. a\n2. b\n3. c'],
  ['OL 中間兩項 →符號→編號', '1. a\n2. b\n3. c\n4. d', [['sel', 'b', 0, 'c', 'end'], ['ul'], ['check', '1. a\n- b\n- c\n4. d'], ['ol']], '1. a\n2. b\n3. c\n4. d'],
  ['OL 含子清單的項目 →符號→編號', '1. a\n   1. x\n   2. y\n2. b', [['sel', 'a'], ['ul'], ['check', '- a\n  1. x\n  2. y\n2. b'], ['ol']], '1. a\n   1. x\n   2. y\n2. b'],
  ['OL 巢狀中間項 →符號→編號', '1. a\n   1. x\n   2. y\n   3. z', [['sel', 'y'], ['ul'], ['check', '1. a\n   1. x\n   - y\n   3. z'], ['ol']], '1. a\n   1. x\n   2. y\n   3. z'],
  ['OL 巢狀最後項 →符號→編號', '1. a\n   1. x\n   2. y\n   3. z\n2. b', [['sel', 'z'], ['ul'], ['check', '1. a\n   1. x\n   2. y\n   - z\n2. b'], ['ol']], '1. a\n   1. x\n   2. y\n   3. z\n2. b'],
  ['UL 第一項 →編號→符號', '- a\n- b\n- c', [['sel', 'a'], ['ol'], ['check', '1. a\n- b\n- c'], ['ul']], '- a\n- b\n- c'],
  ['UL 中間項 →編號→符號', '- a\n- b\n- c', [['sel', 'b'], ['ol'], ['check', '- a\n1. b\n- c'], ['ul']], '- a\n- b\n- c'],
  ['UL 最後項 →編號→符號', '- a\n- b\n- c', [['sel', 'c'], ['ol'], ['check', '- a\n- b\n1. c'], ['ul']], '- a\n- b\n- c'],
  ['UL 全部 →編號→符號', '- a\n- b\n- c', [['sel', 'a', 0, 'c', 'end'], ['ol'], ['check', '1. a\n2. b\n3. c'], ['ul']], '- a\n- b\n- c'],
  ['UL 含編號子清單 →編號→符號', '- a\n  1. x\n  2. y', [['sel', 'a'], ['ol'], ['check', '1. a\n   1. x\n   2. y'], ['ul']], '- a\n  1. x\n  2. y'],
  ['UL 巢狀中間項 →編號→符號', '- a\n  - x\n  - y\n  - z', [['sel', 'y'], ['ol'], ['check', '- a\n  - x\n  1. y\n  - z'], ['ul']], '- a\n  - x\n  - y\n  - z'],
  ['同種類再按：OL 頂層中間項＝退出變段落', '1. a\n2. b\n3. c', [['sel', 'b'], ['ol']], '1. a\n\nb\n\n3. c'],
  ['同種類再按：OL 巢狀項＝往外一層', '1. a\n   1. x\n   2. y\n2. b', [['sel', 'x'], ['ol']], '1. a\n2. x\n   1. y\n3. b'],
  ['同種類再按：UL 最後項＝退出', '- a\n- b', [['sel', 'b'], ['ul']], '- a\n\nb'],
  ['同種類再按：UL 選兩項＝都退出', '- a\n- b\n- c', [['sel', 'a', 0, 'b', 'end'], ['ul']], 'a\n\nb\n\n- c'],
  ['同種類再按後再按一次＝重新變清單', '1. a\n2. b\n3. c', [['sel', 'b'], ['ol'], ['check', '1. a\n\nb\n\n3. c'], ['ol']], '1. a\n2. b\n3. c', { note: '段落夾在兩個 OL 之間重新變清單：瀏覽器 insertOrderedList 後前後合併' }],
  ['核取方塊項 →編號→符號', '- [ ] a\n- [x] b\n- c', [['sel', 'b'], ['ol'], ['check', '- [ ] a\n\n1. [x] b\n\n- c'], ['ul']], '- [ ] a\n- [x] b\n- c'],
  ['核取方塊項 Tab／Shift+Tab', '- [ ] a\n- [x] b', [['sel', 'b'], ['tab'], ['check', '- [ ] a\n  - [x] b'], ['stab']], '- [ ] a\n- [x] b'],
  ['引言裡的清單 →符號→編號', '> 1. a\n> 2. b', [['sel', 'b'], ['ul'], ['check', '> 1. a\n> - b'], ['ol']], '> 1. a\n> 2. b'],
  ['引言裡的清單 Tab／Shift+Tab', '> - a\n> - b', [['sel', 'b'], ['tab'], ['check', '> - a\n>   - b'], ['stab']], '> - a\n> - b'],
  ['從 2 開始：重新編號鈕', '2. a\n3. b', [['sel', 'a'], ['renum']], '1. a\n2. b'],
  ['從 2 開始：只換第一項', '2. a\n3. b\n4. c', [['sel', 'a'], ['ul'], ['check', '- a\n3. b\n4. c'], ['ol']], '1. a\n2. b\n3. c', { note: '換回編號時前面沒有清單可接、start 已丟：從 1 數（可接受）' }],
  ['從 2 開始：只換中間項（前段保留 start）', '2. a\n3. b\n4. c', [['sel', 'b'], ['ul'], ['check', '2. a\n- b\n4. c'], ['ol']], '2. a\n3. b\n4. c'],
  ['重新編號鈕：不在編號清單裡＝提示不動', '- a\n- b', [['sel', 'b'], ['renum'], ['toast', '編號清單']], '- a\n- b'],
  ['重新編號鈕：游標在子清單裡只重編那一層', '3. a\n   5. x\n   6. y\n4. b', [['sel', 'x'], ['renum']], '3. a\n   1. x\n   2. y\n4. b'],
  ['reversed 清單：重新編號', '1. a\n2. b\n3. c', [['attr', 'ol', 'reversed', ''], ['sel', 'b'], ['renum']], '1. a\n2. b\n3. c'],
  ['Tab 到不同種類子清單旁：保持編號', '1. a\n   - x\n2. b', [['sel', 'b'], ['tab'], ['check', '1. a\n   - x\n   1. b'], ['stab']], '1. a\n   - x\n2. b'],
  ['Tab 到同種類子清單：接在後面', '1. a\n   1. x\n2. b', [['sel', 'b'], ['tab']], '1. a\n   1. x\n   2. b'],
  ['Tab 最後一項再 Shift+Tab', '1. a\n2. b', [['sel', 'b'], ['tab'], ['check', '1. a\n   1. b'], ['stab']], '1. a\n2. b'],
  ['Tab 多項再 Shift+Tab', '1. a\n2. b\n3. c\n4. d', [['sel', 'b', 0, 'c', 'end'], ['tab'], ['check', '1. a\n   1. b\n   2. c\n2. d'], ['stab']], '1. a\n2. b\n3. c\n4. d'],
  ['Tab 整項連子項', '1. a\n   1. x\n2. b\n   1. y\n   2. z', [['sel', 'b', 0, 'z', 'end'], ['tab']], '1. a\n   1. x\n   2. b\n      1. y\n      2. z'],
  ['第一項 Tab 不動', '1. a\n2. b', [['sel', 'a'], ['tab']], '1. a\n2. b'],
  ['Shift+Tab 頂層兩項＝變段落', '1. a\n2. b\n3. c', [['sel', 'a', 0, 'b', 'end'], ['stab']], 'a\n\nb\n\n3. c'],
  ['Shift+Tab 中間項：後面的項目變子項', '- a\n  - x\n  - y\n  - z\n- b', [['sel', 'y'], ['stab']], '- a\n  - x\n- y\n  - z\n- b'],
  ['選取兩端在不同層（父文字到子文字）→符號', '1. a\n   1. x\n2. b', [['sel', 'a', 0, 'x', 'end'], ['ul']], '- a\n  1. x\n2. b'],
  ['選取兩端在不同層（子文字到下一父）→符號', '1. a\n   1. x\n   2. y\n2. b\n3. c', [['sel', 'x', 0, 'b', 'end'], ['ul']], '- a\n  1. x\n  2. y\n- b\n3. c'],
  ['選取跨層 Tab：父項是第一項＝不動', '1. a\n   1. x\n2. b', [['sel', 'a', 0, 'x', 'end'], ['tab']], '1. a\n   1. x\n2. b'],
  ['游標在項目開頭 →符號', '1. a\n2. bcd\n3. e', [['sel', 'bcd', 0], ['ul']], '1. a\n- bcd\n3. e'],
  ['游標在項目中間 →符號', '1. a\n2. bcd\n3. e', [['sel', 'bcd', 1], ['ul']], '1. a\n- bcd\n3. e'],
  ['游標在項目結尾 →符號', '1. a\n2. bcd\n3. e', [['sel', 'bcd', 'end'], ['ul']], '1. a\n- bcd\n3. e'],
  ['項目含粗體／連結／膠囊／圖片 →符號→編號', '1. **a** b\n2. [l](https://x.y) c\n3. d [[{chip}]] e\n4. ![](圖.png)', [['sel', 'b', 0, 'e', 'end'], ['ul'], ['check', '- **a** b\n- [l](https://x.y) c\n- d [[{chip}]] e\n4. ![](圖.png)'], ['ol']], '1. **a** b\n2. [l](https://x.y) c\n3. d [[{chip}]] e\n4. ![](圖.png)'],
  ['項目含膠囊 Tab／Shift+Tab', '- a\n- d [[{chip}]] e', [['sel', 'd ', 0], ['tab'], ['check', '- a\n  - d [[{chip}]] e'], ['stab']], '- a\n- d [[{chip}]] e'],
  ['Enter 在項目中間', '1. ab\n2. c', [['sel', 'ab', 1], ['enter']], '1. a\n2. b\n3. c'],
  ['Enter 在項目結尾再打字', '1. ab\n2. c', [['sel', 'ab', 'end'], ['enter'], ['type', 'z']], '1. ab\n2. z\n3. c'],
  ['Enter 在空項目＝跳出', '1. ab\n2. c', [['sel', 'ab', 'end'], ['enter'], ['enter'], ['type', 'z']], '1. ab\n\nz\n\n2. c'],
  ['Enter 在含子清單的項目尾端＝新項目當第一個子項', '1. a\n   1. x\n2. b', [['sel', 'a', 'end'], ['enter'], ['type', 'n']], '1. a\n   1. n\n   2. x\n2. b'],
  ['Backspace 在項目開頭（頂層）', '1. ab\n2. c', [['sel', 'c', 0], ['bs']], '1. ab\n\nc'],
  ['Backspace 在項目開頭（巢狀）', '- a\n  - x\n  - y', [['sel', 'x', 0], ['bs']], '- a\n- x\n  - y'],
  ['⌘Z：改種類', '1. a\n2. b\n3. c', [['sel', 'b'], ['ul'], ['check', '1. a\n- b\n3. c'], ['undo']], '1. a\n2. b\n3. c'],
  ['⌘Z：Tab', '1. a\n2. b', [['sel', 'b'], ['tab'], ['check', '1. a\n   1. b'], ['undo']], '1. a\n2. b'],
  ['⌘Z：Shift+Tab', '1. a\n   1. b', [['sel', 'b'], ['stab'], ['check', '1. a\n2. b'], ['undo']], '1. a\n   1. b'],
  ['⌘Z：同種類退出', '- a\n- b', [['sel', 'b'], ['ul'], ['check', '- a\n\nb'], ['undo']], '- a\n- b'],
  ['⌘Z：重新編號', '2. a\n3. b', [['sel', 'a'], ['renum'], ['check', '1. a\n2. b'], ['undo']], '2. a\n3. b'],
  ['⌘Z 兩步：改種類再 Tab', '1. a\n2. b', [['sel', 'b'], ['ul'], ['tab'], ['check', '1. a\n   - b'], ['undo'], ['check', '1. a\n- b'], ['undo']], '1. a\n2. b'],
  ['段落按「項目編號」＝變清單', '前\n\n段落\n\n後', [['sel', '段落'], ['ol']], '前\n\n1. 段落\n\n後'],
  ['段落按「項目符號」再按一次＝退出', '前\n\n段落', [['sel', '段落'], ['ul'], ['check', '前\n\n- 段落'], ['ul']], '前\n\n段落'],
  ['段落緊接清單後按「項目編號」＝併入前面的清單', '1. a\n2. b\n\n段落', [['sel', '段落'], ['ol']], '1. a\n2. b\n3. 段落'],
  ['表格格子裡按「項目符號」不弄壞表格', '| x | y |\n|---|---|\n| 甲 | 乙 |', [['sel', '甲'], ['ul']], null, { tableSafe: true }],
];
(async () => {
  const { browser, page, errs } = await L.launch();
  const R = L.runner('t_list_' + POS + '_' + LOOSE);
  const positions = POS.split(''); const variants = LOOSE === 'both' ? ['compact', 'loose'] : [LOOSE];
  for (const pos of positions) for (const variant of variants) for (const [name, body0, steps, expect0, opts = {}] of C) {
    if (FILTER && !name.includes(FILTER)) continue;
    const loose = variant === 'loose';
    if (loose && !/^\s*(?:[-*+]|\d+[.)]) /m.test(body0)) continue;   // 沒有清單的情況只跑一次
    const id = L.uid('L' + pos), child = id + '/子', grand = (pos === 'A' ? id : child) + '/孫';
    const body = (loose ? loosen(body0) : body0).replace(/\{chip\}/g, grand), expect = expect0 == null ? null : expect0.replace(/\{chip\}/g, grand);
    L.write(grand + '.md', L.modFile('孫', '孫的內文'));
    if (pos === 'A') L.write(id + '.md', L.modFile(id, body));
    else { L.write(id + '.md', L.modFile(id, pos === 'B' ? `[[${child}|全文]]` : `前言 [[${child}|全文]] 後文`)); L.write(child + '.md', L.modFile('子', body)); }
    const F = pos === 'A' ? L.ROOT : pos === 'B' ? L.CARD : L.CHIP;
    const label = `[${pos}/${variant}] ${name}`;
    try {
      await L.open(page, id); await page.waitForSelector(F, { timeout: 5000 });
      const before = L.norm(await L.md(page, F));
      if (L.norm(body) !== before && !opts.tableSafe) { R.ok(label + '：載入後序列化＝原文', false, 'got ' + JSON.stringify(before)); }
      let bad = null; const dom = new Set();
      for (const st of steps) {
        if (st[0] === 'sel') await L.caret(page, F, st[1], st[2], st[3], st[4]);
        else if (st[0] === 'ul') await L.tool(page, '• 項目符號');
        else if (st[0] === 'ol') await L.tool(page, '1. 項目編號');
        else if (st[0] === 'renum') await L.tool(page, '重新編號');
        else if (st[0] === 'tab') await L.key(page, 'Tab');
        else if (st[0] === 'stab') await L.key(page, 'Shift+Tab');
        else if (st[0] === 'enter') await L.key(page, 'Enter');
        else if (st[0] === 'bs') await L.key(page, 'Backspace');
        else if (st[0] === 'undo') await L.key(page, 'Control+z');
        else if (st[0] === 'type') { await page.keyboard.type(st[1]); await page.waitForTimeout(100); }
        else if (st[0] === 'attr') await page.evaluate(([f, s, a, v]) => { const F = document.querySelector(f); F.querySelector(s).setAttribute(a, v); Cards.numberListCards(F); }, [F, st[1], st[2], st[3]]);
        else if (st[0] === 'toast') { const t = await page.evaluate(() => [...document.querySelectorAll('.toast, #toast, .toasts *')].map(x => x.textContent).join('|')); if (!t.includes(st[1])) bad = '沒有提示「' + st[1] + '」，看到：' + t; }
        else if (st[0] === 'check') { const got = L.norm(await L.md(page, F)); if (got !== L.norm(st[1].replace(/\{chip\}/g, grand))) { bad = '中途 ' + JSON.stringify(got) + ' ≠ ' + JSON.stringify(L.norm(st[1].replace(/\{chip\}/g, grand))); break; } }
        const h = await L.hygiene(page, F, { allowEmptyLi: st[0] === 'enter' || st[0] === 'type' || st[0] === 'undo' });
        for (const x of h) dom.add('步驟 ' + st[0] + ' 後：' + x);
      }
      const got = await L.md(page, F);
      if (opts.tableSafe) { R.ok(label, !bad && /^\| x \| y \|/.test(got.trim()) && got.includes('甲'), bad || got); }
      else if (bad) R.ok(label, false, bad);
      else R.check(label, got, expect);
      if (dom.size) R.ok(label + '｜DOM 衛生', false, [...dom].join('、'));
      if (!bad && expect != null) { const again = await L.rt(page, got); R.check(label + '｜往返', again, got); }
      if (errs.length) { R.ok(label + '｜無 JS 錯誤', false, errs.join(' | ')); errs.length = 0; }
    } catch (e) { R.ok(label, false, '例外：' + e.message.split('\n')[0]); }
  }
  await browser.close(); process.exit(R.done() ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
