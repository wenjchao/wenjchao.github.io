// broken forms for what is new in 0.7.0 (stereochemistry, the label that hands H⁺ on, empty sites by rule, the looser W3/W4); each must be caught by the expected rule
// usage: node mutate6.js [engine.js] [folder with the example forms]   (defaults: ../ecloud.js and ../examples)
const path = require('path'), fs = require('fs');
require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'ecloud.js')));
const dir = process.argv[3] || path.join(__dirname, '..', 'examples');
const load = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const up = f => f.tabs[0].cases.list[0], down = f => f.tabs[0].cases.list[1];
const atom = (t, id) => t.atoms.find(a => a.id === id);
const cases = [
  // ---- G5: R or S has to agree with the 3D picture and with the 2D wedges
  ['宣告 R，可是 3D 和 2D 都是 S', 'G5', 'fumarate.json', f => { up(f).stereo[0].cip = 'R'; }],
  ['2D 的楔形畫反了（前改成後），3D 沒變', 'G5', 'fumarate.json', f => { up(f).stereo[0].wedge = { 'C2-OW': '後' }; }, 'error', '2D'],
  ['3D 的水從下面來，2D 和宣告仍是 S', 'G5', 'fumarate.json', f => { up(f).atoms = JSON.parse(JSON.stringify(down(f).atoms)); }, 'error', '3D'],
  ['宣告的時間包含還沒接上 OH 的時候（C2 只有 3 根 σ 鍵）', 'G5', 'fumarate.json', f => { up(f).stereo[0].t = [0, 1]; }],
  ['只畫楔形、不是立體中心的 C3：2D 楔形和 3D 的位置左右相反（後改成前）', 'G5', 'fumarate.json', f => { up(f).stereo[1].wedge = { 'C3-HG': '前' }; }, 'error', '左右相反'],
  // ---- F11: the declaration itself
  ['cip 填了 L', 'F11', 'fumarate.json', f => { up(f).stereo[0].cip = 'L'; }],
  ['楔形寫在不是立體中心的鍵上', 'F11', 'fumarate.json', f => { up(f).stereo[0].wedge = { 'C3-C4': '前' }; }],
  ['沒有楔形', 'F11', 'fumarate.json', f => { up(f).stereo[0].wedge = {}; }],
  ['楔形填了「上」', 'F11', 'fumarate.json', f => { up(f).stereo[0].wedge = { 'C2-OW': '上' }; }],
  ['楔形指到表單裡沒有的鍵', 'F11', 'fumarate.json', f => { up(f).stereo[0].wedge = { 'C2-O4a': '前' }; }],
  // ---- F12: the label that hands H⁺ on
  ['交接 H⁺ 寫在一般原子上', 'F12', 'fumarate.json', f => { atom(f.tabs[0], 'OG').hand = true; }],
  ['交接 H⁺ 的牌子另外接了一根不變的鍵', 'F12', 'fumarate.json', f => { f.tabs[0].bonds.push(['RB', 'HB1']); }],
  // ---- empty sites by rule
  ['空位填了看不懂的值', 'F3', 'fumarate.json', f => { atom(f.tabs[0], 'C2').site = 'deep'; }],
  // ---- reminders (warnings), not errors
  ['空位手填數字（會蓋掉規則）', 'T6', 'fumarate.json', f => { atom(f.tabs[0], 'C2').site = 0.8; }, 'warn'],
  ['π 雲大小手填（會蓋掉規則）', 'T6', 'fumarate.json', f => { f.tabs[0].pi[0].size = { C2: 0.4 }; }, 'warn'],
  ['還原電位沒寫條件', 'W3', 'nad.json', f => { delete f.potential.condition; }, 'warn'],
  ['系列的電位沒有來源', 'W3', '0.10.json', f => { delete f.series.potential.source; }, 'warn'],
  ['ΔG 和 −nFΔE 方向一樣、大小差很多（+29.7 改成 +10）', 'W4', 'nad.json', f => { f.energy.g1 = 10; }, 'warn'],
];
let ok = 0;
cases.forEach(([name, rule, file, fn, level, must]) => {
  const f = load(file); fn(f);
  let all;
  try { all = ECloud.validate(f); } catch (e) { all = [{ rule: 'CRASH', level: 'error', where: '', msg: e.message }]; }
  const pool = all.filter(x => x.level === (level || 'error'));
  const hit = pool.some(x => x.rule === rule && (!must || (x.where + x.msg).includes(must)));
  // a reminder must not stop the model being drawn
  const stray = level === 'warn' && all.some(x => x.level === 'error');
  if (hit && !stray) ok += 1;
  const first = pool.find(x => x.rule === rule && (!must || (x.where + x.msg).includes(must))) || pool[0];
  console.log((hit && !stray ? 'PASS ' : 'FAIL ') + name + ' → 預期 ' + rule + (level === 'warn' ? '（警告，而且不擋）' : '') + '；抓到 ' + ([...new Set(pool.map(x => x.rule))].join(',') || '（沒有）') + (stray ? '；卻另外有錯誤' : '') + (first ? '\n       ' + first.rule + '  ' + first.where + '  ' + first.msg.slice(0, 90) : ''));
});
console.log(ok + ' / ' + cases.length + ' caught by the expected rule');
