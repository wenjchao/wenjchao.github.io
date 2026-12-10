// broken forms for what is new in 0.5.0 (default windows, series, strips, choice buttons, per-case atoms, α/β on the balls); each must be caught by the expected rule
// usage: node mutate4.js [engine.js] [folder with the example forms]   (defaults: ../ecloud.js and ../examples)
const path = require('path'), fs = require('fs');
require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'ecloud.js')));
const dir = process.argv[3] || path.join(__dirname, '..', 'examples');
const load = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const atom = (t, id) => t.atoms.find(a => a.id === id);
const cases = [
  // ---- the three small windows are the default
  ['有電子搬動的分頁沒有自由能小視窗', 'W1', 'mda.json', f => { delete f.tabs[1].energy; }],
  ['氧化還原的反應沒有還原電位小視窗', 'W2', 'nad.json', f => { delete f.potential; }],
  ['還原電位的來源代號不存在', 'W3', 'nad.json', f => { f.potential.source = 'nobody'; }],
  ['還原電位沒寫條件', 'W3', 'nad.json', f => { delete f.potential.condition; }],
  ['交出電子的那一格指到不存在的地方', 'W3', 'nad.json', f => { f.potential.don = 9; }],
  ['ΔG 和 −nFΔE 對不上（+29.7 改成 +10）', 'W4', 'nad.json', f => { f.energy.g1 = 10; }],
  // ---- α、β on the balls
  ['β 旁邊沒有 α', 'T4', '0.8.json', f => { delete atom(f.tabs[0], 'CA').sub; }],
  ['下標軌跡裡寫了 δ', 'F3', '0.8.json', f => { atom(f.tabs[0], 'CA').sub = [[0, ''], [0.6567, 'δ']]; }],
  // ---- a series
  ['系列的短名字少一個', 'L1', '0.10.json', f => { f.series.names.pop(); }],
  ['系列的自由能少一步', 'L2', '0.10.json', f => { f.series.energy.steps.pop(); }],
  ['系列沒有自由能', 'W1', '0.10.json', f => { delete f.series.energy; }],
  ['系列的自由能來源代號不存在', 'F8', '0.10.json', f => { f.series.energy.source = 'x'; }],
  ['氧化還原的系列沒有還原電位', 'W2', '0.10.json', f => { delete f.series.potential; }],
  ['系列的某一步交出電子的那一格不存在', 'L3', '0.10.json', f => { f.series.potential.steps[0].don = 9; }],
  ['系列第 3 步的 ΔG（−251 改成 −200）和電位對不上', 'W4', '0.10.json', f => { f.series.energy.steps[2] = -200; }],
  ['系列的電位沒有來源', 'W3', '0.10.json', f => { delete f.series.potential.source; }],
  // ---- what is compared across the tabs
  ['分頁比較填了不認得的種類', 'F1', '0.8.json', f => { f.compare.kind = '長條'; }],
  ['長條要追蹤的原子不存在', 'F1', '0.10.json', f => { f.compare.atom = 'Cx'; }],
  ['長條下面的名字少一個', 'F1', '0.10.json', f => { f.compare.names.pop(); }],
  // ---- the strip of stops
  ['中途會停的反應，沒有說中間是不是真的中間物', 'W5', 'mda.json', f => { delete f.tabs[3].twoD.stages; }],
  ['同上（0.7 ② 拔 α-H）', 'W5', '0.7.json', f => { delete f.tabs[1].twoD.stages; }],
  ['2D 的微調寫了不認得的項目', 'F1', '0.8.json', f => { f.tabs[0].twoD.marks.CA.name = [0, 0]; }],
  ['2D 的微調指到不存在的原子', 'F1', '0.8.json', f => { f.tabs[0].twoD.marks.Zz = { charge: [0, 0] }; }],
  ['有反應的分頁要求一直顯示能階示意', 'F1', '0.6.json', f => { f.tabs[1].levels = true; }],
  ['沒有共振的分頁要求能階示意', 'F1', '0.10.json', f => { f.tabs[0].levels = true; }],
  ['各站並排填了看不懂的值', 'F1', 'mda.json', f => { f.tabs[3].twoD.stages = 'yes'; }],
  ['各站並排指定的分子不存在', 'F1', 'mda.json', f => { f.tabs[3].twoD.stages.mol = 'Q'; }],
  // ---- choice buttons and per-case atoms
  ['按鈕式的條件只有一個選項', 'K1', '0.7.json', f => { f.tabs[2].controls[1].options = ['只有一個']; }],
  ['按鈕式的條件又寫了 min', 'K1', '0.7.json', f => { f.tabs[2].controls[1].min = 0; }],
  ['情況要改一個不存在的原子', 'C3', '0.7.json', f => { f.tabs[2].cases.list[1].atoms.push({ id: 'XX', pos: [0, 0, 0] }); }],
  ['情況把原子換成別的元素', 'C3', '0.7.json', f => { f.tabs[2].cases.list[1].atoms[0].el = 'N'; }],
  ['兩種情況的 π 系統原子順序不同', 'C3', '0.7.json', f => { f.tabs[2].cases.list[1].pi[0].atoms.reverse(); }],
  ['情況指到不存在的名字', 'C1', '0.7.json', f => { f.tabs[2].cases.when[1][1] = 'zz'; }],
  ['O 端那個情況把甲醛拉到離 O 只有 1.0 Å（沒有鍵）', 'G2', '0.7.json', f => { const a = f.tabs[2].cases.list[1].atoms.find(x => x.id === 'CF'); a.pos = { from: 'O', dir: [0, 0, 1], len: 1.0 }; }],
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
