// 圖解庫：各種機制小圖（細胞、分子尺度），所有互動圖共用。點「圖解」標籤時，畫在跳出的說明框裡。
// 標題和說明句寫在 .md 的「圖解〔代號〕」；這裡只有畫法和圖上的短標籤（標籤的字也要出現在 .md 的說明裡）。
// 每個 draw 在寬 420 的範圍裡畫圖，放不下時整體縮小；回傳用掉的高度。
(() => {
  const { el, text, wrap } = RC;
  const W = 420;
  const arrow = (g, x1, y1, x2, y2, col, w = 1.8) => {
    el('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': w }, g);
    const a = Math.atan2(y2 - y1, x2 - x1), L = 7;
    el('path', { d: `M${x2},${y2} L${x2 - L * Math.cos(a - 0.45)},${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)},${y2 - L * Math.sin(a + 0.45)} z`, fill: col }, g);
  };
  const tee = (g, x1, y1, x2, y2, col) => {
    el('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': 2 }, g);
    const a = Math.atan2(y2 - y1, x2 - x1), px = Math.sin(a) * 6, py = -Math.cos(a) * 6;
    el('line', { x1: x2 - px, y1: y2 - py, x2: x2 + px, y2: y2 + py, stroke: col, 'stroke-width': 2.4 }, g);
  };
  const scaled = (g, avail) => {
    const s = Math.min(1, avail / W);
    return { g: el('g', { transform: `scale(${s})` }, g), s };
  };
  const lines = (g, x, y, s, fs, maxW, attrs = {}) => {
    const ls = wrap(s, fs, maxW);
    ls.forEach((ln, k) => text(g, x, y + k * (fs + 3), ln, Object.assign({ 'font-size': fs, fill: 'var(--ink-2)' }, attrs)));
    return ls.length * (fs + 3);
  };
  const wnt = (g, x, y) => {   // Wnt：畫成十字形的小塊
    el('rect', { x: x - 9, y: y - 4, width: 18, height: 8, rx: 4, fill: '#E0B27A' }, g);
    el('rect', { x: x - 4, y: y - 9, width: 8, height: 18, rx: 4, fill: '#E0B27A' }, g);
  };
  const receptors = (g, x, mem, P) => {   // LRP5／6（直條）＋ Frizzled（七次穿膜，畫成波浪）
    el('rect', { x, y: mem - 28, width: 8, height: 44, rx: 2, fill: '#8B2A2A' }, g);
    let d = `M${x + 18},${mem + 12}`;
    for (let k = 0; k < 7; k++) d += ` l0,${k % 2 ? 32 : -32} l4,0`;
    el('path', { d, fill: 'none', stroke: P.INH, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
  };

  const tm = (g, x, mem, n, col, faded) => {
    let d = `M${x},${mem + 12}`;
    for (let k = 0; k < n; k++) d += ` l0,${k % 2 ? 24 : -24} l4,0`;
    el('path', { d, fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: faded ? 0.3 : 1 }, g);
    return x + n * 4;
  };
  const box = (g, cx, y, w, s, col, on) => {
    el('rect', { x: cx - w / 2, y, width: w, height: 18, rx: 4, fill: col, 'fill-opacity': on ? 0.85 : 0.25, stroke: col }, g);
    text(g, cx, y + 13, s, { 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: on ? RC.inkOn(col) : 'var(--ink)' });
  };

  RC.MECH = {
    'wnt-block': { title: (RC.MECH_TEXT['wnt-block'] || {}).title, draw: (host, P, avail) => {
      const { g, s } = scaled(host, avail), mem = 64;
      [[0, '沒有抑制物'], [220, '有抑制物（前端）']].forEach(([ox, t]) => {
        text(g, ox + 100, 10, t, { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: 'var(--ink)' });
        el('rect', { x: ox + 8, y: mem - 3, width: 186, height: 6, rx: 3, fill: 'var(--line)' }, g);
      });
      receptors(g, 64, mem, P); wnt(g, 78, mem - 34);
      text(g, 60, mem + 30, 'LRP5／6', { 'text-anchor': 'end', 'font-size': 10.5 });
      text(g, 110, mem + 30, 'Frizzled', { 'text-anchor': 'middle', 'font-size': 10.5 });
      text(g, 96, mem - 36, 'Wnt', { 'font-size': 10.5, fill: 'var(--ink)' });
      arrow(g, 150, mem + 6, 150, mem + 30, P.PROM);
      text(g, 100, mem + 50, '訊號傳進細胞 → 中腦', { 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--ink)' });
      receptors(g, 284, mem, P); wnt(g, 360, 30);
      text(g, 374, 26, 'Wnt', { 'font-size': 10.5, fill: 'var(--ink)' });
      tee(g, 262, 24, 348, 28, P.INHIB);
      text(g, 258, 28, 'Cerberus', { 'text-anchor': 'end', 'font-size': 10.5, fill: P.INHIB, 'font-weight': 700 });
      tee(g, 410, 50, 370, 36, P.INHIB);
      text(g, 414, 62, 'sFRP', { 'text-anchor': 'end', 'font-size': 10.5, fill: P.INHIB, 'font-weight': 700 });
      tee(g, 246, 50, 282, 42, P.INHIB);
      text(g, 244, 58, 'Dkk', { 'text-anchor': 'end', 'font-size': 10.5, fill: P.INHIB, 'font-weight': 700 });
      arrow(g, 370, mem + 6, 370, mem + 30, P.UNK);
      el('line', { x1: 362, y1: mem + 12, x2: 378, y2: mem + 24, stroke: P.INHIB, 'stroke-width': 2.2 }, g);
      text(g, 320, mem + 50, '訊號傳不進細胞 → 保持前腦', { 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--ink)' });
      const h = mem + 58 + lines(g, 0, mem + 70, RC.MECH_TEXT['wnt-block'].cap, 10.5, W);
      return h * s;
    } },

    'ra-hox': { title: (RC.MECH_TEXT['ra-hox'] || {}).title, draw: (host, P, avail) => {
      const { g, s } = scaled(host, avail);
      el('rect', { x: 96, y: 2, width: 322, height: 104, rx: 20, fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 1.4 }, g);
      text(g, 410, 18, '細胞', { 'text-anchor': 'end', 'font-size': 10.5 });
      el('ellipse', { cx: 290, cy: 60, rx: 118, ry: 40, fill: 'none', stroke: 'var(--ink-3)', 'stroke-dasharray': '5 3' }, g);
      text(g, 372, 34, '細胞核', { 'text-anchor': 'end', 'font-size': 10.5 });
      [[22, 38], [44, 58], [26, 78]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 5, fill: P.RA }, g));
      text(g, 34, 100, 'RA', { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: P.RA });
      arrow(g, 56, 58, 196, 58, P.RA);
      text(g, 134, 50, '進入細胞核', { 'text-anchor': 'middle', 'font-size': 10.5 });
      el('line', { x1: 188, x2: 400, y1: 84, y2: 84, stroke: 'var(--ink-2)', 'stroke-width': 3 }, g);
      el('rect', { x: 204, y: 79, width: 36, height: 10, rx: 3, fill: P.RA, 'fill-opacity': 0.6 }, g);
      text(g, 222, 102, 'RARE', { 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700 });
      el('ellipse', { cx: 222, cy: 66, rx: 22, ry: 11, fill: P.CYP, 'fill-opacity': 0.3, stroke: P.CYP }, g);
      el('circle', { cx: 210, cy: 62, r: 4, fill: P.RA }, g);
      text(g, 228, 70, 'RAR', { 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700 });
      el('rect', { x: 290, y: 76, width: 90, height: 16, rx: 3, fill: P.HOX }, g);
      text(g, 335, 88, 'Hox 基因', { 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: RC.inkOn(P.HOX) });
      arrow(g, 246, 68, 292, 78, P.PROM);
      text(g, 272, 62, '開啟', { 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: P.PROM });
      const h = 112 + lines(g, 0, 124, RC.MECH_TEXT['ra-hox'].cap, 10.5, W);
      return h * s;
    } },

    'eph-repel': { title: (RC.MECH_TEXT['eph-repel'] || {}).title, draw: (host, P, avail) => {
      const { g, s } = scaled(host, avail);
      el('rect', { x: 0, y: 14, width: 198, height: 66, rx: 14, fill: P.EPHA, 'fill-opacity': 0.12, stroke: P.EPHA }, g);
      el('rect', { x: 222, y: 14, width: 198, height: 66, rx: 14, fill: P.EPHRIN, 'fill-opacity': 0.12, stroke: P.EPHRIN }, g);
      text(g, 4, 10, 'r3 的細胞（帶 EphA）', { 'font-size': 11, 'font-weight': 700, fill: P.EPHA });
      text(g, 416, 10, 'r4 的細胞（帶 ephrin）', { 'text-anchor': 'end', 'font-size': 11, 'font-weight': 700, fill: P.EPHRIN });
      el('rect', { x: 190, y: 38, width: 20, height: 10, rx: 5, fill: P.EPHA }, g);
      el('line', { x1: 194, x2: 194, y1: 48, y2: 62, stroke: P.EPHA, 'stroke-width': 3.5 }, g);
      el('circle', { cx: 217, cy: 43, r: 7, fill: P.EPHRIN }, g);
      text(g, 184, 36, 'EphA', { 'text-anchor': 'end', 'font-size': 10.5, fill: 'var(--ink)' });
      text(g, 228, 36, 'ephrin', { 'font-size': 10.5, fill: 'var(--ink)' });
      arrow(g, 186, 58, 132, 70, P.PROM);
      text(g, 70, 64, 'forward signaling', { 'text-anchor': 'middle', 'font-size': 10.5 });
      arrow(g, 232, 58, 288, 70, P.PROM);
      text(g, 352, 64, 'reverse signaling', { 'text-anchor': 'middle', 'font-size': 10.5 });
      arrow(g, 150, 98, 96, 98, P.EPHA, 2);
      arrow(g, 270, 98, 324, 98, P.EPHRIN, 2);
      text(g, 210, 102, '都往回退', { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: 'var(--ink)' });
      const h = 112 + lines(g, 0, 122, RC.MECH_TEXT['eph-repel'].cap, 10.5, W);
      return h * s;
    } },
    'shh-gli': { title: (RC.MECH_TEXT['shh-gli'] || {}).title, draw: (host, P, avail) => {
      const { g, s } = scaled(host, avail), mem = 42;
      [[0, '沒有 Shh'], [220, '有 Shh']].forEach(([ox, t]) => {
        text(g, ox + 100, 10, t, { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: 'var(--ink)' });
        el('rect', { x: ox + 8, y: mem - 3, width: 186, height: 6, rx: 3, fill: 'var(--line)' }, g);
      });
      // 沒有 Shh：PTC 抑制 SMO → Gli 成為抑制型 → 目標基因關
      const p1 = tm(g, 34, mem, 9, P.CL1), s1 = tm(g, 118, mem, 7, P.MN);
      text(g, 50, mem + 36, 'PTC', { 'text-anchor': 'middle', 'font-size': 10.5 });
      text(g, 130, mem + 36, 'SMO', { 'text-anchor': 'middle', 'font-size': 10.5 });
      tee(g, p1 + 4, mem + 20, 112, mem + 20, P.INHIB);
      text(g, 100, mem + 66, 'Gli 成為抑制型', { 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--ink)' });
      tee(g, 100, mem + 72, 100, mem + 86, P.INHIB);
      box(g, 100, mem + 88, 108, '目標基因：關', P.UNK, false);
      // 有 Shh：Shh 和 PTC 結合 → PTC 不再抑制 SMO → SMO 使 Gli 成為活化型 → 目標基因開
      tm(g, 254, mem, 9, P.CL1, true); tm(g, 338, mem, 7, P.MN);
      el('circle', { cx: 270, cy: mem - 22, r: 8, fill: P.SHH }, g);
      text(g, 258, mem - 24, 'Shh', { 'text-anchor': 'end', 'font-size': 10.5, 'font-weight': 700, fill: P.SHH });
      text(g, 270, mem + 36, 'PTC（被抑制）', { 'text-anchor': 'middle', 'font-size': 10.5 });
      text(g, 350, mem + 36, 'SMO', { 'text-anchor': 'middle', 'font-size': 10.5 });
      arrow(g, 350, mem + 41, 338, mem + 53, P.PROM);
      text(g, 320, mem + 66, 'Gli 成為活化型', { 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--ink)' });
      arrow(g, 320, mem + 72, 320, mem + 86, P.PROM);
      box(g, 320, mem + 88, 108, '目標基因：開', P.PROM, true);
      const h = mem + 116 + lines(g, 0, mem + 124, RC.MECH_TEXT['shh-gli'].cap, 10.5, W);
      return h * s;
    } },

    'bmp-smad': { title: (RC.MECH_TEXT['bmp-smad'] || {}).title, draw: (host, P, avail) => {
      const { g, s } = scaled(host, avail), mem = 44;
      el('rect', { x: 40, y: mem - 3, width: 340, height: 6, rx: 3, fill: 'var(--line)' }, g);
      text(g, 376, mem - 8, '細胞膜', { 'text-anchor': 'end', 'font-size': 10.5 });
      // 兩種受體：type II、type I
      el('rect', { x: 168, y: mem - 24, width: 12, height: 54, rx: 5, fill: P.CL1 }, g);
      el('rect', { x: 184, y: mem - 24, width: 12, height: 54, rx: 5, fill: P.CL2 }, g);
      text(g, 162, mem + 26, 'type II', { 'text-anchor': 'end', 'font-size': 10.5 });
      text(g, 202, mem + 26, 'type I', { 'font-size': 10.5 });
      el('circle', { cx: 182, cy: mem - 34, r: 10, fill: P.BMP }, g);
      text(g, 166, mem - 36, 'BMP', { 'text-anchor': 'end', 'font-size': 10.5, 'font-weight': 700, fill: P.BMP });
      text(g, 196, mem - 36, '和兩種受體結合', { 'font-size': 10.5 });
      arrow(g, 192, mem + 32, 230, mem + 52, P.PROM);
      el('ellipse', { cx: 262, cy: mem + 60, rx: 44, ry: 11, fill: P.BMP, 'fill-opacity': 0.25, stroke: P.BMP }, g);
      text(g, 262, mem + 64, 'SMAD1／5／8', { 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700 });
      el('ellipse', { cx: 262, cy: mem + 83, rx: 30, ry: 10, fill: 'var(--line)', stroke: 'var(--ink-3)' }, g);
      text(g, 262, mem + 87, 'SMAD4', { 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700 });
      text(g, 312, mem + 64, '活化', { 'font-size': 10.5 });
      text(g, 298, mem + 87, '一起', { 'font-size': 10.5 });
      arrow(g, 262, mem + 94, 262, mem + 110, P.PROM);
      el('rect', { x: 150, y: mem + 112, width: 224, height: 24, rx: 12, fill: 'none', stroke: 'var(--ink-3)', 'stroke-dasharray': '5 3' }, g);
      text(g, 262, mem + 128, '細胞核：調控基因的轉錄', { 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--ink)' });
      const h = mem + 144 + lines(g, 0, mem + 154, RC.MECH_TEXT['bmp-smad'].cap, 10.5, W);
      return h * s;
    } },
  };
})();
