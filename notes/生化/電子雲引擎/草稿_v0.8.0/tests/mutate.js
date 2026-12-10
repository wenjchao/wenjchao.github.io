// each mutation breaks the 0.6 form in one way; the validator has to catch it with the expected rule
// usage: node mutate.js [engine.js] [0.6 form.json]   (defaults: ../ecloud.js and ../examples/0.6.json)
const path = require('path');
require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'ecloud.js')));
const fs = require('fs');
const base = JSON.parse(fs.readFileSync(process.argv[3] || path.join(__dirname, '..', 'examples', '0.6.json'), 'utf8'));
const clone = () => JSON.parse(JSON.stringify(base));
const cases = [
  ['少列一對氧的孤電子對', 'E2', f => { const e = f.tabs[1].electrons; e.splice(e.findIndex(x => x.at && x.at.lp === 'O'), 1); }],
  ['淨電荷填錯', 'E2', f => { f.tabs[1].charge = 1; }],
  ['同一根鍵填兩次', 'E1', f => { f.tabs[1].electrons.push({ at: 'bond:C0-O' }); }],
  ['碳多一根 π 鍵（五價）', 'E4', f => { f.tabs[1].pi[0].atoms.push('Ma'); f.tabs[1].electrons.push({ at: 'pi:C0-Ma' }); }],
  ['C=O 鍵長拉到 1.6 Å', 'G1', f => { f.tabs[1].atoms.find(a => a.id === 'O').pos.len = 1.6; }],
  ['羰基氧翹出平面', 'P1', f => { f.tabs[1].atoms.find(a => a.id === 'O').pos = [-1.0, 0.3, 0.7]; }],
  ['甲基的 H 擠在一起', 'G3', f => { f.tabs[1].atoms.find(a => a.id === 'Ha2').pos.phi = 80; }],
  ['參與反應的原子沒有名稱', 'T2', f => { delete f.tabs[1].atoms.find(a => a.id === 'Mb').name; }],
  ['ΔG 沒有來源', 'F8', f => { delete f.tabs[1].energy.source; }],
  ['引用不存在的原子', 'F2', f => { f.tabs[1].bonds.push(['C0', 'Zz']); }],
  ['共振少填一張畫法的地點', 'F6', f => { delete f.tabs[1].electrons[0].path[2][1].B; }],
  ['π 電子放在不屬於 π 系統的原子', 'P2', f => { f.tabs[2].pi[0].atoms = ['O1', 'C0']; }],
  ['斷鍵的另一端沒有畫進 3D（把被拔走的 H 放到畫面外；0.8.0 起由 F13 擋下）', 'F13', f => { f.tabs[0].atoms.find(a => a.id === 'H').stage = false; f.tabs[0].notes = f.tabs[0].notes.filter(n => n.atom !== 'H'); }],
  ['少填一個碳的 2D 位置', 'F3', f => { delete f.tabs[1].atoms.find(a => a.id === 'Ma').xy; }],
  ['說明用了沒有的顏色', 'F1', f => { f.tabs[1].say[3][2] = 'purple'; }],
  ['codex 的寫法：不列電子對，把正負號寫進原子文字', 'F3', f => { const t = f.tabs[1]; t.electrons = []; t.atoms.find(a => a.id === 'O').el = 'O⁻'; }]
];
let ok = 0;
const b0 = ECloud.validate(base).filter(x => x.level === 'error');
console.log('原本的表單：' + (b0.length ? b0.length + ' 個錯誤' : '通過'));
cases.forEach(([name, rule, fn]) => {
  const f = clone(); fn(f);
  let errs;
  try { errs = ECloud.validate(f).filter(x => x.level === 'error'); } catch (e) { errs = [{ rule: 'CRASH', where: '', msg: e.message }]; }
  const hit = errs.some(x => x.rule === rule);
  if (hit) ok += 1;
  const first = errs.find(x => x.rule === rule) || errs[0];
  console.log((hit ? 'PASS ' : 'FAIL ') + name + ' → 預期 ' + rule + '；抓到 ' + [...new Set(errs.map(x => x.rule))].join(',') + (first ? '\n       ' + first.rule + '  ' + first.where + '  ' + first.msg : ''));
});
console.log(ok + ' / ' + cases.length + ' caught by the expected rule');
