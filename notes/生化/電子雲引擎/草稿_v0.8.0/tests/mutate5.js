// broken forms for what is new in 0.6.0 (flat or not, the blended middle of two cases, the reminder about empty sites); each must be caught by the expected rule
// usage: node mutate5.js [engine.js] [folder with the example forms]   (defaults: ../ecloud.js and ../examples)
const path = require('path'), fs = require('fs');
require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'ecloud.js')));
const dir = process.argv[3] || path.join(__dirname, '..', 'examples');
const load = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const atom = (t, id) => t.atoms.find(a => a.id === id);
const cases = [
  // ---- G4: flat or not
  ['乙酸根的一個 O 翹出平面 45°（羧基碳是 sp²，三根鍵不在同一個平面；0.5.0 以前抓不到）', 'G4', '0.5.json', f => { const o = f.atoms.find(a => a.el === 'O'); o.pos = { from: 'C0', dir: [-0.61, 0.35, 0.71], len: 1.26 }; }],
  ['sp³ 的碳畫成平的（丙酮拔掉 H 之後，負電還在碳上的那一刻；每個鍵角都是 120°，舊規則分不出來）', 'G4', '0.6.json', f => { const t = f.tabs[1]; atom(t, 'Hb1').pos = { from: 'Mb', tri: 'C0', side: -1, len: 1.05 }; atom(t, 'Hb2').pos = { from: 'Mb', tri: 'C0', side: 1, len: 1.05 }; }],
  ['甲烷的三個 H 和碳畫在同一個平面', 'G4', '0.10.json', f => { const t = f.tabs[0]; ['H1', 'H2', 'H3'].forEach((id, i) => { atom(t, id).pos = { from: 'C', angle: 120 * i, len: 1.09 }; }); atom(t, 'H4').pos = { from: 'C', dir: [0, 0, 1], len: 1.09 }; }],
  ['NAD⁺ 環上的碳翹出環的平面', 'G4', 'nad.json', f => { const a = atom(f, 'C3'); a.pos = [a.pos[0], a.pos[1], 0.45]; }],
  // ---- the blended middle of two cases: wrong only at angles where neither case fully applies
  ['0.9 轉到一半時 C–H 縮短（兩頭都正常）', 'G1', '0.9.json', f => { const sp2 = atom(f.tabs[0], 'Ha1').pos.track[0][1]; sp2.len = { by: 'rot', track: [[0, 1.05], [45, 0.6], [90, 1.05], [135, 0.6], [180, 1.05]] }; }, 'error', '混合'],
  // ---- T5 is a reminder (warning)
  ['接電子的羰基碳沒有畫空位', 'T5', '0.7.json', f => { delete atom(f.tabs[0], 'C0').site; }, 'warn'],
];
let ok = 0;
cases.forEach(([name, rule, file, fn, level, must]) => {
  const f = load(file); fn(f);
  let all;
  try { all = ECloud.validate(f); } catch (e) { all = [{ rule: 'CRASH', level: 'error', where: '', msg: e.message }]; }
  const pool = all.filter(x => x.level === (level || 'error'));
  const hit = pool.some(x => x.rule === rule && (!must || x.where.includes(must)));
  if (hit) ok += 1;
  const first = pool.find(x => x.rule === rule && (!must || x.where.includes(must))) || pool[0];
  console.log((hit ? 'PASS ' : 'FAIL ') + name + ' → 預期 ' + rule + (level === 'warn' ? '（警告）' : '') + '；抓到 ' + ([...new Set(pool.map(x => x.rule))].join(',') || '（沒有）') + (first ? '\n       ' + first.rule + '  ' + first.where + '  ' + first.msg.slice(0, 90) : ''));
});
console.log(ok + ' / ' + cases.length + ' caught by the expected rule');
