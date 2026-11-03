// 測試十三（R95）：膠囊展開的框——上右下 1px、左邊 3px、顏色與圓角同膠囊；框左緣對齊膠囊、字內縮 4px；
// 全文時摘要＋內文合成一個框（中間虛線）；大綱樣式維持 R90 的範圍線。自帶測試模組，不依賴 範例/ 的內容。
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = process.env.ROOT, TMP = process.env.TMP || '/tmp';

const DIR = path.join(TMP, 'notes-t13');
fs.rmSync(DIR, { recursive: true, force: true });
fs.mkdirSync(DIR, { recursive: true });
const md = (name, text) => fs.writeFileSync(path.join(DIR, name + '.md'), text);
md('框線', '# 框線\n\n## 內文\n句中膠囊：提到 [[有摘要|全文]] 的段落。\n\n1. 普通文字\n2. [[有摘要|摘要|膠囊]]\n3. [[只有內文|全文|膠囊]]\n');
md('有摘要', '# 有摘要\n\n## 摘要\n摘要一行。\n\n## 內文\n內文一行。\n');
md('只有內文', '# 只有內文\n\n## 內文\n內文一行。\n');
execSync(`python3 "${ROOT}/build.py" "${DIR}" -o "${DIR}/single.html" --template "${ROOT}/index.html"`, { stdio: 'ignore' });

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'zh-TW' })).newPage();
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
try {
  await page.goto('file://' + DIR + '/single.html#/' + encodeURIComponent('框線'));
  await page.waitForFunction(() => document.querySelector('.root-title')?.textContent === '框線');
  const IN = '.root-body p + .card.inline-expand[data-id="有摘要"]';   // 句中膠囊帶模式字 → 載入即就地展開（R87）
  const LI2 = '.root-body ol > li > .card.flat[data-id="有摘要"]', LI3 = '.root-body ol > li > .card.flat[data-id="只有內文"]';
  await page.waitForSelector(IN + '[data-mode="3"] > .card-body');
  const box = sel => page.$eval(sel, e => {
    const s = getComputedStyle(e);
    return { t: s.borderTopWidth, r: s.borderRightWidth, b: s.borderBottomWidth, l: s.borderLeftWidth, ts: s.borderTopStyle, bs: s.borderBottomStyle,
      rad: [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].join(' '), pl: s.paddingLeft, before: getComputedStyle(e, '::before').content };
  });

  // 1) 句中膠囊展開到全文：摘要＋內文合成一個框，中間虛線；左 3px、其他 1px
  assert.deepEqual(await box(IN + ' > .card-summary'), { t: '1px', r: '1px', b: '1px', l: '3px', ts: 'solid', bs: 'dashed', rad: '6px 6px 0px 0px', pl: '4px', before: 'none' }, '全文的摘要＝框的上半、底邊虛線');
  assert.deepEqual(await box(IN + ' > .card-body'), { t: '0px', r: '1px', b: '1px', l: '3px', ts: 'none', bs: 'solid', rad: '0px 0px 6px 6px', pl: '4px', before: 'none' }, '全文的內文＝框的下半');
  const geo = await page.$eval(IN, c => {
    const p = c.previousElementSibling.getBoundingClientRect(), s = c.querySelector(':scope > .card-summary'), b = c.querySelector(':scope > .card-body');
    const sr = s.getBoundingClientRect(), br = b.getBoundingClientRect();
    return { boxLeft: sr.left - p.left, textLeft: s.querySelector('p').getBoundingClientRect().left - p.left, gap: br.top - sr.bottom,
      sameColor: getComputedStyle(s).borderLeftColor === getComputedStyle(document.querySelector('.root-body .chip[data-id="有摘要"]')).borderTopColor };
  });
  assert.ok(Math.abs(geo.boxLeft) < 0.5 && Math.abs(geo.textLeft - 7) < 0.5 && Math.abs(geo.gap) < 0.5 && geo.sameColor, '框左緣對齊段落、字內縮 3＋4＝7px、兩半相接、顏色同膠囊：' + JSON.stringify(geo));

  // 2) 清單裡的膠囊：展開到摘要＝框只包摘要（四邊實線、四角圓）；框左緣對齊膠囊
  assert.equal(await page.$eval(LI2, c => c.dataset.mode), '2');
  assert.deepEqual(await box(LI2 + ' > .card-summary'), { t: '1px', r: '1px', b: '1px', l: '3px', ts: 'solid', bs: 'solid', rad: '6px 6px 6px 6px', pl: '4px', before: 'none' }, '只到摘要＝完整的框');
  const align = await page.$eval(LI2, c => c.querySelector(':scope > .card-summary').getBoundingClientRect().left - c.querySelector('.card-title').getBoundingClientRect().left);
  assert.ok(Math.abs(align) < 0.5, '框左緣對齊膠囊，差 ' + align + 'px');
  // 沒有摘要的模組展開到全文：內文自己一個完整的框
  assert.deepEqual(await box(LI3 + ' > .card-body'), { t: '1px', r: '1px', b: '1px', l: '3px', ts: 'solid', bs: 'solid', rad: '6px 6px 6px 6px', pl: '4px', before: 'none' }, '無摘要的全文＝完整的框');
  // 全文 → 摘要：內文還在 DOM 裡（隱藏），摘要要回到完整的框
  await page.click(LI2 + ' .seg button[data-m="3"]');
  assert.equal(await page.$eval(LI2 + ' > .card-summary', e => getComputedStyle(e).borderBottomStyle), 'dashed');
  await page.click(LI2 + ' .seg button[data-m="2"]');
  assert.equal(await page.$eval(LI2 + ' > .card-summary', e => getComputedStyle(e).borderBottomStyle), 'solid', '回到摘要＝底邊回到實線');

  // 3) 其他樣式：便條、手帳、標籤一樣有框（標籤的 .card-summary + .card-body 不能把內文的上內距歸零）；大綱只有範圍線
  for (const st of ['card', 'sketch', 'tab']) {
    await page.evaluate(s => { document.documentElement.dataset.style = s; }, st);
    const s = await box(IN + ' > .card-summary'), b = await box(IN + ' > .card-body');
    const pt = await page.$eval(IN + ' > .card-body', e => parseFloat(getComputedStyle(e).paddingTop));
    assert.ok(s.t === '1px' && s.l === '3px' && s.bs === 'dashed' && b.t === '0px' && b.l === '3px' && pt > 0, `${st}：` + JSON.stringify({ s, b, pt }));
  }
  await page.evaluate(() => { document.documentElement.dataset.style = 'outline'; });
  const ol = await box(IN + ' > .card-summary');
  assert.ok(ol.t === '0px' && ol.l === '0px' && ol.before === '""', '大綱：無框、只有範圍線 ' + JSON.stringify(ol));
  await page.evaluate(() => { document.documentElement.dataset.style = 'ink'; });

  assert.ok(errors.every(e => /favicon|fonts\.googleapis|net::ERR/.test(e)), '不能有錯誤或警告：' + errors.join('\n'));
  console.log('TEST13 OK');
} finally {
  await browser.close();
}
