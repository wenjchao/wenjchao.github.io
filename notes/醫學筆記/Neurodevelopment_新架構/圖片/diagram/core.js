// 互動圖共用的小工具（所有圖都用這一份）：畫 SVG、量字寬、換行、主題、外框高度、說明框、避免重疊；還有共用的配色。
window.RC = window.RC || {};
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  RC.NS = NS;
  RC.el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) {
      const v = attrs[k];
      if ((k === 'fill' || k === 'stroke') && typeof v === 'string' && v.startsWith('var(')) e.style.setProperty(k, v);
      else e.setAttribute(k, v);
    }
    if (parent) parent.appendChild(e);
    return e;
  };
  RC.text = (parent, x, y, s, attrs = {}) => {
    const t = RC.el('text', Object.assign({ x, y, 'font-size': 12, fill: 'var(--ink-2)' }, attrs), parent);
    t.textContent = s; return t;
  };
  // 字寬（估計；英文略估大，比較保險）
  RC.tw = (s, fs) => [...s].reduce((w, ch) => w + (/[⺀-￯]/.test(ch) ? fs : fs * 0.58), 0);
  RC.pick = (opts, room, fs) => opts.find(s => RC.tw(s, fs) <= room) ?? opts[opts.length - 1];
  // 換行：在「；」「，」「、」「：」和空白之後斷，括號之前斷；一段太長再按字切
  RC.wrap = (s, fs, maxW) => {
    const parts = s.split(/(?<=[；，、： ])|(?=（)/).filter(Boolean);   // 可以斷行的地方：標點、空白之後，括號之前
    const lines = []; let cur = '';
    const push = p => {
      if (RC.tw(cur + p, fs) <= maxW) { cur += p; return; }
      if (cur.trim()) lines.push(cur.trim());
      cur = '';
      if (RC.tw(p, fs) <= maxW) { cur = p.trimStart(); return; }
      for (const ch of p) { if (RC.tw(cur + ch, fs) > maxW && cur) { lines.push(cur); cur = ''; } cur += ch; }
    };
    parts.forEach(push);
    if (cur.trim()) lines.push(cur.trim());
    // 行首不放收尾的標點：移回上一行
    for (let k = 1; k < lines.length; k++) while (/^[）」，、；。]/.test(lines[k])) { lines[k - 1] += lines[k][0]; lines[k] = lines[k].slice(1); }
    return lines.filter(Boolean);
  };
  // 課本的圖：.md 裡只寫檔名；圖放在這個資料夾的上一層（圖片/）
  RC.imgSrc = s => /^([a-z]+:|\/|\.)/i.test(s) ? s : '../' + s;
  RC.textLines = (parent, x, y, lines, attrs = {}, lh = 13) => {
    const t = RC.text(parent, x, y, '', attrs);
    lines.forEach((ln, k) => { const ts = RC.el('tspan', { x, dy: k ? lh : 0 }, t); ts.textContent = ln; });
    return t;
  };
  let gid = 0;
  RC.resetIds = () => { gid = 0; };
  RC.gradient = (defs, color, stops) => {
    const id = 'g' + (++gid);
    const g = RC.el('linearGradient', { id, x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
    stops.forEach(([o, a]) => RC.el('stop', { offset: o, 'stop-color': color, 'stop-opacity': a }, g));
    return `url(#${id})`;
  };
  RC.profileStops = s => {
    switch (s.prof) {
      case 'up': return [[0, 0.12], [1, 0.95]];
      case 'down': return [[0, 0.95], [1, 0.12]];
      case 'fade': return [[0, 0.7], [1, 0]];
      case 'peak': { const p = (s.peak - s.f) / (s.t - s.f); return [[0, 0.08], [p, 0.95], [1, s.end ?? 0.3]]; }
      default: return [[0, s.a ?? 0.88], [1, s.a ?? 0.88]];
    }
  };

  // ---------- 顏色（淺色／深色）：所有互動圖共用這一份；各圖的 .md 可以寫「配色：RA＝橘」改用別的顏色（見 parse.js） ----------
  RC.PAL = {
    light: { FGF: '#2F6FD0', INH: '#7B5BB5', CYP: '#12808B', RA: '#2E8B57', WNT: '#D1453B',
      TFA: '#C9822B', TFB: '#8A5A2B', CDX: '#5C6F8A', HOX: '#A0522D', KROX: '#B7791F', KREIS: '#6B8E23',
      EPHA: '#C2477F', EPHRIN: '#D07A56', PROM: '#34435C', INHIB: '#C2185B', UNK: '#7C8594',
      REG: '#EEF1F5', REGLINE: '#C6CDD7',
      BMP: '#3F8A45', SHH: '#C8347F', NC: '#8C6E54',
      CL1: '#3569B0', CL2: '#7B4FB5', CLA: '#2F8F8A', CLB: '#8A6A3A',
      V0: '#E07B39', V1: '#C9A227', V2: '#6E9F3A', MN: '#C0392B', V3: '#8E5E9E',
      橘: '#D07A1A', 紅: '#B42318', 黃: '#D8C64A', 深黃: '#A89A1C' },
    dark: { FGF: '#6FA3F2', INH: '#AD8FE6', CYP: '#4CC3CF', RA: '#5CC98A', WNT: '#F07A70',
      TFA: '#F2B560', TFB: '#D39A63', CDX: '#9FB2CC', HOX: '#E08A5C', KROX: '#E6B35A', KREIS: '#A9CC5E',
      EPHA: '#E88AB5', EPHRIN: '#F0A988', PROM: '#C9D2E0', INHIB: '#FF5C9A', UNK: '#8A93A2',
      REG: '#222831', REGLINE: '#3A4250',
      BMP: '#79C77E', SHH: '#F07DB8', NC: '#C4A688',
      CL1: '#7FA8EA', CL2: '#B596E8', CLA: '#5CC6BF', CLB: '#C9A574',
      V0: '#F29B63', V1: '#E6C555', V2: '#9FCB6A', MN: '#F07A6B', V3: '#C49AD6',
      橘: '#F2A64E', 紅: '#FF6B5E', 黃: '#D8C64A', 深黃: '#A89A1C' },
  };
  RC.P = RC.PAL.light;
  // 色塊上的字：底色亮就用深色字
  RC.inkOn = hex => {
    const n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55 ? '#1B2130' : '#FFFFFF';
  };

  // ---------- 主題：跟著閱讀程式 ----------
  RC.onTheme = [];
  const parentDoc = () => { try { return window.parent !== window ? window.parent.document : null; } catch (e) { return null; } };
  function syncTheme() {
    let d = matchMedia('(prefers-color-scheme: dark)').matches;
    const pd = parentDoc();
    if (pd) {
      try {
        const cs = getComputedStyle(pd.documentElement);
        const scheme = (cs.colorScheme || '').trim();
        if (scheme.includes('dark')) d = true; else if (scheme.includes('light')) d = false;
        ['--ink', '--ink-2', '--ink-3', '--line', '--accent', '--card'].forEach(v => {
          const val = cs.getPropertyValue(v).trim();
          if (val) document.documentElement.style.setProperty(v, val);
        });
      } catch (e) { /* 不同來源：用自己的顏色 */ }
    }
    if (new URLSearchParams(location.search).has('dark')) d = true;   // 檢查用：?dark 強制深色
    // 頁面的背景色（從 iframe 往外找第一個不透明的背景）：說明文字的外框用它，壓在線上時線看起來從字後面經過
    let bg = '';
    try {
      for (let e = window.frameElement; e && !bg; e = e.parentElement) {
        const c = getComputedStyle(e).backgroundColor;
        if (c && c !== 'transparent' && !/^rgba\(.*,\s*0\)$/.test(c)) bg = c;
      }
    } catch (e) { /* 不同來源 */ }
    document.documentElement.style.setProperty('--bg', bg || (d ? '#1B1F26' : '#FFFFFF'));
    RC.P = d ? RC.PAL.dark : RC.PAL.light;
    document.documentElement.dataset.theme = d ? 'dark' : 'light';
    RC.onTheme.forEach(f => f());
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncTheme);
  const pd = parentDoc();
  if (pd) new MutationObserver(syncTheme).observe(pd.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-style', 'class'] });
  RC.start = () => document.addEventListener('DOMContentLoaded', syncTheme);

  // ---------- 說明框：點名詞、色塊、? 時出現 ----------
  const box = document.createElement('div');
  box.className = 'pop'; box.hidden = true; box.setAttribute('role', 'dialog');
  document.body.appendChild(box);
  const hide = () => { box.hidden = true; box._a = null; RC.fitFrame(); };
  // msg：一段文字，或 { text, mech }：mech 是機制小圖的名稱（RC.MECH），畫在文字下面
  RC.pop = (anchor, msg) => {
    if (!box.hidden && box._a === anchor) return hide();
    box.textContent = '';
    const m = typeof msg === 'string' ? { text: msg } : msg;
    (m.text || '').split('\n').filter(Boolean).forEach(p => { const d = document.createElement('p'); d.textContent = p; box.appendChild(d); });
    const wrapEl = document.querySelector('.wrap'), wr = wrapEl.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
    const w = Math.min(m.mech ? 460 : 340, wr.width - 12);
    if (m.mech && RC.MECH && RC.MECH[m.mech]) {
      const mk = RC.MECH[m.mech], h = document.createElement('p');
      h.className = 'pop-title'; h.textContent = mk.title; box.appendChild(h);
      const sv = document.createElementNS(NS, 'svg'), g = RC.el('g', {}, sv);
      const ht = mk.draw(g, RC.P, w - 24);
      sv.setAttribute('viewBox', `0 0 ${w - 24} ${Math.ceil(ht + 4)}`); sv.setAttribute('role', 'img'); sv.setAttribute('aria-label', mk.title);
      box.appendChild(sv);
    }
    box.hidden = false; box._a = anchor;
    box.style.width = w + 'px';
    box.style.left = Math.max(4, Math.min(wr.width - w - 4, ar.left - wr.left + ar.width / 2 - w / 2)) + 'px';
    box.style.top = (ar.bottom - wr.top + 6) + 'px';
    RC.fitFrame();
  };
  RC.hidePop = hide;
  document.addEventListener('click', e => { if (!box.hidden && !box.contains(e.target) && !e.target.closest('[data-pop]')) hide(); });
  RC.clickable = (node, msg) => {
    node.setAttribute('data-pop', ''); node.setAttribute('tabindex', 0); node.setAttribute('role', 'button');
    node.addEventListener('click', e => { e.stopPropagation(); RC.pop(node, msg); });
    node.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); RC.pop(node, msg); } });
  };

  // ---------- 嵌在筆記裡時，讓外框跟著內容長高 ----------
  // 外框會長到和內容一樣高，裡面就不需要捲軸；捲軸一下出現、一下消失，寬度會跟著變，整張圖就會縮放、上下移動
  try { if (window.frameElement) document.documentElement.style.overflow = 'hidden'; } catch (e) { /* 不同來源：保留捲軸 */ }
  RC.fitFrame = () => {
    try {
      const fe = window.frameElement;
      if (!fe) return;
      const wr = document.querySelector('.wrap').getBoundingClientRect();
      let h = wr.height;
      if (!box.hidden) h = Math.max(h, box.getBoundingClientRect().bottom - wr.top);
      fe.style.height = Math.ceil(h + 8) + 'px';
    } catch (e) { /* 不同來源：不調整 */ }
  };
  RC.onResize = [];
  let lastW = 0, rt = null;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const w = document.querySelector('.wrap').clientWidth;
      if (w !== lastW) { lastW = w; RC.hidePop(); RC.onResize.forEach(f => f()); } else RC.fitFrame();
    }, 120);
  });

  // ---------- 避免重疊：記下已經佔用的矩形和線段 ----------
  RC.Occ = class {
    constructor() { this.rects = []; this.segs = []; this.bsegs = []; }
    rect(x, y, w, h, pad = 2) { this.rects.push({ x: x - pad, y: y - pad, w: w + 2 * pad, h: h + 2 * pad }); }
    seg(x1, y1, x2, y2) { this.segs.push([x1, y1, x2, y2]); }
    bseg(x1, y1, x2, y2) { this.bsegs.push([x1, y1, x2, y2]); }   // 界線：strict 時才算佔位
    hits(r, strict = true) {
      if (this.rects.some(o => r.x < o.x + o.w && r.x + r.w > o.x && r.y < o.y + o.h && r.y + r.h > o.y)) return true;
      return (strict ? this.segs.concat(this.bsegs) : this.segs).some(([x1, y1, x2, y2]) => {
        const n = Math.max(8, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 3));   // 每 3px 取一點，長線才不會跳過矮的字
        for (let k = 0; k <= n; k++) {
          const x = x1 + (x2 - x1) * k / n, y = y1 + (y2 - y1) * k / n;
          if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
        }
        return false;
      });
    }
  };
})();
