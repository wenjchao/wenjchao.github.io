// broken forms for the rules that were new in 0.3.0; each must be caught by the expected rule
// usage: node mutate2.js [engine.js] [folder with 0.5.json 0.9.json 0.10.json]   (defaults: ../ecloud.js and ../examples)
const path = require('path'), fs = require('fs');
require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'ecloud.js')));
const dir = process.argv[3] || path.join(__dirname, '..', 'examples');
const load = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const strip = s => s.replace(/@b/g, '');
const cases = [
  ['CO₂ 的兩條 π 雲寫在同一個 π 系統', 'P3', '0.10.json', f => { const t = f.tabs[4]; t.pi = [t.pi[0]]; t.electrons.forEach(e => { if (e.at && typeof e.at === 'object' && !e.at.lp) Object.keys(e.at).forEach(k => { e.at[k] = strip(e.at[k]); }); }); }],
  ['CO₂ 彎成 150°，碳卻同時在兩個 π 系統', 'P4', '0.10.json', f => { f.tabs[4].atoms.find(a => a.id === 'O2').pos = { from: 'C', angle: 30, len: 1.16 }; }],
  ['電子放在不存在的 π 系統', 'P2', '0.10.json', f => { f.tabs[4].electrons[2].at.A = 'p:O1@zz'; }],
  ['條件滑桿去動共振份量', 'K2', '0.9.json', f => { f.tabs[0].resonance[0].weights.A = { by: 'rot', track: [[0, 0.7], [180, 0.3]] }; }],
  ['方向不對的角度也寫成電子流進 π 雲（橘色）', 'O1', '0.9.json', f => { f.tabs[0].cases.mix = [[0, 1], [180, 1]]; }],
  ['兩種情況列的電子對不一樣', 'C2', '0.9.json', f => { const c = f.tabs[0].cases.list[1]; c.electrons = c.electrons.filter(e => e.id !== 'co'); }],
  ['情況沒有寫 when 也沒有寫 mix', 'C1', '0.9.json', f => { delete f.tabs[0].cases.mix; delete f.tabs[0].cases.when; }],
  ['α-酮酸把進不去的搬動寫進電子對的路徑', 'O1', '0.9.json', f => { f.tabs[1].electrons.find(e => e.id === 'k').path.push([1, 'pi:C0-O1']); }],
  ['做不到的搬動寫了不存在的原子', 'F2', '0.9.json', f => { f.tabs[1].blocked[0].to = 'pi:C0-Oz'; }],
  ['情況跟著一個不存在的滑桿切換', 'C1', '0.9.json', f => { f.tabs[0].cases.by = 'spin'; }],
  ['by 寫了不存在的控制項', 'K2', '0.9.json', f => { f.tabs[0].atoms.find(a => a.id === 'K').pos.phi.by = 'spin'; }],
  ['空位濃淡跟著條件滑桿', 'K2', '0.9.json', f => { f.tabs[0].atoms.find(a => a.id === 'C0').site = { by: 'rot', track: [[0, 0], [180, 0.9]] }; }],
  ['一個分頁兩個「反應」', 'K1', '0.9.json', f => { f.tabs[0].controls.push({ id: 'p2', kind: '反應', label: '再一次', stages: [[0, 'a'], [1, 'b']] }); }],
  ['會動卻沒有「反應」控制項', 'K1', '0.9.json', f => { f.tabs[0].controls = [f.tabs[0].controls[0]]; }],
  ['控制項種類寫錯', 'K1', '0.9.json', f => { f.tabs[0].controls[0].kind = '旋轉'; }],
  ['條件滑桿的起始值超出範圍', 'K1', '0.9.json', f => { f.tabs[0].controls[0].start = 270; }],
  ['共振畫法指到不存在的共振', 'K3', '0.5.json', f => { f.controls = [{ id: 'rs', kind: '共振畫法', group: 3 }]; }],
  ['羧基的 O–C–C 角填成 150°', 'G3', '0.9.json', f => { f.tabs[0].atoms.find(a => a.id === 'KO1').pos.zm[1] = 150; }],
  ['方向對的時候 α 碳沒有變平（兩個 H 都還是四面體的位置）', 'P1', '0.9.json', f => { ['Ha1', 'Ha2'].forEach(id => { const h = f.tabs[0].atoms.find(a => a.id === id); h.pos = h.pos.track[1][1]; }); }],
];
let ok = 0;
cases.forEach(([name, rule, file, fn]) => {
  const f = load(file); fn(f);
  let errs;
  try { errs = ECloud.validate(f).filter(x => x.level === 'error'); } catch (e) { errs = [{ rule: 'CRASH', where: '', msg: e.message }]; }
  const hit = errs.some(x => x.rule === rule);
  if (hit) ok += 1;
  const first = errs.find(x => x.rule === rule) || errs[0];
  console.log((hit ? 'PASS ' : 'FAIL ') + name + ' → 預期 ' + rule + '；抓到 ' + ([...new Set(errs.map(x => x.rule))].join(',') || '（沒有）') + (first ? '\n       ' + first.rule + '  ' + first.where + '  ' + first.msg : ''));
});
console.log(ok + ' / ' + cases.length + ' caught by the expected rule');
