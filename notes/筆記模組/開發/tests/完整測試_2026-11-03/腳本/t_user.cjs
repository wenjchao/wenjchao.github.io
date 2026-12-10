/* 使用者實際撞到的情境（Biomaterial: Properties to measure）：鬆散清單、第一項從 2 開始、游標在「Mechanical properties」
   三種位置 × 鬆散／緊湊；每一步驗 DOM 衛生、自畫記號（::before）、存檔→重新載入→再序列化 */
const L = require('./lib.cjs'); const fs = require('fs');
const LOOSE = `2. Mechanical properties
   1. Elastic and viscoelastic properties：elastic modulus、G′ / G″、stress relaxation、creep

   2. Fracture Toughness (under monotonic load)

   3. Fatigue resistance (under cyclic loads)

3. Hydration and transport
   1. Swelling
   2. Permeability
   3. Phase transition`;
const COMPACT = LOOSE.replace(/\n\n/g, '\n');
const MARK = `(f) => { const out = []; const F = document.querySelector(f);
  for (const el of F.querySelectorAll('p, li, ol, ul, div')) { if (!Wysi.own(F, el)) continue; const c = getComputedStyle(el, '::before').content.replace(/["\\s\\u00a0]/g, ''); const inUl = el.tagName === 'LI' && el.parentElement.tagName === 'UL', inOl = el.tagName === 'LI' && el.parentElement.tagName === 'OL';
    if (el.tagName === 'P' && c !== 'none' && c !== 'normal') out.push('p::before=' + c + '（' + el.textContent.trim().slice(0, 15) + '）');
    if (inUl && /\\d/.test(c)) out.push('ul li ::before 有數字 ' + c);
    if (inOl && !(c.includes(el.dataset.n + '.'))) out.push('ol li ::before=' + c + ' data-n=' + el.dataset.n + '（' + el.textContent.trim().slice(0, 15) + '）');
    if ((el.tagName === 'OL' || el.tagName === 'UL') && c !== 'none' && c !== 'normal') out.push(el.tagName + '::before=' + c); }
  return out; }`;
const scen = [
  ['按「1. 項目編號」（同種類＝退出清單）', [['ol']], 'Mechanical properties\n\n1. Elastic and viscoelastic properties：elastic modulus、G′ / G″、stress relaxation、creep\n2. Fracture Toughness (under monotonic load)\n3. Fatigue resistance (under cyclic loads)\n4. Hydration and transport\n   1. Swelling\n   2. Permeability\n   3. Phase transition'],
  ['按「重新編號」', [['renum']], '1. Mechanical properties\n   1. Elastic and viscoelastic properties：elastic modulus、G′ / G″、stress relaxation、creep\n   2. Fracture Toughness (under monotonic load)\n   3. Fatigue resistance (under cyclic loads)\n2. Hydration and transport\n   1. Swelling\n   2. Permeability\n   3. Phase transition'],
  ['按「• 項目符號」再按「1. 項目編號」', [['ul'], ['check', '- Mechanical properties\n  1. Elastic and viscoelastic properties：elastic modulus、G′ / G″、stress relaxation、creep\n  2. Fracture Toughness (under monotonic load)\n  3. Fatigue resistance (under cyclic loads)\n3. Hydration and transport\n   1. Swelling\n   2. Permeability\n   3. Phase transition'], ['ol']], '1. Mechanical properties\n   1. Elastic and viscoelastic properties：elastic modulus、G′ / G″、stress relaxation、creep\n   2. Fracture Toughness (under monotonic load)\n   3. Fatigue resistance (under cyclic loads)\n2. Hydration and transport\n   1. Swelling\n   2. Permeability\n   3. Phase transition'],
  ['Shift+Tab（退出）', [['stab']], 'Mechanical properties\n\n1. Elastic and viscoelastic properties：elastic modulus、G′ / G″、stress relaxation、creep\n2. Fracture Toughness (under monotonic load)\n3. Fatigue resistance (under cyclic loads)\n4. Hydration and transport\n   1. Swelling\n   2. Permeability\n   3. Phase transition'],
  ['游標在 Hydration 按「• 項目符號」', [['sel', 'Hydration'], ['ul']], '2. Mechanical properties\n   1. Elastic and viscoelastic properties：elastic modulus、G′ / G″、stress relaxation、creep\n   2. Fracture Toughness (under monotonic load)\n   3. Fatigue resistance (under cyclic loads)\n\n- Hydration and transport\n  1. Swelling\n  2. Permeability\n  3. Phase transition'],
  ['游標在 Swelling 按 Tab 再 Shift+Tab', [['sel', 'Swelling'], ['tab'], ['stab']], null],
];
(async () => {
  const { browser, page, errs } = await L.launch();
  const R = L.runner('t_user');
  for (const pos of ['A', 'B', 'C']) for (const variant of ['loose', 'compact']) for (const [name, steps, expect] of scen) {
    const body = variant === 'loose' ? LOOSE : COMPACT;
    const id = L.uid('U' + pos), child = id + '/Biomaterial Properties';
    if (pos === 'A') L.write(id + '.md', L.modFile(id, body));
    else { L.write(id + '.md', L.modFile(id, pos === 'B' ? `[[${child}|全文]]` : `前言 [[${child}|全文]] 後文`)); L.write(child + '.md', L.modFile('Biomaterial Properties', body)); }
    const F = pos === 'A' ? L.ROOT : pos === 'B' ? L.CARD : L.CHIP, label = `[${pos}/${variant}] ${name}`;
    try {
      await L.open(page, id); await page.waitForSelector(F, { timeout: 5000 });
      await L.caret(page, F, 'Mechanical', 3);
      let bad = null; const dom = new Set();
      for (const st of steps) {
        if (st[0] === 'sel') await L.caret(page, F, st[1], st[2]);
        else if (st[0] === 'ul') await L.tool(page, '• 項目符號');
        else if (st[0] === 'ol') await L.tool(page, '1. 項目編號');
        else if (st[0] === 'renum') await L.tool(page, '重新編號');
        else if (st[0] === 'tab') await L.key(page, 'Tab');
        else if (st[0] === 'stab') await L.key(page, 'Shift+Tab');
        else if (st[0] === 'check') { const got = L.norm(await L.md(page, F)); if (got !== L.norm(st[1])) { bad = '中途 ' + JSON.stringify(got); } }
        for (const x of await L.hygiene(page, F)) dom.add('步驟 ' + st[0] + ' 後：' + x);
        for (const x of await page.evaluate('(' + MARK + ')(' + JSON.stringify(F) + ')')) dom.add('記號：' + x);
      }
      const got = await L.md(page, F);
      if (bad) R.ok(label, false, bad); else if (expect) R.check(label, got, expect); else R.ok(label, true);
      if (dom.size) R.ok(label + '｜DOM／記號', false, [...dom].join('、'));
      const shot = `${L.S}/pw/agent/out/user_${pos}_${variant}_${scen.indexOf(scen.find(s => s[0] === name))}.png`; await page.screenshot({ path: shot, clip: { x: 0, y: 0, width: 1180, height: 700 } });
      // 存檔 → 重新載入 → 再序列化
      await L.saveNow(page); await page.waitForTimeout(400);
      const file = pos === 'A' ? L.read(id + '.md') : L.read(child + '.md');
      const bodyOnDisk = file.split('## 內文\n')[1] || '';
      R.check(label + '｜存檔內容', bodyOnDisk, got);
      await L.open(page, id); await page.waitForSelector(F, { timeout: 5000 });
      R.check(label + '｜重新載入後再序列化', await L.md(page, F), got);
      if (errs.length) { R.ok(label + '｜無 JS 錯誤', false, errs.join(' | ')); errs.length = 0; }
    } catch (e) { R.ok(label, false, '例外：' + e.message.split('\n')[0]); }
  }
  await browser.close(); process.exit(R.done() ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
