// broken forms for what is new in 0.8.0 (angles inside small rings, the full-width 2D window); each must be caught by the expected rule
// usage: node mutate7.js [engine.js] [folder with the example forms]   (defaults: ../ecloud.js and ../examples)
const path = require('path'), fs = require('fs');
require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'ecloud.js')));
const dir = process.argv[3] || path.join(__dirname, '..', 'examples');
const load = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const atom = (t, id) => t.atoms.find(a => a.id === id);
const cases = [
  // ---- G3 in a five-membered ring: 108° is right; an atom pulled out of shape is not
  ['His177 環上的 Cε 被拉開，環內角變成 90°', 'G3', 'nad.json', f => { const a = atom(f, 'CE1'), b = atom(f, 'NE2'), c = atom(f, 'ND1'); a.pos = [(b.pos[0] + c.pos[0]) / 2 + (a.pos[0] - (b.pos[0] + c.pos[0]) / 2) * 2.6, (b.pos[1] + c.pos[1]) / 2 + (a.pos[1] - (b.pos[1] + c.pos[1]) / 2) * 2.6, (b.pos[2] + c.pos[2]) / 2 + (a.pos[2] - (b.pos[2] + c.pos[2]) / 2) * 2.6]; }, 'error', '員環'],
  ['核糖環的 C3′ 擠向 C1′，環內角離 108° 太遠', 'G3', 'nad.json', f => { const a = atom(f, 'C3p'), c = atom(f, 'C1p'); a.pos = a.pos.map((v, i) => v + (c.pos[i] - v) * 0.35); }],
  // ---- the full-width 2D window
  ['twoD.wide 填了字串', 'F1', 'nad.json', f => { f.twoD.wide = 'yes'; }],
  ['twoD.height 太矮', 'F1', 'nad.json', f => { f.twoD.height = 80; }],
  // ---- the standard (v2): what has to be there in 3D
  ['蘋果酸又整個拿出 3D', 'F13', 'nad.json', f => { f.mols.find(m => m.id === 'M').stage = false; }],
  ['0.6 的水又拿出 3D', 'F13', '0.6.json', f => { f.tabs[1].mols.find(m => m.id === 'W').stage = false; }],
  ['NAD⁺ 的 CONH₂ 的 N 只畫在 2D', 'F13', 'nad.json', f => { delete atom(f, 'N7').pos; }],
  ['NAD⁺ 環上的 C2 在 2D 寫成空白頂點，它的 H 就看不到', 'F14', 'nad.json', f => { atom(f, 'C2').label2D = ''; }],
  ['核糖的 C2′ 立體中心，2D 楔形畫反了', 'G5', 'nad.json', f => { const st = f.stereo.find(x => x.atom === 'C2p'); st.wedge['C2p-O2p'] = st.wedge['C2p-O2p'] === '前' ? '後' : '前'; }, 'error', '2D'],
  ['核糖整個鏡像（C2′ 宣告成 S）', 'G5', 'nad.json', f => { f.stereo.find(x => x.atom === 'C2p').cip = 'S'; }],
];
let ok = 0;
cases.forEach(([name, rule, file, fn, level, must]) => {
  const f = load(file); fn(f);
  let all;
  try { all = ECloud.validate(f); } catch (e) { all = [{ rule: 'CRASH', level: 'error', where: '', msg: e.message }]; }
  const pool = all.filter(x => x.level === (level || 'error'));
  const hit = pool.some(x => x.rule === rule && (!must || (x.where + x.msg).includes(must)));
  if (hit) ok += 1;
  const first = pool.find(x => x.rule === rule && (!must || (x.where + x.msg).includes(must))) || pool[0];
  console.log((hit ? 'PASS ' : 'FAIL ') + name + ' → 預期 ' + rule + '；抓到 ' + ([...new Set(pool.map(x => x.rule))].join(',') || '（沒有）') + (first ? '\n       ' + first.rule + '  ' + first.where + '  ' + first.msg.slice(0, 90) : ''));
});
console.log(ok + ' / ' + cases.length + ' caught by the expected rule');
