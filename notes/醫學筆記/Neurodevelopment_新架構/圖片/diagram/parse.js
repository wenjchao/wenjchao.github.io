// 互動圖：一張圖的全部內容都寫在模組 .md 的 ```diagram 區塊裡——知識，加上畫法（地標的比例、顏色、位置微調）；這個檔只負責「讀」。
// 讀出來的東西組成畫圖程式（steps.js、experiments.js、mechs.js）要的 RC 資料。各圖沒有自己的程式；配色所有圖共用（core.js）。
// 讀不懂、對不上就大聲失敗：圖上顯示錯誤框，寫出是哪一行、哪個名字。
// 格式（一行一件事；〔 〕裡是代號；位置用地標寫；「畫法：」後面是只影響外觀的數字）：
//   開頭：圖：html 的路徑、長條：…、地標：名稱 起–迄；…（或「同步驟圖」）、方向：…、配色：…、版面：…
//         實驗圖另有：正常的長條：名稱＝地標；…、正常的長條顏色：…、細線 名稱：位置、情況的顏色：字＝顏色；…
//   標題：讀法（給人看，程式跳過）、名詞、分區、長條、第 N 步：…、圖解〔代號〕：…、實驗〔代號〕：…
//   項目：列、組、因果、界線、旁註、區、課本的圖、簡稱、提示；實驗裡是 問、畫法、位置、操作、結果、推理、情況、擺法、標註、待補、課本的圖
window.DG = (() => {
  let errors = [], warns = [];
  const fail = (msg, node) => { errors.push(node && node.line ? `第 ${node.line} 行：${msg}` : msg); };
  const warn = msg => { warns.push(msg); };

  // ---------- 取得區塊文字 ----------
  const FENCE = /^[ \t]{0,3}```diagram[ \t]*\n([\s\S]*?)\n[ \t]{0,3}```[ \t]*$/gm;
  const blocks = md => [...String(md).matchAll(FENCE)].map(m => m[1]);
  const unfence = raw => { const b = blocks(raw); return b.length ? b[0] : raw; };
  // 同一篇筆記裡的其他區塊，近的排前面（先往前找，再往後找）
  const around = (list, i) => [...list.slice(0, i).reverse(), ...list.slice(i + 1)];
  let SIB = [];
  function source() {
    try {   // 在閱讀程式裡：iframe 外面包著 .diagram-block，原文在 data-raw
      const fe = window.frameElement, box = fe && fe.closest && fe.closest('.diagram-block');
      if (box && box.dataset.raw) {
        const all = [...box.ownerDocument.querySelectorAll('.diagram-block')];
        SIB = around(all.map(d => unfence(d.dataset.raw || '')), all.indexOf(box));
        return unfence(box.dataset.raw);
      }
    } catch (e) { /* 不同來源 */ }
    const md = new URLSearchParams(location.search).get('md');   // 檢查用：直接打開 html 時，用 ?md=筆記的路徑
    if (!md) throw new Error('找不到圖的內容：這張圖要放在筆記的 diagram 區塊裡打開（或在網址加 ?md=筆記的路徑）');
    const x = new XMLHttpRequest();
    x.open('GET', md, false); x.send();
    if (x.status && x.status !== 200) throw new Error(`讀不到 ${md}（${x.status}）`);
    const page = decodeURIComponent(location.pathname.split('/').pop());
    const all = blocks(x.responseText), i = all.findIndex(t => ((/^圖：(.+)$/m.exec(t) || [])[1] || '').trim().endsWith(page));
    if (i < 0) throw new Error(`${md} 裡沒有「圖：…${page}」的 diagram 區塊`);
    SIB = around(all, i);
    return all[i];
  }

  // ---------- 文字 → 樹：每一行是一個節點，縮排表示從屬；沒有「- 」或「1. 」的行接在上一個節點後面（換行） ----------
  const SECTION = /^(讀法|名詞|分區|長條)$|^(第 \d+ 步：|圖解(〔[^〕]+〕| \S+)：|實驗(〔[^〕]+〕| \S+)：)/;   // 開頭的「長條：…」是說明，單獨一行的「長條」才是標題
  function tree(text) {
    const head = {}, sections = [];
    let stack = null;
    String(text).replace(/\r/g, '').split('\n').forEach((raw, i) => {
      if (!raw.trim()) return;
      const indent = raw.match(/^ */)[0].length, s = raw.trim(), line = i + 1;
      const m = /^(?:- |(\d+)\. )(.*)$/.exec(s);
      if (!m && indent === 0) {
        const h = /^([^：]+)：(.*)$/.exec(s);
        if (!sections.length && h && !SECTION.test(s)) { head[h[1]] = h[2].trim(); return; }
        const sec = { text: s, children: [], line };
        sections.push(sec); stack = [{ indent: -1, node: sec }]; return;
      }
      if (!stack) { fail(`還沒有標題就出現內容：${s}`, { line }); return; }
      if (!m) { const n = stack[stack.length - 1].node; n.text += '\n' + s; return; }
      const node = { text: m[2], num: m[1] ? +m[1] : null, children: [], line };
      while (stack[stack.length - 1].indent >= indent) stack.pop();
      stack[stack.length - 1].node.children.push(node);
      stack.push({ indent, node });
    });
    return { head, sections };
  }

  // ---------- 小工具 ----------
  // 在第一個「括號外的」「：」切開：「前腦（變大）（短：前腦）：前腦到中腦」→ ['前腦（變大）（短：前腦）', '前腦到中腦']
  const kv = s => {
    let d = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '（' || c === '〔') d++;
      else if (c === '）' || c === '〕') d--;
      else if (c === '：' && d === 0) return [s.slice(0, i).trim(), s.slice(i + 1).trim()];
    }
    return [s.trim(), null];
  };
  const takeId = s => { const m = /〔([^〕]*)〕/.exec(s); return { name: s.replace(/〔[^〕]*〕/g, '').trim(), id: m ? m[1] : null }; };
  const keyOf = t => takeId(kv(t)[0].replace(/（[^）]*）$/, '')).name;   // 「旁註〔x〕（…）：…」→ 旁註
  const fields = (node, key) => node.children.filter(c => keyOf(c.text) === key || c.text.startsWith(key + ' '));
  const field = (node, key) => fields(node, key)[0];
  const fval = (node, key) => { const f = field(node, key); return f ? kv(f.text)[1] : undefined; };
  const splitGloss = full => { const m = /^(.*?)（([^（）]*)）$/.exec(full); return m ? { label: m[1], gloss: m[2] } : { label: full, gloss: undefined }; };
  // 「名稱（短：a／b）（窄時不寫）」→ ['名稱', 'a', 'b', '']
  function variants(s) {
    let names = [], blank = false;
    s = s.trim();
    if (/（窄時不寫）$/.test(s)) { blank = true; s = s.replace(/（窄時不寫）$/, ''); }
    const m = /^(.*?)（短：(.*)）$/.exec(s);
    if (m) names = [m[1], ...m[2].split('／')]; else names = [s];
    if (blank) names.push('');
    return names;
  }
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const round = v => Math.round(v * 1e9) / 1e9;

  // ---------- 位置：地標（地標的比例寫在 .md 的「地標」那一行） ----------
  // 「A」「A 到 B」「A 大半」「A 到 B 大半」「A 和 B 之間」（一個點）；畫法裡也可以直接寫「0.2–0.3」「0.25」
  function range(txt, LM) {
    const s = String(txt).trim();
    let n;
    if ((n = /^(-?[\d.]+)\s*[–-]\s*(-?[\d.]+)$/.exec(s))) return [+n[1], +n[2]];   // 畫法裡直接寫數字
    if ((n = /^(-?[\d.]+)$/.exec(s))) return { point: +n[1] };
    const pt = /^(.+?) ?和 ?(.+?) ?之間$/.exec(s);
    if (pt && LM[pt[1]] && LM[pt[2]]) return { point: round((LM[pt[1]][1] + LM[pt[2]][0]) / 2) };   // 兩個地標之間的空隙取中點
    const one = w => {
      w = w.trim(); let big = false;
      if (/ ?大半$/.test(w)) { big = true; w = w.replace(/ ?大半$/, ''); }
      const r = LM[w];
      if (!r) return null;
      return big ? [r[0], round(r[0] + 0.8 * (r[1] - r[0]))] : r;
    };
    const m = /^(.+?) ?到 ?(.+)$/.exec(s);
    if (m) { const a = one(m[1]), b = one(m[2]); return a && b ? [a[0], b[1]] : null; }
    return one(s);
  }

  // 「A 和 B 之間」當範圍用：A 的尾端到 B 的前端（例：isthmus 的細條）；其他同 range
  function span(txt, LM) {
    const pt = /^(.+?) ?和 ?(.+?) ?之間$/.exec(String(txt).trim());
    if (pt && LM[pt[1]] && LM[pt[2]]) return [LM[pt[1]][1], LM[pt[2]][0]];
    return range(txt, LM);
  }

  // ---------- 讀出知識（還沒有數字） ----------
  function readModel(text) {
    const { head, sections } = tree(text);
    const M = { head, gloss: {}, parts: [], steps: [], rows: [], groups: [], arrows: [], notes: [], regions: [], mechs: {}, exps: [], todos: {}, normal: null };
    if (head['正常的長條']) M.normal = head['正常的長條'].split(/[｜；]/).map(x => { const [a, b] = x.split('＝'); return { names: variants(a), at: b ? b.trim() : null }; });
    const todo = (node, owner) => {
      const f = field(node, '待補');
      if (!f) return;
      const [k, v] = kv(f.text), { id } = takeId(k);
      if (owner.isExp) { owner.todo = v; return; }
      const q = id || `q${Object.keys(M.todos).length + 1}`;
      M.todos[q] = v; owner.q = q;
    };
    for (const sec of sections) {
      const t = sec.text; let m;
      if (t === '讀法') continue;
      if (t === '名詞') sec.children.forEach(n => {
        const [k, v] = kv(n.text), { name, id } = takeId(k);
        if (!id) fail(`名詞「${name}」要有代號〔 〕`, n);
        M.gloss[id] = { name, text: v, full: `${name}：${v}`, legend: fval(n, '圖例') };
      });
      else if (t === '分區') sec.children.forEach(n => { const [k, v] = kv(n.text), [en, zh] = k.split('／'); M.parts.push({ en: en.trim(), zh: (zh || '').trim(), rng: v, pop: fval(n, '說明'), node: n }); });
      else if (t === '長條') M.strip = sec.children;
      else if ((m = /^第 (\d+) 步：(.+)$/.exec(t))) {
        const step = { n: +m[1], title: m[2], figs: [] };
        M.steps.push(step);
        for (const n of sec.children) {
          const [k, v] = kv(n.text); let mm;
          if (k === '簡稱') step.short = v;
          else if (k === '提示') step.hint = v;
          else if ((mm = /^課本的圖 (\S+)$/.exec(k))) step.figs.push({ src: mm[1], cap: v });
          else if (/^列 /.test(n.text)) readRow(M, step.n, n, null, todo);
          else if (/^組 /.test(n.text)) readGroup(M, step.n, n, todo);
          else if (/^因果 /.test(n.text)) readArrow(M, step.n, n, todo);
          else if (/^界線 /.test(n.text)) readBoundary(M, step.n, n);
          else if (/^旁註/.test(n.text)) readNote(M, step.n, n, null, todo);
          else if (/^區 /.test(n.text)) readRegion(M, step.n, n);
          else fail(`看不懂這一項：${n.text}`, n);
        }
      }
      else if ((m = /^圖解(?:〔([^〕]+)〕| (\S+))：(.+)$/.exec(t))) M.mechs[m[1] || m[2]] = { title: m[3], cap: sec.children.length ? sec.children[0].text : '', lines: sec.children.map(c => c.text) };
      else if ((m = /^實驗(?:〔([^〕]+)〕| (\S+))：(.+)$/.exec(t))) M.exps.push(readExp(m[1] || m[2], m[3], sec, todo));
      else fail(`看不懂的標題：${t}`, sec);
    }
    return M;
  }

  function readSeg(textOrNode) {
    const node = typeof textOrNode === 'string' ? null : textOrNode;
    const s = node ? node.text : textOrNode;
    const [a, b] = kv(s);
    let name = null, id = null, rest = s;
    if (b != null) { ({ name, id } = takeId(a)); rest = b; }
    const parts = rest.split('，'), rng = parts[0].trim(), mods = parts.slice(1).map(x => x.trim());
    return { name: name || rng, id, rng, mods, pop: node ? fval(node, '說明') : undefined, hint: node ? fval(node, '畫法') : undefined, node };
  }
  function readRow(M, step, n, group, todo) {
    const [head, pos1] = kv(n.text.replace(/^列 /, ''));
    const { name: full, id } = takeId(head);
    if (!id) fail(`列「${full}」要有代號〔 〕`, n);
    const { label, gloss } = splitGloss(full);
    const r = { id, step, full, label, gloss, group, node: n, segs: [] };
    const pos = field(n, '位置');
    if (pos1) r.segs = [readSeg(pos1)];
    else if (pos) r.segs = kv(pos.text)[1] ? [readSeg(kv(pos.text)[1])] : pos.children.map(readSeg);
    r.line = fval(n, '一句話');
    r.hint = fval(n, '畫法');
    const pop = fval(n, '說明');
    if (pop != null) {
      const ref = /^見名詞〔([^〕]+)〕$/.exec(pop);
      r.pop = ref ? () => (M.gloss[ref[1]] ? M.gloss[ref[1]].full : fail(`找不到名詞〔${ref[1]}〕`, n)) : pop;
    } else if (group && group.pop) r.pop = group.pop;
    r.mech = fval(n, '圖解');
    todo(n, r);
    M.rows.push(r);
    fields(n, '旁註').forEach(f => readNote(M, step, f, r, todo));
    return r;
  }
  function readGroup(M, step, n, todo) {
    const [head, desc] = kv(n.text.replace(/^組 /, ''));
    const { name, id } = takeId(head);
    const g = { name, id, step, node: n, rows: [], segNames: [] };
    M.groups.push(g);
    g.line = fval(n, '一句話');
    g.pop = fval(n, '說明');
    g.hint = fval(n, '畫法');
    const gh = field(n, '被抑制');
    if (gh) { const [k, v] = kv(gh.text); g.ghost = { id: takeId(k).id, rng: v, txt: '被抑制' }; }
    for (const c of n.children) {
      if (/^旁註/.test(c.text)) readNote(M, step, c, null, todo);
      else if (/^列 /.test(c.text)) g.rows.push(readRow(M, step, c, g, todo));
    }
    if (!g.rows.length && desc) g.segNames = desc.split('、').map(x => x.trim());
  }
  const ARROW = /^(.+?)\s*(\?→|→|⊣|⇄)\s*(.+)$/;
  function readArrow(M, step, n, todo) {
    const body = n.text.replace(/^因果 /, '');
    const [expr, lab] = kv(body);
    const a = { step, expr, lab: lab || undefined, node: n };
    let m;
    if ((m = /^(.+) 互相抑制$/.exec(expr))) Object.assign(a, { type: 'mutual', rowRef: m[1] });
    else if ((m = ARROW.exec(expr))) Object.assign(a, { type: { '→': 'promote', '⊣': 'inhibit', '?→': 'unknown', '⇄': 'antag' }[m[2]], from: m[1], to: m[3] });
    else fail(`看不懂這條因果：${expr}`, n);
    a.mech = fval(n, '圖解');
    a.hint = fval(n, '畫法');
    todo(n, a);
    M.arrows.push(a);
  }
  function readBoundary(M, step, n) {
    const [expr, sub] = kv(n.text);
    const m = /^界線 (.+?)( 各段之間)?$/.exec(expr);
    M.arrows.push({ step, expr, type: m[2] ? 'segb' : 'boundary', rowRef: m[1], lab: m[2] ? sub : undefined, sub: m[2] ? undefined : (sub || undefined), mech: fval(n, '圖解'), node: n });
  }
  // 旁註〔代號〕（第 N 步，列 A 到 列 B，範圍）：說明
  function readNote(M, step, n, row, todo) {
    const [k, lab] = kv(n.text);
    const { id } = takeId(k);
    const note = { id, step, row, lab, node: n, rowsRef: null, rng: null, parts: [] };
    const par = /（([^）]*)）$/.exec(takeId(k).name);
    if (par) par[1].split('，').forEach(p => {   // 「第 N 步」現在就讀；其他（列 A 到 列 B，或位置）等所有列都讀完再判斷
      p = p.trim(); const sm = /^第 (\d+) 步$/.exec(p);
      if (sm) note.step = +sm[1]; else note.parts.push(p);
    });
    todo(n, note);
    M.notes.push(note);
  }
  function readRegion(M, step, n) {
    const [head, rng] = kv(n.text.replace(/^區 /, ''));
    const { name, id } = takeId(head);
    const list = key => { const v = fval(n, key); return v ? v.split('；').map(x => x.trim()).filter(Boolean) : []; };
    M.regions.push({ id, name, rng, step, node: n, shorts: fval(n, '短'), bar: fval(n, '長條上'), pop: fval(n, '長成'), line: fval(n, '怎麼來的'),
      lit: list('亮'), litArrows: list('亮的因果'), litNotes: list('亮的旁註'), nerves: fval(n, '腦神經'), hint: fval(n, '畫法') });
  }
  function readExp(id, name, sec, todo) {
    const e = { id, name, node: sec, isExp: true };
    const nums = n => n.children.filter(c => c.num != null).map(c => c.text);
    for (const n of sec.children) {
      const [k, v] = kv(n.text); let mm;
      if (k === '問') e.q = v;
      else if (k === '操作') { e.op = v; e.opHint = fval(n, '畫法'); }
      else if (k === '標註') { e.note = v; e.noteHint = fval(n, '畫法'); }
      else if (k === '畫法') e.hint = v;
      else if (k === '位置') e.where = v;   // 知識（例：floor plate 在哪一側形成）；圖照這個畫
      else if (k === '待補') e.todo = v;
      else if (k === '擺法') e.setup = v;
      else if (k === '課本的圖') e.fig = v;
      else if (k === '推理') e.chain = nums(n);
      else if (k === '結果') { e.resultHead = v; e.resHint = fval(n, '畫法'); e.results = n.children.filter(c => c.text !== '其他照常' && keyOf(c.text) !== '畫法'); }
      else if ((mm = /^情況 (.+)$/.exec(k))) { const { name: cn, id: cid } = takeId(mm[1]); (e.cases = e.cases || []).push({ name: cn, id: cid, text: v, setup: fval(n, '擺法'), chain: nums(n), node: n }); }
      else fail(`實驗 ${id} 看不懂這一項：${n.text}`, n);
    }
    return e;
  }

  // ---------- 名字 → 列、段、組 ----------
  function index(M) {
    const ROW = {}, LABEL = {}, SEG = {}, GROUP = {};
    M.rows.forEach(r => { ROW[r.full] = r; (LABEL[r.label] = LABEL[r.label] || []).push(r); });
    Object.entries(LABEL).forEach(([l, rs]) => { if (rs.length === 1 && !ROW[l]) ROW[l] = rs[0]; });   // 名稱不重複時，可以只寫名稱（不含小字）
    M.rows.forEach(r => r.segs.forEach((s, k) => { if (s.name) (SEG[s.name] = SEG[s.name] || []).push({ row: r, k }); }));
    M.groups.forEach(g => { GROUP[g.name] = g; });
    return { ROW, SEG, GROUP };
  }
  function resolve(s, IX) {
    s = s.trim();
    if (IX.ROW[s]) return { kind: 'row', row: IX.ROW[s] };
    if (IX.GROUP[s]) return { kind: 'group', g: IX.GROUP[s] };
    const m = /^(.+)（([^（）]+)）$/.exec(s);
    if (m) {
      const base = resolve(m[1], IX);
      if (base && base.kind === 'row') { const k = base.row.segs.findIndex(x => x.name === m[2]); if (k >= 0) return { kind: 'seg', row: base.row, k }; }
      if (base && base.kind === 'group' && base.g.ghost && base.g.ghost.rng === m[2]) return { kind: 'ghost', g: base.g };
    }
    if (IX.SEG[s] && IX.SEG[s].length === 1) return { kind: 'seg', ...IX.SEG[s][0] };
    if (s.includes('、')) { const ps = s.split('、').map(x => resolve(x, IX)); if (ps.every(p => p && p.kind === 'row')) return { kind: 'list', rows: ps.map(p => p.row) }; }
    return null;
  }


  // ---------- 畫法：.md 裡「畫法：」寫的數字、顏色、版面 → 畫圖程式要的樣子 ----------
  const toks = s => (s || '').split('；').map(x => x.trim()).filter(Boolean);
  const NUMR = /^(-?[\d.]+)\s*[–-]\s*(-?[\d.]+)$/;
  function geomFromMd(M, G0) {
    const G = Object.assign({ rows: {}, exps: {}, result: {} }, G0);
    // 地標：「名稱 起–迄」；也可以「名稱＝A 到 B」，用前面的地標組成
    const LM = G.LM = Object.assign({}, G0.LM || {}), later = [];
    (M.head['地標'] || '').split(/[；｜]/).map(x => x.trim()).filter(Boolean).forEach(x => {
      let m;
      if ((m = /^(.+?)\s+(-?[\d.]+)\s*[–-]\s*(-?[\d.]+)$/.exec(x))) LM[m[1]] = [+m[2], +m[3]];
      else if ((m = /^(.+?)＝(.+)$/.exec(x))) later.push([m[1].trim(), m[2].trim()]);
      else if (!LM[x]) fail(`地標「${x}」沒有寫位置（例：${x} 0.2–0.3）`);
    });
    later.forEach(([k, v]) => { const b = range(v, LM); if (!b || b.point != null) fail(`地標「${k}＝${v}」看不懂`); else LM[k] = b; });
    const pointOf = t => { const b = LM[t.trim()] ? LM[t.trim()] : range(t, LM); if (!b) { fail(`位置「${t}」看不懂`); return 0; } return b.point != null ? b.point : round((b[0] + b[1]) / 2); };
    const rangeOf = t => { const b = range(t, LM); if (!b || b.point != null) { fail(`範圍「${t}」看不懂`); return [0, 0]; } return b; };
    G.pointOf = pointOf; G.rangeOf = rangeOf;
    // 列：整列的樣子；各段的位置微調
    const segTok = (o, t) => { let m;
      if ((m = NUMR.exec(t))) { o.f = +m[1]; o.t = +m[2]; }
      else if ((m = /^不透明度 ([\d.]+)$/.exec(t))) o.a = +m[1];
      else if ((m = /^字在 ([\d.]+)$/.exec(t))) o.tx = +m[1];
      else if (t === '字寫在後面') o.txtAt = 'after';
      else if ((m = /^最多在 ([\d.]+)$/.exec(t))) o.peak = +m[1];
      else if ((m = /^尾端 ([\d.]+)$/.exec(t))) o.end = +m[1];
      else if ((m = /^顏色 (\S+)$/.exec(t))) o.c = m[1];
      else if ((m = /^起初 ([\d.]+)\s*[–-]\s*([\d.]+)$/.exec(t))) o.early = [+m[1], +m[2]];
      else if ((m = /^之後 ([\d.]+)\s*[–-]\s*([\d.]+)$/.exec(t))) o.late = [+m[1], +m[2]];
      else return false;
      return true; };
    const ROWFLAG = { 列名兩行: ['lines', 2], 高: ['tall', true], 小: ['small', true], 一塊一塊: ['blocks', true], 色條寫名稱: ['names', true] };
    M.groups.forEach(g => { g.draw = {}; toks(g.hint).forEach(t => { let m;
      if (t === '階梯') g.draw.stair = true;
      else if ((m = /^兩端標 (\S+)、(\S+)$/.exec(t))) g.draw.ends = [m[1], m[2]];
      else if ((m = /^顏色 (\S+)$/.exec(t))) g.draw.c = m[1];
      else fail(`組「${g.name}」的畫法看不懂：${t}`, g.node); }); });
    M.rows.forEach(r => {
      const g = {}, single = r.segs.length === 1, seg0 = {};
      toks(r.hint).forEach(t => { let m;
        if (ROWFLAG[t]) g[ROWFLAG[t][0]] = ROWFLAG[t][1];
        else if ((m = /^成對 (\S+)、(\S+)$/.exec(t))) g.pair = [m[1], m[2]];
        else if ((m = /^顏色 (\S+)$/.exec(t))) g.c = m[1];
        else if (!(single && segTok(seg0, t))) fail(`列「${r.full}」的畫法看不懂：${t}`, r.node);   // 只有一段的列：段的微調可以寫在列的畫法裡
      });
      if (r.group && r.group.draw) { if (r.group.draw.stair) g.stair = true; if (r.group.draw.c && !g.c) g.c = r.group.draw.c; }
      g.segs = r.segs.map((sg, k) => {
        const o = single ? Object.assign({}, seg0) : {};
        toks(sg.hint).forEach(t => { if (!segTok(o, t)) fail(`列「${r.full}」第 ${k + 1} 段的畫法看不懂：${t}`, sg.node || r.node); });
        if (o.early || o.late) {   // 起初較寬、之後縮成一窄條的段（例：Wnt 的窄條）
          if (!sg.id || !o.early || !o.late) fail(`列「${r.full}」有起初、之後的那一段要有代號〔 〕，也要寫「起初 …；之後 …」`, sg.node || r.node);
          g.shrink = { id: sg.id, early: o.early, late: o.late };
        }
        return o;
      });
      if (g.segs.some(o => o.c) && !g.pair) g.segC = g.segs.map(o => o.c);
      G.rows[r.id] = g;
    });
    M.regions.forEach(rg => toks(rg.hint).forEach(t => { const m = /^顏色 (\S+)$/.exec(t); if (m) G.result[rg.id] = m[1]; else fail(`區「${rg.name}」的畫法看不懂：${t}`, rg.node); }));
    // 實驗：操作的標記、示意的位置、只畫一段、長條上的細線、長條圖、培養皿
    if (M.head['正常的長條顏色']) G.normalC = M.head['正常的長條顏色'].split('；').map(x => x.trim());
    const lineKey = Object.keys(M.head).find(k => /^細線 /.test(k)), lineName = lineKey ? lineKey.slice(3).trim() : null;
    if (lineKey) { const ts = toks(M.head[lineKey]), c = /^顏色 (\S+)$/.exec(ts[1] || ''); G.line = { name: lineName, x: pointOf(ts[0]), c: c ? c[1] : 'UNK' }; }
    M.exps.forEach(e => {
      const x = {}, mk = {}; let graft = null, col = null;
      const dish = () => (x.dish = x.dish || { marks: [] });
      toks(e.hint).forEach(t => { let m;
        if (t === '培養皿') dish().label = t;
        else if ((m = /^左 (.+?)，顏色 (\S+)$/.exec(t))) dish().left = { name: m[1], c: m[2] };
        else if ((m = /^右 (.+?)，顏色 (\S+?)、(\S+?)，寫 (.+)$/.exec(t))) dish().right = { name: m[1], c: m[2], line: m[3], words: m[4].split('、') };
        else if ((m = /^抗體顏色 (\S+)$/.exec(t))) dish().ab = m[1];
        else if ((m = /^(.+?) 畫成(三角形|點)，顏色 (\S+)$/.exec(t))) dish().marks.push({ name: m[1], shape: m[2] === '點' ? 'dots' : 'tri', c: m[3] });
        else if ((m = /^只畫(.+)$/.exec(t))) { x.range = rangeOf(m[1]); x.rangeNote = `（只畫${m[1].trim()}）`; }
        else if ((m = /^長條名 (\S+)、(\S+)$/.exec(t))) x.names = [m[1], m[2]];
        else if (lineName && t === `${lineName} 不畫`) x.ist = null;
        else if (lineName && (m = new RegExp(`^${lineName} 在 (.+)$`).exec(t))) x.ist = pointOf(m[1]);
        else fail(`實驗 ${e.id} 的畫法看不懂：${t}`, e.node);
      });
      toks(e.opHint).forEach(t => { let m;
        if ((m = /^橫條 (.+)$/.exec(t))) { const b = rangeOf(m[1]); Object.assign(mk, { kind: 'bar', f: b[0], t: b[1] }); }
        else if ((m = /^小珠 (.+)$/.exec(t))) Object.assign(mk, { kind: 'bead', f: pointOf(m[1]) });
        else if ((m = /^✕ (.+)$/.exec(t))) Object.assign(mk, { kind: 'x', segs: m[1].split('、').map(z => z.trim()) });
        else if ((m = /^取下 (.+)$/.exec(t))) (graft = graft || {}).from = rangeOf(m[1]);
        else if ((m = /^移到 (.+)$/.exec(t))) (graft = graft || {}).to = rangeOf(m[1]);
        else if ((m = /^兩端 (\S+)、(\S+)$/.exec(t))) (graft = graft || {}).ends = [m[1], m[2]];
        else if (t === '轉 180°') (graft = graft || {}).flip = true;
        else if ((m = /^(\S+) 在 (.+)$/.exec(t))) Object.assign(mk, { kind: 'round', f: pointOf(m[2]) });   // 一塊圓形的組織（例：notochord）
        else if (t === '切掉') mk.cut = true;
        else if ((m = /^顏色 (\S+)$/.exec(t))) col = m[1];
        else fail(`實驗 ${e.id} 操作的畫法看不懂：${t}`, e.node);
      });
      if (mk.kind) x.mark = Object.assign(mk, col ? { c: col } : {});
      if (graft) x.graft = Object.assign(graft, col ? { c: col } : {});
      toks(e.noteHint).forEach(t => { const b = rangeOf(t); x.bracket = { f: b[0], t: b[1] }; });
      if (e.resHint) {   // 長條圖（例：purmorphamine）
        const bars = {};
        toks(e.resHint).forEach(t => { let m;
          if ((m = /^最大 ([\d.]+)$/.exec(t))) bars.max = +m[1];
          else if ((m = /^顏色 (.+)$/.exec(t))) bars.colors = m[1].split('、').map(z => z.trim());
          else if ((m = /^框出 (.+)$/.exec(t))) bars.box = m[1].split('、').map(z => z.trim());
          else fail(`實驗 ${e.id} 結果的畫法看不懂：${t}`, e.node); });
        x.bars = bars;
      }
      x.after = (e.results || []).map(n => { const o = {}; toks(fval(n, '畫法')).forEach(t => { let m;
        if ((m = NUMR.exec(t))) { o.f = +m[1]; o.t = +m[2]; } else if ((m = /^顏色 (\S+)$/.exec(t))) o.c = m[1]; else fail(`實驗 ${e.id} 結果的畫法看不懂：${t}`, n); }); return o; });
      G.exps[e.id] = x;
    });
    return G;
  }

  // 箭頭畫在哪：「畫法：起點 → 終點」（好幾條用「、」分開；「往上的弧線」是回饋）；沒寫就畫在兩段重疊的中間
  function arrowPos(a, A, B, LM) {
    const out = [], type = /往上的弧線/.test(a.hint || '') ? 'up' : undefined;
    toks(a.hint).forEach(t => {
      if (t === '往上的弧線') return;
      t.split('、').forEach(p => { const m = /^(-?[\d.]+)\s*→\s*(-?[\d.]+)$/.exec(p.trim()); if (m) out.push({ a: +m[1], b: +m[2], type }); else fail(`「${a.expr}」的畫法看不懂：${p}`, a.node); });
    });
    if (out.length) return out;
    const box = R => R.kind === 'seg' ? R.row.segs[R.k].box : (() => { const bs = (R.row || (R.rows && R.rows[0]) || (R.g && R.g.rows[0]) || {}).segs; return bs && bs.length ? [Math.min(...bs.map(x => x.box[0])), Math.max(...bs.map(x => x.box[1]))] : [0, 1]; })();
    const ba = box(A), bb = box(B), lo = Math.max(ba[0], bb[0]), hi = Math.min(ba[1], bb[1]);
    const x = lo < hi ? round((lo + hi) / 2) : round((ba[0] + ba[1]) / 2);
    return [{ a: x, b: Math.min(Math.max(x, bb[0]), bb[1]), type }];
  }

  // ---------- 步驟圖另外要的：各區的結果、長條上的標記、方向、腦神經、圖例、版面、配色 ----------
  function finish(RC, M, G) {
    const LM = G.LM, pointOf = G.pointOf, rangeOf = G.rangeOf;
    const glossPop = ref => { const m = /〔([^〕]+)〕/.exec(ref || ''); if (!m) return ref; const g = M.gloss[m[1]]; if (!g) fail(`找不到名詞〔${m[1]}〕`); return g ? g.full : ''; };
    const stepSpec = s => { let m; if (!s) return {};
      if ((m = /^第 (\d+) 到 (\d+) 步$/.exec(s))) return { from: +m[1], to: +m[2] };
      if ((m = /^第 (\d+) 步起$/.exec(s))) return { from: +m[1] };
      if ((m = /^第 (\d+) 步$/.exec(s))) return { from: +m[1], to: +m[1] };
      fail(`步驟看不懂：${s}`); return {}; };
    RC.RESULT = M.regions.map(r => {
      const b = rangeOf(r.rng);
      let en, names;
      if (r.bar) { const i = r.bar.indexOf('／'); if (i < 0) fail(`區「${r.name}」的「長條上」要寫「英文／中文」`, r.node); en = r.bar.slice(0, i); names = variants(r.bar.slice(i + 1)); }
      else names = [r.name, ...(r.shorts ? r.shorts.split('／') : [])];
      return { en, names, f: b[0], t: b[1], c: G.result[r.id] || 'REG', pop: r.pop };
    });
    RC.PARTS = M.parts.map(p => { const b = rangeOf(p.rng || p.zh); return [p.en, p.zh, b[0], b[1], p.pop ? glossPop(p.pop) : undefined]; });
    // 長條上的東西：「名稱〔名詞〕（第 N 步起）：位置；畫法…」；分隔線、上方寫地標名只是畫法
    RC.STRIP = { dividers: null, items: [], names: null };
    RC.UNDER = [];
    (M.strip || []).forEach(n => {
      const [k, v] = kv(n.text), { name: k0, id } = takeId(k), par = /（([^）]*)）$/.exec(k0);
      const name = k0.replace(/（[^）]*）$/, '').trim(), st = stepSpec(par && par[1]), pop = id ? glossPop(`〔${id}〕`) : undefined;
      if (v == null) { fail(`長條這一項要寫「：位置」：${n.text}`, n); return; }
      if (name === '分隔線') { RC.STRIP.dividers = Object.assign({ xs: v.split('；').map(z => rangeOf(z.trim())[0]) }, st); return; }
      if (name === '上方寫地標名') { RC.STRIP.names = { pop, items: v.split('；').map(z => { const opts = variants(z.trim()), b = rangeOf(opts[0]); return [opts, b[0], b[1]]; }) }; return; }
      const it = Object.assign({ name, pop }, st);
      toks(v).forEach((t, i) => { let m;
        if ((m = /^色塊 (\S+)$/.exec(t))) it.block = m[1];
        else if ((m = /^不透明度 ([\d.]+)$/.exec(t))) it.op = +m[1];
        else if (t === '貼邊') it.flush = true;
        else if (t === '粗線') it.thick = true;
        else if (t === '名稱寫在下方') it.under = true;
        else if ((m = /^名稱寫在色塊旁（第 (\d+) 到 (\d+) 步）$/.exec(t))) it.label = { from: +m[1], to: +m[2] };
        else if ((m = /^(.+?) 平分 (.+)$/.exec(t))) {   // 分節：幾段平分一個範圍
          const names = m[1].split('、').map(q => q.trim()), b = rangeOf(m[2]), w = (b[1] - b[0]) / names.length;
          it.parts = it.parts || [];
          names.forEach((q, j) => it.parts.push([q, round(b[0] + j * w), round(b[0] + (j + 1) * w)]));
        }
        else if (i === 0) { const b = span(t, G.LM); if (!b || b.point != null) fail(`長條「${name}」的位置「${t}」看不懂`, n); else [it.f, it.t] = b; }
        else fail(`長條「${name}」的畫法看不懂：${t}`, n);
      });
      if (it.under) RC.UNDER.push({ label: name, x: round((it.f + it.t) / 2), pop, from: it.from, to: it.to });
      RC.STRIP.items.push(it);
    });
    // 長條下面兩端寫方向（放不下時用短的）
    const dirs = (M.head['方向'] || '').split('；').map(z => z.trim()).filter(Boolean).map(variants);
    RC.DIRS = dirs.length === 2 ? dirs : null;
    if (!RC.DIRS) fail('開頭要寫「方向：左端；右端」');
    // 腦神經：寫在長條下面，和那一區一起出現
    const nv = M.regions.find(r => r.nerves);
    RC.NERVES = nv ? nv.nerves.split('；').map(z => { const mm = /^(\S+) (.+)$/.exec(z.trim()), b = rangeOf(mm[1]); return [b[0], b[1], mm[2].split('、')]; }) : [];
    RC.NERVE_STEP = nv ? nv.step : null;
    RC.NERVE_COLOR = nv ? (G.result[nv.id] || 'REG') : null;
    // 圖例：名詞底下寫「圖例：第 N 步（；跟著腦神經）（；顏色 X）」，那一步寫在圖的下面
    const lg = Object.values(M.gloss).find(g => g.legend);
    if (lg) {
      const sm = /第 (\d+) 步/.exec(lg.legend);
      if (!sm) fail(`名詞「${lg.name}」的圖例要寫「第 N 步」`);
      RC.LEGEND = { text: lg.text, step: sm ? +sm[1] : 0, withNerves: /跟著腦神經/.test(lg.legend), color: (/顏色 (\S+)/.exec(lg.legend) || [])[1] };
    } else RC.LEGEND = null;
    // 階梯（例：Hox）：被抑制的虛線框、兩端的標字
    const gh = M.groups.find(g => g.ghost);
    RC.GHOST = null;
    if (gh) { const b = rangeOf(gh.ghost.rng); RC.GHOST = { id: gh.ghost.id, f: b[0], t: b[1], txt: gh.ghost.txt }; }
    const st = M.groups.find(g => g.draw && g.draw.stair);
    RC.STAIR_ENDS = st && st.draw.ends ? st.draw.ends : null;
    const lay = /窄時左欄 (\d+)/.exec(M.head['版面'] || '');
    RC.LAYOUT = { x0narrow: lay ? +lay[1] : 140 };
    M.groups.forEach(g => g.rows.forEach(r => { if (!RC.ROW_LINES[r.id] && g.line) RC.ROW_LINES[r.id] = g.line; }));
  }
  // 配色：「RA＝橘；抑制＝紅」→ 這張圖改用共用配色表裡的另一個顏色
  const ROLE = { 抑制: 'INHIB', 促進: 'PROM', 投影片沒說清楚: 'UNK' };
  const palOverride = text => (text || '').split('；').map(z => z.trim()).filter(Boolean).map(z => { const [k, v] = z.split('＝').map(q => q.trim()); return [ROLE[k] || k, v]; });

  // ---------- 知識 ＋ 畫法 → RC ----------
  function build(text, G0, RC, sibs = SIB) {
    errors = []; warns = [];
    const M = readModel(text);
    if (M.head['地標'] === '同步驟圖') {   // 實驗圖：地標和同一篇筆記的步驟圖一樣，不另寫一份
      const sb = sibs.find(t => /^圖：.*steps\.html\s*$/m.test(t));
      if (!sb) fail('地標寫「同步驟圖」，但同一篇筆記裡找不到步驟圖（圖：…steps.html）的 diagram 區塊');
      M.head['地標'] = sb ? (tree(sb).head['地標'] || '') : '';
    }
    const G = geomFromMd(M, G0 || {});
    const IX = index(M), LM = G.LM;
    const need = (v, msg, node) => { if (v == null) fail(msg, node); return v; };
    const res = (s, node) => need(resolve(s, IX), `找不到「${s}」`, node);
    const mechId = (v, node) => { if (!v) return undefined; if (M.mechs[v]) return v; const hit = Object.entries(M.mechs).find(([, m]) => m.title === v); if (!hit) fail(`找不到圖解「${v}」`, node); return hit ? hit[0] : undefined; };
    M.rows.forEach(r => { r.mech = mechId(r.mech, r.node); });
    M.arrows.forEach(a => { a.mech = mechId(a.mech, a.node); });
    M.notes.forEach(n => n.parts.forEach(p => {   // 旁註括號裡：「列 A 到 列 B」或位置
      const rs = / 到 /.test(p) && !n.row ? p.split(' 到 ').map(x => resolve(x, IX)) : null;
      if (rs && rs.every(x => x && x.kind === 'row')) n.rowsRef = p.split(' 到 ').map(x => x.trim());
      else n.rng = p;
    }));

    // 列
    const rowRange = r => { const ss = r.segs.map(s => s.box).filter(Boolean); return ss.length ? [Math.min(...ss.map(b => b[0])), Math.max(...ss.map(b => b[1]))] : null; };
    RC.ROWS = M.rows.map(r => {
      const g = (G.rows || {})[r.id] || {};
      const o = { id: r.id, step: r.step, label: g.lines === 2 ? splitLabel(r.label) : r.label };
      if (r.gloss) o.gloss = r.gloss;
      if (g.c) o.c = g.c;
      if (g.pair) o.pair = g.pair;
      if (g.stair) o.stair = true;
      if (g.small) o.small = true;
      if (g.tall) o.tall = true;
      const pop = typeof r.pop === 'function' ? r.pop() : r.pop;
      if (pop) o.pop = pop;
      if (r.mech) o.mech = r.mech;
      if (r.q) o.q = r.q;
      const names = r.label.split('｜');
      const segs = [];
      let blocks = !!g.blocks;
      r.segs.forEach((s, k) => {
        const go = (g.segs || [])[k] || {};
        if (g.shrink && s.id === g.shrink.id) { s.special = true; s.box = g.shrink.early; return; }
        const lm = range(s.rng, LM);
        let f, t;
        if (go.f != null) { f = go.f; t = go.t; if (lm && lm.length && !(near(lm[0], f) && near(lm[1], t))) warn(`列 ${r.id} 第 ${k + 1} 段：地標「${s.rng}」和畫法寫的位置不同`); }
        else if (lm && lm.length) [f, t] = lm;
        else { fail(`列「${r.full}」的位置「${s.rng}」看不懂（不是地標；不是地標的要在畫法寫數字，例：0.2–0.3）`, s.node || r.node); f = t = 0; }
        s.box = [f, t];
        const o2 = { f, t, prof: 'flat' };
        s.mods.forEach(md => {
          if (/^往.+越多$/.test(md)) o2.prof = 'up';
          else if (/^往.+越少$/.test(md)) o2.prof = 'down';
          else if (/^被(抑制|分解)$/.test(md)) { o2.prof = 'ghost'; o2.txt = md; }
          else if (/最多$/.test(md)) { o2.prof = 'peak'; o2.peak = need(go.peak, `列「${r.full}」：「${md}」要在畫法寫「最多在 …」`, s.node || r.node); o2.end = go.end; }
          else if (/^較少/.test(md)) o2.a = 0.45;   // 較少：畫淡一點
          else if (md === '一塊一塊') blocks = true;
        });
        if (g.names && o2.prof !== 'ghost') o2.txt = s.name;
        if (g.pair) o2.c = s.name === names[0] ? g.pair[0] : s.name === names[1] ? g.pair[1] : undefined;
        if (g.segC) o2.c = g.segC[k];
        ['tx', 'txtAt', 'a'].forEach(x => { if (go[x] != null) o2[x] = go[x]; });
        if (s.pop) o2.pop = s.pop;
        segs.push(o2);
      });
      if (blocks) o.blocks = segs.length ? [segs[0].f, segs[0].t] : need(null, `列 ${r.id} 沒有位置`, r.node);
      else o.segs = segs;
      if (g.shrink) o.shrink = g.shrink;
      return o;
    });
    const ROWO = id => RC.ROWS.find(o => o.id === id);

    // 因果、界線
    const pairCut = id => { const s = ROWO(id).segs; return near(s[0].t, s[1].f) ? s[0].t : round((s[0].t + s[1].f) / 2); };
    RC.ARROWS = [];
    M.arrows.forEach(a => {
      const put = o => { if (a.lab != null && o.lab === undefined && a.type !== 'boundary') o.lab = a.lab; RC.ARROWS.push(o); return o; };
      if (a.type === 'mutual' || a.type === 'boundary' || a.type === 'segb') {
        const rr = res(a.rowRef, a.node); if (!rr) return;
        const id = rr.row.id;   // 互相抑制、界線畫在成對兩段的交界；各段之間的界線畫在每一段的尾端
        let o;
        if (a.type === 'mutual') o = { step: a.step, type: 'mutual', row: id, x: pairCut(id) };
        else if (a.type === 'boundary') { o = { step: a.step, type: 'boundary', x: pairCut(id), to: id }; if (a.sub) o.sub = a.sub; }
        else o = { step: a.step, type: 'segb', xs: ROWO(id).segs.slice(0, -1).map(x => x.t), rows: [id, id] };
        a.built = [put(o)];
        if (a.mech) o.mech = a.mech;
        return;
      }
      const A = res(a.from, a.node), B = res(a.to, a.node);
      if (!A || !B) return;
      if (a.type === 'antag') {
        const pm = /^在 (.+)$/.exec(toks(a.hint)[0] || '');
        const o = { step: a.step, type: 'antag', rows: [A.row.id, B.row.id], x: pm ? G.pointOf(pm[1]) : need(null, `「${a.expr}」要寫「畫法：在 …」（畫在哪裡）`, a.node) };
        if (a.q) o.q = a.q;
        a.built = [put(o)]; return;
      }
      if (A.kind !== 'row' && A.kind !== 'seg') { fail(`因果的起點要是一列或一段：${a.from}`, a.node); return; }
      const from = A.row.id, src = A.kind === 'seg' ? partOf(A) : null;
      let to, dst = null;
      if (B.kind === 'row') to = B.row.id;
      else if (B.kind === 'seg') { to = B.row.id; dst = partOf(B); }
      else if (B.kind === 'group') { const rows = groupRows(B.g); to = rows[0]; dst = rows; }
      else if (B.kind === 'list') { to = B.rows[0].id; dst = B.rows.map(r => r.id); }
      else if (B.kind === 'ghost') { to = B.g.rows[0].id; dst = B.g.ghost.id; }
      const gs = arrowPos(a, A, B, LM);
      a.built = gs.map((p, k) => {
        const o = { step: a.step, type: p.type || a.type, a: [from, p.a], b: [to, p.b] };
        if (src) o.src = src;
        if (dst) o.dst = dst;
        if (k === 0) { if (a.lab) o.lab = a.lab; if (a.q) o.q = a.q; if (a.mech) o.mech = a.mech; }
        RC.ARROWS.push(o); return o;
      });
    });
    function partOf(R) { const s = R.row.segs[R.k]; if (s.special) return `${R.row.id}:${s.id}`; return s.id ? `${R.row.id}:${s.id}` : null; }
    function groupRows(g) {
      if (g.rows.length) return g.rows.map(r => r.id);
      const out = [];
      g.segNames.forEach(nm => { const hit = IX.SEG[nm]; if (!hit || hit.length !== 1) fail(`組「${g.name}」的「${nm}」找不到`, g.node); else if (!out.includes(hit[0].row.id)) out.push(hit[0].row.id); });
      return out;
    }

    // 旁註
    RC.NOTES = M.notes.map((n, i) => {
      const o = {};
      o.id = n.id || `n${i + 1}`;   // 旁註的代號自動編（.md 裡用列名指旁註）
      o.step = n.step;
      let box = null;
      if (n.rowsRef) {
        const rs = n.rowsRef.map(x => res(x, n.node));
        if (rs.every(Boolean)) o.rows = rs.map(x => x.row.id);
      } else if (n.row) o.row = n.row.id;
      else fail('旁註要寫在某一列底下，或在括號裡寫「列 A 到 列 B」', n.node);
      if (n.rng) {
        const seg = n.row ? n.row.segs.find(s => s.name === n.rng) : null;
        box = seg ? seg.box : range(n.rng, LM);
        if (!box || box.point != null) fail(`旁註的位置「${n.rng}」看不懂`, n.node);
      } else if (n.row) box = rowRange(n.row);
      o.seg = box ? [box[0], box[1]] : [0, 0];
      o.lab = n.lab;
      if (n.q) o.q = n.q;
      o._i = i;
      return o;
    }).sort((a, b) => a.step - b.step || a._i - b._i);
    const noteOf = new Map(M.notes.map(n => [n, null]));
    RC.NOTES.forEach(o => { noteOf.set(M.notes[o._i], o); });
    RC.NOTES.forEach(o => { delete o._i; });

    // 其他
    RC.STEPS = M.steps.map(s => { const o = { title: s.title, short: s.short, figs: s.figs }; if (s.hint) o.hint = s.hint; return o; });
    RC.TODO = M.todos;
    RC.ROW_LINES = {};
    M.rows.forEach(r => { if (r.line) RC.ROW_LINES[r.id] = r.line; });
    M.groups.forEach(g => { if (g.line) RC.ROW_LINES[g.id] = g.line; });
    RC.REGION_LINES = {};
    M.regions.forEach(r => { RC.REGION_LINES[r.id] = r.line; });
    RC.GLOSS = M.gloss;
    RC.MECH_TEXT = M.mechs;

    // 區：只看一區時亮哪些列、段、因果、旁註（照 .md 寫的；名字對不上就失敗）
    const akey = a => a.type + ':' + (a.a ? a.a[0] + '>' + a.b[0] : (a.row || a.to || (a.rows && a.rows[0])));
    const norm = s => s.replace(/\s+/g, '');
    RC.REL = {};
    M.regions.forEach((rg, i) => {
      const rows = {}, arrows = [], notes = [];
      let nerves = false;
      rg.lit.forEach(s => {
        if (s === '腦神經') { nerves = true; return; }
        const R = res(s, rg.node); if (!R) return;
        if (R.kind === 'row') rows[R.row.id] = true;
        else if (R.kind === 'seg') { const sg = R.row.segs[R.k]; (rows[R.row.id] = Array.isArray(rows[R.row.id]) ? rows[R.row.id] : []).push(sg.special ? sg.id : R.row.segs.slice(0, R.k).filter(x => !x.special).length); }
        else if (R.kind === 'ghost') rows[R.g.ghost.id] = true;
        else fail(`「亮」裡的「${s}」要是一列或一段`, rg.node);
      });
      rg.litArrows.forEach(s => {
        const a = M.arrows.find(x => norm(x.expr) === norm(s));
        if (!a || !a.built) { fail(`「亮的因果」裡的「${s}」找不到（要和「因果」那一行的寫法一樣）`, rg.node); return; }
        arrows.push(akey(a.built[0]));
      });
      rg.litNotes.forEach(s0 => {
        let hits, s = s0;
        const stepM = /\s*第 (\d+) 步$/.exec(s), onlyStep = stepM ? +stepM[1] : null;
        if (stepM) s = s.slice(0, stepM.index);
        const idm = /^〔([^〕]+)〕$/.exec(s);
        if (idm) hits = M.notes.filter(n => n.id === idm[1]);
        else if (/ 到 /.test(s)) hits = M.notes.filter(n => n.rowsRef && norm(n.rowsRef.join(' 到 ')) === norm(s));
        else {
          const R = resolve(s, IX);
          if (R && R.kind === 'row') hits = M.notes.filter(n => n.row === R.row);
          else if (R && R.kind === 'seg') { const b = R.row.segs[R.k].box; hits = M.notes.filter(n => n.row === R.row && noteOf.get(n) && near(noteOf.get(n).seg[0], b[0]) && near(noteOf.get(n).seg[1], b[1])); }
          else hits = [];
        }
        if (hits && onlyStep != null) hits = hits.filter(n => n.step === onlyStep);
        if (!hits || hits.length !== 1) { fail(`「亮的旁註」裡的「${s0}」${hits && hits.length ? '對到不只一個旁註，請在後面加「第 N 步」' : '找不到'}`, rg.node); return; }
        notes.push(noteOf.get(hits[0]).id);
      });
      RC.REL[rg.id] = { name: rg.name, res: i, rows, arrows, notes };
      if (nerves) RC.REL[rg.id].nerves = true;
    });

    if (M.steps.length) finish(RC, M, G);   // 步驟圖另外要的資料
    RC.PAL_OVERRIDE = palOverride(M.head['配色']);
    if (M.exps.length || M.normal) buildExps(M, G, RC);   // 實驗圖
    return { errors, warns, M };
  }
  // 兩行的列名：在最靠近中間的「、」後面斷行
  function splitLabel(s) {
    const cuts = [...s.matchAll(/、/g)].map(m => m.index + 1);
    if (!cuts.length) return s;
    const mid = s.length / 2, c = cuts.reduce((b, x) => Math.abs(x - mid) < Math.abs(b - mid) ? x : b);
    return [s.slice(0, c), s.slice(c)];
  }

  // ---------- 實驗 ----------
  function buildExps(M, G, RC) {
    const LM = G.LM;
    const NORMAL = (M.normal || []).map(({ names, at }, i) => {
      const b = at ? range(at, LM) : null;
      if (!b) fail(`正常的長條第 ${i + 1} 段「${names[0]}」${at ? `的地標「${at}」看不懂` : '要寫「名稱＝地標」'}`);
      const c = (G.normalC || [])[i] || 'REG';
      return [names, b ? b[0] : 0, b ? b[1] : 0, c];
    });
    if (M.normal && G.normalC && G.normalC.length !== M.normal.length) fail(`正常的長條有 ${M.normal.length} 段，「正常的長條顏色」有 ${G.normalC.length} 個`);
    RC.EXP_NORMAL = NORMAL;
    const dirs = (M.head['方向'] || '').split('；').map(z => z.trim()).filter(Boolean);
    RC.EXP_DIRS = M.normal && dirs.length === 2 ? dirs : null;
    RC.EXP_LINE = G.line || null;   // 長條上的細線（例：isthmus）
    const CC = (M.head['情況的顏色'] || '').split('；').map(z => z.split('＝').map(q => q.trim())).filter(p => p.length === 2);
    const STYLE = { 新長出: 'new', 沒有了: 'gap', 變了: 'hatch', 投影片沒說: 'unk' };   // 投影片沒說：不知道會怎樣（不畫成照常，也不畫成沒有了）
    RC.EXPS = M.exps.map(e => {
      const g = (G.exps || {})[e.id] || {};
      const o = { id: e.id, name: e.name };
      if (e.cases && !g.dish) o.mix = true;
      if (g.dish) { o.dish = true; o.scene = g.dish; }
      if (g.names) o.names = g.names;
      o.q = e.q;
      if (g.mark) o.mark = Object.assign({}, g.mark, { s: e.op });
      if (g.range) { o.range = g.range; o.rangeNote = g.rangeNote; }
      if (g.graft) o.graft = Object.assign({}, g.graft, { lab: e.op });
      if (e.results && !g.bars) {
        const listed = e.results.map((n, k) => {
          const [a, b] = kv(n.text);
          const names = b == null ? ['', ''] : variants(a);
          const parts = (b == null ? a : b).split('，'), rng = parts[0].trim(), style = parts.slice(1).map(x => STYLE[x.trim()]).find(Boolean);
          const ga = (g.after || [])[k] || {};
          let f = ga.f, t = ga.t;
          if (f == null) { const lm = range(rng.replace(/（示意）$/, ''), LM); if (!lm || lm.point != null) fail(`實驗 ${e.id} 的結果「${n.text}」位置看不懂（不是地標的要在畫法寫數字）`, n); else [f, t] = lm; }
          const seg = [names, f, t, ga.c || 'REG'];
          if (style) seg.push(style);
          return seg;
        });
        const over = (x, y) => Math.min(x[2], y[2]) - Math.max(x[1], y[1]) > 1e-9;
        o.after = [...NORMAL.filter(s => !listed.some(l => over(s, l))), ...listed].sort((x, y) => x[1] - y[1]);
      }
      if (g.bracket) o.bracket = Object.assign({}, g.bracket, { s: e.note });
      if (g.bars) {
        const sets = e.results.map((n, k) => {
          const [lab, v] = kv(n.text);
          const vals = v.split('；').map(x => /^(.+?) ([\d.]+)%$/.exec(x.trim()));
          return { lab, c: g.bars.colors[k], v: vals.map(m => +m[2]), doses: vals.map(m => m[1]) };
        });
        o.bars = { doses: sets[0].doses, max: g.bars.max, box: g.bars.box || [], sets: sets.map(({ lab, c, v }) => ({ lab, c, v })) };
      }
      if (e.cases) o.cases = e.cases.map(c => {
        if (g.dish) {   // 培養皿：擺法、形成與否都寫在 .md
          if (!c.setup) fail(`實驗 ${e.id} 的情況「${c.name}」要寫「擺法」`, c.node);
          const st = c.setup || '';
          const items = c.text.split('；').map(z => /^(.+?) (不)?形成$/.exec(z.trim())).map((m, k) => m ? { name: m[1], ok: !m[2] } : fail(`實驗 ${e.id} 的情況「${c.name}」第 ${k + 1} 項要寫「… 形成」或「… 不形成」`, c.node)).filter(Boolean);
          items.forEach(it => { if (!g.dish.marks.some(mk => mk.name === it.name)) fail(`實驗 ${e.id}：「${it.name}」要在畫法寫「${it.name} 畫成三角形（或點），顏色 …」`, e.node); });
          const x = { name: c.name, place: /分開/.test(st) ? 'apart' : 'touch', items, chain: c.chain };
          const fm = /濾膜/.exec(st); if (fm) x.filter = fm[0];
          const ab = /加(抗.+?抗體)/.exec(st); if (ab) x.ab = ab[1];
          return x;
        }
        const m = /^(.+?) 和 (.+?)，(不)?互相排斥$/.exec(c.text);   // 兩段放在一起
        if (!m) { fail(`實驗 ${e.id} 的情況「${c.text}」看不懂`, c.node); return {}; }
        const col = s => { const hit = CC.find(([k]) => s.includes(k)); if (!hit) fail(`實驗 ${e.id}：「${s}」的顏色要寫在開頭的「情況的顏色」`, c.node); return hit ? hit[1] : 'REG'; };
        return { name: c.name, a: col(m[1]), b: col(m[2]), la: m[1], lb: m[2], repel: !m[3], chain: c.chain };
      });
      if (e.chain) o.chain = e.chain;
      if ('ist' in g) o.ist = g.ist;
      if (e.todo) o.todo = e.todo;
      if (e.fig) o.fig = e.fig;
      if (e.resultHead) o.resultHead = e.resultHead;
      return o;
    });
  }

  // ---------- 開機：讀區塊 → 組 RC；失敗就在頁面上顯示錯誤框 ----------
  function boot(G) {
    let r;
    try {
      r = build(source(), G || {}, window.RC);
      (window.RC.PAL_OVERRIDE || []).forEach(([k, v]) => ['light', 'dark'].forEach(th => {
        const P = window.RC.PAL[th];
        if (!P[v]) r.errors.push(`配色：共用配色表裡沒有「${v}」`); else P[k] = P[v];
      }));
    }
    catch (e) { r = { errors: [e.message], warns: [] }; }
    DG.last = r;
    if (r.warns.length) console.warn('互動圖：\n' + r.warns.join('\n'));
    if (r.errors.length) {
      const show = () => {
        const box = document.createElement('div');
        box.style.cssText = 'margin:8px;padding:10px 12px;border:2px solid #B42318;border-radius:8px;background:#FEF3F2;color:#7A271A;font:14px/1.6 system-ui,sans-serif;white-space:pre-wrap';
        box.textContent = '這張圖的內容讀不懂（改 .md 裡的 diagram 區塊）：\n' + r.errors.join('\n');
        document.body.prepend(box);
      };
      if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
      throw new Error('互動圖：' + r.errors.join('；'));
    }
  }

  return { blocks, unfence, tree, readModel, build, boot, range, span, variants };
})();
