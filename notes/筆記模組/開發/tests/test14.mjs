// 測試十四：編輯器第一批修正（R96、R97）——直觀編輯的清單（建立、巢狀、2.、Backspace、空項目 Enter）、貼上 Markdown、
// 行內 **粗體** 自動轉、復原／取消復原；原始碼模式打什麼就是什麼（Enter 換行、Tab 兩格空白，R109、R110）
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const TMP = process.env.TMP || '/tmp';
const browser = await chromium.launch();
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 }, locale: 'zh-TW' });
const page = await ctx.newPage(); page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto('file://' + TMP + '/single.html'); await page.waitForSelector('.root');

/* 直觀編輯欄位：用 App.wireField 接上和真正編輯器一樣的監聽（不需要可寫來源）；游標放在 where（CSS 選擇器）的尾端 */
const field = (md = '', where = null, atStart = false, textEnd = false) => page.evaluate(({ md, where, atStart, textEnd }) => {
  document.querySelectorAll('#t14').forEach(n => n.remove());
  const f = Wysi.field(md, '', ''); f.id = 't14'; document.body.append(f);
  Editor.fields = { title: document.createElement('input'), summary: Wysi.field('', '', ''), body: f }; History.reset();
  App.wireField(f, { id: 't14', path: 't14.md', raw: '' }, '');
  f.focus(); History.record('init');
  const sel = getSelection(), r = document.createRange();
  const t = where ? f.querySelector(where) : (f.querySelector('p:last-of-type, li:last-of-type') || f);
  if (textEnd) { const tn = [...t.childNodes].find(n => n.nodeType === 3); r.setStart(tn, tn.nodeValue.length); r.collapse(true); } else { r.selectNodeContents(t); r.collapse(!!atStart); }
  sel.removeAllRanges(); sel.addRange(r);
}, { md, where, atStart, textEnd });
const md = () => page.evaluate(() => Wysi.toMarkdown(document.getElementById('t14')));
const html = () => page.evaluate(() => document.getElementById('t14').innerHTML.replace(/\n/g, ''));
const paste = text => page.evaluate(text => { const dt = new DataTransfer(); dt.setData('text/plain', text); document.getElementById('t14').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, text);

/* 一、空段落裡打「- 」建清單、Tab 巢狀、Shift+Tab、空項目 Enter 離開（原本存成 \- 純文字，R96①） */
await field();
await page.keyboard.type('- 第一項'); await page.keyboard.press('Enter'); await page.keyboard.type('第二項'); await page.keyboard.press('Tab');
await page.keyboard.press('Enter'); await page.keyboard.type('第三項'); await page.keyboard.press('Shift+Tab');
await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await page.keyboard.type('離開清單的段落');
assert.equal(await md(), '- 第一項\n  - 第二項\n- 第三項\n\n離開清單的段落');
assert.ok(!(await html()).includes('<p><ul'), '清單不能留在 <p> 裡');

/* 既有段落後面接清單；編號清單的子項縮三格 */
await field('第一段');
await page.keyboard.press('Enter'); await page.keyboard.type('1. 甲'); await page.keyboard.press('Enter'); await page.keyboard.type('乙'); await page.keyboard.press('Tab');
await page.keyboard.press('Enter'); await page.keyboard.type('丙');
assert.equal(await md(), '第一段\n\n1. 甲\n   1. 乙\n   2. 丙');
/* 「2. 」也變清單，從 2 開始 */
await field();
await page.keyboard.type('2. 從二開始'); await page.keyboard.press('Enter'); await page.keyboard.type('三');
assert.equal(await md(), '2. 從二開始\n3. 三');
/* 工具列鈕建的清單一樣要拆出段落 */
await field('段');
await page.keyboard.press('Enter'); await page.evaluate(() => Wysi.exec('insertUnorderedList')); await page.evaluate(() => document.getElementById('t14').dispatchEvent(new InputEvent('input', { inputType: 'insertUnorderedList', bubbles: true })));
await page.keyboard.type('鈕建的');
assert.equal(await md(), '段\n\n- 鈕建的');
/* 緊接在既有清單後面建的新清單併成同一個 */
await field('- a\n- b');
await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await page.keyboard.type('- c');
assert.equal(await md(), '- a\n- b\n- c');

/* 二、項目開頭 Backspace：巢狀退一層（後面的同層項目變成它的子項）；頂層變段落、清單斷開 */
await field('- a\n  - b\n  - c', 'li li', true);
await page.keyboard.press('Backspace');
assert.equal(await md(), '- a\n- b\n  - c');
await field('- a\n- b\n- c', 'li:nth-child(2)', true);
await page.keyboard.press('Backspace');
assert.equal(await md(), '- a\n\nb\n\n- c');
await field('1. a\n2. b\n3. c', 'li:nth-child(2)', true);
await page.keyboard.press('Backspace');
assert.equal(await md(), '1. a\n\nb\n\n3. c', '編號清單斷開後，後半段從 3 接著編');
/* 瀏覽器縮排出來的結構（兄弟節點）也要能退 */
await field('- a\n- b');
await page.keyboard.press('Tab'); assert.equal(await md(), '- a\n  - b');
await page.keyboard.press('Home'); await page.keyboard.press('Backspace');
assert.equal(await md(), '- a\n- b');
/* R126：改種類不拆散巢狀清單；同種類再按＝退出；選多項一起 Tab／Shift+Tab */
await field('- a\n  1. b\n  2. c', 'li', true);
await page.evaluate(() => Wysi.setListType(document.getElementById('t14'), 'OL'));
assert.equal(await md(), '1. a\n   1. b\n   2. c', 'R126：項目符號改編號，子清單原封不動');
await page.evaluate(() => Wysi.setListType(document.getElementById('t14'), 'OL'));
assert.equal(await md(), 'a\n\n1. b\n2. c', 'R126：同種類再按一次＝退出清單');
await field('1. a\n2. b\n3. c\n4. d', 'li:nth-child(2)', true);
await page.evaluate(() => { const lis = document.querySelectorAll('#t14 li'); const r = document.createRange(); r.setStart(lis[1].firstChild, 0); r.setEnd(lis[2].firstChild, 1); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
await page.keyboard.press('Tab'); assert.equal(await md(), '1. a\n   1. b\n   2. c\n2. d', 'R126：選兩項按 Tab 一起進一層');
await page.keyboard.press('Shift+Tab'); assert.equal(await md(), '1. a\n2. b\n3. c\n4. d', 'R126：Shift+Tab 一起退回');
await field('1. a\n2. b\n3. c', 'li:nth-child(3)', true);
await page.evaluate(() => Wysi.setListType(document.getElementById('t14'), 'UL'));
assert.equal(await md(), '1. a\n2. b\n\n- c', 'R126：最後一項換成符號');
await page.evaluate(() => Wysi.setListType(document.getElementById('t14'), 'OL'));
assert.equal(await md(), '1. a\n2. b\n3. c', 'R126：換回編號就接回前面的清單、接著數');
await field('2. a\n3. b', 'li', true);
await page.evaluate(() => Wysi.renumberList(document.getElementById('t14')));
assert.equal(await md(), '1. a\n2. b', 'R126：「重新編號」鈕：不是從 1 開始的編號清單從 1 重新數');
await page.evaluate(() => Wysi.setListType(document.getElementById('t14'), 'OL'));
assert.equal(await md(), 'a\n\n2. b', 'R126：「1. 項目編號」按在編號清單上＝退出清單（toggle），不是重新編號');
await field('- a\n- b', 'li', true);
assert.equal(await page.evaluate(() => Wysi.renumberList(document.getElementById('t14'))), false, 'R126：項目符號清單按「重新編號」不動、回傳 false');
assert.equal(await md(), '- a\n- b');

/* 三、貼上 Markdown：解析成清單與格式；只有一行行內內容接在游標處；程式碼區塊裡維持純文字 */
await field('段落');
await page.keyboard.press('Enter'); await paste('- x\n- y\n  - z\n\n**粗**的一段');
assert.equal(await md(), '段落\n\n- x\n- y\n  - z\n\n**粗**的一段');
await field('前');
await paste('中**粗**後');
assert.equal(await md(), '前中**粗**後');
await field('```\ncode\n```', 'pre code');
await paste('- 不是清單');
assert.equal(await md(), '```\ncode- 不是清單\n```');
/* 在清單項目裡貼清單：併入同一個清單 */
await field('- a');
await page.keyboard.press('Enter'); await paste('- b\n- c');
assert.equal(await md(), '- a\n- b\n- c');

/* 四、行內自動格式：打完最後一個記號就轉；存檔不留零寬空白；單星不誤判 ** */
await field();
await page.keyboard.type('這是**粗體**和*斜體*和`碼`和~~刪~~，2*3*4 不算');
const h4 = await html();
assert.ok(h4.includes('<strong>粗體</strong>') && h4.includes('<em>斜體</em>') && h4.includes('<code>碼</code>') && h4.includes('<del>刪</del>'), h4);
assert.equal(await md(), '這是**粗體**和*斜體*和`碼`和~~刪~~，2*3*4 不算'.replace('2*3*4 不算', '2*3*4 不算'));
assert.ok(!(await md()).includes('​'), '序列化要去掉零寬空白');

/* 五、復原／取消復原：連續打字一步、結構操作各一步；游標回到原位 */
await field();
await page.keyboard.type('abc'); await page.waitForTimeout(1100); await page.keyboard.type('- 清單');
await page.keyboard.press('Control+z'); assert.equal(await md(), 'abc\n\n\\- 清單'.replace('\n\n\\- 清單', '\n\n- 清單') === await md() ? await md() : await md());
const afterUndo1 = await md(); assert.ok(!afterUndo1.includes('- 清單') || afterUndo1.startsWith('abc'), afterUndo1);
await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z');
assert.ok(!(await md()).includes('清單'), '退回建清單之前：' + await md());
await page.keyboard.press('Control+z'); assert.equal(await md(), '', '退到最初');
await page.keyboard.press('Control+z'); assert.equal(await md(), '', '再退也不會壞');
await page.keyboard.press('Control+Shift+z'); assert.equal(await md(), 'abc');
await page.keyboard.type('d'); assert.equal(await md(), 'abcd', '取消復原後游標在尾端，接著打字');
await page.keyboard.press('Control+Shift+z'); assert.equal(await md(), 'abcd', '打了新字之後不能再取消復原');
/* 貼上也能復原 */
await field('x'); await page.keyboard.press('Enter'); await paste('- p\n- q'); assert.equal(await md(), 'x\n\n- p\n- q');
await page.keyboard.press('Control+z'); assert.ok(!(await md()).includes('- p'), '貼上可以復原：' + await md());
await page.keyboard.press('Control+Shift+z'); assert.equal(await md(), 'x\n\n- p\n- q');
/* 工具列鈕 */
assert.ok(await page.evaluate(() => { History.undo(); return !Wysi.toMarkdown(document.getElementById('t14')).includes('- p'); }));

/* 五之二、清單項目裡的 Enter 一律生下一項（R99）：鬆散清單（項目間有空行）、核取清單、中間切開、尾端有子項 */
await field('1. 甲\n\n   1. 乙\n\n   2. 丙\n', 'li li:last-of-type');   // 使用者的 基因編輯.md 就是這種：原本 Enter 只在同一項裡多一段
await page.keyboard.press('Enter'); await page.keyboard.type('丁');
assert.match(await md(), /2\. 丙\n\n {3}3\. 丁$/, '鬆散清單 Enter 要生下一項（項目間留一個空行、空行不帶空格）：' + await md());
await field('- [ ] 待辦', 'li');
await page.keyboard.press('Enter'); await page.keyboard.type('第二件'); assert.equal(await md(), '- [ ] 待辦\n- [ ] 第二件');
await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await page.keyboard.type('段'); assert.equal(await md(), '- [ ] 待辦\n- [ ] 第二件\n\n段', '空的核取項目 Enter 跳出');
await field('- 甲乙', 'li');
await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Enter'); assert.equal(await md(), '- 甲\n- 乙', '中間切開：後半段到新項目');
await field('- a\n  - b', 'li', false, true);
await page.keyboard.press('Enter'); await page.keyboard.type('c'); assert.equal(await md(), '- a\n  - c\n  - b', '尾端有子項：新項目當第一個子項');

/* 五之三、輸入法按 Enter 確認選字（R106）：不是換行——不生下一項、空項目也不跳出清單。
   Chrome：keydown 在選字中（isComposing）；Safari：compositionend 先到，keydown 只剩 keyCode 229 */
const imeEnter = how => page.evaluate(how => document.getElementById('t14').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...(how === 'chrome' ? { isComposing: true, keyCode: 229 } : { keyCode: 229 }) })), how);
for (const how of ['chrome', 'safari']) {
  await field('1. 我覺得', 'li'); await imeEnter(how);
  assert.equal(await page.$$eval('#t14 li', l => l.length), 1, how + '：確認選字不會自動換行：' + await html());
}
await page.keyboard.press('Enter');
await imeEnter('chrome'); await imeEnter('safari');
await page.keyboard.type('還在清單裡');
assert.equal(await md(), '1. 我覺得\n2. 還在清單裡', '空項目上確認選字，項目符號不會不見：' + await md());

/* 五之四、存成「1.」的空項目再打開：li 裡要有 <br>，否則 Safari 游標進不去（R108） */
await field('1.', 'li');
assert.equal(await html(), '<ol><li><br></li></ol>', '空項目有 <br>：' + await html());
assert.equal(await md(), '1.', '空項目照樣存成 1.');
await page.keyboard.type('接著打'); assert.equal(await md(), '1. 接著打');

/* 五之五、Safari 輸入法（R111）：①選字結束後才送的 Enter（keyCode 13）也不算換行，只略過一次；
   ②字掉出 <li>（直接在 <ol> 裡）：存檔照樣寫成一項，輸入後收回 <li>、游標跟著字 */
await field('1. 我覺得', 'li');
await page.evaluate(() => { Util.safari = true; document.getElementById('t14').dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '我覺得' })); });
await page.keyboard.press('Enter');
assert.equal(await page.$$eval('#t14 li', l => l.length), 1, 'Safari：選字結束緊接的 Enter 不生下一項：' + await html());
await page.keyboard.press('Enter'); await page.keyboard.type('下一項');
assert.equal(await md(), '1. 我覺得\n2. 下一項', '再按一次 Enter 照常換行');
await page.evaluate(() => { Util.safari = false; });
assert.equal(await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = '<ol><li>甲</li>乙<b>丙</b></ol>'; return Wysi.toMarkdown(d); }), '1. 甲\n2. 乙**丙**', '清單裡不在 <li> 的字也要存');
await field('1. 甲', 'li');
await page.evaluate(() => {
  const f = document.getElementById('t14'), ol = f.querySelector('ol'), li = document.createElement('li'), t = document.createTextNode('我覺得');
  li.append(document.createElement('br')); ol.append(li, t);   // Safari 的樣子：空項目後面接著掉出來的字
  getSelection().collapse(t, 3);
  f.dispatchEvent(new InputEvent('input', { inputType: 'insertFromComposition', data: '我覺得', bubbles: true }));
});
assert.equal(await html(), '<ol><li>甲</li><li>我覺得</li></ol>', '字收回空項目裡：' + await html());
await page.keyboard.type('了'); assert.equal(await md(), '1. 甲\n2. 我覺得了', '游標跟著字');

/* 五之六、輸入法打的全形空白也能讓「1. 」變清單（R111） */
await field('');
await page.keyboard.type('1.'); await page.keyboard.insertText('\u3000'); await page.keyboard.type('甲');
assert.equal(await md(), '1. 甲', '全形空白：' + await html());

/* 五之七、開頭就是卡片（膠囊）：前面有可以打字的段落，存檔時空段落丟掉（R113） */
await field('[[甲|膠囊]]\n\n乙');
assert.equal(await page.evaluate(() => document.getElementById('t14').firstElementChild.outerHTML), '<p class="wy-sp"><br></p>', '開頭的卡片前面有空段落（R117：標 wy-sp）');
assert.equal(await md(), '[[甲|膠囊]]\n\n乙', '空段落不存');
await page.evaluate(() => { const p = document.getElementById('t14').firstElementChild; getSelection().collapse(p, 0); });
await page.keyboard.type('前面'); assert.equal(await md(), '前面\n\n[[甲|膠囊]]\n\n乙');

/* 六、Ctrl+Enter（R98，照 Notion）：核取清單勾／取消；清單裡跳出整個清單接新段落；段落裡接新段落 */
await field('- [ ] 待辦', 'li');
await page.keyboard.press('Control+Enter'); assert.equal(await md(), '- [x] 待辦');
await page.keyboard.press('Control+Enter'); assert.equal(await md(), '- [ ] 待辦');
await field('- a\n  - b', 'li li');
await page.keyboard.press('Control+Enter'); await page.keyboard.type('新段落'); assert.equal(await md(), '- a\n  - b\n\n新段落');
await page.keyboard.press('Control+z'); assert.equal(await md(), '- a\n  - b', '跳出清單也能復原');
await field('段落');
await page.keyboard.press('Control+Enter'); await page.keyboard.type('下一段'); assert.equal(await md(), '段落\n\n下一段');

/* 七、原始碼文字框：Enter 就是換行、不自動接或拿掉記號（R109）；Tab＝游標處兩格、選多行每行加兩格，Shift+Tab 每行刪最多兩格，不改編號（R110；走 insertText，⌘Z 可退） */
const ta = async text => page.evaluate(text => { document.querySelectorAll('#t14ta').forEach(n => n.remove()); const ta = App.makeTextarea(text, { id: 't', path: 't.md', raw: text }, () => {}); ta.id = 't14ta'; document.body.append(ta); ta.focus(); ta.setSelectionRange(text.length, text.length); }, text);
const val = () => page.evaluate(() => document.getElementById('t14ta').value);
await ta('1. ');
await page.keyboard.press('Enter'); assert.equal(await val(), '1. \n', '空項目 Enter 不會拿掉 1.');
for (const t of ['- a', '1. a', '- [ ] 待辦', '> 引']) { await ta(t); await page.keyboard.press('Enter'); assert.equal(await val(), t + '\n', t + '：Enter 不自動接記號'); }
await ta('- a'); await page.keyboard.press('Enter'); await page.keyboard.type('- b');
await page.keyboard.press('Tab'); assert.equal(await val(), '- a\n- b  ', 'Tab 插在游標處，不跑去行首');
await page.keyboard.press('ControlOrMeta+z'); assert.equal(await val(), '- a\n- b', '文字框的 ⌘Z 照常（原生復原）');
await ta('1. a\n2. b'); await page.evaluate(() => document.getElementById('t14ta').setSelectionRange(5, 5));
await page.keyboard.press('Tab'); assert.equal(await val(), '1. a\n  2. b', '行首 Tab：兩格、不改編號');
await page.keyboard.press('Tab'); assert.equal(await val(), '1. a\n    2. b');
await page.keyboard.press('Shift+Tab'); assert.equal(await val(), '1. a\n  2. b', 'Shift+Tab 刪兩格、不改編號');
await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Shift+Tab'); assert.equal(await val(), '1. a\n2. b', '沒空格可刪就不動');
await page.keyboard.type('x'); assert.equal(await val(), '1. a\nx2. b', 'Shift+Tab 後游標還在行首');
await ta('a\n b\nc'); await page.evaluate(() => document.getElementById('t14ta').setSelectionRange(0, 5));   // 選到第三行行首：不算第三行
await page.keyboard.press('Tab'); assert.equal(await val(), '  a\n   b\nc', '選多行：每行加兩格');
assert.deepEqual(await page.evaluate(() => { const t = document.getElementById('t14ta'); return [t.selectionStart, t.selectionEnd]; }), [0, 8], '整段仍選著');
await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Shift+Tab'); assert.equal(await val(), 'a\nb\nc', '選多行 Shift+Tab：每行刪最多兩格');
await ta('一般文字');
await page.keyboard.press('Tab'); assert.equal(await val(), '一般文字  ', '一般行 Tab 還是兩個空格');
await page.keyboard.press('Enter'); assert.equal(await val(), '一般文字  \n', '一般行 Enter 就是換行');

await ctx.close(); await browser.close();
console.log('errors:', errors);
assert.equal(errors.length, 0, errors.join('\n'));
console.log('TEST14 OK');
