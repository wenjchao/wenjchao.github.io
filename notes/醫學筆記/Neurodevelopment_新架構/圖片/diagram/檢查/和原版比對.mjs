// 比對：共用程式（diagram/steps.html、experiments.html ＋ 筆記 .md）畫出來的圖，和原版的圖一不一樣。
// 用 headless Chrome（DevTools 協定，Node 內建 WebSocket，不必裝套件）在同樣的狀態下打開新舊兩版：
// 每一步、只看每一區、點每一個名稱、每個實驗先猜／看結果，比對畫出來的 HTML（座標取到整數），並把每個點得開的東西都點一次比對說明框。
// 要先開著本機的伺服器（notes 資料夾在 http://localhost:8765/）。用法：node 和原版比對.mjs [寬度…]（預設 612 1100）
// 原版的圖取代掉之後，這個檢查就不需要了。
import { spawn } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';

const BASE = 'http://localhost:8765/醫學筆記/Neurodevelopment_新架構/';
const MOD = '/醫學筆記/Neurodevelopment_新架構/2、Neural tube 如何分區：不同位置的細胞收到不同的訊號/';
const PAIRS = {
  背腹步驟圖: { old: '圖片/dorsal-ventral-steps.html', neu: '圖片/diagram/steps.html', md: 'Dorsal-Ventral：脊髓的背側和腹側_new.md', kind: 'steps' },
  背腹實驗: { old: '圖片/dorsal-ventral-experiments.html', neu: '圖片/diagram/experiments.html', md: 'Dorsal-Ventral：脊髓的背側和腹側_new.md', kind: 'exp' },
  頭尾步驟圖: { old: '圖片/rostral-caudal-steps.html', neu: '圖片/diagram/steps.html', md: 'Caudal-Rostral：前腦、中腦、後腦和脊髓_new.md', kind: 'steps' },
  頭尾實驗: { old: '圖片/rostral-caudal-experiments.html', neu: '圖片/diagram/experiments.html', md: 'Caudal-Rostral：前腦、中腦、後腦和脊髓_new.md', kind: 'exp' },
};
const WIDTHS = process.argv.slice(2).map(Number).filter(Boolean);
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'diagram-check-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9337', `--user-data-dir=${prof}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(), events = [];
for (let i = 0; i < 50 && !ws; i++) { try { const t = await (await fetch('http://127.0.0.1:9337/json/list')).json(); const p = t.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(200); }
if (!ws) { console.error('打不開 headless Chrome（設 CHROME＝Chrome 的路徑）'); process.exit(1); }
if (ws.readyState !== 1) await new Promise(r => ws.addEventListener('open', r));
ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } else events.push(d); });
const cmd = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
async function ev(expr) { const r = await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval error'); return r.result.result.value; }
async function open(url, width) {
  await cmd('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
  events.length = 0;
  await cmd('Page.navigate', { url });
  for (let i = 0; i < 100 && !events.some(e => e.method === 'Page.loadEventFired'); i++) await sleep(50);
  await ev('document.fonts.ready.then(() => new Promise(r => setTimeout(r, 250)))');
}
// 畫面：.wrap 的 HTML；id 換成出現的順序；小數取到整數（10 以下取到小數一位），浮點數的誤差才不算不同
const SNAP = `(() => { const w = document.querySelector('.wrap') || document.body; const ids = new Map(); const nid = x => { if (!ids.has(x)) ids.set(x, 'id' + ids.size); return ids.get(x); }; return w.outerHTML.replace(/id="([^"]+)"/g, (m, x) => 'id="' + nid(x) + '"').replace(/url\\(#([^)]+)\\)/g, (m, x) => 'url(#' + nid(x) + ')').replace(/-?\\d+\\.\\d+/g, m => Math.abs(+m) >= 10 ? String(Math.round(+m)) : (+m).toFixed(1)); })()`;
const snap = () => ev(SNAP);
// 每一個點得開的東西都點一次，記下跳出來的說明框
const POPS = `(() => { const out = []; for (const el of [...document.querySelectorAll('[data-pop]')]) { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); const b = document.querySelector('.pop'); out.push(b && !b.hidden ? b.textContent.replace(/\\s+/g, ' ').trim() : '(沒有跳出)'); if (RC.hidePop) RC.hidePop(); } return out.join('\\n'); })()`;
const errs = () => events.filter(e => e.method === 'Runtime.exceptionThrown').map(e => e.params.exceptionDetails.exception?.description?.split('\n')[0] || e.params.exceptionDetails.text);

async function statesSteps(url, width) {
  const out = {};
  for (let step = 1; step <= 4; step++) {
    await open(url + (url.includes('?') ? '&' : '?') + 'step=' + step, width);
    out[`第${step}步`] = await snap();
    out[`第${step}步 所有說明框`] = await ev(POPS);
    const nReg = await ev(`document.querySelectorAll('#regions button').length`);
    if (step === 4) for (let i = 1; i < nReg; i++) {
      const name = await ev(`(() => { const b = document.querySelectorAll('#regions button')[${i}]; b.click(); return b.textContent; })()`);
      await sleep(30); out[`第4步 只看 ${name}`] = await snap();
      await ev(`document.querySelectorAll('#regions button')[0].click()`); await sleep(20);
    }
    const nAct = await ev(`document.querySelectorAll('#fig [data-act][aria-label^="看 "]').length`);
    for (let i = 0; i < nAct; i++) {
      const name = await ev(`(() => { const b = document.querySelectorAll('#fig [data-act][aria-label^="看 "]')[${i}]; const s = b.getAttribute('aria-label'); b.dispatchEvent(new MouseEvent('click', { bubbles: true })); return s; })()`);
      await sleep(30); out[`第${step}步 ${name}`] = await snap();
      await ev(`(() => { const b = document.querySelector('#fig [data-act][aria-label="回到完整的圖"]'); if (b) b.dispatchEvent(new MouseEvent('click', { bubbles: true })); })()`); await sleep(20);
    }
  }
  return out;
}
async function statesExp(url, width) {
  const out = {};
  await open(url, width);
  const n = await ev(`document.querySelectorAll('#chips button').length`);
  for (let i = 0; i < n; i++) {
    const name = await ev(`(() => { const b = document.querySelectorAll('#chips button')[${i}]; b.click(); return b.textContent; })()`);
    await sleep(30);
    const nc = await ev(`document.querySelectorAll('#sub:not([hidden]) button').length`);
    for (let c = 0; c < Math.max(1, nc); c++) {
      if (nc) await ev(`document.querySelectorAll('#sub button')[${c}].click()`);
      const k = `${name}${nc ? ' 情況' + (c + 1) : ''}`;
      await sleep(20); out[`${k} 先猜`] = await snap();
      await ev(`document.getElementById('reveal').click()`); await sleep(30);
      out[`${k} 看結果`] = await snap();
      out[`${k} 看結果 所有說明框`] = await ev(POPS);
      await ev(`document.getElementById('reveal').click()`); await sleep(20);
    }
  }
  return out;
}
// 兩個畫面哪裡不同：切成一個一個標籤，用最長共同子序列對齊，列出多出來（＋）和少掉（－）的
function diff(a, b) {
  a = a.split(/(?=<)|\n/); b = b.split(/(?=<)|\n/);
  const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { i++; j++; continue; }
    if (j < m && (i === n || dp[i][j + 1] >= dp[i + 1][j])) out.push('＋ ' + b[j++].slice(0, 160)); else out.push('－ ' + a[i++].slice(0, 160));
  }
  return out.filter(l => !/^[＋－] <\/\w+>$/.test(l));
}

await cmd('Page.enable'); await cmd('Runtime.enable');
let total = 0, same = 0; const report = [];
for (const [key, p] of Object.entries(PAIRS)) {
  for (const width of WIDTHS.length ? WIDTHS : [612, 1100]) {
    const f = p.kind === 'steps' ? statesSteps : statesExp;
    const A = await f(BASE + p.old, width);
    const B = await f(BASE + p.neu + '?md=' + encodeURIComponent(MOD + p.md), width); const eB = errs();
    if (eB.length) report.push(`${key} ${width}px 新版錯誤：${[...new Set(eB)].join('｜')}`);
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
      total++;
      if (A[k] === B[k]) { same++; continue; }
      const d = diff(A[k] || '', B[k] || '');
      report.push(`${key} ${width}px「${k}」：\n    ${d.slice(0, 12).join('\n    ')}${d.length > 12 ? `\n    …還有 ${d.length - 12} 行` : ''}`);
    }
    console.log(`${key} ${width}px：${Object.keys(A).length} 個狀態`);
  }
}
console.log(`\n共比對 ${total} 個狀態，${same} 個一模一樣`);
report.forEach(r => console.log('\n' + r));
ws.close(); chrome.kill(); await sleep(500); try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); } catch {}
