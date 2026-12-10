// 背腹分區（脊髓）步驟圖：四個畫面，每一步一個，一步比一步完整（前面各步畫淡、說明收起來）。說明寫在對應的線旁邊；
// 機制圖（「圖解」標籤）、名詞解釋（點色塊）、待補，點一下才出現。資料在 data.js；共用的小工具在 ../rostral-caudal/core.js。
// 做法和頭尾分區的步驟圖（rostral-caudal/main.js）一樣，這裡換成脊髓的長條（左＝背側、右＝腹側）和脊髓的「只看一區」。
// 只看一區：只亮出決定這一區的列、箭頭和說明（前面各步的說明也打開）；圖上方寫出這一區的因果。
// 只看一條路徑：點左邊的名稱，只亮出它的上游（一路追到源頭）和下游（一路追到結果）；圖上方寫出它是什麼、做什麼。
// 版面固定：每一列在四個畫面、各種「只看」裡都在同一個高度；拉桿在圖的上方，換步驟時不會移動。
// 「放大」按鈕：用整個螢幕看，整張圖放大 1.4 倍（一般欄寬時維持原大小，說明才放得下）。
(() => {
  const { el, text, tw, wrap } = RC;
  const svg = document.getElementById('fig');
  const STEPS = RC.STEPS, ROW = id => RC.ROWS.find(r => r.id === id);
  const rowName = r => Array.isArray(r.label) ? r.label.join('') : r.label;

  // ---------- 只看一區：每一區由哪些列（或列裡的哪幾段）、哪些箭頭、哪些說明決定 ----------
  // rows：true＝整列；陣列＝這一列的第幾段。腹側各區都由 notochord → floor plate 的 Shh 決定，再看四對 TF 各留下哪一個
  const SHH = { arrows: ['promote:shh>fp', 'inhibit:fp>tf1', 'promote:fp>tf1'], notes: ['shh', 'fp', 'tfs3', 'tfs4'] };
  const vent = { shh: true, fp: true };
  const REL = {
    dA: { name: 'dI1–dI3', res: 0,
      rows: { bmp: true, rp: true, cls: [0] },
      arrows: ['promote:bmp>rp', 'promote:rp>cls'], notes: ['bmp'] },
    dB: { name: 'dI4–dI6', res: 1,
      rows: { ra: true, cls: [1] },
      arrows: ['promote:ra>cls'], notes: ['ra'] },
    v0: { name: 'V0', res: 2,
      rows: { ...vent, ra: true, tf1: [0], tf2: [0], tf3: [0], tf4: [0] },
      arrows: [...SHH.arrows, 'mutual:tf1', 'boundary:tf1'], notes: [...SHH.notes, 'ra', 'raV'] },
    v1: { name: 'V1', res: 3,
      rows: { ...vent, ra: true, tf1: [1], tf2: [0], tf3: [0], tf4: [0] },
      arrows: [...SHH.arrows, 'mutual:tf1', 'mutual:tf2', 'boundary:tf1', 'boundary:tf2'], notes: [...SHH.notes, 'ra', 'raV'] },
    v2: { name: 'V2', res: 4,
      rows: { ...vent, tf2: [1], tf3: [0], tf4: [0] },
      arrows: [...SHH.arrows, 'mutual:tf2', 'mutual:tf3', 'boundary:tf2', 'boundary:tf3'], notes: SHH.notes },
    mn: { name: 'motor neuron', res: 5,
      rows: { ...vent, tf2: [1], tf3: [1], tf4: [0] },
      arrows: [...SHH.arrows, 'mutual:tf3', 'mutual:tf4', 'boundary:tf3', 'boundary:tf4'], notes: SHH.notes },
    v3: { name: 'V3', res: 6,
      rows: { ...vent, tf2: [1], tf4: [1] },
      arrows: [...SHH.arrows, 'mutual:tf4', 'boundary:tf4'], notes: SHH.notes },
  };
  const akey = a => a.type + ':' + (a.a ? a.a[0] + '>' + a.b[0] : (a.row || a.to || a.rows[0]));
  const nkey = n => n.id;
  const regionView = k => ({ rows: REL[k].rows, arrows: new Set(REL[k].arrows), notes: new Set(REL[k].notes), res: new Set([REL[k].res]) });

  // ---------- 只看一條路徑：把每條箭頭當成一條因果（dst 見 data.js），順著箭頭找下游、逆著箭頭找上游 ----------
  // 'cls:A'、'cls:B' 是 Class A、B 那一列的兩段：整列和它的一段算同一個，同一列的不同段不算同一個
  const whole = s => s.split(':')[0];
  const same = (s, t) => s === t || whole(s) === t || s === whole(t);
  const EDGES = [];
  RC.ARROWS.filter(a => a.a).forEach(a => [].concat(a.dst || a.b[0]).forEach(to => EDGES.push({ from: a.src || a.a[0], to, a })));
  // x 在這一列的第幾段（不在任何一段上就算整列）
  const segAt = (id, x) => {
    const r = ROW(id), e = 1e-9;
    const k = (r.segs || []).findIndex(s => x >= s.f - e && x <= s.t + e);
    return k >= 0 ? k : true;
  };
  const PART = {};   // 'cls:A' 等各是色條上的哪一段（和「只看一區」的寫法一樣）
  EDGES.forEach(({ from, to, a }) => {
    if (to.includes(':')) PART[to] = segAt(a.b[0], a.b[1]);
    if (from.includes(':')) PART[from] = segAt(a.a[0], a.a[1]);
  });
  const segRange = (r, k) => [r.segs[k].f, r.segs[k].t];
  const noteRows = n => {
    if (n.row) return [n.row];
    const ids = RC.ROWS.map(r => r.id);
    return ids.slice(ids.indexOf(n.rows[0]), ids.indexOf(n.rows[1]) + 1);
  };
  function pathView(id) {
    const lit = new Set();   // 走過的因果（一條箭頭可能有好幾條，例：Shh 開啟四對的 Class II；只亮走過的那幾條）
    const walk = dir => {   // 'down'：順著箭頭找下游；'up'：逆著箭頭找上游
      const seen = [id], queue = [id];
      while (queue.length) {
        const s = queue.shift();
        EDGES.forEach(e => {
          const [here, there] = dir === 'down' ? [e.from, e.to] : [e.to, e.from];
          if (!same(s, here)) return;
          lit.add(e);
          if (!seen.includes(there)) { seen.push(there); queue.push(there); }
        });
      }
      return seen;
    };
    const down = walk('down');
    walk('up');
    // 要亮的列：點的那一列整列亮；其他列只亮箭頭兩端所在的那一段
    const rows = { [id]: true };
    const mark = (row, k) => {
      if (rows[row] === true) return;
      if (k === true) rows[row] = true;
      else if (!(rows[row] || []).includes(k)) rows[row] = [...(rows[row] || []), k];
    };
    lit.forEach(({ to, a }) => {
      mark(a.a[0], segAt(a.a[0], a.a[1]));
      if (to === a.b[0] || (to.includes(':') && whole(to) === a.b[0])) mark(a.b[0], segAt(a.b[0], a.b[1]));
      else mark(whole(to), true);
    });
    const arrows = new Set([...lit].map(e => akey(e.a)));
    RC.ARROWS.filter(a => !a.a).forEach(a => {
      if (a.type === 'antag') { if (a.rows.some(r => r in rows)) arrows.add(akey(a)); return; }   // 互相拮抗：兩列之一亮就亮，不往外連
      const row = a.row || a.to;   // 互相抑制、界線：屬於那一列本身，列亮就亮
      if (row in rows) { arrows.add(akey(a)); rows[row] = true; }
    });
    const lights = (rid, f, t) => {
      const v = rows[rid];
      if (!v) return false;
      return v === true || v.some(k => { const [a, b] = segRange(ROW(rid), k); return Math.max(a, f) < Math.min(b, t); });
    };
    const notes = new Set(RC.NOTES.filter(n => noteRows(n).some(rid => lights(rid, n.seg[0], n.seg[1]))).map(nkey));
    // 第 4 步長條上的結果：下游（包括點的那一個）碰到決定這一區的列，就亮
    const inRegion = (s, spec) => {
      const v = spec[whole(s)];
      return v != null && (v === true || !s.includes(':') || v.includes(PART[s]));
    };
    const res = new Set();
    Object.values(REL).forEach(R => { if (down.some(s => inRegion(s, R.rows))) res.add(R.res); });
    return { rows, arrows, notes, res };
  }

  // ---------- 目前只看什麼 ----------
  let sel = null;    // null＝全部；{ region: 'v0' }＝只看一區；{ path: 'fp' }＝只看一條路徑
  let view = null;   // 要亮出的東西：{ rows, arrows, notes, res }；null＝全部都亮
  const DIM = 0.1;
  const relRow = id => !view || id in view.rows;
  const relSeg = (id, k) => { if (!view) return true; const v = view.rows[id]; return v === true || (Array.isArray(v) && v.includes(k)); };
  const relArrow = a => !view || view.arrows.has(akey(a));
  const relNote = n => !view || view.notes.has(nkey(n));
  function setSel(s) {
    sel = s;
    view = !s ? null : s.region ? regionView(s.region) : pathView(s.path);
    render();
  }
  let forceScale = null;   // 檢查用
  const scale = () => forceScale || ((document.fullscreenElement || document.webkitFullscreenElement) ? 1.4 : 1);
  let step = 1;
  {   // 網址參數（檢查用）：?step=3 從第 3 步開始
    const s0 = +new URLSearchParams(location.search).get('step');
    if (s0 >= 1 && s0 <= STEPS.length) step = s0;
  }

  // ---------- 版面：每一列的高度固定，不隨步驟、也不隨「只看」改變 ----------
  let VW = 1000, X0 = 170, X1 = 992, XW = 822, narrow = false;
  const X = f => X0 + f * XW;
  const STRIP_Y = 60, STRIP_H = 32, LAB_Y = STRIP_Y + STRIP_H + 16, ROW0 = LAB_Y + 38;   // 長條上方留兩行：英文、中文的名稱
  const rowH = r => r.tall ? 46 : r.small ? 30 : 38;   // tall：列名兩行，下面還有小字
  const barH = r => r.small ? 12 : 14;
  const LH = 13;
  let occ, pos, maxY, P;

  // 點一下做一件事（不是跳出說明）：名稱 → 只看這一條路徑
  const act = (node, fn, label) => {
    node.setAttribute('data-act', ''); node.setAttribute('tabindex', 0); node.setAttribute('role', 'button'); node.setAttribute('aria-label', label);
    node.addEventListener('click', e => { e.stopPropagation(); fn(); });
    node.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  };

  function render() {
    P = RC.P;
    RC.hidePop();
    svg.innerHTML = '';
    RC.resetIds();
    // 邏輯寬度＝圖實際的寬度（放大時較窄 → 整張圖放大）；一單位＝一像素，列的位置才不會因為寬度差一點就上下移動
    VW = Math.max(360, Math.round((svg.getBoundingClientRect().width || svg.parentElement.clientWidth || 1000) / scale()));
    narrow = VW < 720;
    X0 = narrow ? 140 : 170; X1 = VW - 8; XW = X1 - X0;   // 窄的時候左邊也要放得下「paraxial mesoderm 分泌」、兩行的列名和步驟圓圈
    occ = new RC.Occ();
    {   // 只看一區、一條路徑時，淡掉的東西不算佔位，說明可以壓在上面
      const r0 = occ.rect.bind(occ), s0 = occ.seg.bind(occ);
      occ.rect = (...a) => { if (!occ.skip) r0(...a); };
      occ.seg = (...a) => { if (!occ.skip) s0(...a); };
    }
    el('title', {}, svg).textContent = `第 ${step} 步：${STEPS[step - 1].title}`;
    const defs = el('defs', {}, svg);
    const mk = (id, color) => {
      const m = el('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0,1 L9,5 L0,9 z', fill: color }, m);
    };
    mk('mP', P.PROM); mk('mU', P.UNK);

    // 看得到的列：這一步和前面各步（越往後越完整）；前面各步的列畫淡一點
    const sc = { rows: RC.ROWS.filter(r => r.step <= step).map(r => r.id) };
    pos = {};
    let y = ROW0, prev = 0;
    const seps = [], firsts = {};
    sc.rows.forEach(id => {
      const r = ROW(id), cur = r.step === step;
      if (prev && r.step !== prev) { y += 12; seps.push(y - 7); }
      if (!(r.step in firsts)) firsts[r.step] = id;
      pos[id] = { top: y, h: rowH(r), cy: y + rowH(r) / 2, bh: barH(r), r, cur };
      y += rowH(r); prev = r.step;
    });
    maxY = y;
    seps.forEach(sy => { el('line', { x1: 4, x2: X1, y1: sy, y2: sy, stroke: 'var(--line)', 'stroke-dasharray': '2 4' }, svg); occ.seg(4, sy, X1, sy); });
    // 步驟編號：每一步的第一列左邊
    Object.entries(firsts).forEach(([k, id]) => {
      const g = el('g', { opacity: +k === step ? 1 : 0.5 }, svg), by = pos[id].cy;
      el('circle', { cx: 13, cy: by, r: 9, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 1.4 }, g);
      text(g, 13, by + 4, k, { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: 'var(--accent)' });
      occ.rect(3, by - 10, 20, 20, 0);
    });

    drawStrip();
    drawUnderStrip();
    drawRows(sc, defs);
    // 放說明的順序：跨好幾列的說明（位置固定）→ 箭頭旁的說明 → 其他說明
    const notes = noteJobs(), jobs = [...notes.filter(j => j.item.rows), ...drawArrows(), ...notes.filter(j => !j.item.rows)];
    jobs.forEach(place);
    if (step === 4) drawResultLegend();
    svg.setAttribute('viewBox', `0 0 ${VW} ${Math.ceil(maxY + 10)}`);
    updateHead();
    RC.fitFrame();
  }

  // ---------- 長條：脊髓的橫切面拉直，左＝背側、右＝腹側 ----------
  function drawStrip() {
    const g = el('g', {}, svg);
    el('rect', { x: X0, y: STRIP_Y, width: XW, height: STRIP_H, rx: 10, fill: P.REG, stroke: P.REGLINE }, g);
    if (step < 4) RC.DOMAINS.slice(1).forEach(([, f]) =>   // 第 4 步由各區的色塊分界
      el('line', { x1: X(f), x2: X(f), y1: STRIP_Y + 3, y2: STRIP_Y + STRIP_H - 3, stroke: P.REGLINE }, g));
    if (step >= 2) {   // roof plate、floor plate：第 2 步才形成（色塊之後每一步都留著）
      [[0, RC.RP, P.BMP, RC.RP_POP], [RC.FP, 1, P.SHH, RC.FP_POP]].forEach(([f, t, c, pop]) => {
        const cg = el('g', {}, g);
        el('rect', { x: X(f) + 1, y: STRIP_Y + 1, width: Math.max(4, X(t) - X(f) - 2), height: STRIP_H - 2, rx: 4, fill: c, opacity: 0.35 }, cg);
        RC.clickable(cg, pop);
      });
    }
    // sulcus limitans：alar plate 和 basal plate 的交界，畫粗一點
    el('line', { x1: X(RC.SL), x2: X(RC.SL), y1: STRIP_Y, y2: STRIP_Y + STRIP_H, stroke: 'var(--ink-3)', 'stroke-width': 2 }, g);
    // 兩半的名稱：上面英文、下面中文；再下面一行是各 progenitor domain
    RC.HALVES.forEach(([en, zh, f, t, pop]) => {
      const hg = el('g', {}, g), cx = (X(f) + X(t)) / 2;
      text(hg, cx, STRIP_Y - 34, en, { 'text-anchor': 'middle', 'font-size': 10.5, fill: 'var(--ink-3)' });
      text(hg, cx, STRIP_Y - 17, zh, { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'var(--ink)' });
      RC.clickable(hg, pop);
    });
    const dg = el('g', {}, g);   // pd1–pd6、p0–p3：點一下看 progenitor domain 的解釋
    RC.DOMAINS.forEach(([opts, f, t]) => {
      const s = RC.pick(opts, X(t) - X(f) - 2, 10.5);
      if (s) text(dg, (X(f) + X(t)) / 2, STRIP_Y - 5, s, { 'text-anchor': 'middle', 'font-size': 10.5, fill: 'var(--ink-2)' });
    });
    RC.clickable(dg, RC.DOMAIN_POP);
    if (step === 4) drawResult(g);
    occ.rect(X0, STRIP_Y - 46, XW, STRIP_H + 46, 0);
  }

  // 第 4 步：長條上寫長成什麼；點一下看細節
  function drawResult(g) {
    RC.RESULT.forEach(([names, f, t, c, pop], i) => {
      const room = X(t) - X(f) - 6, cx = (X(f) + X(t)) / 2, s = RC.pick(names, room, 12);
      const b = el('g', view && !view.res.has(i) ? { opacity: 0.3 } : {}, g);
      el('rect', { x: X(f) + 1, y: STRIP_Y + 1, width: X(t) - X(f) - 2, height: STRIP_H - 2, rx: 8, fill: P.REG }, b);
      el('rect', { x: X(f) + 1, y: STRIP_Y + 1, width: X(t) - X(f) - 2, height: STRIP_H - 2, rx: 8, fill: P[c], 'fill-opacity': 0.3, stroke: P[c] }, b);
      text(b, cx, STRIP_Y + STRIP_H / 2 + 4.5, s, { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'var(--ink)' });
      RC.clickable(b, pop);
    });
  }

  // 長條下面一行：方向、sulcus limitans（放不下時，方向改寫短一點）
  function drawUnderStrip() {
    const g = el('g', {}, svg), fs = 12, slW = tw('sulcus limitans', fs);
    const put = (x, s, anchor) => {
      const t = text(g, x, LAB_Y, s, { 'font-size': fs, 'text-anchor': anchor });
      const w = tw(s, fs), x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
      occ.rect(x0, LAB_Y - 11, w, 14);
      return t;
    };
    const slL = X(RC.SL) - slW / 2 - 8, slR = X(RC.SL) + slW / 2 + 8;
    put(X0, RC.pick(['← 背（dorsal）', '← 背'], slL - X0, fs), 'start');
    put(X1, RC.pick(['腹（ventral）→', '腹 →'], X1 - slR, fs), 'end');
    RC.clickable(put(X(RC.SL), 'sulcus limitans', 'middle'), RC.SL_POP);
  }

  // ---------- 各列 ----------
  function drawRows(sc, defs) {
    sc.rows.forEach(id => {
      const r = ROW(id), p = pos[id];
      // 機制小圖只在這一步有對應的箭頭時才連上
      const mech = r.mech && RC.ARROWS.some(a => a.step === step && a.mech === r.mech) ? r.mech : null;
      const on = !!(sel && sel.path === id);   // 正在看這一條路徑：整列底下畫淡色的底
      if (on) el('rect', { x: 2, y: p.top + 1, width: X1 + 4, height: p.h - 2, rx: 6, fill: 'var(--accent)', 'fill-opacity': 0.1 }, svg);
      const g = el('g', { opacity: view ? 1 : (p.cur ? 1 : 0.45) }, svg), rr = relRow(id);
      const y = p.cy, bh = p.bh, yb = y - bh / 2;
      // 左邊的列名：點一下只看這一列的上下游，圖上方寫出它是什麼（有機制圖的，前面加「圖解」標籤）
      const fs = narrow ? 12 : 13, lg = el('g', rr ? {} : { opacity: DIM }, g);
      const lines = Array.isArray(r.label) ? r.label : [r.label], n = lines.length;
      const baseY = r.gloss ? y - 2 - (n - 1) * 7 : y + 4.5 - (n - 1) * 7;   // 列名有幾行、下面有沒有小字：整塊置中
      // 列名太長、左邊放不下「圖解」時，「圖解」改放在下一行小字的前面
      const pillX = X0 - 10 - Math.max(...lines.map(s => tw(s, fs))) - 6 - pillW();
      const pillLow = r.mech && r.gloss && pillX < 2, glossY = baseY + (n - 1) * 14 + (pillLow ? 15 : 13);
      const t = text(lg, X0 - 10, baseY, '', { 'text-anchor': 'end', 'font-size': fs, fill: 'var(--ink)' });
      if (r.pair) {
        const [a, b] = r.label.split('｜');
        [[a, P[r.pair[0]]], ['｜', null], [b, P[r.pair[1]]]].forEach(([s, c]) => {
          const ts = el('tspan', c ? { fill: c, 'font-weight': 700 } : { fill: 'var(--ink-3)' }, t); ts.textContent = s; });
      } else lines.forEach((s, k) => { const ts = el('tspan', { x: X0 - 10, dy: k ? 14 : 0 }, t); ts.textContent = s; });
      if (r.gloss) text(lg, X0 - 10, glossY, r.gloss, { 'text-anchor': 'end', 'font-size': 10, fill: 'var(--ink-3)' });
      if (mech) {   // 「圖解」標籤不跟著淡色的列變淡，才看得出來可以點
        const pg = el('g', rr ? {} : { opacity: DIM }, svg);
        if (pillLow) mechPill(pg, Math.max(2, X0 - 10 - tw(r.gloss, 10) - 6 - pillW()), glossY - 3.8);
        else mechPill(pg, Math.max(2, pillX), baseY - 4);
        RC.clickable(pg, { text: r.pop, mech });
      }
      act(lg, () => setSel(on ? null : { path: id }), on ? '回到完整的圖' : `看 ${rowName(r)} 是什麼，只亮出它的上游和下游`);
      // 色條：點一下看這一列的說明（這一段另有說明的，接在後面）
      const popOf = s => [r.pop, s && s.pop].filter(Boolean).join('\n');
      // 第 4 步：畫到下面幾列的界線會穿過這一列；色條裡的字避開這些線
      const cross = step === 4 ? RC.ARROWS.filter(a => a.type === 'boundary' && sc.rows.indexOf(a.to) > sc.rows.indexOf(id)).map(a => X(a.x)) : [];
      (r.segs || []).forEach((s, k) => {
        const c = P[s.c || r.c], sg = el('g', relSeg(id, k) ? {} : { opacity: DIM }, g), w = Math.max(3, X(s.t) - X(s.f));
        if (s.prof === 'ghost') {
          el('rect', { x: X(s.f), y: yb, width: w, height: bh, rx: 4, fill: 'none', stroke: c, 'stroke-dasharray': '4 3', 'stroke-opacity': 0.8, 'pointer-events': 'all' }, sg);   // 虛線框整塊都能點
          text(sg, X(s.f) + w / 2, y + 4, s.txt, { 'font-size': 10.5, 'text-anchor': 'middle', fill: c });
        } else {
          el('rect', { x: X(s.f), y: yb, width: w, height: bh, rx: 4, fill: RC.gradient(defs, c, RC.profileStops(s)) }, sg);
          // 色條裡的字：tx 是字的中心（預設置中）；放不下、或會被界線穿過時，改放在界線之間最寬的空檔；都不行就不寫（列名已經寫了）
          if (s.txt) {
            const half = tw(s.txt, 10.5) / 2, a0 = X(s.f), a1 = X(s.f) + w, cuts = cross.filter(x => x > a0 + 1 && x < a1 - 1);
            const ok = cx => cx - half >= a0 + 2 && cx + half <= a1 - 2 && !cuts.some(x => Math.abs(x - cx) < half + 3);
            const pts = [a0, ...cuts.sort((u, v) => u - v), a1], gaps = pts.slice(1).map((b, i) => [pts[i], b]).sort((u, v) => (v[1] - v[0]) - (u[1] - u[0]));
            const pref = s.tx != null ? X(s.tx) : (a0 + a1) / 2, tcx = ok(pref) ? pref : gaps.map(([u, v]) => (u + v) / 2).find(ok);
            if (tcx != null) text(sg, tcx, y + 3.8, s.txt, { 'font-size': 10.5, 'text-anchor': 'middle', 'font-weight': 700, fill: RC.inkOn(c) });
          }
        }
        if (popOf(s)) RC.clickable(sg, popOf(s));
        if (relSeg(id, k)) occ.rect(X(s.f), yb, w, bh);
      });
      if (r.q) { const last = r.segs[r.segs.length - 1]; qmark(rr ? g : el('g', { opacity: DIM }, g), X(last.t) + 11, y, r.q); }
    });
  }

  // ---------- 箭頭：先畫線，說明交給 place() 找空位 ----------
  const arrowCands = (x1, y1, x2, y2) => {
    const out = [];
    [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9, 0.04].forEach(t => {
      const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      out.push({ x: x + 7, y, anchor: 'start' }, { x: x - 7, y, anchor: 'end' });
    });
    return out;
  };
  function drawArrows() {
    const jobs = [];
    const col = { promote: P.PROM, inhibit: P.INHIB, unknown: P.UNK, up: P.PROM, mutual: P.INHIB, antag: P.INHIB, boundary: 'var(--accent)' };
    let mutualLab = false;   // 四對的「互相抑制」只寫一次（寫在第一個看得到說明的那一對）
    RC.ARROWS.filter(a => a.step <= step).forEach(a => {
      const old = a.step < step, lit = relArrow(a), dim = !!view && !lit;   // 前面各步的箭頭：保留線，說明文字收起來（只看一區、一條路徑時，相關的都寫說明）
      const g = el('g', dim ? { opacity: DIM } : (!view && old ? { opacity: 0.45 } : {}), svg), c = col[a.type] || P.UNK;
      const says = view ? lit : !old;
      const push = job => { if (says) jobs.push(job); };
      occ.skip = dim;
      if (a.type === 'promote' || a.type === 'inhibit' || a.type === 'unknown') {
        const i = pos[a.a[0]], j = pos[a.b[0]];
        const x1 = X(a.a[1]), x2 = X(a.b[1]), y1 = i.cy + i.bh / 2 + 2, y2 = j.cy - j.bh / 2 - (a.type === 'inhibit' ? 2 : 3);
        const line = el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': 1.8 }, g);
        if (a.type === 'promote') line.setAttribute('marker-end', 'url(#mP)');
        if (a.type === 'unknown') { line.setAttribute('stroke-dasharray', '5 4'); line.setAttribute('marker-end', 'url(#mU)'); }
        if (a.type === 'inhibit') el('line', { x1: x2 - 7, x2: x2 + 7, y1: y2, y2, stroke: c, 'stroke-width': 2.4 }, g);
        occ.seg(x1, y1, x2, y2);
        if (a.mech && says) { el('line', { x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 12 }, g); RC.clickable(g, { mech: a.mech }); }
        if (a.lab) push({ item: a, lab: a.lab, color: c, q: a.q, mech: a.mech, cands: arrowCands(x1, y1, x2, y2), lead: [(x1 + x2) / 2, (y1 + y2) / 2] });
      } else if (a.type === 'mutual') {   // 一對 TF 的交界：短直線
        const p = pos[a.row], x = X(a.x), t = p.cy - p.bh / 2 - 3, b = p.cy + p.bh / 2 + 3;
        el('line', { x1: x, x2: x, y1: t, y2: b, stroke: c, 'stroke-width': 2.2 }, g);
        occ.seg(x, t, x, b);
        if (says && !mutualLab) {
          mutualLab = true;
          jobs.push({ item: a, lab: a.lab || '互相抑制', color: c, cands: [
            { x, y: b + 1, anchor: 'middle', v: 'top' }, { x: x + 6, y: b + 1, anchor: 'start', v: 'top' },
            { x: x - 6, y: b + 1, anchor: 'end', v: 'top' }, { x, y: t - 1, anchor: 'middle', v: 'bottom' } ] });
        }
      } else if (a.type === 'antag') {   // 兩列互相拮抗：兩端都是抑制的短直線
        const pa = pos[a.rows[0]], pb = pos[a.rows[1]], x = X(a.x), y1 = pa.cy + pa.bh / 2 + 3, y2 = pb.cy - pb.bh / 2 - 3;
        el('line', { x1: x, x2: x, y1, y2, stroke: c, 'stroke-width': 1.8 }, g);
        [y1, y2].forEach(yy => el('line', { x1: x - 6, x2: x + 6, y1: yy, y2: yy, stroke: c, 'stroke-width': 2.4 }, g));
        occ.seg(x, y1, x, y2); occ.rect(x - 7, y1 - 2, 14, 4, 0); occ.rect(x - 7, y2 - 2, 14, 4, 0);
        push({ item: a, lab: a.lab, color: c, q: a.q, cands: arrowCands(x, y1, x, y2), lead: [x, (y1 + y2) / 2] });
      } else if (a.type === 'boundary') {   // 界線：從長條下面往下畫到那一對 TF
        // 經過上面幾列的那一段畫淡、畫細（只是對齊用的線，說明可以壓在上面）；進到四對 TF 的範圍才畫實
        const p = pos[a.to], x = X(a.x), y0 = LAB_Y + 8, ym = pos.tf1.top, yb = p.cy + p.bh / 2 + 2;
        el('line', { x1: x, x2: x, y1: y0, y2: ym, stroke: c, 'stroke-width': 1.2, 'stroke-opacity': 0.4 }, g);
        el('line', { x1: x, x2: x, y1: ym, y2: yb, stroke: c, 'stroke-width': 2 }, g);
        occ.bseg(x, y0, x, ym); occ.seg(x, ym, x, yb);   // 說明找不到別的空位時，可以壓在淡的那一段上（見 place）
      }
      occ.skip = false;
    });
    return jobs;
  }

  // 寫在色條旁邊的說明
  function noteJobs() {
    return RC.NOTES.filter(n => view ? (n.step <= step && relNote(n)) : n.step === step).map(n => {
      const [f, t] = n.seg;
      if (n.rows) {   // 跨好幾列：寫在這幾列左邊的空白處
        const a = pos[n.rows[0]], b = pos[n.rows[1]], bot = b.top + b.h, mid = (a.top + bot) / 2;
        return { item: n, lab: n.lab, color: 'var(--ink-2)', q: n.q, lead: [X(f), mid], cands: [
          { x: X(f) - 10, y: mid, anchor: 'end', maxW: X(f) - X0 - 14 },
          { x: X(t) + 8, y: mid, anchor: 'start' },
          { x: X(f), y: bot + 3, anchor: 'start', v: 'top' } ] };
      }
      const p = pos[n.row], yt = p.cy - p.bh / 2, yb = p.cy + p.bh / 2;
      return { item: n, lab: n.lab, color: 'var(--ink-2)', q: n.q, lead: [(X(f) + X(t)) / 2, p.cy], cands: [   // lead：放不下時，用細虛線連到較遠的空位
        { x: X(t) + 6, y: p.cy, anchor: 'start' }, { x: X(f), y: yt - 3, anchor: 'start', v: 'bottom' },
        { x: X(f) - 6, y: p.cy, anchor: 'end' }, { x: X(f), y: yb + 3, anchor: 'start', v: 'top' },
        { x: X(t), y: yt - 3, anchor: 'end', v: 'bottom' }, { x: X(t), y: yb + 3, anchor: 'end', v: 'top' },
        // 旁邊都被佔了：沿著同一列往外移一點（同一列，看得出是這條色條的說明），再不行才用細虛線
        { x: X(f) - 30, y: p.cy, anchor: 'end' }, { x: X(t) + 30, y: p.cy, anchor: 'start' },
        { x: X(f) - 60, y: p.cy, anchor: 'end' }, { x: X(t) + 60, y: p.cy, anchor: 'start' } ] };
    });
  }

  // 找一個不和其他東西重疊的位置放說明；放不下時換行、換位置，最後才用細虛線連到較遠的空位
  function place(job) {
    const fs = narrow ? 10.5 : 11, pref = narrow ? 150 : 230, iw = job.mech ? pillW() + 8 : job.q ? 18 : 0;
    const geom = (c, lines) => {
      const w = Math.max(...lines.map(l => tw(l, fs)), tw(lines[lines.length - 1], fs) + iw), h = lines.length * LH;
      return { x: c.anchor === 'end' ? c.x - w : c.anchor === 'middle' ? c.x - w / 2 : c.x,
               y: c.v === 'top' ? c.y : c.v === 'bottom' ? c.y - h : c.y - h / 2, w, h };
    };
    const fits = (r, strict = true) => !(r.x < X0 - 2 || r.x + r.w > X1 + 2 || r.y < LAB_Y + 6 || occ.hits(r, strict));
    let chosen = null;
    // 每個位置先用正常寬度換行，放不下再換成較窄、較多行的寫法
    for (const strict of [true, false]) for (const c of job.cands) {   // 第二輪：允許壓在界線上，說明才能留在箭頭旁
      if (chosen) break;
      const room = c.anchor === 'end' ? c.x - X0 : c.anchor === 'middle' ? 2 * Math.min(c.x - X0, X1 - c.x) : X1 - c.x;
      const maxW = Math.min(c.maxW ?? pref, room);   // 「圖解」、? 接在最後一行後面；放不放得下，由 geom 量最後一行加上標籤的寬度
      for (const k of [1, 0.75, 0.55]) {
        if (maxW * k < 44) break;
        const lines = wrap(job.lab, fs, maxW * k);
        if (lines.length > 4) break;
        const r = geom(c, lines);
        if (fits(r, strict)) { chosen = { r, lines }; break; }
      }
    }
    if (!chosen && job.lead) {
      const [ax, ay] = job.lead, spots = [];
      for (let dy = 0; dy <= 72; dy += 6) for (const sy of dy ? [1, -1] : [1])
        for (let dx = 24; dx <= 300; dx += 12) spots.push({ x: ax + dx, y: ay + sy * dy, anchor: 'start', d: dx + dy * 1.5 }, { x: ax - dx, y: ay + sy * dy, anchor: 'end', d: dx + dy * 1.5 });
      spots.sort((u, v) => u.d - v.d);
      for (const c of spots) {
        const room = c.anchor === 'end' ? c.x - X0 : X1 - c.x, maxW = Math.min(pref, room);
        if (maxW < 36) continue;
        const lines = wrap(job.lab, fs, maxW), r = geom(c, lines);
        if (!fits(r)) continue;
        const lx = c.anchor === 'start' ? r.x - 2 : r.x + r.w + 2, ly = r.y + r.h / 2;
        let crossed = false;   // 細線本身不要穿過色條或別的字（起點附近 10px 不算）
        for (let k = 1; k < 16 && !crossed; k++) {
          const x = ax + (lx - ax) * k / 16, yy = ay + (ly - ay) * k / 16;
          if (Math.hypot(x - ax, yy - ay) < 10) continue;
          crossed = occ.rects.some(o => x > o.x && x < o.x + o.w && yy > o.y && yy < o.y + o.h);
        }
        if (!crossed) { chosen = { r, lines, lead: [ax, ay, lx, ly] }; break; }
      }
    }
    if (!chosen && view && job.item.step < step) {   // 只看一區、一條路徑時，前面各步的說明放不下就不寫（色條看得出來），不要擠出圖外
      (RC._skipped = RC._skipped || []).push(`${step}：${job.lab}`);
      return;
    }
    if (!chosen) {   // 找不到空位：用第一個位置
      const lines = wrap(job.lab, fs, pref);
      chosen = { r: geom(job.cands[0], lines), lines };
      (RC._fails = RC._fails || []).push(`${step}：${job.lab}`);   // 檢查用
    }
    const { r, lines } = chosen, g = el('g', {}, svg);
    if (chosen.lead) {
      const [ax, ay, lx, ly] = chosen.lead;
      el('line', { x1: ax, y1: ay, x2: lx, y2: ly, stroke: job.color, 'stroke-width': 1, 'stroke-dasharray': '2 2', opacity: 0.7 }, g);
      occ.seg(ax, ay, lx, ly);
    }
    lines.forEach((ln, k) => text(g, r.x, r.y + fs * 0.92 + k * LH, ln, { 'font-size': fs, fill: job.color, 'font-weight': job.bold ? 700 : 400,
      stroke: 'var(--bg)', 'stroke-width': 3, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }));   // 外框：壓在界線上時，線看起來從字後面經過
    const ex = r.x + tw(lines[lines.length - 1], fs), iy = r.y + (lines.length - 1) * LH + fs * 0.92 - 4;
    if (job.q) qmark(g, ex + 10, iy, job.q);
    if (job.mech) { mechPill(g, ex + 6, iy); RC.clickable(g, { mech: job.mech }); }
    occ.rect(r.x, r.y, r.w, r.h);
    maxY = Math.max(maxY, r.y + r.h);
  }

  // 待補的 ?：點一下看說明
  function qmark(parent, x, y, id) {
    const g = el('g', { class: 'q' }, parent);
    el('circle', { cx: x, cy: y, r: 7, fill: 'var(--card)', stroke: P.UNK, 'stroke-width': 1.4 }, g);
    text(g, x, y + 4, '?', { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: P.UNK });
    RC.clickable(g, '待補 by claude：' + RC.TODO[id]);
    occ.rect(x - 8, y - 8, 16, 16, 0);
  }
  // 機制圖的連結：「圖解」小標籤（點說明文字或標籤都會打開）；x 是左緣，y 是垂直中心
  const PILL = '圖解', pillW = () => tw(PILL, 10.5) + 12;
  function mechPill(parent, x, y) {
    const g = el('g', {}, parent), w = pillW();
    el('rect', { x, y: y - 8, width: w, height: 16, rx: 8, fill: 'var(--bg)' }, g);   // 先墊一層背景色：壓在線上時，線看起來從標籤後面經過
    el('rect', { x, y: y - 8, width: w, height: 16, rx: 8, fill: 'var(--accent)', 'fill-opacity': 0.14, stroke: 'var(--accent)', 'stroke-width': 1.2 }, g);
    text(g, x + w / 2, y + 3.8, PILL, { 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: 'var(--accent)' });
    occ.rect(x - 1, y - 9, w + 2, 18, 0);
  }

  // 第 4 步：dI、V 是什麼
  function drawResultLegend() {
    const fs = narrow ? 10.5 : 11, lines = wrap(RC.RESULT_LEGEND, fs, XW), g = el('g', {}, svg);
    lines.forEach((ln, k) => text(g, X0, maxY + 18 + k * LH, ln, { 'font-size': fs, fill: 'var(--ink-2)', 'font-weight': 700 }));
    maxY += 10 + lines.length * LH;
  }

  // ---------- 標題、提示、課本的圖、控制項 ----------
  // 標題和提示：每一種都先放進同一格疊起來，只顯示目前的那個；格子的高度取最高的那個，換步驟、換「只看」時，下面的圖才不會上下移動
  const titles = document.getElementById('titles'), hintBox = document.getElementById('hint'), HINTS = new Map();
  STEPS.forEach((st, k) => {
    const d = document.createElement('div'), no = document.createElement('span'), tt = document.createElement('span');
    no.className = 'step-no'; no.textContent = `第 ${k + 1} 步／共 ${STEPS.length} 步`;
    tt.className = 'step-title'; tt.textContent = st.title;
    d.append(no, tt); titles.appendChild(d);
  });
  const addHint = (key, s) => { const d = document.createElement('div'); d.textContent = s; hintBox.appendChild(d); HINTS.set(key, d); };
  addHint('default', '點左邊的名稱：上方寫出它是什麼，圖只亮出它的上游和下游');
  STEPS.forEach((st, k) => { if (st.hint) addHint('step' + (k + 1), st.hint); });
  // 只看一區：寫出這一區的因果（data.js 的 REGION_LINES），讀完能說出這一區是怎麼來的
  Object.entries(REL).forEach(([k, v]) => {
    const d = document.createElement('div'), b = document.createElement('b');
    b.textContent = v.name + '：'; d.append(b, RC.REGION_LINES[k] || '');
    hintBox.appendChild(d); HINTS.set('region:' + k, d);
  });
  // 只看一條路徑：寫出這一列是什麼、做什麼（data.js 的 ROW_LINES，「：」前面是名稱）；上下游看圖
  RC.ROWS.forEach(r => {
    const s = RC.ROW_LINES[r.id] || rowName(r), i = s.indexOf('：');
    const d = document.createElement('div'), b = document.createElement('b');
    b.textContent = s.slice(0, i + 1); d.append(b, s.slice(i + 1));
    hintBox.appendChild(d); HINTS.set('path:' + r.id, d);
  });

  const figBtn = document.getElementById('figBtn'), figBox = document.getElementById('figBox');
  function updateHead() {
    const st = STEPS[step - 1];
    [...titles.children].forEach((d, k) => d.classList.toggle('on', k + 1 === step));
    const hk = sel ? (sel.region ? 'region:' + sel.region : 'path:' + sel.path) : (st.hint ? 'step' + step : 'default');
    HINTS.forEach((d, k) => d.classList.toggle('on', k === hk));
    document.querySelectorAll('#regions button').forEach(b => b.classList.toggle('on', sel ? !!sel.region && sel.region === b.dataset.k : !b.dataset.k));
    document.getElementById('slider').value = step;
    document.querySelectorAll('#ticks button').forEach((b, k) => b.classList.toggle('on', k + 1 === step));
    figBtn.textContent = `課本的圖（${st.figs.length}）`;
  }
  function showFigs() {
    const st = STEPS[step - 1];
    figBox.innerHTML = '';
    const bar = document.createElement('div'); bar.className = 'fig-bar';
    const b = document.createElement('b'); b.textContent = `課本的圖（第 ${step} 步；點圖放大）`;
    const close = document.createElement('button'); close.type = 'button'; close.className = 'btn'; close.textContent = '關閉';
    close.addEventListener('click', () => { figBox.hidden = true; RC.fitFrame(); });
    bar.append(b, close); figBox.appendChild(bar);
    const grid = document.createElement('div'); grid.className = 'figs';
    st.figs.forEach(f => {
      const fig = document.createElement('figure'), img = document.createElement('img'), fc = document.createElement('figcaption');
      img.src = f.src; img.alt = f.cap; img.loading = 'lazy';
      img.addEventListener('click', () => { fig.classList.toggle('big'); RC.fitFrame(); });
      img.addEventListener('load', RC.fitFrame);
      fc.textContent = f.cap; fig.append(img, fc); grid.appendChild(fig);
    });
    figBox.appendChild(grid); figBox.hidden = false; RC.fitFrame();
  }
  figBtn.addEventListener('click', () => { if (!figBox.hidden) { figBox.hidden = true; RC.fitFrame(); } else showFigs(); });

  function go(n) {
    const m = Math.max(1, Math.min(STEPS.length, n));
    if (m === step) return;
    step = m; render();
    if (!figBox.hidden) showFigs();
  }
  const ticks = document.getElementById('ticks');
  STEPS.forEach((s, k) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = `${k + 1} ${s.short}`;
    b.addEventListener('click', () => go(k + 1));
    ticks.appendChild(b);
  });
  const slider = document.getElementById('slider');
  slider.max = STEPS.length;
  slider.addEventListener('input', e => go(+e.target.value));
  document.getElementById('prev').addEventListener('click', () => go(step - 1));
  document.getElementById('next').addEventListener('click', () => go(step + 1));

  const regions = document.getElementById('regions');
  { const lab = document.createElement('span'); lab.textContent = '只看一區：'; regions.appendChild(lab); }
  [[null, '全部'], ...Object.entries(REL).map(([k, v]) => [k, v.name])].forEach(([k, name]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = name; if (k) b.dataset.k = k;
    b.addEventListener('click', () => setSel(k ? { region: k } : null));
    regions.appendChild(b);
  });
  const wrapEl = document.querySelector('.wrap'), popBox = document.querySelector('.pop');
  if (popBox) wrapEl.appendChild(popBox);
  const fsBtn = document.getElementById('fsBtn');
  if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) fsBtn.hidden = true;
  fsBtn.addEventListener('click', () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const r = (wrapEl.requestFullscreen || wrapEl.webkitRequestFullscreen).call(wrapEl); if (r && r.catch) r.catch(() => {}); }
  });
  const onFs = () => { fsBtn.textContent = (document.fullscreenElement || document.webkitFullscreenElement) ? '縮小' : '放大'; render(); };
  document.addEventListener('fullscreenchange', onFs);
  document.addEventListener('webkitfullscreenchange', onFs);

  RC.onTheme.push(render);
  RC.onResize.push(render);
  RC._main = { go, get step() { return step; }, focus(k) { setSel(k ? { region: k } : null); }, path(id) { setSel(id ? { path: id } : null); },
    get view() { return view; }, setScale(s) { forceScale = s; render(); } };
  RC.start();
})();
