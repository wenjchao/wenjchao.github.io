// 頭尾分區：實驗（獨立的一張圖）。每個實驗：先猜 → 按「看結果」直接顯示結果（正常和實驗後的長條並排，推理寫在圖裡）。
(() => {
  const R = RC.rh;
  // 正常的長條：[字（放不下時用後面較短的）, 起, 迄, 顏色]
  const NORMAL = [
    [['大腦'], 0, RC.TEL, 'TFA'], [['prethalamus', ''], RC.TEL, RC.ZLI, 'TFA'], [['視丘'], RC.ZLI, RC.MID, 'TFB'],
    [['中腦'], RC.MID, 0.38, 'TFA'], [['小腦'], 0.385, 0.46, 'TFB'],
    ...[2, 3, 4, 5, 6, 7].map(n => [['r' + n], R(n).f, R(n).t, n % 2 ? 'EPHA' : 'EPHRIN']),
    [['脊髓'], RC.SPC, 1, 'CDX'] ];
  const without = (...labels) => NORMAL.filter(s => !labels.includes(s[0][0]));
  const HB = n => [['r' + n], R(n).f, R(n).t, n % 2 ? 'EPHA' : 'EPHRIN'];
  RC.EXP_NORMAL = NORMAL;

  // mark：實驗改了什麼（畫在「實驗後」那一條的上方）；after：實驗後的長條；ist：isthmus 的位置（null＝不知道）
  RC.EXPS = [
    { id: 'wnt', name: '前腦碰到 Wnt', q: '前腦的組織碰到 Wnt，會發育成什麼？',
      mark: { kind: 'bar', f: 0, t: RC.MID, c: 'WNT', s: '加入 Wnt' },
      after: [[['像中腦'], 0, RC.MID, 'TFA', 'hatch'], ...NORMAL.slice(3)],
      chain: ['Wnt 使細胞發育成比較後面的部位', '前腦的組織碰到 Wnt → 變得像中腦'] },
    { id: 'dkk', name: '注射大量 Dkk', q: '在青蛙胚胎注射大量 Dkk（Wnt 的抑制物），頭會怎樣？',
      mark: { kind: 'bar', f: 0, t: 0.38, c: 'INH', s: 'Dkk 變多' },
      after: [[['前腦（變大）', '前腦'], 0, 0.38, 'TFA'], ...NORMAL.slice(4)],
      chain: ['更大範圍的 Wnt 無法作用', '更大範圍保持前面的樣子', '頭和腦變大，延伸到原本中腦的位置'],
      todo: '原本的中腦怎麼了，投影片沒說', fig: 'dkk-overexpression.png' },
    { id: 'bead', name: 'FGF8 小珠', q: '在前腦後端（中腦和 prosomere 1 的交界；prosomere 1 是前腦最後面的一段）放一顆沾了 FGF8 的小珠，會怎樣？',
      mark: { kind: 'bead', f: 0.255, s: 'FGF8 小珠' },
      after: [NORMAL[0], [['prethalamus', ''], RC.TEL, 0.13, 'TFA'], [['多長出中腦、小腦（方向相反）', '中腦、小腦（反）', '多長出'], 0.13, RC.MID, 'TFB', 'new'], ...NORMAL.slice(3)],
      chain: ['多了一個像 isthmus 的 FGF8 來源', '附近多長出中腦和小腦的組織', '新長出的構造，方向和正常的相反'],
      todo: '新長出的構造為什麼方向相反，投影片沒有解釋。推測：小珠在新組織的前端，原本的 isthmus 在中腦的後端，兩者方向相反',
      fig: 'fgf8-bead.png' },
    { id: 'graft', name: '中腦轉 180° 移植', q: '把鵪鶉的中腦組織轉 180° 後，移植到雞胚的前腦（telencephalon），你能預測結果嗎？（投影片：Can you predict the result?）',
      range: [0, 0.46],
      // 取下的位置照課本的圖：鵪鶉中腦的後段；移植到雞胚的前腦（telencephalon）
      graft: { from: [0.335, 0.375], to: [0.03, 0.07], lab: '取下中腦後段 → 轉 180° → 移植到前腦' },
      after: [[['大腦'], 0, 0.025, 'TFA'], [['小腦', '小'], 0.025, 0.05, 'TFB', 'new'], [['中腦', '中'], 0.05, 0.075, 'TFA', 'new'],
              [['大腦'], 0.075, RC.TEL, 'TFA'], ...NORMAL.slice(1)],
      bracket: { f: 0.025, t: 0.075, s: '多長出的小腦、中腦：小腦在前、中腦在後，和正常的順序相反' },
      chain: ['移植的組織帶著自己的訊號中心', '雞胚的前腦裡多長出中腦和小腦',
              '新長出的小腦在前、中腦在後，和正常的順序相反（移植時轉了 180°：原本朝後的一端變成朝前）'],
      fig: 'quail-midbrain-graft.png' },
    { id: 'mix', name: '兩段 rhombomere 放在一起', mix: true, q: '把兩段 rhombomere 放在一起，它們的細胞會混在一起嗎？（投影片：What would happen if you mix rhombomere location?）',
      cases: [
        { name: '奇數段＋偶數段', a: 'EPHA', b: 'EPHRIN', la: 'r3（EphA）', lb: 'r4（ephrin）', repel: true, chain: ['一側帶 EphA、一側帶 ephrin', '兩側互相排斥', '不混合'] },
        { name: '偶數段＋偶數段', a: 'EPHRIN', b: 'EPHRIN', la: 'r2（ephrin）', lb: 'r4（ephrin）', repel: false, chain: ['兩側都帶 ephrin、沒有 EphA', '不互相排斥', '混合'] },
        { name: '奇數段＋奇數段', a: 'EPHA', b: 'EPHA', la: 'r3（EphA）', lb: 'r5（EphA）', repel: false, chain: ['兩側都帶 EphA、沒有 ephrin', '不互相排斥', '混合'] } ],
      fig: 'rhombomere-segmentation.png' },
    { id: 'krox', name: '缺 Krox20', q: '缺少 Krox20，後腦會怎樣？（投影片：What happens without Krox20?）',
      mark: { kind: 'x', segs: ['r3', 'r5'], s: '缺 Krox20' },
      after: [...NORMAL.slice(0, 5), HB(2), [['r4'], 0.51, 0.56, 'EPHRIN'], [['r6'], 0.56, 0.61, 'EPHRIN'], [['r7'], 0.61, 0.66, 'EPHA'],
              [['後腦變短', '變短', ''], 0.66, RC.SPC, 'REG', 'gap'], NORMAL[NORMAL.length - 1]],
      chain: ['r3、r5 少了自己的 TF（Krox20），也不再製造 EphA', 'r3、r5 維持不住', '剩下的 r2、r4、r6 接在一起，後腦變短'],
      fig: 'rhombomere-segmentation.png' },
    { id: 'kreis', name: '缺 Kreisler', q: '缺少 Kreisler，後腦會怎樣？',
      mark: { kind: 'x', segs: ['r5', 'r6'], s: '缺 Kreisler' },
      after: [...without('r5', 'r6', 'r7'), [['r5、r6 融合，r7 不分節', 'r5–r7 不分節', '不分節'], 0.61, RC.SPC, 'KREIS', 'hatch']],
      chain: ['r5、r6 少了維持界線需要的 TF（Kreisler）', 'r5、r6 融合', '後面也不再分節'],
      todo: '「後面不再分節」推不出來，投影片沒有解釋', fig: 'rhombomere-segmentation.png' },
    { id: 'gbx2ko', name: '缺 Gbx2', q: 'Otx2 和 Gbx2 互相抑制。缺少 Gbx2，Otx2 的區域會怎樣？',
      mark: { kind: 'x', segs: ['小腦'], s: '缺 Gbx2' },
      after: [...NORMAL.slice(0, 3), [['Otx2 往後擴張', 'Otx2 擴張', 'Otx2'], RC.MID, 0.46, 'TFA'], ...NORMAL.slice(5)],
      chain: ['沒有 Gbx2 抑制 Otx2', 'Otx2 的區域往後擴張'], ist: null,
      todo: 'isthmus 和小腦會怎樣，這裡引用的資料沒有寫' },
    { id: 'gbx2mis', name: 'Otx2 區域後端多表現 Gbx2', q: '在 Otx2 區域的後端（中腦後段）多表現 Gbx2，界線和 isthmus 會怎樣？',
      mark: { kind: 'bar', f: 0.32, t: 0.38, c: 'TFB', s: '多表現 Gbx2' },
      after: [...NORMAL.slice(0, 3), [['中腦'], RC.MID, 0.32, 'TFA'], [['Gbx2'], 0.325, 0.46, 'TFB'], ...NORMAL.slice(5)],
      chain: ['這裡的細胞表現 Gbx2 → 抑制 Otx2', 'Otx2 的後界往前退', '新的界線上長出 isthmus'], ist: 0.32 },
    { id: 'otx2mis', name: '後腦前段多表現 Otx2', q: '在後腦前段（r1）多表現 Otx2，Gbx2 的區域和 isthmus 會怎樣？',
      mark: { kind: 'bar', f: 0.385, t: 0.44, c: 'TFA', s: '多表現 Otx2' },
      after: [...NORMAL.slice(0, 3), [['中腦（往後擴張）', '中腦'], RC.MID, 0.44, 'TFA'], [['Gbx2（往後移）', 'Gbx2'], 0.445, 0.51, 'TFB'], ...NORMAL.slice(6)],
      chain: ['r1 的細胞表現 Otx2 → 抑制 Gbx2', 'Gbx2 的區域往後移', 'isthmus 也往後移'], ist: 0.44 },
  ];
})();

// 第二部分：畫實驗、先猜、看結果
(() => {
  const { el, text, pick, wrap } = RC;
  const svg = document.getElementById('exp');
  let cur = RC.EXPS[0].id, caseIdx = 0, revealed = false, raf = null;
  {   // 網址參數（檢查用）：?exp=krox&case=1&show
    const qs = new URLSearchParams(location.search);
    if (RC.EXPS.some(x => x.id === qs.get('exp'))) cur = qs.get('exp');
    caseIdx = +qs.get('case') || 0; revealed = qs.has('show');
  }
  const timers = [];
  let VW = 800, X0 = 96, X1 = 792, XW = 696, R0 = 0, R1 = 1;   // R0–R1：這個實驗畫出的範圍（預設整條）
  const X = f => X0 + (f - R0) / (R1 - R0) * XW;
  const SH = 28;
  const clearTimers = () => { timers.splice(0).forEach(clearTimeout); if (raf) cancelAnimationFrame(raf); raf = null; };

  // 一條長條：segs 同 NORMAL；ist：isthmus 的位置（null＝不畫）
  function strip(parent, y, segs, ist, P, defs) {
    const g = el('g', {}, parent);
    el('rect', { x: X0, y, width: XW, height: SH, rx: 9, fill: P.REG, stroke: P.REGLINE }, g);
    segs.forEach(([opts, f, t, c, style]) => {
      if (t <= R0 || f >= R1) return;   // 範圍外的不畫
      f = Math.max(f, R0); t = Math.min(t, R1);
      const col = P[c] || P.REG, a = { x: X(f) + 1, y: y + 1, width: Math.max(2, X(t) - X(f) - 2), height: SH - 2, rx: 7 };
      if (style === 'gap') el('rect', Object.assign({ fill: 'none', stroke: P.UNK, 'stroke-dasharray': '4 3' }, a), g);
      else {
        el('rect', Object.assign({ fill: col, 'fill-opacity': style === 'new' ? 0.55 : 0.3, stroke: col }, a), g);
        if (style === 'hatch' || style === 'new') {
          const id = 'h' + Math.random().toString(36).slice(2, 8);
          const pt = el('pattern', { id, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
          el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: col, 'stroke-width': 2, 'stroke-opacity': 0.5 }, pt);
          el('rect', Object.assign({ fill: `url(#${id})` }, a), g);
        }
      }
      const s = pick(opts, X(t) - X(f) - 4, 11.5);
      if (s) text(g, (X(f) + X(t)) / 2, y + SH / 2 + 4, s, { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: 'var(--ink)' });
    });
    if (ist !== null && ist !== undefined && ist > R0 && ist < R1) el('rect', { x: X(ist) - 1.5, y, width: 3, height: SH, fill: P.FGF, opacity: 0.85 }, g);
    return g;
  }

  // 長條的實驗：上面正常、下面實驗後；中間畫實驗改了什麼
  function stripScene(e, P, defs) {
    text(svg, X0 - 10, 38, '正常', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--ink)' });
    text(svg, X0 - 10, 114, revealed ? '實驗後' : '實驗', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--accent)' });
    strip(svg, 20, RC.EXP_NORMAL, RC.IST, P, defs);
    if (R0 > 0 || R1 < 1) text(svg, X1, 12, '（只畫前腦到 r1）', { 'text-anchor': 'end', 'font-size': 11, fill: 'var(--ink-3)' });
    if (revealed) {
      strip(svg, 96, e.after, e.ist === undefined ? RC.IST : e.ist, P, defs);
    } else strip(svg, 96, RC.EXP_NORMAL, RC.IST, P, defs);
    const m = e.mark, g = el('g', {}, svg), mc = m.c ? P[m.c] : P.UNK;
    if (m.kind === 'bar') {
      el('rect', { x: X(m.f), y: 80, width: X(m.t) - X(m.f), height: 9, rx: 4, fill: mc, 'fill-opacity': 0.85 }, g);
      text(g, X(m.f), 74, m.s, { 'font-size': 11.5, 'font-weight': 700, fill: mc });
    } else if (m.kind === 'bead') {
      el('circle', { cx: X(m.f), cy: 110, r: 7, fill: P.FGF, stroke: 'var(--card)', 'stroke-width': 1.5 }, g);
      el('line', { x1: X(m.f), x2: X(m.f), y1: 78, y2: 101, stroke: P.FGF, 'stroke-width': 1.4 }, g);
      text(g, X(m.f), 74, m.s, { 'font-size': 11.5, 'font-weight': 700, fill: P.FGF, 'text-anchor': 'middle' });
    } else if (m.kind === 'x' && !revealed) {   // ✕ 標在正常的位置；看結果後各段位置會變，所以拿掉
      const segs = RC.EXP_NORMAL.filter(sg => m.segs.includes(sg[0][0]));
      segs.forEach(([, f, t]) => { const cx = (X(f) + X(t)) / 2; el('path', { d: `M${cx - 7},80 l14,12 m0,-12 l-14,12`, stroke: P.INHIB, 'stroke-width': 2.2, fill: 'none' }, g); });
      text(g, X(segs[0][1]), 74, m.s, { 'font-size': 11.5, 'font-weight': 700, fill: P.INHIB });
    }
    return 132;
  }

  // 中腦轉 180° 移植：上面鵪鶉（取下中腦後段），下面雞胚（移植到前腦）；長條的前後是左右，所以 A 在左＝朝前
  function graftScene(e, P, defs) {
    const top = 20, bot = 132, gr = e.graft, [f0, f1] = gr.from, [t0, t1] = gr.to;
    text(svg, X0 - 10, top + 18, '鵪鶉', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--ink)' });
    text(svg, X0 - 10, bot + 18, '雞胚', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--accent)' });
    text(svg, X1, 12, '（只畫前腦到 r1）', { 'text-anchor': 'end', 'font-size': 11, fill: 'var(--ink-3)' });
    strip(svg, top, RC.EXP_NORMAL, RC.IST, P, defs);
    strip(svg, bot, revealed ? e.after : RC.EXP_NORMAL, RC.IST, P, defs);
    // 一塊組織：左右兩端標 A、P
    const piece = (x0, x1, y, l, r, taken) => {
      const g = el('g', {}, svg), a = { x: x0, y: y + 3, width: x1 - x0, height: SH - 6, rx: 4 };
      el('rect', Object.assign({ fill: 'var(--card)' }, a), g);
      el('rect', Object.assign({ fill: P.TFA, 'fill-opacity': taken ? 0.25 : 0.85, stroke: 'var(--ink)', 'stroke-width': 1.3, 'stroke-dasharray': taken ? '3 2' : 'none' }, a), g);
      const c = taken ? 'var(--ink)' : RC.inkOn(P.TFA);
      text(g, x0 + 5, y + SH / 2 + 4, l, { 'font-size': 10.5, 'font-weight': 700, fill: c });
      text(g, x1 - 5, y + SH / 2 + 4, r, { 'text-anchor': 'end', 'font-size': 10.5, 'font-weight': 700, fill: c });
    };
    piece(X(f0), X(f1), top, 'A', 'P', true);             // 鵪鶉：取下的那一塊，A 在前、P 在後
    if (!revealed) piece(X(t0), X(t1), bot, 'P', 'A', false);   // 雞胚：轉 180° 後，P 朝前、A 朝後
    // 取下 → 轉 180° → 移植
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

  // 兩段 rhombomere 放在一起：一群細胞點點，看會不會混在一起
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

  function render() {
    clearTimers(); RC.hidePop();
    const P = RC.P, e = RC.EXPS.find(x => x.id === cur);
    svg.innerHTML = ''; RC.resetIds();
    VW = Math.max(360, Math.round(svg.parentElement.clientWidth || 800));
    X0 = VW < 720 ? 64 : 96; X1 = VW - 8; XW = X1 - X0;
    [R0, R1] = e.range || [0, 1];
    const defs = el('defs', {}, svg);
    renderChips(e);
    document.getElementById('q').textContent = e.q;
    let y = e.mix ? mixScene(e.cases[caseIdx], P) : e.graft ? graftScene(e, P, defs) : stripScene(e, P, defs);
    // 推理：看結果之後寫在圖裡
    const fs = 12.5, chain = e.mix ? e.cases[caseIdx].chain : e.chain;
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
    sub.hidden = !e.mix;
    if (e.mix) mk(sub, e.cases, (it, k) => k === caseIdx, (it, k) => { caseIdx = k; });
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
