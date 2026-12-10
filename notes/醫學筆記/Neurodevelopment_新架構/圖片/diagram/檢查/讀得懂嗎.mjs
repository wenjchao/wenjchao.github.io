// 檢查：筆記裡每個 ```diagram 區塊，parse.js 都讀得懂（不用開瀏覽器）。
// 用法：node 讀得懂嗎.mjs                → 找 notes 底下所有含 diagram 區塊的 .md
//       node 讀得懂嗎.mjs 筆記1.md 筆記2.md → 只檢查這幾份
// 讀不懂的會列出第幾行、哪個名字；有錯誤時結束碼是 1。
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const NOTES = path.resolve(HERE, '../../../../..');   // 檢查 → diagram → 圖片 → Neurodevelopment_新架構 → 醫學筆記 → notes
const ctx = { window: {}, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(HERE, '../parse.js'), 'utf8'), ctx);
const DG = ctx.window.DG;

const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
  if (d.name.startsWith('.') || d.name === 'node_modules') return [];
  const p = path.join(dir, d.name);
  return d.isDirectory() ? walk(p) : d.name.endsWith('.md') ? [p] : [];
});
const files = process.argv.length > 2 ? process.argv.slice(2).map(f => path.resolve(f)) : walk(NOTES).filter(f => fs.readFileSync(f, 'utf8').includes('```diagram'));

let bad = 0;
for (const f of files) {
  const bs = DG.blocks(fs.readFileSync(f, 'utf8'));
  bs.forEach((b, i) => {
    const r = DG.build(b, {}, {}, [...bs.slice(0, i).reverse(), ...bs.slice(i + 1)]);   // 其他區塊：近的排前面（和閱讀程式一樣）
    const name = `${path.relative(NOTES, f)} 第 ${i + 1} 個區塊（${((/^圖：(.+)$/m.exec(b) || [])[1] || '').split('/').pop()}）`;
    if (!r.errors.length && !r.warns.length) { console.log(`✓ ${name}`); return; }
    if (r.errors.length) bad++;
    console.log(`${r.errors.length ? '✗' : '!'} ${name}`);
    r.errors.forEach(e => console.log('    錯誤：' + e));
    r.warns.forEach(e => console.log('    注意：' + e));
  });
}
console.log(`\n${files.length} 份筆記；${bad ? `${bad} 個區塊讀不懂` : '全部讀得懂'}`);
process.exit(bad ? 1 : 0);
