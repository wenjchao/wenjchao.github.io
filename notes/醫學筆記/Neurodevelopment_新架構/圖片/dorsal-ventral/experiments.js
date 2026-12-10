// 背腹分區（脊髓）：實驗（獨立的一張圖）。每個實驗：先猜 → 按「看結果」直接顯示結果（正常和實驗後並排，推理寫在圖裡）。
// 做法和頭尾分區的實驗（rostral-caudal/experiments.js）一樣；長條換成脊髓（左＝背側、右＝腹側），另加 purmorphamine 的長條圖和 COS cells 的培養皿。
// 內容來源：第 5 講 V2 第 8–12、16、21–22 頁（含隱藏頁的課本圖說 Figure 4.4、4.5、4.15）。
(() => {
  // 正常的長條：[字（放不下時用後面較短的）, 起, 迄, 顏色, 樣式]；樣式：new 新長出來的、gap 沒有了
  const NORMAL = [
    [['RP', ''], 0, RC.RP, 'BMP'],
    ...[1, 2, 3, 4, 5, 6].map(n => [['dI' + n, '' + n], RC.pd(n).f, RC.pd(n).t, n <= 3 ? 'CLA' : 'CLB']),
    [['V0'], 0.46, 0.56, 'V0'], [['V1'], 0.56, 0.66, 'V1'], [['V2'], 0.66, 0.76, 'V2'],
    [['MN'], 0.76, 0.86, 'MN'], [['V3'], 0.86, RC.FP, 'V3'],
    [['FP', ''], RC.FP, 1, 'SHH'] ];
  RC.EXP_NORMAL = NORMAL;

  // mark：實驗改了什麼（畫在兩條長條之間）；after：實驗後的長條
  RC.EXPS = [
    { id: 'ncx', name: '切除 notochord', q: '切除 notochord，腹側會怎樣？（投影片：What will happen?）',
      mark: { kind: 'nc', f: 0.98, cut: true, s: '切除 notochord' },
      after: [...NORMAL.slice(0, 7), [['沒有 floor plate，也沒有 motor neuron', '沒有 floor plate、motor neuron', '沒有 FP、MN'], 0.46, 1, 'REG', 'gap']],
      chain: ['少了 notochord 的 Shh → 腹側中線不會變成 floor plate', '也就少了 floor plate 這個主要的 Shh 來源', 'motor neuron 不形成（課本：floor plate、motor neuron 都沒有）'],
      todo: '腹側的 interneuron（V0–V3）會怎樣，投影片沒說', fig: 'notochord-removal-graft.png' },
    { id: 'ncg', name: '側邊多移植 notochord', q: '在 neural tube 的側邊多移植一個 notochord，會怎樣？',
      mark: { kind: 'nc', f: 0.30, s: '移植的 notochord' },
      after: [...NORMAL.slice(0, 3), [['MN'], 0.18, 0.25, 'MN', 'new'], [['floor plate', 'FP'], 0.25, 0.35, 'SHH', 'new'], [['MN'], 0.35, 0.42, 'MN', 'new'],
              [['dI6', ''], 0.42, 0.46, 'CLB'], ...NORMAL.slice(7)],
      chain: ['多了一個 Shh 來源', '直接接觸的地方變成 floor plate（多了一個 floor plate）', '兩旁各多出 motor neuron；原本腹側的 floor plate、motor neuron 照常形成'],
      todo: '移植處附近原本的背側神經元會怎樣，投影片沒說', fig: 'notochord-removal-graft.png' },
    { id: 'pur', name: 'purmorphamine', q: '人類 iPSC 分化成神經元時，怎麼控制 V0 和 V2a interneuron 的比例？（投影片：How could we control the relative abundance of V0 and V2a interneurons?）提示：purmorphamine 是 Shh 的 agonist，作用和 Shh 一樣',
      bars: { doses: ['100 nM', '1 μM'], max: 40,
        sets: [ { lab: 'V0（LHX5⁺）', c: 'V0', v: [36, 3] }, { lab: 'V2a（CHX10⁺）', c: 'V2', v: [6, 23] } ] },
      chain: ['purmorphamine 越多，Shh 訊號越強', '細胞收到的 Shh，像是位在更靠腹側的地方', 'V2a（來自 p2，較靠腹側）變多；V0（來自 p0，較靠背側）變少'],
      fig: 'purmorphamine-dose.png' },
    { id: 'rp', name: '沒有 roof plate', q: '沒有 roof plate，背側會怎樣？（投影片：What would happen if you delete the roof plate?）做法：小鼠把只在 roof plate 表現的 GDF7 基因，換成 diphtheria toxin（白喉毒素）的基因 → roof plate 的細胞退化；表皮的 BMP 仍在',
      mark: { kind: 'x', segs: ['RP'], s: 'roof plate 退化' },
      after: [[['', ''], 0, RC.RP, 'REG', 'gap'], [['dI4 往背側擴張', 'dI4 擴張', 'dI4'], RC.RP, RC.AB, 'CLB', 'new'], ...NORMAL.slice(4)],
      chain: ['少了 roof plate 的訊號（表皮的 BMP 還在）', 'dI1、dI2、dI3 需要 roof plate 的訊號 → 不形成',
              'dI4 不需要 roof plate → 照常形成，還往背側擴張，佔據原本 dI1–dI3 的位置', '所以 dI1–dI3 需要的是 roof plate 本身，只有表皮的 BMP 不夠'],
      fig: 'roof-plate-deletion.png' },
    { id: 'cos', name: 'COS cells', dish: true,
      q: 'notochord 的訊號要靠細胞直接接觸，還是可以擴散？用會製造 Shh 的 COS cells（猴腎來源的細胞株，用來大量製造指定的蛋白質）和一小塊 neural tube 一起培養（投影片：Think-pair-share）',
      cases: [
        { name: '直接接觸', place: 'touch', fp: true, mn: true, chain: ['COS cells 直接碰到 neural tube', 'floor plate 和 motor neuron 都形成 → Shh 可以取代 notochord'] },
        { name: '隔一層濾膜', place: 'touch', filter: true, fp: false, mn: true, chain: ['濾膜擋住接觸，Shh 仍然擴散得過去', '只形成 motor neuron → floor plate 需要直接接觸；motor neuron 只要 Shh 擴散過來就夠'] },
        { name: '分開放', place: 'apart', fp: false, mn: true, chain: ['兩者分開放在培養皿裡，不接觸', '只形成 motor neuron → Shh 可以擴散'] },
        { name: '加抗 Shh 抗體', place: 'touch', ab: true, fp: false, mn: false, chain: ['抗體抓住 Shh', 'floor plate、motor neuron 都不形成 → 作用的確實是 Shh'] } ],
      fig: 'shh-cos-experiment.png' },
  ];
})();

// 第二部分：畫實驗、先猜、看結果
(() => {
  const { el, text, pick, wrap } = RC;
  const NORMAL = RC.EXP_NORMAL;
  const svg = document.getElementById('exp');
  let cur = RC.EXPS[0].id, caseIdx = 0, revealed = false;
  {   // 網址參數（檢查用）：?exp=cos&case=1&show
    const qs = new URLSearchParams(location.search);
    if (RC.EXPS.some(x => x.id === qs.get('exp'))) cur = qs.get('exp');
    caseIdx = +qs.get('case') || 0; revealed = qs.has('show');
  }
  let VW = 800, X0 = 96, X1 = 792, XW = 696;
  const X = f => X0 + f * XW;
  const SH = 28;

  // 一條長條：segs 同 NORMAL
  function strip(parent, y, segs, P, defs) {
    const g = el('g', {}, parent);
    el('rect', { x: X0, y, width: XW, height: SH, rx: 9, fill: P.REG, stroke: P.REGLINE }, g);
    segs.forEach(([opts, f, t, c, style]) => {
      const col = P[c] || P.REG, a = { x: X(f) + 1, y: y + 1, width: Math.max(2, X(t) - X(f) - 2), height: SH - 2, rx: 7 };
      if (style === 'gap') el('rect', Object.assign({ fill: 'none', stroke: P.UNK, 'stroke-dasharray': '4 3' }, a), g);
      else {
        el('rect', Object.assign({ fill: col, 'fill-opacity': style === 'new' ? 0.55 : 0.3, stroke: col }, a), g);
        if (style === 'new') {   // 新長出來的：加斜線
          const id = 'h' + Math.random().toString(36).slice(2, 8);
          const pt = el('pattern', { id, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
          el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: col, 'stroke-width': 2, 'stroke-opacity': 0.5 }, pt);
          el('rect', Object.assign({ fill: `url(#${id})` }, a), g);
        }
      }
      const s = pick(opts, X(t) - X(f) - 4, 11.5);
      if (s) text(g, (X(f) + X(t)) / 2, y + SH / 2 + 4, s, { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: 'var(--ink)' });
    });
    return g;
  }
  // 長條上方的小字：背側、腹側
  function dirs(y) {
    text(svg, X0, y, '← 背側', { 'font-size': 11, fill: 'var(--ink-3)' });
    text(svg, X1, y, '腹側 →', { 'font-size': 11, fill: 'var(--ink-3)', 'text-anchor': 'end' });
  }

  // 長條的實驗：上面正常、下面實驗後；中間畫實驗改了什麼
  function stripScene(e, P, defs) {
    dirs(12);
    text(svg, X0 - 10, 38, '正常', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--ink)' });
    text(svg, X0 - 10, 114, revealed ? '實驗後' : '實驗', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--accent)' });
    strip(svg, 20, NORMAL, P, defs);
    strip(svg, 96, revealed ? e.after : NORMAL, P, defs);
    const m = e.mark, g = el('g', {}, svg);
    if (m.kind === 'nc') {   // notochord：棕色的圓；切除的畫成虛線圓加 ✕
      const cx = X(m.f), cy = 84;
      el('circle', { cx, cy, r: 8, fill: m.cut ? 'none' : P.NC, stroke: P.NC, 'stroke-width': 1.6, 'stroke-dasharray': m.cut ? '3 2' : 'none' }, g);
      if (m.cut) el('path', { d: `M${cx - 6},${cy - 6} l12,12 m0,-12 l-12,12`, stroke: P.INHIB, 'stroke-width': 2.2, fill: 'none' }, g);
      else el('line', { x1: cx, x2: cx, y1: cy + 8, y2: 96, stroke: P.NC, 'stroke-width': 1.4 }, g);
      const right = cx > X0 + XW / 2;
      text(g, right ? cx - 14 : cx + 14, cy + 4, m.s, { 'font-size': 11.5, 'font-weight': 700, fill: P.NC, 'text-anchor': right ? 'end' : 'start' });
    } else if (m.kind === 'x' && !revealed) {   // ✕ 標在正常的位置；看結果後位置會變，所以拿掉
      const segs = NORMAL.filter(sg => m.segs.includes(sg[0][0]));
      segs.forEach(([, f, t]) => { const cx = (X(f) + X(t)) / 2; el('path', { d: `M${cx - 7},78 l14,12 m0,-12 l-14,12`, stroke: P.INHIB, 'stroke-width': 2.2, fill: 'none' }, g); });
      text(g, X(segs[0][2]) + 10, 88, m.s, { 'font-size': 11.5, 'font-weight': 700, fill: P.INHIB });
    }
    return 132;
  }

  // purmorphamine：上面是正常的長條（標出 V0、V2 的位置），下面是兩種濃度下 V0、V2a 的比例
  function barsScene(e, P, defs) {
    dirs(12);
    text(svg, X0 - 10, 38, '正常', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--ink)' });
    strip(svg, 20, NORMAL, P, defs);
    ['V0', 'V2'].forEach(k => {   // 框出 V0、V2
      const sg = NORMAL.find(s => s[0][0] === k);
      el('rect', { x: X(sg[1]) - 1, y: 18, width: X(sg[2]) - X(sg[1]) + 2, height: SH + 4, rx: 8, fill: 'none', stroke: P[k], 'stroke-width': 2.4 }, svg);
    });
    const b = e.bars, bw = XW * 0.7, y0 = 70;
    text(svg, X0, y0, revealed ? '細胞裡表現各 marker 的比例（約）' : '比例會怎麼變？', { 'font-size': 12, 'font-weight': 700, fill: 'var(--ink)' });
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

  // COS cells：培養皿的俯視圖；左邊一小塊 neural tube（explant），右邊會製造 Shh 的 COS cells
  function dishScene(c, P) {
    const W = Math.min(VW - 16, 460), cx = VW / 2, cy = 92, rx = W / 2, ry = 70;
    el('ellipse', { cx, cy, rx, ry, fill: 'none', stroke: P.REGLINE, 'stroke-width': 1.6 }, svg);
    text(svg, cx - rx + 8, cy - ry + 16, '培養皿', { 'font-size': 11, fill: 'var(--ink-3)' });
    const ex = cx - rx * 0.28, ey = cy, erx = Math.min(56, rx * 0.26), ery = 34;   // explant
    el('ellipse', { cx: ex, cy: ey, rx: erx, ry: ery, fill: P.CL1, 'fill-opacity': 0.12, stroke: P.CL1 }, svg);
    el('ellipse', { cx: ex - erx * 0.15, cy: ey, rx: erx * 0.32, ry: ery * 0.5, fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 3 }, svg);   // neural tube 的管腔
    text(svg, ex, ey - ery - 6, 'neural tube', { 'font-size': 11, 'text-anchor': 'middle', fill: 'var(--ink-2)' });
    const gap = c.place === 'apart' ? rx * 0.5 : c.filter ? 10 : 0;
    const cxs = ex + erx + gap + 38, cys = ey + 6;   // COS cells
    el('rect', { x: cxs - 38, y: cys - 20, width: 76, height: 40, rx: 16, fill: '#D8C64A', 'fill-opacity': 0.85, stroke: '#A89A1C' }, svg);
    text(svg, cxs, cys - 2, 'Shh⁺', { 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle', fill: '#1B2130' });
    text(svg, cxs, cys + 12, 'COS', { 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle', fill: '#1B2130' });
    if (c.filter) {   // 濾膜
      el('rect', { x: ex + erx + 2, y: ey - 30, width: 6, height: 60, rx: 2, fill: 'var(--ink-2)' }, svg);
      text(svg, ex + erx + 5, ey + 44, '濾膜', { 'font-size': 11, 'text-anchor': 'middle', fill: 'var(--ink-2)' });
    }
    if (c.ab) {   // 抗 Shh 抗體：Y 字形，抑制 Shh
      [[cxs + 64, cys - 30], [cxs + 76, cys - 14], [cxs + 64, cys + 2]].forEach(([x, y]) =>
        el('path', { d: `M${x},${y + 8} L${x},${y} L${x - 5},${y - 6} M${x},${y} L${x + 5},${y - 6}`, stroke: P.RA, 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, svg));
      el('line', { x1: cxs + 44, x2: cxs + 58, y1: cys - 8, y2: cys - 8, stroke: P.INHIB, 'stroke-width': 1.8 }, svg);   // 抗體 ⊣ Shh
      el('line', { x1: cxs + 42, x2: cxs + 42, y1: cys - 14, y2: cys - 2, stroke: P.INHIB, 'stroke-width': 2.4 }, svg);
      text(svg, cxs + 70, cys + 26, '抗 Shh 抗體', { 'font-size': 11, 'text-anchor': 'middle', fill: 'var(--ink-2)' });
    }
    if (revealed) {   // 結果：floor plate（桃紅三角形，朝向 COS cells）、motor neuron（紅點）
      if (c.fp) el('path', { d: `M${ex + erx - 2},${ey} l-16,-10 l0,20 z`, fill: P.SHH }, svg);
      if (c.mn) [[-8, -14], [-2, -22], [6, -16], [-8, 14], [-2, 22], [6, 16]].forEach(([dx, dy]) =>
        el('circle', { cx: ex + erx * 0.55 + dx, cy: ey + dy, r: 3, fill: P.MN }, svg));
    }
    // 結果寫成兩行
    const ry2 = cy + ry + 20, mk = ok => revealed ? (ok ? '形成 ✓' : '不形成 ✕') : '？';
    text(svg, 8, ry2, `floor plate：${mk(c.fp)}`, { 'font-size': 12.5, 'font-weight': 700, fill: revealed ? (c.fp ? P.SHH : P.UNK) : 'var(--ink-3)' });
    text(svg, 8, ry2 + 18, `motor neuron：${mk(c.mn)}`, { 'font-size': 12.5, 'font-weight': 700, fill: revealed ? (c.mn ? P.MN : P.UNK) : 'var(--ink-3)' });
    return ry2 + 26;
  }

  function render() {
    RC.hidePop();
    const P = RC.P, e = RC.EXPS.find(x => x.id === cur);
    svg.innerHTML = ''; RC.resetIds();
    VW = Math.max(360, Math.round(svg.parentElement.clientWidth || 800));
    X0 = VW < 720 ? 64 : 96; X1 = VW - 8; XW = X1 - X0;
    const defs = el('defs', {}, svg);
    renderChips(e);
    document.getElementById('q').textContent = e.q;
    let y = e.dish ? dishScene(e.cases[caseIdx], P) : e.bars ? barsScene(e, P, defs) : stripScene(e, P, defs);
    // 推理：看結果之後寫在圖裡
    const fs = 12.5, chain = e.dish ? e.cases[caseIdx].chain : e.chain;
    if (revealed) {
      chain.forEach((line, k) => {
        const g = el('g', {}, svg);
        wrap(`${k + 1}. ${line}`, fs, VW - 16).forEach((ln, j) => { text(g, 8, y + 14 + j * 17, ln, { 'font-size': fs, fill: 'var(--ink)' }); y += 17; });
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
    sub.hidden = !e.dish;
    if (e.dish) mk(sub, e.cases, (it, k) => k === caseIdx, (it, k) => { caseIdx = k; });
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
    img.src = e.fig; img.alt = '課本的圖：' + e.name;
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
