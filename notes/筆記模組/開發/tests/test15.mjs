// 測試十五（R100、R101、D52–D54）：頁面即編輯器——可寫入的來源打開模組頁面預設就能打字；展開的卡片在父頁面就能改子模組，
// 各自存檔（自動存檔／⌘S 一次多檔）；翻卡片＝改連結原子；復原跨模組；「閱讀｜編輯」段控上鎖後閱讀行為不變（翻卡片直接寫回）；
// 選取卡片 Tab／Shift+Tab＝堆疊子模組（檔案搬進資料夾＋連結搬進上一張卡片）。假的 File System Access 資料夾，自帶測試模組。
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const ROOT = process.env.ROOT, TMP = process.env.TMP || '/tmp';

const files = [
  { name: '首頁.md', text: '# 首頁\n\n## 內文\n[[父|摘要]]\n' },
  { name: '父.md', text: '# 父\n\n## 摘要\n父的摘要。\n\n## 內文\n開頭一段。\n\n[[甲|全文]]\n\n[[乙|摘要]]\n\n句中 [[丙]] 膠囊。\n' },
  { name: '父/甲.md', text: '# 甲\n\n## 摘要\n甲的摘要。\n\n## 內文\n甲的內文。\n' },
  { name: '父/乙.md', text: '# 乙\n\n## 摘要\n乙的摘要。\n\n## 內文\n- 項目一\n- [ ] 待辦\n' },
  { name: '父/丙.md', text: '# 丙\n\n## 內文\n丙的內文。\n' },
  { name: '戊.md', text: '# 戊\n\n## 內文\n[[父/丙|全文]]\n' },
  { name: '庚.md', text: '# 庚\n\n## 內文\n1. 設計\n   1. 化學\n   2. 交聯與網路\n      1. 共價\n      2. 離子\n   3. 孔隙\n' },
  { name: '辛.md', text: '# 辛\n\n## 內文\n1. 設計\n   1. 化學\n   2. 交聯與網路\n      1. 共價\n      2. 離子\n   3. 孔隙\n' },
];
const browser = await chromium.launch();
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, locale: 'zh-TW' });
await ctx.addInitScript(({ files }) => {
  class FH { constructor(dir, name) { this.kind = 'file'; this.dir = dir; this.name = name; }
    async getFile() { const r = this.dir.files.get(this.name); if (!r) throw new Error('NotFound'); return new File([r.text], this.name, { lastModified: r.mtime }); }
    async createWritable() { let buf = ''; const dir = this.dir, name = this.name; return { async write(t) { buf += (typeof t === 'string') ? t : ''; }, async close() { dir.files.set(name, { text: buf, mtime: Date.now() }); } }; } }
  class DH { constructor(name) { this.kind = 'directory'; this.name = name; this.files = new Map(); this.dirs = new Map(); this.perm = 'granted'; }
    async *entries() { for (const n of this.files.keys()) yield [n, new FH(this, n)]; for (const [n, d] of this.dirs) yield [n, d]; }
    async getDirectoryHandle(n, o) { if (!this.dirs.has(n)) { if (!o?.create) throw new Error('NotFound'); this.dirs.set(n, new DH(n)); } return this.dirs.get(n); }
    async getFileHandle(n, o) { if (!this.files.has(n)) { if (!o?.create) throw new Error('NotFound'); this.files.set(n, { text: '', mtime: Date.now() }); } return new FH(this, n); }
    async removeEntry(n) { if (this.files.has(n)) this.files.delete(n); else if (this.dirs.has(n)) this.dirs.delete(n); else throw new Error('NotFound'); }
    async queryPermission() { return this.perm; } async requestPermission() { return this.perm; } }
  const root = new DH('測試資料夾');
  const putFile = (dir, name, rec) => { const i = name.indexOf('/'); if (i < 0) dir.files.set(name, rec); else { const d = name.slice(0, i); if (!dir.dirs.has(d)) dir.dirs.set(d, new DH(d)); putFile(dir.dirs.get(d), name.slice(i + 1), rec); } };
  const at = n => { let d = root; const ps = n.split('/'); const last = ps.pop(); for (const p of ps) d = d && d.dirs.get(p); return [d ? d.files : null, last]; };
  window.__get = n => { const [m, k] = at(n); return m && m.get(k); }; window.__set = (n, rec) => { const [m, k] = at(n); m.set(k, rec); }; window.__fileText = n => window.__get(n)?.text;
  window.__has = n => !!window.__get(n);
  for (const f of files) putFile(root, f.name, { text: f.text, mtime: Date.now() - 10000 });
  window.__root = root; window.showDirectoryPicker = async () => root;
  const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) { if (v === root) v = { __fakeHandle: true }; return put.call(this, v, k); };
  const d = Object.getOwnPropertyDescriptor(IDBRequest.prototype, 'result');
  Object.defineProperty(IDBRequest.prototype, 'result', { get() { const r = d.get.call(this); return (r && r.__fakeHandle) ? root : r; } });
}, { files });
const page = await ctx.newPage();
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('dialog', d => d.accept());

const go = async id => { await page.goto('file://' + ROOT + '/index.html#/' + encodeURIComponent(id)); await page.waitForFunction(id => document.querySelector('.root')?.dataset.id === id, id); };
const text = n => page.evaluate(n => window.__fileText(n), n);
const waitFile = (n, pred, msg) => page.waitForFunction(({ n, pred }) => { const t = window.__fileText(n); return t != null && new Function('t', 'return ' + pred)(t); }, { n, pred }, { timeout: 8000 }).catch(e => { throw new Error((msg || n) + '：' + e.message); });
const caretEnd = sel => page.evaluate(sel => { const f = document.querySelector(sel); f.focus(); Wysi.placeCaretAtEnd(f); }, sel);
const docs = () => page.evaluate(() => [...Editor.docs.values()].map(d => d.mod.id + (d.dirty ? '*' : '')).sort());
const CARD = id => `.root .card.wy-live[data-id="${id}"]`;

await page.goto('file://' + ROOT + '/index.html'); await page.waitForSelector('.welcome');
await page.click('.welcome button:has-text("匯入資料夾")');
await page.waitForSelector('.root');
await go('父');

/* 一、預設可編輯：頁面本身就是直觀編輯器；展開的卡片長出子模組自己的可編輯區；膠囊與卡片都是活的原子 */
assert.ok(await page.$('.editor.wysiwyg'), '可寫入的來源預設就是編輯狀態');
assert.ok(await page.$('.toolbar .lock-seg button.on[data-lock="0"]'), '段控「編輯」反白');
assert.equal(await page.$eval('.root .wy-title', t => t.textContent), '父');   // 標題是可編輯的 h1
assert.equal(await page.$$eval('.root > .wy-field[contenteditable="true"]', fs => fs.length), 2, '根模組的摘要與內文可編輯');
assert.equal(await page.$eval(CARD('父/甲'), c => c.dataset.md), '[[甲|全文]]');
assert.ok(await page.$(CARD('父/甲') + ' > .card-body.wy-field[contenteditable="true"]'), '全文卡片的內文是可編輯區');
assert.ok(await page.$(CARD('父/甲') + ' > .card-summary.wy-field[contenteditable="true"]'), '全文卡片的摘要是可編輯區');
assert.ok(await page.$(CARD('父/乙') + ' > .card-summary.wy-field') && !(await page.$(CARD('父/乙') + ' > .card-body')), '摘要卡片只有摘要區');
assert.ok((await page.getAttribute(CARD('父/甲') + ' a.card-title', 'title')).includes('按兩下'), '卡頭標題仍是連結，按兩下才改');
assert.ok(await page.$('.root .chip.wy-live[data-md="[[丙]]"] .chip-edit'), '膠囊是活的原子、有 ✎');
assert.deepEqual(await docs(), ['父', '父/乙', '父/甲'], '文件表：根＋兩張展開的卡片');
// 什麼都沒改：序列化等於檔案內容（正規化後）
assert.equal(await page.evaluate(() => Editor.textOf(Editor.rootDoc)), files[1].text, '活的卡片序列化回 [[…]] 原文');
assert.equal(await page.evaluate(() => Editor.dirty), false);

/* 二、子模組就地編輯＋自動存檔：改甲的內文，只有 父/甲.md 變 */
await caretEnd(CARD('父/甲') + ' > .card-body');
await page.keyboard.type('甲加的字');
assert.deepEqual(await docs(), ['父', '父/乙', '父/甲*'], '只有甲未儲存');
await waitFile('父/甲.md', "t.includes('甲的內文。甲加的字')", '自動存檔寫回 父/甲.md');
assert.equal(await text('父.md'), files[1].text, '父沒改就不寫');
assert.equal(await page.evaluate(() => Editor.dirty), false, '存完不再未儲存');
assert.ok((await page.textContent('.ed-bar .save-state')).includes('已儲存'));

/* 三、多檔一次存（⌘S）：根與乙同時改 */
await page.evaluate(() => { CONFIG.autosave = 'off'; });
await caretEnd('.root > .root-body');
await page.keyboard.type('父加的字');
await caretEnd(CARD('父/乙') + ' > .card-summary');
await page.keyboard.type('乙加的字');
assert.deepEqual(await docs(), ['父*', '父/乙*', '父/甲']);
await page.keyboard.press('Control+s');
await waitFile('父.md', "t.includes('父加的字')"); await waitFile('父/乙.md', "t.includes('乙的摘要。乙加的字')");
assert.deepEqual(await docs(), ['父', '父/乙', '父/甲'], '兩份都存完');
assert.ok((await text('父.md')).includes('[[甲|全文]]\n\n[[乙|摘要]]\n\n句中 [[丙]] 膠囊。'), '連結原文照舊：' + await text('父.md'));

/* 四、翻卡片＝改連結原子（跟著文件存）；摘要卡片按「全文」長出可編輯的內文區 */
await page.evaluate(() => { CONFIG.autosave = 'local'; });
await page.click(CARD('父/乙') + ' > .card-head .seg button[data-m="3"]');
assert.equal(await page.$eval(CARD('父/乙'), c => c.dataset.md), '[[乙|全文]]');
assert.ok(await page.$(CARD('父/乙') + ' > .card-body.wy-field[contenteditable="true"]'), '全文後內文可編輯');
await waitFile('父.md', "t.includes('[[乙|全文]]')", '翻卡片自動寫回父模組');
// 核取方塊：可編輯時是編輯的一部分
await page.click(CARD('父/乙') + ' > .card-body input[type="checkbox"]');
await waitFile('父/乙.md', "t.includes('- [x] 待辦')", '勾選寫回子模組');

/* 五、按兩下卡頭標題＝改子模組的標題（點一下仍是開啟） */
await page.dblclick(CARD('父/甲') + ' a.card-title');
await page.waitForSelector(CARD('父/甲') + ' .card-title.editing');
await page.keyboard.type('甲改'); await page.keyboard.press('Enter');   // 按兩下後整個標題被選取：直接打新名字（像改檔名）
assert.ok(await page.$(CARD('父/甲') + ' a.card-title'), 'Enter 後回到連結');
assert.equal(await page.textContent(CARD('父/甲') + ' a.card-title'), '甲改');
await waitFile('父/甲.md', "t.startsWith('# 甲改\\n')", '標題寫回');

/* 六、復原跨模組：先改根、再改甲；⌘Z 先退甲、再退根 */
await page.evaluate(() => { CONFIG.autosave = 'off'; });
await caretEnd('.root > .root-body'); await page.keyboard.type('A'); await page.waitForTimeout(1100);
await caretEnd(CARD('父/甲') + ' > .card-body'); await page.keyboard.type('B');
const bodyOf = sel => page.evaluate(sel => Wysi.toMarkdown(document.querySelector(sel)), sel);
assert.ok((await bodyOf(CARD('父/甲') + ' > .card-body')).endsWith('B') && (await bodyOf('.root > .root-body')).includes('父加的字A'));
await page.keyboard.press('Control+z');
assert.ok(!(await bodyOf(CARD('父/甲') + ' > .card-body')).endsWith('B'), '第一次復原退掉甲的 B');
assert.ok((await bodyOf('.root > .root-body')).includes('父加的字A'), '根的 A 還在');
await page.keyboard.press('Control+z');
assert.ok(!(await bodyOf('.root > .root-body')).includes('父加的字A'), '第二次復原退掉根的 A');
assert.ok(await page.$(CARD('父/甲') + ' > .card-body.wy-field'), '復原後卡片還是活的（有可編輯區）');
await page.keyboard.press('Control+Shift+z');
assert.ok((await bodyOf('.root > .root-body')).includes('父加的字A'), '取消復原');
await page.click('.toolbar >> text=取消');   // 放棄這兩筆
await page.waitForFunction(() => !document.querySelector('.editor') && document.querySelector('.root-body'));

/* 七、上鎖＝閱讀畫面：卡片不是活的原子、翻卡片直接寫回（D26）；再按「編輯」解鎖 */
assert.ok(await page.$('.toolbar .lock-seg button.on[data-lock="1"]'));
assert.ok(!(await page.$('.root .wy-live')) && !(await page.$('.root [contenteditable="true"]')), '上鎖後沒有可編輯區');
assert.equal(await page.$eval('.root-title', t => t.tagName), 'H1');
await page.click('.root > .root-body > .card[data-id="父/乙"] > .card-head .seg button[data-m="2"]');
await waitFile('父.md', "t.includes('[[乙|摘要]]')", '上鎖時翻卡片照 D26 寫回');
await page.reload(); await page.waitForSelector('.root');
assert.ok(!(await page.$('.editor')), '上鎖狀態記住，重新載入仍是閱讀');
await page.click('.toolbar >> text=編輯'); await page.waitForSelector('.editor.wysiwyg');
assert.ok(await page.$(CARD('父/甲') + ' > .card-body.wy-field'));

/* 七之二、沒有摘要的模組（R103）：可編輯頁面上膠囊展開、循環到「摘要」都要直接到全文，不會停在空的摘要欄 */
await page.click('.root .chip[data-id="父/丙"] .chip-x');
await page.waitForSelector('.card.inline-expand[data-id="父/丙"]', { timeout: 8000 });
assert.equal(await page.$eval('.card.inline-expand[data-id="父/丙"]', c => c.dataset.mode), '3', '沒有摘要：膠囊展開直接到全文');
assert.equal(await page.evaluate(() => { const c = document.querySelector('.card.inline-expand[data-id="父/丙"]'); c._setMode(1); c._setMode(2); return c.dataset.mode; }), '3', '循環到「摘要」要跳過');
await page.click('.root .chip[data-id="父/丙"] .chip-x');   // 收合，後面的 Tab 測試不受影響
await page.waitForFunction(() => !document.querySelector('.card.inline-expand[data-id="父/丙"]') || document.querySelector('.card.inline-expand[data-id="父/丙"]').dataset.mode === '1', null, { timeout: 8000 });

/* 八、Tab＝堆疊子模組（R101、D54）：選取乙、按 Tab → 乙搬進 父/甲/、連結搬到甲的內文末尾；Shift+Tab 反向 */
await page.evaluate(id => document.querySelector(`.root .card.wy-live[data-id="${id}"]`).focus(), '父/乙');
await page.keyboard.press('Tab');
await page.waitForFunction(() => window.__has('父/甲/乙.md') && !window.__has('父/乙.md'), null, { timeout: 8000 });
await page.waitForFunction(() => document.querySelector('.root .card.wy-live[data-id="父/甲/乙"]'), null, { timeout: 8000 });
assert.ok(!(await text('父.md')).includes('[[乙'), '父不再有乙的連結：' + await text('父.md'));
assert.ok((await text('父/甲.md')).trimEnd().endsWith('[[甲/乙|摘要]]'), '乙的連結接在甲的內文末尾（連結相對於 甲.md 所在的資料夾 父/，所以寫 甲/乙）：' + await text('父/甲.md'));
assert.ok(await page.$(CARD('父/甲') + ' > .card-body ' + '.card.wy-live[data-id="父/甲/乙"]'), '畫面上乙在甲的內文裡');
assert.equal(await page.evaluate(() => document.activeElement?.dataset.id), '父/甲/乙', '搬完焦點在乙');
await page.keyboard.press('Shift+Tab');
await page.waitForFunction(() => window.__has('父/乙.md') && !window.__has('父/甲/乙.md'), null, { timeout: 8000 });
await page.waitForFunction(() => document.querySelector('.root > .root-body > .card.wy-live[data-id="父/乙"]'), null, { timeout: 8000 });
assert.ok((await text('父.md')).includes('[[甲|全文]]\n\n[[父/乙|摘要]]'), '乙接回甲的後面（父.md 在根目錄，連結寫完整路徑）：' + await text('父.md'));
assert.ok(!(await text('父/甲.md')).includes('[[乙'), '甲不再有乙的連結');

/* 八之二、沒有摘要的卡片（R105）：可編輯頁面上「摘要」段控鈕也按不了；全文裡寫了摘要，鈕就亮起來 */
await go('戊');
const SUM = CARD('父/丙') + ' > .card-head .seg button[data-m="2"]';
assert.equal(await page.$eval(CARD('父/丙'), c => c.dataset.mode), '3');
assert.ok(await page.$eval(SUM, b => b.disabled), '沒有摘要：「摘要」鈕按不了');
await page.click(SUM, { force: true });
assert.equal(await page.$eval(CARD('父/丙'), c => c.dataset.mode), '3', '硬按也不會停在空的摘要欄');
await caretEnd(CARD('父/丙') + ' > .card-summary.wy-field');
await page.keyboard.type('丙的摘要');
assert.ok(!(await page.$eval(SUM, b => b.disabled)), '寫了摘要，「摘要」鈕可以按');
await page.click(SUM);
assert.equal(await page.$eval(CARD('父/丙'), c => c.dataset.mode), '2');

/* 八之三、「模組」面板打新名字＝建立子模組（R107）：檔案放在目前模組底下、不跳頁；預設全文、游標進新模組的內文 */
await caretEnd('.root > .root-body');
await page.click('.wy-tools button[title="插入另一個模組（卡片或膠囊）"]');
assert.equal(await page.$eval('.wy-panel .wy-panel-title', e => e.textContent), '插入或建立模組', 'R123：面板標題說得出能建立');
assert.equal(await page.$eval('.wy-panel .wy-result.wy-hint .wy-rp', e => e.textContent), '戊/新名字.md', 'R123：還沒打字就有「＋ 建立新模組」提示列');
await page.fill('.wy-panel .wy-q[type="search"]', '新子');
assert.ok(!(await page.$('.wy-panel .wy-result.wy-hint')), '打了名字提示列換成建立列');
assert.equal(await page.$eval('.wy-panel .wy-result.wy-new .wy-rp', e => e.textContent), '戊/新子.md', '建立列寫出完整路徑');
assert.equal(await page.$eval('.wy-panel .btn.primary', b => b.textContent), '建立並插入');
await page.press('.wy-panel .wy-q[type="search"]', 'Enter');
await page.waitForFunction(() => window.__has('戊/新子.md') && document.querySelector('.root .card.wy-live[data-id="戊/新子"]'), null, { timeout: 8000 });
assert.equal(await page.evaluate(() => location.hash), '#/' + encodeURIComponent('戊'), '不跳頁');
assert.equal(await page.$eval(CARD('戊/新子'), c => c.dataset.mode), '3', '新模組預設全文');
assert.ok(await page.evaluate(() => document.activeElement?.matches('.card[data-id="戊/新子"] > .card-body.wy-field')), '游標在新模組的內文');
await page.keyboard.type('子的內文');
await waitFile('戊/新子.md', "t.includes('子的內文')", '新模組的內文自動存檔');
await waitFile('戊.md', "t.includes('[[戊/新子|全文]]')", '戊.md 插了連結');

/* 八之四、清單裡抽成模組（R112）：只搬選到的項目（連子項目），項目那行當標題、子項目退回左邊；連結留在原來的號碼。直觀與原始碼都一樣 */
await go('庚');
await page.evaluate(() => {
  const w = document.createTreeWalker(document.querySelector('.root > .root-body'), NodeFilter.SHOW_TEXT); let a, b;
  for (let n; (n = w.nextNode());) { if (n.nodeValue.includes('交聯與網路')) a = n; if (n.nodeValue.includes('離子')) b = n; }
  const r = document.createRange(); r.setStart(a, 0); r.setEnd(b, b.length); getSelection().removeAllRanges(); getSelection().addRange(r);
});
await page.click('.ed-bar .ex-btn');   // prompt 預設名＝項目那行
await waitFile('庚/交聯與網路.md', 'true');
assert.equal(await text('庚/交聯與網路.md'), '# 交聯與網路\n\n1. 共價\n2. 離子\n', '直觀：只有選到的項目');
await waitFile('庚.md', "t.includes('1. 設計\\n   1. 化學\\n   2. [[庚/交聯與網路]]\\n   3. 孔隙')", '直觀：連結留在原來的號碼');
await go('辛');
await page.click('.ed-bar .mode-seg button[data-mode="source"]'); await page.waitForSelector('.editor textarea');
await page.evaluate(() => { const ta = document.querySelector('.editor textarea'), a = ta.value.indexOf('交聯與網路'), b = ta.value.indexOf('離子') + 2; ta.focus(); ta.setSelectionRange(a, b); });
await page.click('.ed-bar .ex-btn');
await waitFile('辛/交聯與網路.md', 'true');
assert.equal(await text('辛/交聯與網路.md'), '# 交聯與網路\n\n1. 共價\n2. 離子\n', '原始碼：子項目退回左邊，不留多餘縮排');
assert.ok((await page.$eval('.editor textarea', el => el.value)).includes('   2. [[辛/交聯與網路]]\n   3. 孔隙'), '原始碼：連結留在原來的號碼');

/* 九、唯讀來源（單檔）：一律閱讀、沒有段控 */
await page.goto('file://' + TMP + '/single.html'); await page.waitForSelector('.root');
assert.ok(!(await page.$('.toolbar .lock-seg')) && !(await page.$('.editor')) && await page.$('.root-body'));

await ctx.close(); await browser.close();
console.log('errors:', errors);
assert.equal(errors.length, 0, errors.join('\n'));
console.log('TEST15 OK');
