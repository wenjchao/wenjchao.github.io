/* R123 建立子模組：「模組」面板（提示列、新名字建立列、已有模組、含 /、含 |[]#、子模組卡片裡）與 [[ 自動完成（本體／卡片／原始碼／句中） */
const L = require('./lib.cjs');
const TEMPLATE_OK = t => /^# .+\n/.test(t);
const U = Date.now().toString(36).slice(-4);   // 新名字加上這次的流水號：Chromium／WebKit 各跑一次時不會撞到上一次建的模組
(async () => {
  const { browser, page, errs } = await L.launch(); const R = L.runner('t_create');
  const panelText = () => page.evaluate(() => ({ title: (document.querySelector('.wy-panel h3, .wy-panel .panel-title, .wy-panel header') || document.querySelector('.wy-panel')).textContent.trim().slice(0, 40), hint: [...document.querySelectorAll('.wy-panel .wy-result.wy-hint')].map(x => x.textContent), news: [...document.querySelectorAll('.wy-panel .wy-result.wy-new:not(.wy-hint)')].map(x => ({ text: x.textContent, disabled: x.disabled })), results: document.querySelectorAll('.wy-panel .wy-result:not(.wy-new)').length }));
  const openPanel = async F => { await L.caret(page, F, '內文開頭', 'end'); await page.click('.wy-tools >> text="模組"'); await page.waitForTimeout(150); await page.waitForSelector('.wy-panel .wy-q'); return panelText(); };
  const setup = (pos, nested) => { const base = nested ? 'F/' : ''; const id = base + L.uid('N'), child = id + '/子'; L.write(id + '.md', L.modFile(id, pos === 'A' ? '內文開頭' : `[[${child}|全文]]`)); if (pos !== 'A') L.write(child + '.md', L.modFile('子', '內文開頭')); return { id, child }; };
  /* 面板 */
  { const { id } = setup('A'); await L.open(page, id); const p0 = await openPanel(L.ROOT);
    R.ok('面板：標題「插入或建立模組」', p0.title.includes('插入或建立模組'), p0.title);
    R.ok('面板：沒打字時有提示列、寫出路徑 ' + id + '/新名字.md', p0.hint.length === 1 && p0.hint[0].includes(id + '/新名字.md'), p0.hint);
    await page.type('.wy-panel .wy-q', '新名'); await page.waitForTimeout(150); const p1 = await panelText();
    R.ok('面板：打新名字 → 建立列「＋ 建立新模組「新名」」路徑 ' + id + '/新名.md', p1.news.length === 1 && p1.news[0].text.includes('建立新模組「新名」') && p1.news[0].text.includes(id + '/新名.md') && !p1.news[0].disabled, p1.news);
    await page.keyboard.press('Enter'); await page.waitForTimeout(600);
    let created = L.exists(id + '/新名.md');
    if (!created) { R.ok('面板：搜尋框按 Enter 就建立（未建立，改按建立列）', false, 'Enter 沒反應'); await page.click('.wy-panel .wy-result.wy-new'); await page.waitForTimeout(600); created = L.exists(id + '/新名.md'); }
    R.ok('面板：建立了 ' + id + '/新名.md（樣板）', created && TEMPLATE_OK(L.read(id + '/新名.md')), created ? L.read(id + '/新名.md') : '沒有檔案');
    const st = await page.evaluate(([f, c]) => { const F = document.querySelector(f); const card = F.querySelector(`.card[data-id="${c}"]`); return { md: Wysi.toMarkdown(F), card: !!card, mode: card && card.dataset.mode, focusIn: !!(card && card.contains(document.activeElement)), panel: !!document.querySelector('.wy-panel') }; }, [L.ROOT, id + '/新名']);
    R.check('面板：插入全文卡片 [[' + id + '/新名|全文]]', st.md, '內文開頭\n\n[[' + id + '/新名|全文]]');
    R.ok('面板：卡片展開（全文）、游標進新模組內文、面板關閉', st.card && st.mode === '3' && st.focusIn && !st.panel, st);
    await L.saveNow(page); R.check('面板：存檔後上層檔案', L.read(id + '.md').split('## 內文\n')[1], '內文開頭\n\n[[' + id + '/新名|全文]]\n');
  }
  { const { id } = setup('A'); L.write(id + '既有.md', L.modFile(id + '既有', 'x')); await L.open(page, id); await openPanel(L.ROOT);
    await page.type('.wy-panel .wy-q', id + '既有'); await page.waitForTimeout(150); const p = await panelText();
    R.ok('面板：打已有模組的名字 → 沒有建立列、清單有它', p.news.length === 0 && p.results >= 1, p);
    await page.click('.wy-panel .btn.primary'); await page.waitForTimeout(400);
    R.ok('面板：連到既有模組、不建新檔', !L.exists(id + '/' + id + '既有.md') && (await L.md(page, L.ROOT)).includes('[[' + id + '既有'), await L.md(page, L.ROOT));
  }
  { const { id } = setup('A'); await L.open(page, id); await openPanel(L.ROOT);
    await page.type('.wy-panel .wy-q', '資料夾X/深'); await page.waitForTimeout(150); const p = await panelText();
    R.ok('面板：含 / 的名字照路徑從根目錄放（資料夾X/深.md）', p.news.length === 1 && p.news[0].text.includes('資料夾X/深.md') && !p.news[0].text.includes(id + '/資料夾X'), p.news);
    await page.click('.wy-panel .wy-result.wy-new'); await page.waitForTimeout(600);
    R.ok('面板：建立了 資料夾X/深.md', L.exists('資料夾X/深.md'), '沒有');
    R.check('面板：連結寫成 [[資料夾X/深|全文]]', await L.md(page, L.ROOT), '內文開頭\n\n[[資料夾X/深|全文]]'); L.rm('資料夾X');
  }
  for (const bad of ['壞|名', '壞[名', '壞]名', '壞#名']) { const { id } = setup('A'); await L.open(page, id); await openPanel(L.ROOT);
    await page.type('.wy-panel .wy-q', bad); await page.waitForTimeout(150); const p = await panelText();
    R.ok(`面板：名字「${bad}」→ 建立列停用並提示`, p.news.length === 1 && p.news[0].disabled && p.news[0].text.includes('不能含'), p.news);
    await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    R.ok(`面板：名字「${bad}」Enter 不建檔`, !L.exists(id + '/' + bad + '.md') && !L.exists(id + '/' + bad.replace(/[|\[\]#]/g, '') + '.md'), '建了');
    await page.click('.wy-panel >> text=取消'); }
  { const { id, child } = setup('B', true); await L.open(page, id); await page.waitForSelector(L.CARD); const p0 = await openPanel(L.CARD);
    R.ok('面板（子模組卡片裡）：提示路徑在子模組底下 ' + child + '/新名字.md', p0.hint.length === 1 && p0.hint[0].includes(child + '/新名字.md'), p0.hint);
    await page.type('.wy-panel .wy-q', '孫'); await page.waitForTimeout(150); await page.click('.wy-panel .wy-result.wy-new'); await page.waitForTimeout(700);
    R.ok('面板（卡片裡）：建立了 ' + child + '/孫.md', L.exists(child + '/孫.md'), '沒有');
    R.check('面板（卡片裡）：連結相對於子模組的資料夾', await L.md(page, L.CARD), '內文開頭\n\n[[子/孫|全文]]');
    await L.saveNow(page); R.check('面板（卡片裡）：子模組檔案', L.read(child + '.md').split('## 內文\n')[1], '內文開頭\n\n[[子/孫|全文]]\n');
  }
  /* [[ 自動完成 */
  const acItems = () => page.evaluate(() => [...document.querySelectorAll('.ac-pop .ac-item')].map(x => ({ t: x.textContent, on: x.classList.contains('on'), isNew: x.classList.contains('ac-new') })));
  { const { id } = setup('A'); await L.open(page, id); await L.caret(page, L.ROOT, '內文開頭', 'end'); await page.keyboard.press('Enter'); await page.keyboard.type('[[ZZ新' + U + ''); await page.waitForTimeout(250); const items = await acItems();
    R.ok('[[ 自動完成：沒有符合時只有「＋ 建立新模組」一列且選中', items.length === 1 && items[0].isNew && items[0].on && items[0].t.includes(id + '/ZZ新' + U + '.md'), items);
    await page.keyboard.press('Enter'); await page.waitForTimeout(700);
    R.ok('[[ 自動完成：Enter 建檔 ' + id + '/ZZ新' + U + '.md', L.exists(id + '/ZZ新' + U + '.md'), '沒有');
    const st = await page.evaluate(([f, c]) => { const F = document.querySelector(f); const card = F.querySelector(`.card[data-id="${c}"]`); return { md: Wysi.toMarkdown(F), mode: card && card.dataset.mode, focusIn: !!(card && card.contains(document.activeElement)) }; }, [L.ROOT, id + '/ZZ新' + U + '']);
    R.check('[[ 自動完成：插成全文卡片', st.md, '內文開頭\n\n[[' + id + '/ZZ新' + U + '|全文]]'); R.ok('[[ 自動完成：卡片全文、游標在新模組內文', st.mode === '3' && st.focusIn, st);
    const h = await L.hygiene(page, L.ROOT); if (h.length) R.ok('[[ 自動完成：DOM', false, h.join('、')); }
  { const { id } = setup('A'); L.write(id + 'QQ甲.md', L.modFile(id + 'QQ甲', 'x')); L.write(id + 'QQ乙.md', L.modFile(id + 'QQ乙', 'x')); await L.open(page, id); await L.caret(page, L.ROOT, '內文開頭', 'end'); await page.keyboard.press('Enter'); await page.keyboard.type('[[' + id + 'QQ'); await page.waitForTimeout(250); let items = await acItems();
    R.ok('[[ 自動完成：有符合時建立列在最後', items.length === 3 && items[2].isNew && items[0].on, items);
    await page.keyboard.press('ArrowUp'); items = await acItems(); R.ok('[[ 自動完成：↑ 繞到最後一列（建立列）', items[2].on, items);
    await page.keyboard.press('Enter'); await page.waitForTimeout(700); R.ok('[[ 自動完成：選建立列 Enter 建檔', L.exists(id + '/' + id + 'QQ.md'), '沒有'); }
  { const { id, child } = setup('B', true); await L.open(page, id); await page.waitForSelector(L.CARD); await L.caret(page, L.CARD, '內文開頭', 'end'); await page.keyboard.press('Enter'); await page.keyboard.type('[[ZZ孫' + U + ''); await page.waitForTimeout(250); const items = await acItems();
    R.ok('[[ 自動完成（卡片裡）：建立列路徑在該卡片的模組底下 ' + child + '/ZZ孫' + U + '.md', items.length === 1 && items[0].t.includes(child + '/ZZ孫' + U + '.md'), items);
    await page.keyboard.press('Enter'); await page.waitForTimeout(700); R.ok('[[ 自動完成（卡片裡）：建檔在 ' + child + '/ZZ孫' + U + '.md', L.exists(child + '/ZZ孫' + U + '.md'), '沒有');
    const md = await L.md(page, L.CARD); R.check('[[ 自動完成（卡片裡）：連結相對於該卡片模組的資料夾（和面板一致）', md, '內文開頭\n\n[[子/ZZ孫' + U + '|全文]]');
    const resolved = await page.evaluate(c => { const card = document.querySelector(`.card[data-id="${c}"]`); return !!card && !card.classList.contains('missing'); }, child + '/ZZ孫' + U + ''); R.ok('[[ 自動完成（卡片裡）：插入的卡片有解析到新模組', resolved, '卡片找不到'); }
  { const { id } = setup('A'); await L.open(page, id); await L.caret(page, L.ROOT, '內文開頭', 'end'); await page.keyboard.type(' 句中 [[ZZ膠' + U + ''); await page.waitForTimeout(250); await page.keyboard.press('Enter'); await page.waitForTimeout(700);
    R.ok('[[ 句中：建檔', L.exists(id + '/ZZ膠' + U + '.md'), '沒有'); R.check('[[ 句中：插成膠囊', await L.md(page, L.ROOT), '內文開頭 句中 [[' + id + '/ZZ膠' + U + ']]'); }
  { const { id } = setup('A'); await L.open(page, id, { mode: 'source' }); await page.evaluate(() => { const ta = document.querySelector('.editor textarea'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }); await page.keyboard.type('\n[[ZZ原' + U + ''); await page.waitForTimeout(250); const items = await acItems();
    R.ok('[[ 原始碼：建立列', items.length === 1 && items[0].isNew, items); await page.keyboard.press('Enter'); await page.waitForTimeout(700);
    const v = await page.evaluate(() => document.querySelector('.editor textarea').value);
    R.ok('[[ 原始碼：建檔並補成 [[' + id + '/ZZ原' + U + '|全文]]', L.exists(id + '/ZZ原' + U + '.md') && v.endsWith('[[' + id + '/ZZ原' + U + '|全文]]'), v.slice(-60)); }
  { const { id } = setup('A'); await L.open(page, id); await L.caret(page, L.ROOT, '內文開頭', 'end'); await page.keyboard.type(' [[壞|'); await page.waitForTimeout(250); const items = await acItems();
    R.ok('[[ 自動完成：打到 | 就關閉（不建）', items.length === 0, items); }
  if (errs.length) R.ok('無 JS 錯誤', false, errs.join(' | '));
  await browser.close(); process.exit(R.done() ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
