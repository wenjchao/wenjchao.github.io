// 背腹分區步驟圖：機制小圖（細胞、分子尺度）。點相關的箭頭或名稱旁的「圖解」時，畫在跳出的說明框裡。
// 每個 draw 在寬 420 的範圍裡畫圖，放不下時整體縮小；回傳用掉的高度。
// 內容來源：第 5 講 V2 第 13 頁（Hedgehog 訊號）、第 19–20 頁（TGF-β superfamily）。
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
  // 多次穿過細胞膜的蛋白質（PTC、SMO）：畫成上下來回的波浪；回傳右緣的 x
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
    shh: { title: 'Shh 怎麼把訊號傳進細胞', draw: (host, P, avail) => {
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
      const h = mem + 116 + lines(g, 0, mem + 124, 'Shh 和 PTC 結合 → PTC 不再抑制 SMO → SMO 使 Gli（一種 TF）成為活化型 → 開啟目標基因；沒有 Shh 時，PTC 抑制 SMO，Gli 是抑制型，目標基因關著', 10.5, W);
      return h * s;
    } },

    bmp: { title: 'BMP 怎麼把訊號傳進細胞', draw: (host, P, avail) => {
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
      const h = mem + 144 + lines(g, 0, mem + 154, 'BMP、GDF 和細胞膜上的 type I、type II 受體結合 → 活化 SMAD1／5／8 → 和 SMAD4 一起進入細胞核，調控基因的轉錄；同一家族的 TGF-β、activin 走另一支（SMAD2／3）', 10.5, W);
      return h * s;
    } },
  };
})();
