// broken forms for what is new in 0.4.0 (resonance view, hydrogen bonds, group labels) and for the two new models; each must be caught by the expected rule
// usage: node mutate3.js [engine.js] [folder with 0.5.json mda.json nad.json]   (defaults: ../ecloud.js and ../examples)
const path = require('path'), fs = require('fs');
require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'ecloud.js')));
const dir = process.argv[3] || path.join(__dirname, '..', 'examples');
const load = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const atom = (t, id) => t.atoms.find(a => a.id === id), pair = (t, id) => t.electrons.find(e => e.id === id);
const cases = [
  ['說明寫給不存在的畫法', 'V1', '0.5.json', f => { f.resonance[0].say.Z = '畫法 Z'; }],
  ['畫法裡的原子名稱指到不存在的原子', 'V1', '0.5.json', f => { f.resonance[0].atomNames.A.O9 = '氧'; }],
  ['主要畫法不在這一組裡', 'V1', 'nad.json', f => { f.resonance[1].main = 'Q'; }],
  ['氫鍵接到碳上', 'H1', 'mda.json', f => { f.tabs[1].hbonds.push(['Ho', 'C2']); }],
  ['把不變的鍵又寫成氫鍵', 'H1', 'mda.json', f => { f.tabs[1].hbonds.push(['H1', 'C1']); }],
  ['氫鍵寫了不存在的原子', 'H1', 'mda.json', f => { f.tabs[1].hbonds.push(['Hx', 'O4']); }],
  ['不是 R 的原子寫了 label', 'F3', 'nad.json', f => { atom(f, 'C3').label = 'CONH₂'; }],
  ['2D 畫法填了別的字', 'F1', '0.5.json', f => { f.twoD.draw = '全部'; }],
  ['NAD：H⁻ 接上 C4，C4=C5 的 π 電子卻沒有讓開', 'E4', 'nad.json', f => { const e = pair(f, 'PC'); e.path[1][1] = { X: 'pi:C4-C5', M: 'pi:C4-C5', Y: 'pi:C4-C5' }; }],
  ['NAD：環縮小到 1.2 Å，變成 CH₂ 的 C4 兩邊還是這麼短', 'G1', 'nad.json', f => { ['N1', 'C2', 'C3', 'C4', 'C5', 'C6'].forEach(id => { const a = atom(f, id); a.pos = a.pos.map(x => x * 1.2 / 1.39); }); }],
  ['NAD：忘了列蘋果酸 O 上的孤電子對', 'E2', 'nad.json', f => { f.electrons = f.electrons.filter(e => e.id !== 'mo1' && e.id !== 'mo2'); }],
  ['NAD：O–H 那對電子直接搬成蘋果酸 C2 和 NAD⁺ C4 之間的 π 鍵（兩者不在同一個 π 系統；0.8.0 起蘋果酸都在 3D，舊的「從畫面外搬進來」不會再發生）', 'P2', 'nad.json', f => { pair(f, 'mo').path[1][1] = 'pi:C2m-C4'; }],
  ['丙二醛：二醛式沿用講義的骨架（C–C 只有 1.33 Å）', 'G1', 'mda.json', f => { const t = f.tabs[0]; atom(t, 'C1').pos = [-1.15, -0.12]; atom(t, 'C3').pos = [1.15, -0.12]; atom(t, 'O0').pos = [-1.15, -1.34]; atom(t, 'O4').pos = [1.15, -1.34]; }],
  ['丙二醛：烯醇的 H 照講義的位置（C–O–H 只有 102°）', 'G3', 'mda.json', f => { const t = f.tabs[1], o = atom(t, 'O0').pos; atom(t, 'Ho').pos = [[0, [o[0] + 0.95, o[1] - 0.2]], [1, [-o[0] - 0.95, o[1] - 0.2]]]; }],
  ['丙二醛：鹼停在 2.3 Å，拔走的 H 還貼在碳旁邊', 'G2', 'mda.json', f => { atom(f.tabs[3], 'OB').pos.len = 2.3; }],
  ['丙二醛：負離子少列一對 π 電子', 'E2', 'mda.json', f => { const t = f.tabs[2]; t.electrons = t.electrons.filter(e => e.id !== 'Y'); }],
  ['丙二醛：一張畫法裡中間的碳的 p 軌域用了兩次', 'P3', 'mda.json', f => { pair(f.tabs[2], 'X').at.A2 = 'pi:C1-C2'; }],
  ['丙二醛：H 換邊，舊的 O–H 沒有斷', 'E4', 'mda.json', f => { pair(f.tabs[1], 'oh').path[1][1] = 'bond:O0-Ho'; }],
];
let ok = 0;
cases.forEach(([name, rule, file, fn]) => {
  const f = load(file); fn(f);
  let errs;
  try { errs = ECloud.validate(f).filter(x => x.level === 'error'); } catch (e) { errs = [{ rule: 'CRASH', where: '', msg: e.message }]; }
  const hit = errs.some(x => x.rule === rule);
  if (hit) ok += 1;
  const first = errs.find(x => x.rule === rule) || errs[0];
  console.log((hit ? 'PASS ' : 'FAIL ') + name + ' → 預期 ' + rule + '；抓到 ' + ([...new Set(errs.map(x => x.rule))].join(',') || '（沒有）') + (first ? '\n       ' + first.rule + '  ' + first.where + '  ' + first.msg.slice(0, 90) : ''));
});
console.log(ok + ' / ' + cases.length + ' caught by the expected rule');
