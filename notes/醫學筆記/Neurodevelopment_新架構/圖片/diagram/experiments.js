// 實驗圖（所有圖共用）：每個實驗先猜 → 按「看結果」直接顯示結果（正常和實驗後並排，推理寫在圖裡）。
// 內容全部在模組 .md 的 diagram 區塊（parse.js 讀進 RC.EXPS、RC.EXP_NORMAL）：問題、操作、結果、推理、待補，加上畫法（標記的位置、顏色）。
// 畫面有幾種：長條（正常 vs 實驗後）、移植（上下兩條長條）、兩群細胞放在一起、長條圖、培養皿；用哪一種看 .md 寫了什麼。
(() => {
  const { el, text, pick, wrap } = RC;
  const NORMAL = RC.EXP_NORMAL, LINE = RC.EXP_LINE;   // LINE：正常的長條上的細線（例：isthmus）；null＝沒有
  const svg = document.getElementById('exp');
  let cur = RC.EXPS[0].id, caseIdx = 0, revealed = false;
  {   // 網址參數（檢查用）：?exp=krox-ko&case=1&show
    const qs = new URLSearchParams(location.search);
    if (RC.EXPS.some(x => x.id === qs.get('exp'))) cur = qs.get('exp');
    caseIdx = +qs.get('case') || 0; revealed = qs.has('show');
  }
  let VW = 800, X0 = 96, X1 = 792, XW = 696, R0 = 0, R1 = 1;   // R0–R1：這個實驗畫出的範圍（預設整條）
  const X = f => X0 + (f - R0) / (R1 - R0) * XW;
  const SH = 28;
  const lineAt = e => revealed && 'ist' in e ? e.ist : (LINE ? LINE.x : null);

  // 一條長條：segs 同 NORMAL；ist：細線的位置（null＝不畫）
  function strip(parent, y, segs, ist, P, defs) {
    const g = el('g', {}, parent);
    el('rect', { x: X0, y, width: XW, height: SH, rx: 9, fill: P.REG, stroke: P.REGLINE }, g);
    segs.forEach(([opts, f, t, c, style]) => {
      if (t <= R0 || f >= R1) return;   // 範圍外的不畫
      f = Math.max(f, R0); t = Math.min(t, R1);
      const col = P[c] || P.REG, a = { x: X(f) + 1, y: y + 1, width: Math.max(2, X(t) - X(f) - 2), height: SH - 2, rx: 7 };
      if (style === 'gap') el('rect', Object.assign({ fill: 'none', stroke: P.UNK, 'stroke-dasharray': '4 3' }, a), g);
      else if (style === 'unk') el('rect', Object.assign({ fill: P.UNK, 'fill-opacity': 0.12, stroke: P.UNK, 'stroke-dasharray': '1.5 2.5' }, a), g);   // 投影片沒說：灰色點線框
      else {
        el('rect', Object.assign({ fill: col, 'fill-opacity': style === 'new' ? 0.55 : 0.3, stroke: col }, a), g);
        if (style === 'hatch' || style === 'new') {   // 新長出、變了：加斜線
          const id = 'h' + Math.random().toString(36).slice(2, 8);
          const pt = el('pattern', { id, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
          el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: col, 'stroke-width': 2, 'stroke-opacity': 0.5 }, pt);
          el('rect', Object.assign({ fill: `url(#${id})` }, a), g);
        }
      }
      const s = pick(opts, X(t) - X(f) - 4, 11.5);
      if (s) text(g, (X(f) + X(t)) / 2, y + SH / 2 + 4, s, { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: 'var(--ink)' });
    });
    if (ist !== null && ist !== undefined && ist > R0 && ist < R1) el('rect', { x: X(ist) - 1.5, y, width: 3, height: SH, fill: P[LINE.c], opacity: 0.85 }, g);
    return g;
  }
  // 長條上方的小字：兩端的方向（.md 開頭的「方向」）
  function dirs(y) {
    if (!RC.EXP_DIRS) return;
    text(svg, X0, y, RC.EXP_DIRS[0], { 'font-size': 11, fill: 'var(--ink-3)' });
    text(svg, X1, y, RC.EXP_DIRS[1], { 'font-size': 11, fill: 'var(--ink-3)', 'text-anchor': 'end' });
  }
  const rangeNote = e => { if (e.rangeNote) text(svg, X1, 12, e.rangeNote, { 'text-anchor': 'end', 'font-size': 11, fill: 'var(--ink-3)' }); };

  // 長條的實驗：上面正常、下面實驗後；中間畫實驗改了什麼
  function stripScene(e, P, defs) {
    dirs(12);
    text(svg, X0 - 10, 38, '正常', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--ink)' });
    text(svg, X0 - 10, 114, revealed ? '實驗後' : '實驗', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--accent)' });
    strip(svg, 20, NORMAL, LINE ? LINE.x : null, P, defs);
    rangeNote(e);
    strip(svg, 96, revealed ? e.after : NORMAL, lineAt(e), P, defs);
    const m = e.mark, g = el('g', {}, svg), mc = m.c ? P[m.c] : P.UNK;
    if (m.kind === 'bar') {   // 橫條：加入、變多的東西
      el('rect', { x: X(m.f), y: 80, width: X(m.t) - X(m.f), height: 9, rx: 4, fill: mc, 'fill-opacity': 0.85 }, g);
      text(g, X(m.f), 74, m.s, { 'font-size': 11.5, 'font-weight': 700, fill: mc });
    } else if (m.kind === 'bead') {   // 小珠
      el('circle', { cx: X(m.f), cy: 110, r: 7, fill: mc, stroke: 'var(--card)', 'stroke-width': 1.5 }, g);
      el('line', { x1: X(m.f), x2: X(m.f), y1: 78, y2: 101, stroke: mc, 'stroke-width': 1.4 }, g);
      text(g, X(m.f), 74, m.s, { 'font-size': 11.5, 'font-weight': 700, fill: mc, 'text-anchor': 'middle' });
    } else if (m.kind === 'round') {   // 一塊圓形的組織（例：notochord）；切掉的畫成虛線圓加 ✕
      const cx = X(m.f), cy = 84;
      el('circle', { cx, cy, r: 8, fill: m.cut ? 'none' : mc, stroke: mc, 'stroke-width': 1.6, 'stroke-dasharray': m.cut ? '3 2' : 'none' }, g);
      if (m.cut) el('path', { d: `M${cx - 6},${cy - 6} l12,12 m0,-12 l-12,12`, stroke: P.INHIB, 'stroke-width': 2.2, fill: 'none' }, g);
      else el('line', { x1: cx, x2: cx, y1: cy + 8, y2: 96, stroke: mc, 'stroke-width': 1.4 }, g);
      const right = cx > X0 + XW / 2;
      text(g, right ? cx - 14 : cx + 14, cy + 4, m.s, { 'font-size': 11.5, 'font-weight': 700, fill: mc, 'text-anchor': right ? 'end' : 'start' });
    } else if (m.kind === 'x' && !revealed) {   // ✕ 標在正常的位置；看結果後各段位置會變，所以拿掉
      const segs = NORMAL.filter(sg => m.segs.includes(sg[0][0]));
      segs.forEach(([, f, t]) => { const cx = (X(f) + X(t)) / 2; el('path', { d: `M${cx - 7},80 l14,12 m0,-12 l-14,12`, stroke: P.INHIB, 'stroke-width': 2.2, fill: 'none' }, g); });
      text(g, X(segs[0][1]), 74, m.s, { 'font-size': 11.5, 'font-weight': 700, fill: P.INHIB });
    }
    return 132;
  }

  // 移植：上面是取下組織的那一條（取下的那一塊畫虛線），下面是移植到的那一條；長條的左右就是前後，兩端的字標出方向
  function graftScene(e, P, defs) {
    const top = 20, bot = 132, gr = e.graft, [f0, f1] = gr.from, [t0, t1] = gr.to, [nTop, nBot] = e.names || ['正常', '實驗'];
    text(svg, X0 - 10, top + 18, nTop, { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--ink)' });
    text(svg, X0 - 10, bot + 18, nBot, { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--accent)' });
    rangeNote(e);
    strip(svg, top, NORMAL, LINE ? LINE.x : null, P, defs);
    strip(svg, bot, revealed ? e.after : NORMAL, LINE ? LINE.x : null, P, defs);
    // 一塊組織：左右兩端標方向
    const pc = P[gr.c] || P.UNK;
    const piece = (x0, x1, y, l, r, taken) => {
      const g = el('g', {}, svg), a = { x: x0, y: y + 3, width: x1 - x0, height: SH - 6, rx: 4 };
      el('rect', Object.assign({ fill: 'var(--card)' }, a), g);
      el('rect', Object.assign({ fill: pc, 'fill-opacity': taken ? 0.25 : 0.85, stroke: 'var(--ink)', 'stroke-width': 1.3, 'stroke-dasharray': taken ? '3 2' : 'none' }, a), g);
      const c = taken ? 'var(--ink)' : RC.inkOn(pc);
      text(g, x0 + 5, y + SH / 2 + 4, l, { 'font-size': 10.5, 'font-weight': 700, fill: c });
      text(g, x1 - 5, y + SH / 2 + 4, r, { 'text-anchor': 'end', 'font-size': 10.5, 'font-weight': 700, fill: c });
    };
    const [ea, eb] = gr.ends || ['', ''];
    piece(X(f0), X(f1), top, ea, eb, true);   // 取下的那一塊
    if (!revealed) piece(X(t0), X(t1), bot, gr.flip ? eb : ea, gr.flip ? ea : eb, false);   // 移植上去的那一塊（轉 180° 時兩端對調）
    // 取下 → 移植
    const mk = el('marker', { id: 'mG', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0,1 L9,5 L0,9 z', fill: 'var(--ink)' }, mk);
    const xs = (X(f0) + X(f1)) / 2, xd = (X(t0) + X(t1)) / 2, yh = top + SH + 14, yEnd = revealed ? bot - 16 : bot - 2;
    el('path', { d: `M${xs},${top + SH} V${yh} H${xd} V${yEnd}`, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.4, 'marker-end': 'url(#mG)' }, svg);
    text(svg, (xs + xd) / 2, yh + 18, gr.lab, { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: 'var(--ink)' });
    if (revealed && e.bracket) {   // 看結果：標出多長出來的那一段
      const b = e.bracket, xa = X(b.f), xb = X(b.t);
      el('path', { d: `M${xa},${bot - 3} L${xa},${bot - 10} L${xb},${bot - 10} L${xb},${bot - 3}`, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.3 }, svg);
      text(svg, xb + 8, bot - 6, b.s, { 'font-size': 11.5, 'font-weight': 700, fill: 'var(--ink)' });
    }
    return bot + SH + 10;
  }

  // 兩群細胞放在一起：一群實心、一群空心的點，看會不會混在一起
  function mixScene(c, P) {
    const W = Math.min(VW - 16, 520), x0 = (VW - W) / 2, y0 = 26, H = 110, N = 44;
    el('rect', { x: x0, y: y0, width: W, height: H, rx: 12, fill: 'none', stroke: P.REGLINE }, svg);
    const mid = el('line', { x1: x0 + W / 2, x2: x0 + W / 2, y1: y0 + 4, y2: y0 + H - 4, stroke: P.UNK, 'stroke-dasharray': '4 3' }, svg);
    text(svg, x0 + W / 4, y0 - 8, '● ' + c.la, { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: P[c.a] });
    text(svg, x0 + 3 * W / 4, y0 - 8, '○ ' + c.lb, { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: P[c.b] });
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const dots = [];
    for (let k = 0; k < 2 * N; k++) {
      const left = k < N;
      dots.push({ x: x0 + 8 + rnd() * (W / 2 - 16) + (left ? 0 : W / 2), y: y0 + 8 + rnd() * (H - 16), left });
    }
    const stepDots = () => dots.forEach(p => {
      p.x += (rnd() - 0.5) * 5; p.y += (rnd() - 0.5) * 5;
      const lo = c.repel ? (p.left ? x0 + 6 : x0 + W / 2 + 6) : x0 + 6, hi = c.repel ? (p.left ? x0 + W / 2 - 6 : x0 + W - 6) : x0 + W - 6;
      p.x = Math.max(lo, Math.min(hi, p.x)); p.y = Math.max(y0 + 6, Math.min(y0 + H - 6, p.y));
    });
    if (revealed) { for (let k = 0; k < 200; k++) stepDots(); if (!c.repel) mid.style.opacity = 0; }   // 看結果：直接畫最後的樣子
    // 左邊一群實心、右邊一群空心：兩邊帶同一種分子時，也看得出有沒有混在一起
    dots.forEach(p => el('circle', p.left ? { cx: p.x, cy: p.y, r: 4.2, fill: P[c.a], 'fill-opacity': 0.85 }
      : { cx: p.x, cy: p.y, r: 3.6, fill: 'var(--card)', stroke: P[c.b], 'stroke-width': 1.8 }, svg));
    return y0 + H + 10;
  }

  // 長條圖：上面是正常的長條（框出結果比的那幾段），下面是各濃度下的比例
  function barsScene(e, P, defs) {
    dirs(12);
    text(svg, X0 - 10, 38, '正常', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--ink)' });
    strip(svg, 20, NORMAL, LINE ? LINE.x : null, P, defs);
    e.bars.box.forEach(k => {   // 框出比的那幾段
      const sg = NORMAL.find(s => s[0][0] === k);
      el('rect', { x: X(sg[1]) - 1, y: 18, width: X(sg[2]) - X(sg[1]) + 2, height: SH + 4, rx: 8, fill: 'none', stroke: P[sg[3]], 'stroke-width': 2.4 }, svg);
    });
    const b = e.bars, bw = XW * 0.7, y0 = 70;
    text(svg, X0, y0, revealed ? e.resultHead : '比例會怎麼變？', { 'font-size': 12, 'font-weight': 700, fill: 'var(--ink)' });
    let y = y0 + 12;
    b.doses.forEach((d, i) => {
      text(svg, X0 - 10, y + 22, d, { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--accent)' });
      b.sets.forEach((s, j) => {
        const yy = y + j * 18, v = s.v[i], w = bw * v / b.max;
        text(svg, X0 + 4, yy + 12, s.lab, { 'font-size': 11, fill: 'var(--ink-2)' });
        const bx = X0 + 96;
        if (revealed) {
          el('rect', { x: bx, y: yy + 2, width: Math.max(2, w), height: 12, rx: 3, fill: P[s.c], 'fill-opacity': 0.85 }, svg);
          text(svg, bx + Math.max(2, w) + 6, yy + 12, `約 ${v}%`, { 'font-size': 11, fill: 'var(--ink)' });
        } else {
          el('rect', { x: bx, y: yy + 2, width: bw * 0.5, height: 12, rx: 3, fill: 'none', stroke: P.UNK, 'stroke-dasharray': '4 3' }, svg);
          text(svg, bx + bw * 0.25, yy + 12, '?', { 'font-size': 11, 'font-weight': 700, fill: P.UNK, 'text-anchor': 'middle' });
        }
      });
      y += b.sets.length * 18 + 12;
    });
    return y + 4;
  }

  // 培養皿的俯視圖：左邊一小塊組織，右邊一群細胞；結果畫在組織上（三角形、點），名稱、顏色都寫在 .md 的畫法
  function dishScene(e, c, P) {
    const D = e.scene, W = Math.min(VW - 16, 460), cx = VW / 2, cy = 92, rx = W / 2, ry = 70;
    el('ellipse', { cx, cy, rx, ry, fill: 'none', stroke: P.REGLINE, 'stroke-width': 1.6 }, svg);
    text(svg, cx - rx + 8, cy - ry + 16, D.label, { 'font-size': 11, fill: 'var(--ink-3)' });
    const lc = P[D.left.c], ex = cx - rx * 0.28, ey = cy, erx = Math.min(56, rx * 0.26), ery = 34;   // 左邊的組織
    el('ellipse', { cx: ex, cy: ey, rx: erx, ry: ery, fill: lc, 'fill-opacity': 0.12, stroke: lc }, svg);
    el('ellipse', { cx: ex - erx * 0.15, cy: ey, rx: erx * 0.32, ry: ery * 0.5, fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 3 }, svg);   // 管腔
    text(svg, ex, ey - ery - 6, D.left.name, { 'font-size': 11, 'text-anchor': 'middle', fill: 'var(--ink-2)' });
    const gap = c.place === 'apart' ? rx * 0.5 : c.filter ? 10 : 0;
    const cxs = ex + erx + gap + 38, cys = ey + 6;   // 右邊的細胞
    el('rect', { x: cxs - 38, y: cys - 20, width: 76, height: 40, rx: 16, fill: P[D.right.c], 'fill-opacity': 0.85, stroke: P[D.right.line] }, svg);
    D.right.words.forEach((w, k) => text(svg, cxs, cys - 2 + k * 14, w, { 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle', fill: '#1B2130' }));
    if (c.filter) {   // 濾膜
      el('rect', { x: ex + erx + 2, y: ey - 30, width: 6, height: 60, rx: 2, fill: 'var(--ink-2)' }, svg);
      text(svg, ex + erx + 5, ey + 44, c.filter, { 'font-size': 11, 'text-anchor': 'middle', fill: 'var(--ink-2)' });
    }
    if (c.ab) {   // 抗體：Y 字形，抑制右邊細胞製造的東西
      [[cxs + 64, cys - 30], [cxs + 76, cys - 14], [cxs + 64, cys + 2]].forEach(([x, y]) =>
        el('path', { d: `M${x},${y + 8} L${x},${y} L${x - 5},${y - 6} M${x},${y} L${x + 5},${y - 6}`, stroke: P[D.ab], 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, svg));
      el('line', { x1: cxs + 44, x2: cxs + 58, y1: cys - 8, y2: cys - 8, stroke: P.INHIB, 'stroke-width': 1.8 }, svg);   // 抗體 ⊣
      el('line', { x1: cxs + 42, x2: cxs + 42, y1: cys - 14, y2: cys - 2, stroke: P.INHIB, 'stroke-width': 2.4 }, svg);
      text(svg, cxs + 70, cys + 26, c.ab, { 'font-size': 11, 'text-anchor': 'middle', fill: 'var(--ink-2)' });
    }
    const markOf = name => D.marks.find(m => m.name === name);
    if (revealed) c.items.forEach(it => {   // 結果：三角形畫在碰到右邊細胞的那一側，點畫在它兩旁（位置寫在 .md）
      const m = markOf(it.name);
      if (!it.ok) return;
      if (m.shape === 'tri') el('path', { d: `M${ex + erx - 2},${ey} l-16,-10 l0,20 z`, fill: P[m.c] }, svg);
      else [[-8, -14], [-2, -22], [6, -16], [-8, 14], [-2, 22], [6, 16]].forEach(([dx, dy]) =>
        el('circle', { cx: ex + erx * 0.55 + dx, cy: ey + dy, r: 3, fill: P[m.c] }, svg));
    });
    // 結果一項一行
    const ry2 = cy + ry + 20, mk = ok => revealed ? (ok ? '形成 ✓' : '不形成 ✕') : '？';
    c.items.forEach((it, k) => text(svg, 8, ry2 + k * 18, `${it.name}：${mk(it.ok)}`,
      { 'font-size': 12.5, 'font-weight': 700, fill: revealed ? (it.ok ? P[markOf(it.name).c] : P.UNK) : 'var(--ink-3)' }));
    return ry2 + (c.items.length - 1) * 18 + 8;
  }

  function render() {
    RC.hidePop();
    const P = RC.P, e = RC.EXPS.find(x => x.id === cur);
    svg.innerHTML = ''; RC.resetIds();
    VW = Math.max(360, Math.round(svg.parentElement.clientWidth || 800));
    X0 = VW < 720 ? 64 : 96; X1 = VW - 8; XW = X1 - X0;
    [R0, R1] = e.range || [0, 1];
    const defs = el('defs', {}, svg);
    renderChips(e);
    document.getElementById('q').textContent = e.q;
    const c = e.cases ? e.cases[caseIdx] : null;
    let y = e.dish ? dishScene(e, c, P) : e.mix ? mixScene(c, P) : e.graft ? graftScene(e, P, defs) : e.bars ? barsScene(e, P, defs) : stripScene(e, P, defs);
    // 推理：看結果之後寫在圖裡
    const fs = 12.5, chain = c ? c.chain : e.chain;
    if (revealed) {
      chain.forEach((line, k) => {
        const g = el('g', {}, svg);
        wrap(`${k + 1}. ${line}`, fs, VW - 16).forEach(ln => { text(g, 8, y + 14, ln, { 'font-size': fs, fill: 'var(--ink)' }); y += 17; });   // 一行一行往下（換行的第二行不要跳兩行）
        y += 3;
      });
      if (e.todo) {
        const g = el('g', {}, svg);
        wrap('待補 by claude：' + e.todo, 11.5, VW - 16).forEach(ln => { text(g, 8, y + 16, ln, { 'font-size': 11.5, fill: 'var(--ink-2)' }); y += 16; });
        y += 4;
      }
    } else {   // 還沒看結果：提示先想一想
      wrap('先想一想再按「看結果」；推不出來時，往上翻步驟圖找原因', 12.5, VW - 16).forEach(ln => { text(svg, 8, y + 14, ln, { 'font-size': 12.5, fill: 'var(--ink-3)' }); y += 17; });
      y += 3;
    }
    svg.setAttribute('viewBox', `0 0 ${VW} ${y + 10}`);
    document.getElementById('reveal').textContent = revealed ? '再猜一次' : '看結果';
    const fb = document.getElementById('figBtn');
    fb.hidden = !e.fig;
    const box = document.getElementById('figBox');
    if (!box.hidden) showFig(e);
    RC.fitFrame();
  }

  function renderChips(e) {
    const mk = (box, items, on, pickFn) => {
      box.innerHTML = '';
      items.forEach((it, k) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = it.name; if (on(it, k)) b.className = 'on';
        b.addEventListener('click', () => { pickFn(it, k); revealed = false; render(); });
        box.appendChild(b);
      });
    };
    mk(document.getElementById('chips'), RC.EXPS, it => it.id === cur, it => { cur = it.id; caseIdx = 0; });
    const sub = document.getElementById('sub');
    sub.hidden = !e.cases;
    if (e.cases) mk(sub, e.cases, (it, k) => k === caseIdx, (it, k) => { caseIdx = k; });
  }

  function showFig(e) {
    const box = document.getElementById('figBox');
    box.innerHTML = '';
    if (!e.fig) { box.hidden = true; return; }
    const bar = document.createElement('div'); bar.className = 'fig-bar';
    const b = document.createElement('b'); b.textContent = '課本的圖（點圖放大）';
    const close = document.createElement('button'); close.type = 'button'; close.className = 'btn'; close.textContent = '關閉';
    close.addEventListener('click', () => { box.hidden = true; RC.fitFrame(); });
    bar.append(b, close);
    const fig = document.createElement('figure'), img = document.createElement('img');
    img.src = RC.imgSrc(e.fig); img.alt = '課本的圖：' + e.name;
    img.addEventListener('click', () => { fig.classList.toggle('big'); RC.fitFrame(); });
    img.addEventListener('load', RC.fitFrame);
    fig.appendChild(img);
    const grid = document.createElement('div'); grid.className = 'figs'; grid.appendChild(fig);
    box.append(bar, grid); box.hidden = false; RC.fitFrame();
  }
  document.getElementById('figBtn').addEventListener('click', () => {
    const box = document.getElementById('figBox');
    if (!box.hidden) { box.hidden = true; RC.fitFrame(); } else showFig(RC.EXPS.find(x => x.id === cur));
  });
  document.getElementById('reveal').addEventListener('click', () => { revealed = !revealed; render(); });

  RC.onTheme.push(() => render());
  RC.onResize.push(() => render());
  RC._exp = { pick(id, k = 0) { cur = id; caseIdx = k; revealed = false; render(); }, reveal() { revealed = true; render(); } };
  RC.start();
})();
