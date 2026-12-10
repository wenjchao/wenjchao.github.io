/* 原始碼模式的 Tab 行為不能變（R110）：Tab＝游標處兩格、選多行每行加兩格；Shift+Tab 每行刪最多兩格；不改編號 */
const L = require('./lib.cjs');
(async () => {
  const { browser, page, errs } = await L.launch(); const R = L.runner('t_textarea');
  const id = L.uid('TA'); L.write(id + '.md', L.modFile(id, '- a\n- b\n\n1. x\n2. y'));
  await L.open(page, id, { mode: 'source' });
  const ta = () => page.evaluate(() => document.querySelector('.editor textarea').value.split('## 內文\n')[1]);
  const at = (from, to) => page.evaluate(([from, to]) => { const t = document.querySelector('.editor textarea'); const a = t.value.indexOf(from), b = to == null ? a + from.length : t.value.indexOf(to) + to.length; t.focus(); t.setSelectionRange(to == null ? a + from.length : a, b); }, [from, to == null ? null : to]);
  await at('- b'); await page.keyboard.press('Tab'); R.check('Tab 插在游標處（不是行首）', await ta(), '- a\n- b  \n\n1. x\n2. y');
  await page.keyboard.press('Control+z'); R.check('⌘Z 可退', await ta(), '- a\n- b\n\n1. x\n2. y');
  await at('1. x', '2. y'); await page.keyboard.press('Tab'); R.check('選多行 Tab：每行加兩格、不改編號', await ta(), '- a\n- b\n\n  1. x\n  2. y');
  await page.keyboard.press('Shift+Tab'); R.check('Shift+Tab：每行刪兩格', await ta(), '- a\n- b\n\n1. x\n2. y');
  await at('2. y'); await page.keyboard.press('Shift+Tab'); R.check('沒有縮排時 Shift+Tab 不動', await ta(), '- a\n- b\n\n1. x\n2. y');
  await page.evaluate(() => { const t = document.querySelector('.editor textarea'); const a = t.value.indexOf('2. y'); t.setSelectionRange(a, a); }); await page.keyboard.press('Tab'); R.check('行首 Tab：兩格（不是三格、不重編）', await ta(), '- a\n- b\n\n1. x\n  2. y');
  await page.keyboard.press('Enter'); R.check('Enter 只換行、不接記號', await ta(), '- a\n- b\n\n1. x\n  \n2. y');
  if (errs.length) R.ok('無 JS 錯誤', false, errs.join(' | '));
  await browser.close(); process.exit(R.done() ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
