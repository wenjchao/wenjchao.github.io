/* 共用測試工具：開 8840 的測試站、寫測試資料、放游標、按工具列、讀序列化結果、驗 DOM 衛生、round-trip */
const fs = require('fs'), path = require('path');
const S = '/private/tmp/claude-501/-Users-wenj-Courses-wenjchao-github-io/d39099c0-956b-42af-b0dc-afcef4f348ad/scratchpad';
const T = S + '/agent-test', PORT = 8840, U = `http://localhost:${PORT}/index.html`;
let seq = 0;
const uid = p => p + '_' + Date.now().toString(36).slice(-5) + (++seq);
const write = (rel, text) => { const p = path.join(T, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); return p; };
const read = rel => fs.readFileSync(path.join(T, rel), 'utf8');
const exists = rel => fs.existsSync(path.join(T, rel));
const rm = rel => { try { fs.rmSync(path.join(T, rel), { recursive: true, force: true }); } catch {} };
const modFile = (title, body, summary) => `# ${title}\n\n## 摘要\n${summary || ''}\n\n## 內文\n${body}\n`;
const norm = t => String(t).replace(/[ \t]+$/gm, '').replace(/^>$/gm, '').replace(/\n{2,}/g, '\n').trim();
const BROWSER = process.env.BROWSER || 'chromium';

const INIT = `
window.__find = (f, t, nth) => { const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT); let n, k = 0; while ((n = w.nextNode())) { const i = n.nodeValue.indexOf(t); if (i >= 0) { if (k++ === (nth || 0)) return [n, i]; } } throw new Error('找不到文字：' + t); };
window.__caret = (fieldSel, text, off, text2, off2) => {
  const f = typeof fieldSel === 'string' ? document.querySelector(fieldSel) : fieldSel; if (!f) throw new Error('沒有欄位 ' + fieldSel);
  f.focus();
  const [n1, i1] = __find(f, text); const o1 = off === 'end' ? i1 + text.length : i1 + (off || 0);
  const r = document.createRange(); r.setStart(n1, o1);
  if (text2 != null) { const [n2, i2] = __find(f, text2); r.setEnd(n2, off2 === 'end' ? i2 + text2.length : i2 + (off2 || 0)); } else r.collapse(true);
  const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  return true;
};
window.__md = fieldSel => Wysi.toMarkdown(document.querySelector(fieldSel));
/* DOM 衛生：ol 裡每個 li 的 data-n 連號且和 start 一致、ul 的 li 沒 data-n、p 沒 data-n/data-b、沒巢狀 p、沒空 ul/ol/li、清單不在 p 裡 */
window.__hygiene = (fieldSel, opts) => {
  opts = opts || {}; const f = document.querySelector(fieldSel); const bad = [];
  const own = el => Wysi.own(f, el);
  const hasBox = li => !!li.querySelector(':scope > input[type="checkbox"], :scope > p:first-child > input[type="checkbox"]');
  const live = !!f._ctx;
  for (const ol of f.querySelectorAll('ol')) { if (!own(ol)) continue;
    const items = [...ol.children].filter(x => x.tagName === 'LI');
    if (!items.length) bad.push('空的 <ol>');
    const rev = ol.hasAttribute('reversed'); const start = ol.hasAttribute('start') ? (parseInt(ol.getAttribute('start'), 10) || 1) : (rev ? items.length : 1);
    items.forEach((li, i) => { const want = String(rev ? start - i : start + i);
      if (live && !hasBox(li) && li.dataset.n !== want) bad.push('ol li data-n=' + JSON.stringify(li.dataset.n) + ' 應為 ' + want + '：' + li.textContent.trim().slice(0, 20));
      if (hasBox(li) && li.dataset.n != null) bad.push('核取項目不該有 data-n');
      if (li.dataset.b != null) bad.push('ol li 有殘留 data-b：' + li.textContent.trim().slice(0, 20)); });
    for (const c of ol.children) if (!/^(LI|UL|OL)$/.test(c.tagName)) bad.push('<ol> 直接子節點 ' + c.tagName);
  }
  for (const ul of f.querySelectorAll('ul')) { if (!own(ul)) continue;
    const items = [...ul.children].filter(x => x.tagName === 'LI'); if (!items.length) bad.push('空的 <ul>');
    for (const li of items) { if (li.dataset.n != null) bad.push('ul li 有殘留 data-n=' + li.dataset.n + '：' + li.textContent.trim().slice(0, 20)); if (live && !hasBox(li) && li.dataset.b !== '1') bad.push('ul li 沒有 data-b：' + li.textContent.trim().slice(0, 20)); }
    for (const c of ul.children) if (!/^(LI|UL|OL)$/.test(c.tagName)) bad.push('<ul> 直接子節點 ' + c.tagName);
  }
  for (const li of f.querySelectorAll('li')) { if (!own(li)) continue;
    const txt = li.textContent.replace(/[\\s\\u200b]/g, ''); if (!txt && !li.querySelector('img, input, .wy-atom, .wy-live, ul, ol') && !opts.allowEmptyLi) bad.push('空的 <li>');
    if (li.parentElement && !/^(UL|OL)$/.test(li.parentElement.tagName)) bad.push('<li> 不在清單裡（父為 ' + li.parentElement.tagName + '）');
    if ([...li.children].filter(c => c.tagName === 'P').length > 1 && ![...li.children].some(c => c.tagName === 'P' && c.textContent.trim())) bad.push('li 裡多個空 p'); }
  for (const p of f.querySelectorAll('p')) { if (!own(p)) continue;
    if (p.dataset.n != null || p.dataset.b != null) bad.push('<p> 帶 data-n／data-b');
    if (p.querySelector('p')) bad.push('巢狀 <p>');
    if ([...p.children].some(c => /^(UL|OL|DIV|BLOCKQUOTE|H[1-6]|TABLE|PRE)$/.test(c.tagName))) bad.push('<p> 裡有區塊 ' + [...p.children].map(c => c.tagName).join(','));
  }
  for (const x of f.querySelectorAll('div:not(.wy-field) > :is(ul, ol), h1 > :is(ul,ol), h2 > :is(ul,ol), h3 > :is(ul,ol)')) if (own(x) && !x.closest('.card-body, .card-summary') ) bad.push('清單在 ' + x.parentElement.tagName + ' 裡');
  if (f.querySelector('.wy-field > br')) {}
  return bad;
};
/* 在瀏覽器裡做一次 Markdown → HTML → Markdown 的往返 */
window.__rt = md => Wysi.toMarkdown(Wysi.field(md, '', ''));
`;

async function launch(name = BROWSER) {
  const pw = require('playwright-core');
  const browser = await pw[name].launch({ headless: true, timeout: 60000 });
  const context = await browser.newContext({ viewport: { width: 1180, height: 900 } });
  await context.addInitScript(INIT);
  const page = await context.newPage();
  const dialogs = []; page.on('dialog', d => { dialogs.push({ type: d.type(), msg: d.message(), def: d.defaultValue() }); if (d.type() === 'prompt') d.accept(page.__promptValue != null ? page.__promptValue : undefined); else d.accept(); });
  const errs = []; page.on('pageerror', e => { if (!/access control checks/.test(e.message)) errs.push(e.message); });   // WebKit：換頁時被中斷的自動存檔 fetch 會以這個字樣報錯，不是程式問題
  page.__dialogs = dialogs; page.__errs = errs;
  return { browser, context, page, errs, dialogs };
}
/* 開某個模組；edit＝進編輯；mode＝'source'／'split'（預設直觀） */
async function open(page, id, { edit = true, mode } = {}) {
  await page.goto('about:blank');
  await page.goto(U + '?m=' + Date.now() + '#/' + encodeURI(id), { waitUntil: 'networkidle' });
  await page.waitForSelector('.root'); await page.waitForTimeout(200);
  if (edit) {
    if (!(await page.$('.editor'))) await page.click('.toolbar >> text=編輯');
    await page.waitForSelector('.editor');
    const want = mode || 'wysiwyg';   // 編輯器會記住上次的模式：每次都明確切到要的模式
    await page.click(`.ed-bar .mode-seg button[data-mode="${want}"]`);
    await page.waitForSelector(want === 'source' ? '.editor textarea' : '.root > .root-body.wy-field[contenteditable="true"]');
    await page.waitForTimeout(150);
  }
}
const ROOT = '.root > .root-body.wy-field', CARD = '.card.wy-live:not(.inline-expand) > .card-body.wy-field', CHIP = '.card.inline-expand > .card-body.wy-field';
async function caret(page, fieldSel, text, off, text2, off2) { await page.evaluate(([a, b, c, d, e]) => __caret(a, b, c, d, e), [fieldSel, text, off == null ? 0 : off, text2 == null ? null : text2, off2 == null ? 0 : off2]); }
const md = (page, fieldSel) => page.evaluate(s => __md(s), fieldSel);
const hygiene = (page, fieldSel, opts) => page.evaluate(([s, o]) => __hygiene(s, o), [fieldSel, opts || {}]);
const rt = (page, text) => page.evaluate(t => __rt(t), text);
async function tool(page, label) { await page.click('.wy-tools >> text=' + label); await page.waitForTimeout(120); }
async function key(page, k) { await page.keyboard.press(k); await page.waitForTimeout(120); }
async function saveNow(page) { await page.evaluate(() => Editor.save()); await page.waitForTimeout(300); }
/* 小小的測試記錄器 */
function runner(title) {
  const results = []; let fails = 0;
  const check = (name, got, expect, extra) => { const ok = norm(got) === norm(expect); results.push({ name, ok, got: ok ? undefined : got, expect: ok ? undefined : expect, extra }); if (!ok) fails++; console.log((ok ? '✓ ' : '✗ ') + name + (ok ? '' : '\n    得到 ' + JSON.stringify(got) + '\n    預期 ' + JSON.stringify(expect) + (extra ? '\n    ' + extra : ''))); return ok; };
  const ok = (name, cond, info) => { results.push({ name, ok: !!cond, info: cond ? undefined : info }); if (!cond) fails++; console.log((cond ? '✓ ' : '✗ ') + name + (cond ? '' : '\n    ' + (typeof info === 'string' ? info : JSON.stringify(info)))); return !!cond; };
  const done = () => { console.log(`\n[${title}] ${results.length} 項，失敗 ${fails}`); fs.mkdirSync(S + '/pw/agent/out', { recursive: true }); fs.writeFileSync(S + `/pw/agent/out/${title}.${BROWSER}.json`, JSON.stringify(results, null, 1)); return fails; };
  return { check, ok, done, results };
}
module.exports = { S, T, U, PORT, uid, write, read, exists, rm, modFile, norm, launch, open, caret, md, hygiene, rt, tool, key, saveNow, runner, ROOT, CARD, CHIP, BROWSER };
