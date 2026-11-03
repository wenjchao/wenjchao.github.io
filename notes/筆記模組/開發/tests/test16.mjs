// 測試十六：大量模組載入（R102、D55、1.3.50）——3000 個假模組：
//   (a) serve.py 來源：初次載入只有一次 api/modules?text=1、一個 .md 都不逐檔抓、沒有 ERR_INSUFFICIENT_RESOURCES、全部進 Store
//   (b) serve.py 輪詢：外部一次改 40 個檔案 → 全部更新，在途的 .md 請求同時不超過 fetchParallel
//   (c) 靜態 modules.json（沒 --inline，python3 -m http.server）：逐檔抓、在途的 .md 請求同時不超過 fetchParallel、全部載入
//       （http.server 的 backlog 只有 5，16 條同時連會 reset 幾個——靠 text() 的重試補起來）
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = process.env.ROOT, TMP = process.env.TMP || '/tmp';
const N = 3000, PARALLEL = 16;

const DIR = path.join(TMP, 'notes-big');
fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
for (const f of ['index.html', 'serve.py', 'build.py']) fs.copyFileSync(path.join(ROOT, f), path.join(DIR, f));
const id = i => `假資料/第${String(Math.floor(i / 100)).padStart(2, '0')}組/模組${String(i).padStart(5, '0')}`;
const home = ['# 首頁', '', '## 內文'];
for (let i = 0; i < N; i++) {
  const p = path.join(DIR, id(i) + '.md'); fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, `# 模組${i}\n\n## 摘要\n第 ${i} 個假模組的摘要。\n\n## 內文\n這是第 ${i} 個假模組的內文。\n`);
  if (i % 100 === 0) home.push(`[[${id(i)}|摘要]]`);
}
fs.writeFileSync(path.join(DIR, '首頁.md'), home.join('\n') + '\n');

const browser = await chromium.launch();
/* 開一頁並記帳：.md 請求數、api 請求、同時在途的 .md 請求最大值（字型等其他資源不算）、失敗（含 ERR_INSUFFICIENT_RESOURCES） */
async function openPage(url) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'zh-TW' })).newPage();
  const isMd = r => /\.md(\?|$)/.test(r.url());
  const c = { errors: [], failed: [], md: 0, api: [], inflight: 0, maxInflight: 0, reset() { this.md = 0; this.api = []; this.maxInflight = this.inflight; this.failed = []; } };
  page.on('pageerror', e => c.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') c.errors.push(m.text()); });
  page.on('request', r => { const u = r.url(); if (isMd(r)) { c.md++; c.inflight++; c.maxInflight = Math.max(c.maxInflight, c.inflight); } if (u.includes('api/modules')) c.api.push(u); });
  page.on('requestfinished', r => { if (isMd(r)) c.inflight--; });
  page.on('requestfailed', r => { if (isMd(r)) c.inflight--; c.failed.push(decodeURIComponent(r.url()) + ' ' + (r.failure() || {}).errorText); });
  const t0 = Date.now();
  await page.goto(url);
  await page.waitForSelector('.root', { timeout: 60000 });
  const mdAtLoad = c.md, maxAtLoad = c.maxInflight, ms = Date.now() - t0;
  const n = await page.evaluate(() => Store.modules.size);
  const insufficient = c.failed.filter(f => /INSUFFICIENT/.test(f));
  console.log(`  載入 ${ms} ms；Store ${n} 個模組；.md 請求 ${mdAtLoad}；api 請求 ${c.api.length}；.md 最大在途 ${maxAtLoad}；失敗 ${c.failed.length}（INSUFFICIENT ${insufficient.length}）`);
  assert.equal(n, N + 1, '全部模組都要進 Store');
  assert.equal(insufficient.length, 0, insufficient.slice(0, 3).join('\n'));
  assert.equal(await page.textContent('.root-title'), '首頁');
  return { page, c, mdAtLoad, maxAtLoad };
}

try {
  // (a) serve.py：一次請求帶齊
  const srv = spawn('python3', [path.join(DIR, 'serve.py'), '--port', '8816', '--no-open'], { stdio: ['ignore', 'pipe', 'pipe'] });
  srv.stderr.on('data', d => { const s = String(d); if (/Traceback|Error/.test(s)) process.stdout.write('[serve] ' + s); });
  await new Promise(r => setTimeout(r, 900));
  try {
    console.log('(a) serve.py 初次載入');
    const { page, c, mdAtLoad } = await openPage('http://localhost:8816/');
    assert.equal(mdAtLoad, 0, 'serve.py 來源初次載入不逐檔抓 .md（D55）');
    assert.ok(c.api[0].includes('text=1'), '第一個 api/modules 請求要帶 text=1：' + c.api[0]);
    assert.ok((await page.textContent('#status .txt')).includes('可編輯'));
    assert.ok(await page.$(`.card[data-id="${id(0)}"]`), '首頁的卡片要在');

    // (b) 輪詢：外部一次改 40 個檔案 → 全部更新（走 texts() 限流路徑）
    console.log('(b) serve.py 輪詢：外部一次改 40 個檔案');
    await new Promise(r => setTimeout(r, 1100));   // 確保 mtime 不同
    c.reset();
    const changed = []; for (let i = 0; i < 40; i++) { const k = i * 70 + 3; changed.push(k); fs.writeFileSync(path.join(DIR, id(k) + '.md'), `# 模組${k}\n\n## 摘要\n外部改的第 ${k} 個。\n\n## 內文\n外部改的內文 ${k}。\n`); }
    await page.waitForFunction(() => [...Store.modules.values()].filter(m => m.raw.includes('外部改的')).length === 40, null, { timeout: 15000 });
    console.log(`  輪詢後 .md 請求 ${c.md}；.md 最大在途 ${c.maxInflight}`);
    assert.equal(c.md, 40, '改了 40 個就抓 40 個');
    assert.ok(c.maxInflight <= PARALLEL, `在途 .md 請求 ${c.maxInflight} 不得超過 ${PARALLEL}`);
    assert.equal(c.errors.filter(e => !/fonts\.g|net::ERR|Failed to load resource/.test(e)).length, 0, c.errors.join('\n'));
    await page.context().close();
  } finally { srv.kill(); }

  // (c) 靜態 modules.json（沒 --inline）：逐檔抓但限流
  console.log('(c) 靜態 modules.json（沒 --inline）');
  execFileSync('python3', [path.join(DIR, 'build.py'), DIR, '--manifest'], { stdio: 'ignore' });
  const man = JSON.parse(fs.readFileSync(path.join(DIR, 'modules.json'), 'utf8'));
  assert.equal(man.modules.length, N + 1); assert.ok(man.modules[0].text === undefined, 'manifest 不帶 text 才測得到逐檔抓');
  const stat = spawn('python3', ['-m', 'http.server', '8817', '--bind', '127.0.0.1', '--directory', DIR], { stdio: ['ignore', 'ignore', 'ignore'] });
  await new Promise(r => setTimeout(r, 900));
  try {
    const { page, c, mdAtLoad, maxAtLoad } = await openPage('http://localhost:8817/');
    assert.ok(mdAtLoad >= N + 1 && mdAtLoad <= N + 1 + 40, `沒有 text 就每個檔案抓一次（含少數重試）：${mdAtLoad}`);
    assert.ok(maxAtLoad <= PARALLEL, `在途 .md 請求 ${maxAtLoad} 不得超過 ${PARALLEL}`);
    assert.ok((await page.textContent('#status .txt')).includes('網站'));
    assert.equal(c.errors.filter(e => !/fonts\.g|net::ERR|Failed to load resource/.test(e)).length, 0, c.errors.join('\n'));
    await page.context().close();
  } finally { stat.kill(); }
  console.log('TEST16 OK');
} finally { await browser.close(); }
