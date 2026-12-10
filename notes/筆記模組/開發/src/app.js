'use strict';
/* =====================================================================
   筆記模組 viewer
   結構：CONFIG（設定）→ Util → Parse（切 .md）→ Refs（[[連結]]）→ Store（索引）
         → MD（Markdown 渲染）→ Cards（卡片／晶片）→ Sources（讀寫來源）
         → Editor → App
   想改行為，多半只要改 CONFIG。
   ===================================================================== */

const CONFIG = {
  appName: '筆記模組',
  // 切法：'headings' = 「# 標題 / ## 摘要 / ## 內文」；'separator' = 標題後第一條 --- 之前是摘要
  format: 'headings',
  summaryHeadings: ['摘要', 'summary', '簡介', 'abstract'],
  bodyHeadings: ['內文', '正文', '內容', 'body', 'content'],
  // [[模組|模式]] 可用的模式別名
  modeAliases: { '1': 1, '標題': 1, 'title': 1, 't': 1,
                 '2': 2, '摘要': 2, 'summary': 2, 's': 2,
                 '3': 3, '全文': 3, '內文': 3, 'full': 3, 'body': 3, 'f': 3, 'all': 3 },
  // [[模組|膠囊]] 的外觀別名：card 卡片（預設，有框）、flat 膠囊（R91 定名；舊名扁平永久相容）、group 群組縮排（無框，內容縮排在標題底下）
  styleAliases: { '卡片': 'card', 'card': 'card', '膠囊': 'flat', '扁平': 'flat', 'flat': 'flat', '平': 'flat', '群組縮排': 'group', '群組': 'group', '縮排': 'group', 'group': 'group' },
  defaultMode: 1,          // [[模組]] 沒寫模式時
  inlineExpandMode: 2,     // 段落中的晶片按 ▾ 展開時至少顯示到
  maxDepth: 10,            // 巢狀深度上限（防止無限展開）
  home: ['首頁', 'index', 'README', 'readme', '使用說明'],   // 沒有指定模組時優先顯示
  pollMs: 2000,            // 資料夾／本機伺服器：檢查檔案變動的間隔
  staticPollMs: 60000,     // 靜態網站（GitHub Pages）：檢查間隔
  fetchParallel: 16,       // HTTP 來源逐檔抓 .md 內容時同時在途的請求上限（幾千個一起 fetch 會被瀏覽器拒絕，D55）
  markdown: { gfm: true, breaks: true },   // breaks: 單一換行就換行（筆記比較直覺）
  math: true,              // $…$、$$…$$、\(…\)、\[…\] 用 KaTeX 渲染（false 就維持純文字）
  newModuleTemplate: name => `# ${name}\n\n## 摘要\n\n\n\n## 內文\n\n`,
  mdExts: ['md', 'markdown', 'txt'],
  imageExts: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif', 'bmp'],
  imageFolder: '圖片',     // 在編輯器貼上／拖入的圖片，存到模組旁邊的這個資料夾
  // 外觀樣式：ink 墨線、card 便條、outline 大綱、sketch 手帳、tab 標籤
  defaultStyle: 'ink',
  styles: { ink: '墨線', card: '便條', outline: '大綱', sketch: '手帳', tab: '標籤' },
  showStylePicker: true,   // false 可把右上角的樣式選單藏起來（鎖定 defaultStyle）
  editorDefault: 'wysiwyg',   // 第一次進編輯器用哪種模式：'wysiwyg' 直觀編輯、'source' 原始碼（之後記住上次用的）
  rememberCards: true,        // 記住每一頁卡片的展開／收合狀態（R22）；false 就每次都照連結的預設
  autosave: 'local',          // 頁面即編輯器（R100、D53）：'local'＝資料夾／serve.py 停止打字後自動寫回、GitHub 手動；'all'＝連 GitHub 也自動（每次都是一個 commit）；'off'＝只有 ⌘S／儲存
  autosaveMs: 2000,           // 停止打字多久後自動存檔
};

/* ===================== Util ===================== */
const Util = {
  esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  norm: s => String(s).normalize('NFC'),
  /* 輸入法選字中的按鍵：Enter＝確認選字、不是換行（R106、R111）。Chrome 的 keydown 在選字中（isComposing／keyCode 229）；
     Safari 先送 compositionend 才送 keydown，keyCode 不一定是 229——所以 Safari 選字結束後 0.5 秒內的第一個 Enter 也算（只算一次，照 ProseMirror）；
     這時選字已經結束，連瀏覽器自己的換行也擋掉 */
  ime(e) {
    if (e._ime == null) {
      e._ime = !!(e.isComposing || e.keyCode === 229);
      if (!e._ime && e.key === 'Enter' && Util.safari && performance.now() - Util.compEnd < 500) { e._ime = true; Util.compEnd = -Infinity; e.preventDefault(); }
    }
    return e._ime;
  },
  compEnd: -Infinity,   // 最近一次選字結束的時間（App 啟動時掛 compositionend）
  safari: /Apple Computer/.test(navigator.vendor || ''),
  ext: p => (p.split('.').pop() || '').toLowerCase(),
  isMd: p => CONFIG.mdExts.includes(Util.ext(p)),
  isImage: p => CONFIG.imageExts.includes(Util.ext(p)),
  pathToId: p => Util.norm(p).replace(/\\/g, '/').replace(/^\.?\//, '').replace(/\.(md|markdown|txt)$/i, ''),
  basename: p => p.split('/').pop(),
  dirname: p => p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '',
  join(dir, rel) {
    if (rel.startsWith('/')) return rel.slice(1);
    const parts = dir ? dir.split('/') : [];
    for (const seg of rel.split('/')) { if (seg === '..') parts.pop(); else if (seg && seg !== '.') parts.push(seg); }
    return parts.join('/');
  },
  /* 從 fromDir 走到 toPath 的相對路徑（搬移模組時改寫圖片與 .md 連結用）：'a/b' → 'a/c/x' 得 'c/x'；'a/b' → 'd/x' 得 '../../d/x' */
  relPath(fromDir, toPath) {
    const a = fromDir ? fromDir.split('/') : [], b = toPath.split('/');
    let i = 0; while (i < a.length && i < b.length - 1 && a[i] === b[i]) i++;
    return '../'.repeat(a.length - i) + b.slice(i).join('/');
  },
  encodePath: p => p.split('/').map(encodeURIComponent).join('/'),
  hashFor: id => '#/' + encodeURIComponent(id),
  idFromHash() { const h = location.hash; if (!h.startsWith('#/')) return null; try { return decodeURIComponent(h.slice(2)); } catch { return h.slice(2); } },
  debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; },
  fmtTime: d => new Date(d).toLocaleString('zh-TW', { hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
  isIOS: () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  collator: new Intl.Collator('zh-Hant', { numeric: true, sensitivity: 'base' }),
  wordCount(t) { return ((t.match(/[㐀-鿿豈-﫿]/g) || []).length + (t.match(/[A-Za-z0-9_]+/g) || []).length); },
  stamp: f => f.lastModified + ':' + f.size,
  // 標題裡的 $…$ 也用 KaTeX 畫（側欄、卡片、根標題），其餘文字照常跳脫
  /* 卡片標題與晶片文字：行內格式照常渲染（R67——顯示文字可用粗體、底線、刪除線、行內碼、數學式）。
     連結與圖片在標題裡不合法（標題本身就是連結）→ 拆殼／移除；含 [[ 的照原樣顯示避免巢狀解析 */
  inlineHtml(seg) {
    if (seg.includes('[[')) return Util.esc(seg);
    try { return String(marked.parseInline(seg)).replace(/<img\b[^>]*>/gi, '').replace(/<\/?a\b[^>]*>/gi, ''); }
    catch { return Util.esc(seg); }
  },
  titleHtml(t) {
    t = String(t);
    if (!CONFIG.math || typeof katex === 'undefined' || !t.includes('$')) return Util.inlineHtml(t);
    return t.split(/(\$[^$\n]+?\$)/).map(seg => {
      if (seg.length > 2 && seg.startsWith('$') && seg.endsWith('$')) { try { return katex.renderToString(seg.slice(1, -1), { throwOnError: false, strict: 'ignore' }); } catch { return Util.esc(seg); } }
      return Util.inlineHtml(seg);
    }).join('');
  },
};

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const c of children.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}

const ICON = {
  chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  chev2: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 6 6 6-6 6"/><path d="m13 6 6 6-6 6"/></svg>',   // R84：全文＝兩個箭頭（隨 CSS 轉 90° 變成雙下）
  pen: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  triBold: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5 19 12 7 20.5z" fill="currentColor"/></svg>',   // 群組縮排用的實心粗箭頭
  tri2: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5 12.5 12 4 19z" fill="currentColor"/><path d="M12 5 20.5 12 12 19z" fill="currentColor"/></svg>',   // R84：群組縮排的全文＝兩個實心三角
  merge: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 14-5-5 5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v5"/></svg>',   // 併回（R47）
  open: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6"/></svg>',   // 開啟模組（可編輯頁面的卡片標題是文字欄，R100）
};

/* ===================== Parse：把一個 .md 切成 標題／摘要／內文 ===================== */
const Parse = {
  frontmatter(text) {
    const m = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
    if (!m) return { meta: {}, rest: text, raw: '' };
    const meta = {}; let last = null;
    for (const line of m[1].split('\n')) {
      const mm = /^([\w\-㐀-鿿]+)\s*:\s*(.*)$/.exec(line);
      if (mm) { meta[mm[1]] = mm[2].trim().replace(/^(["'])(.*)\1$/, '$2'); last = mm[1]; continue; }
      const li = /^\s*-\s+(.+)$/.exec(line);   // YAML 清單：tags:\n  - a\n  - b
      if (li && last) { if (!Array.isArray(meta[last])) meta[last] = meta[last] ? [meta[last]] : []; meta[last].push(li[1].trim().replace(/^(["'])(.*)\1$/, '$2')); }
    }
    return { meta, rest: text.slice(m[0].length), raw: m[0] };   // raw：編輯器存檔時原樣保留
  },
  /* 標籤（R37）：frontmatter 的 tags／tag／標籤——接受 [a, b]、a, b、#a #b、YAML 清單；統一成去掉 # 的字串陣列 */
  tags(meta) {
    let v = meta.tags ?? meta.tag ?? meta['標籤'];
    if (v == null) return [];
    const arr = Array.isArray(v) ? v : String(v).replace(/^\[|\]$/g, '').split(/[,，、\s]+/);
    return [...new Set(arr.map(t => String(t).trim().replace(/^#/, '').replace(/^(["'])(.*)\1$/, '$2')).filter(Boolean))];
  },
  title(lines) {
    let i = 0;
    while (i < lines.length && !lines[i].trim()) i++;
    if (i < lines.length) {
      const m = /^#[ \t]+(.+?)[ \t]*#*[ \t]*$/.exec(lines[i]);
      if (m) return { title: m[1].trim(), rest: lines.slice(i + 1) };
      if (i + 1 < lines.length && /^=+\s*$/.test(lines[i + 1]) && lines[i].trim()) return { title: lines[i].trim(), rest: lines.slice(i + 2) };
    }
    return { title: null, rest: lines };
  },
  h2Name(line) {
    const m = /^##[ \t]+(.+?)[ \t]*#*[ \t]*$/.exec(line);
    return m ? m[1].trim().replace(/[:：]$/, '').toLowerCase() : null;
  },
  isFence: l => /^\s{0,3}(```|~~~)/.test(l),
  split(rest) {
    if (CONFIG.format === 'separator') {
      let inFence = false, sep = -1;
      for (let i = 0; i < rest.length; i++) {
        if (this.isFence(rest[i])) inFence = !inFence;
        else if (!inFence && /^\s*-{3,}\s*$/.test(rest[i])) { sep = i; break; }
      }
      return sep === -1 ? { summary: '', body: rest.join('\n'), pre: '' }
                        : { summary: rest.slice(0, sep).join('\n'), body: rest.slice(sep + 1).join('\n'), pre: '' };
    }
    const S = CONFIG.summaryHeadings.map(s => s.toLowerCase()), B = CONFIG.bodyHeadings.map(s => s.toLowerCase());
    const pre = [], sum = [], bod = [];
    let cur = pre, inFence = false, seenBody = false, seenSum = false;
    for (const l of rest) {
      if (this.isFence(l)) { inFence = !inFence; cur.push(l); continue; }
      if (!inFence && !seenBody) {
        const name = this.h2Name(l);
        if (name !== null) {
          if (B.includes(name)) { cur = bod; seenBody = true; continue; }
          if (!seenSum && S.includes(name)) { cur = sum; seenSum = true; continue; }
          if (cur === sum) cur = pre;   // 摘要之後出現別的 ## → 摘要結束，後面算內文
        }
      }
      cur.push(l);
    }
    return { summary: sum.join('\n'), body: pre.concat(bod).join('\n'), pre: pre.join('\n') };
  },
  module(text, path) {
    text = String(text).replace(/\r\n?/g, '\n').replace(/^﻿/, '');
    const { meta, rest: afterFm } = this.frontmatter(text);
    const { title: h1, rest } = this.title(afterFm.split('\n'));
    let { summary, body, pre } = this.split(rest);
    const id = Util.pathToId(path);
    const title = String(meta.title || h1 || Util.basename(id)).trim();
    if (meta.summary && !summary.trim()) summary = String(meta.summary);
    summary = summary.trim(); body = body.trim();
    // linkIndex：改寫連結模式（D26）時，把「摘要／內文裡第 k 個連結」換算成「整個檔案裡第 j 個連結」要用
    const linkIndex = { pre: pre.trim() ? Refs.cards(pre).length : 0, summary: summary ? Refs.cards(summary).length : 0 };
    const taskIndex = { pre: pre.trim() ? TaskWriter.scan(pre).length : 0, summary: summary ? TaskWriter.scan(summary).length : 0 };   // 同 linkIndex，核取方塊用（R38）
    const tags = this.tags(meta), date = meta.date != null ? String(meta.date) : (meta['日期'] != null ? String(meta['日期']) : '');
    return { id, path, title, summary, body, meta, tags, date, raw: text, mtime: 0, links: Refs.extract(summary + '\n' + body), linkIndex, taskIndex };
  },
};

/* ===================== Refs：解析 [[目標|模式|顯示文字]] ===================== */
const Refs = {
  parse(inner, bang) {
    const parts = inner.split('|').map(s => s.trim());
    let target = parts.shift() || '', anchor = null;
    const hi = target.indexOf('#');
    if (hi > 0) { anchor = target.slice(hi + 1); target = target.slice(0, hi); }
    let mode = bang ? 3 : null, style = null, label = null; const opts = [];
    for (const p of parts) {
      if (!p) continue;
      const m = CONFIG.modeAliases[p.toLowerCase()], s = CONFIG.styleAliases[p.toLowerCase()];
      if (m && mode === null) mode = m;
      else if (s && style === null) style = s;
      else if (label === null) label = p;
      else opts.push(p);
    }
    return { target, anchor, mode: mode ?? CONFIG.defaultMode, style: style || 'card', label, opts };
  },
  /* 把解析結果寫回 [[…]]（改寫模式用，D26）：模式 1 不寫字；外觀非卡片才寫（寫回一律用新字「膠囊」，R91） */
  build(ref) {
    const parts = [ref.target + (ref.anchor ? '#' + ref.anchor : '')];
    if (ref.mode === 2) parts.push('摘要'); else if (ref.mode === 3) parts.push('全文');
    if (ref.style === 'flat') parts.push('膠囊');
    else if (ref.style === 'group') parts.push('群組縮排');
    if (ref.label) parts.push(ref.label);
    for (const o of ref.opts || []) parts.push(o);
    return '[[' + parts.join('|') + ']]';
  },
  /* 寫回原文用：連結若在表格格子裡，| 要寫成 \|，否則會被當成格子分隔（R77） */
  escape(raw, ref) { return ref && ref.inTable ? raw.replace(/\|/g, '\\|') : raw; },
  /* 從全文抽出所有連結（反向連結、壞連結用）。用 marked 本身的 lexer 走訪 token，
     所以和畫面上的解析結果一致：程式碼、數學式裡的 [[…]] 自然不算。 */
  extract(text) {
    const out = [];
    const walk = (toks, inTable) => {   // 文件順序（和畫面上卡片／晶片的順序一致；表格先表頭再列）
      for (const t of toks || []) {
        // inTable：在表格格子裡。marked 切格子時已把 \| 還原成 |，所以這裡的 raw 沒有反斜線；寫回原文時要重新跳脫（R77）
        if (t.type === 'modBlock' || t.type === 'modInline') out.push({ ...t.ref, raw: (t.src || t.raw || '').trim(), inTable: !!inTable });
        else if (t.type === 'link' && /\.md$/i.test(t.href || '')) { let h = t.href; try { h = decodeURIComponent(h); } catch {} out.push({ target: h.replace(/\.md$/i, ''), mode: 1, style: 'card', label: null, opts: [], mdlink: true, raw: t.raw, inTable: !!inTable }); }
        if (t.tokens) walk(t.tokens, inTable);
        if (t.items) walk(t.items, inTable);
        if (t.header) for (const cell of t.header) walk(cell.tokens, true);
        if (t.rows) for (const row of t.rows) for (const cell of row) walk(cell.tokens, true);
      }
    };
    try { walk(marked.lexer(String(text || ''))); } catch (e) { console.warn('連結解析失敗', e); }
    return out;
  },
  /* 只要會變成卡片或晶片的連結（排除一般 Markdown 連結），文件順序 */
  cards(text) { return this.extract(text).filter(r => !r.mdlink); },
};

/* ===================== Store：所有模組與索引 ===================== */
const Store = {
  modules: new Map(), assets: new Map(),
  _lower: new Map(), _base: new Map(), _title: new Map(), _back: new Map(), _tags: new Map(),
  clear() { this.modules.clear(); for (const a of this.assets.values()) if (a.objUrl) URL.revokeObjectURL(a.objUrl); this.assets.clear(); this.reindex(); },
  upsert(mod) { this.modules.set(mod.id, mod); },
  remove(id) { this.modules.delete(id); },
  addAsset(a) { this.assets.set(Util.pathToId(a.path) + '.' + Util.ext(a.path), a); },
  list() { return [...this.modules.values()].sort((a, b) => Util.collator.compare(a.path, b.path)); },
  reindex() {
    this._lower.clear(); this._base.clear(); this._title.clear(); this._back.clear(); this._tags.clear();
    const push = (map, k, v) => { const arr = map.get(k) || []; arr.push(v); map.set(k, arr); };
    for (const m of this.list()) {
      this._lower.set(m.id.toLowerCase(), m);
      push(this._base, Util.basename(m.id).toLowerCase(), m);
      push(this._title, m.title.toLowerCase(), m);
      for (const t of m.tags || []) push(this._tags, t, m);
    }
    for (const m of this.modules.values()) {
      for (const ref of m.links) { const t = this.resolve(ref.target, Util.dirname(m.path)); if (t && t.id !== m.id) push(this._back, t.id, m.id); }
    }
    for (const [k, v] of this._back) this._back.set(k, [...new Set(v)]);
  },
  resolve(target, basePath = '') {
    if (!target) return null;
    const t = Util.pathToId(String(target).trim());
    if (!t) return null;
    if (this.modules.has(t)) return this.modules.get(t);
    const rel = Util.join(basePath, t);
    if (rel !== t && this.modules.has(rel)) return this.modules.get(rel);
    const lower = t.toLowerCase();
    if (this._lower.has(lower)) return this._lower.get(lower);
    const bl = Util.basename(t).toLowerCase();
    const byBase = this._base.get(bl); if (byBase && byBase.length) return byBase[0];
    const byTitle = this._title.get(lower); if (byTitle && byTitle.length) return byTitle[0];
    return null;
  },
  /* 只用前兩步（完整 id、相對於所在資料夾）找：搬移時判斷「搬過去還找得到嗎」用，不靠檔名或標題的寬鬆比對 */
  resolveStrict(target, basePath = '') {
    const t = Util.pathToId(String(target || '').trim()); if (!t) return null;
    if (this.modules.has(t)) return this.modules.get(t);
    const rel = Util.join(basePath, t); return (rel !== t && this.modules.has(rel)) ? this.modules.get(rel) : null;
  },
  backlinks(id) { return (this._back.get(id) || []).map(i => this.modules.get(i)).filter(Boolean).sort((a, b) => Util.collator.compare(a.title, b.title)); },
  /* 標籤 → 模組（R37）；tags() 回傳 [[標籤, 數量]] 依數量排序 */
  byTag(tag) { const k = [...this._tags.keys()].find(t => t.toLowerCase() === String(tag).toLowerCase()); return k ? this._tags.get(k) : []; },
  tags() { return [...this._tags.entries()].map(([t, arr]) => [t, arr.length]).sort((a, b) => b[1] - a[1] || Util.collator.compare(a[0], b[0])); },
  /* 在 fromDir 裡的模組要連到 id 時，最短又不會連錯的寫法：同一個資料夾只寫檔名（但最上層沒有同名模組才行，因為完整 id 會先被找到）；其餘寫完整路徑 */
  linkTarget(id, fromDir) {
    const base = Util.basename(id);
    if (Util.dirname(id) === fromDir && fromDir && !this.modules.has(base)) return base;
    if (fromDir && id.startsWith(fromDir + '/') && !this.modules.has(id.slice(fromDir.length + 1))) return id.slice(fromDir.length + 1);
    return id;
  },
  brokenLinks() {
    const map = new Map();   // target → Set(from id)
    for (const m of this.modules.values()) for (const ref of m.links) {
      if (!ref.target || this.resolve(ref.target, Util.dirname(m.path))) continue;
      if (!map.has(ref.target)) map.set(ref.target, new Set()); map.get(ref.target).add(m.id);
    }
    return [...map.entries()].map(([target, from]) => ({ target, from: [...from].map(i => this.modules.get(i)).filter(Boolean) })).sort((a, b) => Util.collator.compare(a.target, b.target));
  },
  async assetUrl(rel, basePath) {
    if (App.source && App.source.kind === 'http') return Util.encodePath(Util.join(basePath, rel));
    const key = Util.pathToId(Util.join(basePath, rel)) + '.' + Util.ext(rel), key2 = Util.pathToId(rel) + '.' + Util.ext(rel);
    const a = this.assets.get(key) || this.assets.get(key2);
    if (!a) return null;
    if (a.url) return a.url;
    if (!a.objUrl) { const file = a.file || (a.handle && await a.handle.getFile()); if (!file) return null; a.objUrl = URL.createObjectURL(file); }
    return a.objUrl;
  },
};

/* ===================== MD：marked + [[...]] 擴充 ===================== */
const MD = (() => {
  const attr = ref => Util.esc(JSON.stringify(ref));
  const block = {
    name: 'modBlock', level: 'block',
    start(src) { const m = /^[ \t]{0,3}!?\[\[/m.exec(src); return m ? m.index : undefined; },
    tokenizer(src) { const m = /^[ \t]{0,3}(!?)\[\[([^\[\]\n`]+?)\]\][ \t]*(?:\n|$)/.exec(src); if (m) return { type: 'modBlock', raw: m[0], src: m[0].trim(), ref: Refs.parse(m[2], !!m[1]) }; },
    renderer(tok) { return `<div class="mod-ph" data-ref="${attr(tok.ref)}" data-raw="${Util.esc(tok.src)}"></div>\n`; },   // data-raw：編輯器原樣寫回用
  };
  const inline = {
    name: 'modInline', level: 'inline',
    start(src) { const i = src.search(/!?\[\[/); return i >= 0 ? i : undefined; },
    tokenizer(src) { const m = /^(!?)\[\[([^\[\]\n`]+?)\]\]/.exec(src); if (m) return { type: 'modInline', raw: m[0], ref: Refs.parse(m[2], !!m[1]) }; },
    renderer(tok) { return `<span class="mod-ph-inline" data-ref="${attr(tok.ref)}" data-raw="${Util.esc(tok.raw)}"></span>`; },
  };
  // 數學式：區塊 $$…$$ / \[…\]，行內 $…$ / \(…\)（程式碼裡的不會被碰到，因為 marked 先處理 code）
  const renderMath = (tex, display) => {
    if (typeof katex === 'undefined') return display ? `<pre class="math-src">${Util.esc(tex)}</pre>` : `<code class="math-src">${Util.esc(tex)}</code>`;
    try { return katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: 'ignore', output: 'htmlAndMathml' }); }
    catch (e) { return `<code class="math-src" title="${Util.esc(e.message)}">${Util.esc(tex)}</code>`; }
  };
  const mathBlock = {
    name: 'mathBlock', level: 'block',
    start(src) { const m = /^[ \t]{0,3}(\$\$|\\\[)/m.exec(src); return m ? m.index : undefined; },
    tokenizer(src) {
      const m = /^[ \t]{0,3}\$\$([\s\S]+?)\$\$[ \t]*(?:\n|$)/.exec(src) || /^[ \t]{0,3}\\\[([\s\S]+?)\\\][ \t]*(?:\n|$)/.exec(src);
      if (m) return { type: 'mathBlock', raw: m[0], tex: m[1].trim() };
    },
    renderer(tok) { return `<div class="math-block" data-raw="${Util.esc(tok.raw.trim())}">${renderMath(tok.tex, true)}</div>\n`; },
  };
  const mathInline = {
    name: 'mathInline', level: 'inline',
    start(src) { const i = src.search(/\$(?!\s)|\\\(/); return i >= 0 ? i : undefined; },
    tokenizer(src) {
      // 內容不可含反引號：否則一個孤零零的 $ 會跨過後面的行內程式碼去配對
      const m = /^\$(?!\s|\$)((?:\\.|[^\\$\n`])+?)(?<!\s)\$(?!\d|\$)/.exec(src) || /^\\\(((?:\\.|[^\\\n`])+?)\\\)/.exec(src);
      if (m) return { type: 'mathInline', raw: m[0], tex: m[1] };
    },
    renderer(tok) { return `<span class="math-inline" data-raw="${Util.esc(tok.raw)}">${renderMath(tok.tex, false)}</span>`; },
  };
  // 互動圖：```diagram 區塊寫的是圖的知識，第一行「圖：html 的路徑」（從 notes 根目錄寫）→ 換成 iframe。
  // 原文留在外框的 data-raw：圖從這裡讀內容，編輯器原樣寫回（和數學區塊一樣）
  const diagramBlock = {
    name: 'diagramBlock', level: 'block',
    start(src) { const m = /^[ \t]{0,3}```diagram[ \t]*$/m.exec(src); return m ? m.index : undefined; },
    tokenizer(src) { const m = /^[ \t]{0,3}```diagram[ \t]*\n([\s\S]*?)\n[ \t]{0,3}```[ \t]*(?:\n|$)/.exec(src); if (m) return { type: 'diagramBlock', raw: m[0], body: m[1] }; },
    renderer(tok) {
      const src = ((/^圖：(.+)$/m.exec(tok.body) || [])[1] || '').trim();
      const ok = /^[^:?#]+\.html$/.test(src);   // 只接受相對路徑的 .html
      const inner = ok ? `<iframe src="${Util.esc(src)}" title="互動圖" loading="lazy" allowfullscreen style="width:100%;height:600px;border:0;"></iframe>`
                       : `<p class="note">互動圖的第一行要寫「圖：html 的路徑」（從 notes 根目錄寫）${src ? '：' + Util.esc(src) : ''}</p>`;
      return `<div class="diagram-block" data-raw="${Util.esc(tok.raw.replace(/\n$/, ''))}">${inner}</div>\n`;
    },
  };
  const exts = [block, inline, diagramBlock];
  if (CONFIG.math) exts.push(mathBlock, mathInline);
  marked.use({ gfm: CONFIG.markdown.gfm, breaks: CONFIG.markdown.breaks, extensions: exts });
  return {
    render(text) {
      try { return marked.parse(text || ''); }
      catch (e) { console.error(e); return `<pre>${Util.esc(text)}</pre>`; }
    },
  };
})();

/* ===================== Cards：巢狀卡片、行內晶片、找不到的模組 ===================== */
const Cards = {
  // ctx = { ancestors: [id...], key: '路徑鍵', depth, basePath }
  card(mod, ref, ctx, occ = 0, extraClass = '') {
    const cyclic = ctx.ancestors.includes(mod.id);
    const tooDeep = ctx.depth >= CONFIG.maxDepth;
    const capped = cyclic || tooDeep;
    const hasSummary = !!mod.summary;
    const key = `${ctx.key}>${mod.id}#${occ}`;
    const inline = extraClass.includes('inline-expand'), editable = !!ctx.editable;   // editable：頁面即編輯器（R100）
    const el = h('section', { class: 'card' + (extraClass ? ' ' + extraClass : '') + (ref.style === 'flat' ? ' flat' : ref.style === 'group' ? ' group' : ''), dataset: { id: mod.id, key, depth: String(ctx.depth), rail: String(((ctx.depth - 1) % 4) + 1), style: ref.style || 'card' } });
    el._ref = ref; el._parent = ctx.ancestors[ctx.ancestors.length - 1];   // 改寫連結模式時要知道連結寫在哪個模組裡
    el.dataset.md = ref.raw || '';   // 可編輯頁面序列化時，這張卡片＝這段連結原文（活的原子）
    if (ref.index != null) el.dataset.link = String(ref.index);
    if (editable) {   // 卡頭不能打字；摘要／內文是子模組自己的可編輯區（ensure）；膠囊就地展開的卡片只給畫面用（wy-skip）；點卡頭可選取（Tab 搬移，R101）
      el.classList.add('wy-live'); el.contentEditable = 'false';
      if (inline) el.classList.add('wy-skip'); else el.tabIndex = 0;
    }
    const tri = h('button', { class: 'tri icon-btn', type: 'button', title: '切換顯示範圍：標題→摘要→全文', html: ICON.chev });
    const editTitle = editable && !inline && !ref.label && !capped;   // 按兩下卡頭標題＝改子模組的標題（R100）；連結寫了顯示文字的，改顯示文字走連結面板（✎）
    const title = h('a', { class: 'card-title', href: Util.hashFor(mod.id), title: editTitle ? mod.path + '（點一下開啟；按兩下改標題）' : mod.path, html: Util.titleHtml(ref.label || mod.title) });
    const segBtns = [1, 2, 3].map(m => h('button', { type: 'button', dataset: { m: String(m) } }, ['標題', '摘要', '全文'][m - 1]));
    if (capped) { segBtns[2].disabled = true; segBtns[2].title = cyclic ? '循環引用：這個模組已在上層展開' : '已達巢狀深度上限'; }
    // 外觀用和「標題／摘要／全文」一樣的段控鈕：兩個選項都看得到，目前的反白（R27）
    const styleBtns = [['card', '卡片', '卡片外觀：有框、標題粗體'], ['flat', '膠囊', '膠囊外觀：和句中的膠囊同款，像清單項目一樣平行'], ['group', '群組縮排', '群組縮排：無框，標題粗體，內容縮排在標題底下']].map(([st, label, title]) => h('button', { type: 'button', dataset: { st }, title }, label));
    const tools = h('div', { class: 'card-tools' }, h('div', { class: 'seg', role: 'group', 'aria-label': '顯示範圍' }, segBtns), h('div', { class: 'seg style-seg', role: 'group', 'aria-label': '外觀' }, styleBtns));
    if (App.canEdit()) tools.append(h('button', { class: 'icon-btn edit', type: 'button', title: editable ? '修改這個連結（模式、外觀、顯示文字）或拿掉' : '編輯這個模組', html: ICON.pen, onclick: () => editable ? App.editLink(el) : App.edit(mod.id) }));
    if (App.canEdit() && typeof App.source.remove === 'function') tools.append(h('button', { class: 'icon-btn merge', type: 'button', title: '併回：把這個模組的內容搬回這裡、刪除模組檔（R47）', html: ICON.merge, onclick: () => App.inlineCard(el, mod, ref) }));
    const count = h('span', { class: 'card-count' }, ref.style === 'group' ? Cards.countLabel(mod) : '');   // 群組縮排收合時顯示「（2 項、1 小節）」（R104）
    const head = h('header', { class: 'card-head' }, tri, title, count,
      cyclic ? h('span', { class: 'card-badge', title: '這個模組在上層已經展開過' }, '循環引用') : null,
      (!cyclic && tooDeep) ? h('span', { class: 'card-badge' }, '深度上限') : null,
      tools);
    el.append(head);

    el.dataset.initStyle = ref.style || 'card';
    // R84、D48：箭頭＝顯示範圍——▸ 標題、▾ 摘要（CSS 轉 90°）、雙箭頭 全文；群組縮排用實心三角，卡片與膠囊用細箭頭
    const setTri = () => { const m = +el.dataset.mode || 1; tri.innerHTML = m >= 3 ? ICON.chev2 : ICON.chev; count.textContent = el.dataset.style === 'group' ? Cards.countLabel(mod) : ''; };   /* R104：群組縮排也用細箭頭，不再用實心三角 */
    // 外觀：卡片 ↔ 扁平（R27）。改了會和模式一樣寫回檔案（或唯讀時記在瀏覽器）
    const setStyle = (st, initial) => {
      st = (st === 'flat' || st === 'group') ? st : 'card';
      el.classList.toggle('flat', st === 'flat'); el.classList.toggle('group', st === 'group'); el.dataset.style = st; ref.style = st;
      setTri();
      styleBtns.forEach(b => b.classList.toggle('on', b.dataset.st === st));
      if (!initial) App.onCardStyle(el);
    };
    el._setStyle = setStyle; styleBtns.forEach(b => b.addEventListener('click', () => { if (b.dataset.st !== el.dataset.style) setStyle(b.dataset.st); }));
    const childCtx = { ancestors: [...ctx.ancestors, mod.id], key, depth: ctx.depth + 1, basePath: Util.dirname(mod.path), editable };
    let summaryEl = null, bodyEl = null, mode = 0, doc = null;
    /* 可編輯頁面：這張卡片是子模組的文件（R100）——同一個模組在同一頁只有第一處可編輯（兩處同時改會互相蓋掉），其餘鎖住 */
    const claim = () => {
      if (!editable || doc !== null) return;
      doc = Editor.claim(mod, el) || false;
      if (!doc) { el.classList.add('wy-locked'); head.insertBefore(h('span', { class: 'card-badge', title: '同一個模組在這一頁的另一處已經可以編輯，這裡只能看' }, '另一處編輯中'), tools); }
    };
    /* 按兩下標題：連結暫時換成純文字欄位，Enter／失焦寫回（標題存在 doc.titleText，跟著文件存）；Esc 放棄 */
    const editTitleNow = () => {
      claim(); if (!doc || title.parentNode !== head) return;
      const cur = doc.titleText != null ? doc.titleText : mod.title, span = h('span', { class: 'card-title editing', contenteditable: 'plaintext-only', spellcheck: 'false' }, cur);
      let cancelled = false;
      const done = () => {
        if (span.parentNode !== head) return;
        if (!cancelled) { const t = span.textContent.replace(/\s+/g, ' ').trim(); if (t && t !== (doc.titleText != null ? doc.titleText : mod.title)) { doc.titleText = t; Editor.touchDoc(doc); } }
        title.innerHTML = Util.titleHtml(doc.titleText != null ? doc.titleText : mod.title); span.replaceWith(title);
      };
      span.addEventListener('keydown', e => { if (Util.ime(e)) return; if (e.key === 'Enter') { e.preventDefault(); span.blur(); } else if (e.key === 'Escape') { cancelled = true; span.blur(); } else if (e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); span.blur(); } });
      span.addEventListener('blur', done);
      span.addEventListener('paste', e => { e.preventDefault(); const t = ((e.clipboardData && e.clipboardData.getData('text/plain')) || '').replace(/\s+/g, ' '); document.execCommand('insertText', false, t); });
      title.replaceWith(span); span.focus();
      const sel = window.getSelection(), r = document.createRange(); r.selectNodeContents(span); sel.removeAllRanges(); sel.addRange(r);
    };
    if (editable) {
      head.addEventListener('mousedown', e => { if (e.target.closest('button, a, [contenteditable="plaintext-only"], select, input')) return; e.preventDefault(); el.focus(); });   // 點卡頭空白處＝選取這張卡片
      el.addEventListener('keydown', e => {   // 選取的卡片（點卡頭空白處）按 Tab／Shift+Tab＝搬進上一張卡片／搬出來（R101）
        if (e.key !== 'Tab' || inline || e.target !== el) return;
        e.preventDefault(); e.stopPropagation(); App.nestCard(el, !e.shiftKey);
      });
      if (editTitle) {   // 點一下開啟（等 260 ms 確認不是按兩下）、按兩下改標題；⌘／Ctrl＋點照瀏覽器（新分頁）
        let navT = null;
        title.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); clearTimeout(navT); if (e.detail >= 2) return; navT = setTimeout(() => { App._navFrom = App.currentId; location.hash = Util.hashFor(mod.id); }, 260); });
        title.addEventListener('dblclick', e => { e.preventDefault(); clearTimeout(navT); editTitleNow(); });
      }
    }
    // 沒有摘要的模組：一開始若要求「摘要」就只顯示標題；之後手動展開（三角形、膠囊循環）直接到全文（R103）；
    // 「摘要」段控鈕也按不了（R105）——可編輯時要寫摘要就切到全文，空的摘要欄在內文上面；寫了字鈕就亮起來
    const hasSum = () => hasSummary || !!(summaryEl && summaryEl.textContent.replace(/[\s\u200b\u00a0]/g, ''));
    const clamp = (m, initial) => { if (capped) m = Math.min(m, 2); if (m === 2 && !hasSum()) m = (initial || capped) ? 1 : 3; return m; };
    const syncSum = () => { const off = !hasSum() && mode !== 2; segBtns[1].disabled = off; segBtns[1].title = off ? (editable ? '這個模組沒有摘要（切到全文就能寫）' : '這個模組沒有摘要') : ''; };
    /* 摘要／內文：鎖定時是閱讀畫面；可編輯時是子模組自己的輸入區（遞迴：裡面的卡片一樣活、一樣可編輯） */
    const field = (part, md, cls, placeholder) => {
      const edit = editable && doc;
      const f = h('div', { class: cls + ' md' + (edit ? ' wy-field' : '') });
      if (edit) { f.contentEditable = 'true'; f.spellcheck = false; f.dataset.placeholder = placeholder; }
      f.innerHTML = md ? MD.render(md) : (edit ? '' : '<p class="note">（沒有內文）</p>');
      if (edit) { Wysi.hydrate(f, childCtx.basePath, { ctx: childCtx, owner: mod, part }); f._doc = doc; App.wireField(f, mod, childCtx.basePath); doc.fields[part] = f; }
      else Cards.hydrate(f, editable ? { ...childCtx, editable: false } : childCtx, mod, part);
      return f;
    };
    const ensure = m => {
      if (m < 2) return;
      claim();
      const edit = editable && doc;
      if (!summaryEl && (hasSummary || (edit && m >= 3))) { summaryEl = field('summary', mod.summary, 'card-summary', '摘要（可留白）'); if (bodyEl) el.insertBefore(summaryEl, bodyEl); else el.append(summaryEl); if (edit) summaryEl.addEventListener('input', syncSum); }
      if (m >= 3 && !bodyEl) { bodyEl = field('body', mod.body, 'card-body', '內文'); el.append(bodyEl); }
    };
    const setMode = (m, initial) => {
      m = clamp(m, initial); ensure(m); mode = m; el.dataset.mode = String(m); setTri();
      segBtns.forEach(b => b.classList.toggle('on', +b.dataset.m === m)); syncSum();
      tri.setAttribute('aria-expanded', String(m > 1));
      if (!initial) App.onCardMode(el);   // 使用者改了 → 寫進檔案或記住（還原中會被 App._restoring 擋掉）
    };
    el._setMode = setMode; el._getMode = () => mode;
    tri.addEventListener('click', () => setMode(mode >= 3 || (capped && mode >= 2) ? 1 : mode + 1));   // R84：循環 標題→摘要→全文→標題（無摘要時 clamp 直接跳全文）
    segBtns.forEach(b => b.addEventListener('click', () => { if (!b.disabled) setMode(+b.dataset.m); }));
    el.dataset.init = String(clamp(ref.mode || 1, true));   // 連結要求的預設模式；記憶只記和它不同的（D24）
    setStyle(ref.style, true);
    setMode(ref.mode || 1, true);
    return el;
  },

  chip(ref, mod, ctx, occ) {
    const key = `${ctx.key}>${mod.id}#i${occ}`;
    const chip = h('span', { class: 'chip', dataset: { id: mod.id, key, init: String(ref.mode || 1) } });   // R85（1.3.37）：晶片不再分扁平樣，一律同一款膠囊
    chip._ref = ref; chip._parent = ctx.ancestors[ctx.ancestors.length - 1];   // R87：寫回時要知道連結寫在哪個模組裡
    chip.dataset.md = ref.raw || '';   // 可編輯頁面（R100）：膠囊是活的原子，序列化寫回這段原文
    if (ctx.editable) { chip.classList.add('wy-live'); chip.contentEditable = 'false'; }
    if (ref.index != null) chip.dataset.link = String(ref.index);
    const go = h('a', { class: 'chip-go', href: Util.hashFor(mod.id), title: mod.path, html: Util.titleHtml(ref.label || mod.title) });
    const x = h('button', { class: 'chip-x', type: 'button', title: '在這裡展開（循環：摘要→全文→收合）', html: ICON.chev });
    chip.append(go, x);
    chip._card = null;
    const sync = () => {   // R86：箭頭＝目前範圍（▸ 收合、▾ 摘要、雙 ▾ 全文；旋轉由 .chip.open 的 CSS 做）
      const m = chip._card ? +chip._card.dataset.mode : 1;
      x.innerHTML = m >= 3 ? ICON.chev2 : ICON.chev;
      chip.classList.toggle('open', m > 1);
      x.setAttribute('aria-expanded', String(m > 1));
      if (chip._syncSeg) chip._syncSeg();
    };
    chip._sync = sync;
    // R88：標題／摘要／全文 段控——滑過／聚焦浮出在晶片下方，點了直接指定並寫回（受限目標按全文由 clamp 停在摘要）
    const segBtns = [1, 2, 3].map(mm => h('button', { type: 'button', dataset: { m: String(mm) } }, ['標題', '摘要', '全文'][mm - 1]));
    if (!mod.summary) { segBtns[1].disabled = true; segBtns[1].title = '這個模組沒有摘要'; }
    chip.append(h('span', { class: 'chip-seg' }, h('span', { class: 'seg', role: 'group', 'aria-label': '顯示範圍' }, segBtns), ctx.editable ? h('button', { type: 'button', class: 'chip-edit', title: '修改這個連結（目標、模式、顯示文字）或拿掉', onclick: () => App.editLink(chip) }, '✎') : null));
    chip._syncSeg = () => { const m = chip._card ? +chip._card.dataset.mode : 1; segBtns.forEach(b => b.classList.toggle('on', +b.dataset.m === m)); };
    segBtns.forEach(b => b.addEventListener('click', () => { if (b.disabled) return; const mm = +b.dataset.m, cur = chip._card ? +chip._card.dataset.mode : 1; if (mm !== cur) { chip._expand(mm); App.onChipMode(chip); } }));
    chip._syncSeg();
    // R86：循環 收合→摘要→全文→收合（同 R84；無摘要跳過摘要、受限卡片到摘要就回收合）。m＝還原記憶時直接指定層級。
    chip._expand = (m) => {
      const cur = chip._card ? +chip._card.dataset.mode : 1;
      const want = m || (cur >= 3 ? 1 : cur + 1);
      if (want > 1 && !chip._card) {
        const card = Cards.card(mod, { ...ref, mode: 1, style: 'flat' }, ctx, 'i' + occ, 'inline-expand');   // R85：一律扁平無框；R86：卡頭隱藏（CSS），膠囊自己是卡頭
        card.dataset.inline = '1';
        const host = chip.closest('li, td, th, p, h1, h2, h3, h4, h5, h6, blockquote, dd') || chip.parentElement;
        if (/^(P|H[1-6]|BLOCKQUOTE)$/.test(host.tagName)) host.after(card); else host.append(card);
        chip._card = card;
      }
      if (chip._card && want > 1) chip._card._setMode(want, !!m);   // 還原走 initial（不觸發記憶重存）；循環走一般路（clamp 會跳過沒有的摘要）
      const now = chip._card ? +chip._card.dataset.mode : 1;
      if (want === 1 || now <= 1 || (now === cur && !m)) { if (chip._card) { chip._card.remove(); chip._card = null; } }   // 收合／被上限擋住沒動＝繞回收合
      sync();
      if (!m) App.onChipMode(chip);   // R87：使用者循環才寫回；還原、載入自動展開、全部收合走 m 路徑，不寫
    };
    x.addEventListener('click', () => chip._expand());   // 寫回／唯讀記憶都在 onChipMode 裡
    return chip;
  },

  missing(ref, ctx, block) {
    const creatable = App.canEdit();
    const name = ref.target;
    if (block) {
      const el = h('div', { class: 'missing-block', dataset: { target: name, md: ref.raw || '' } }, h('span', {}, '找不到模組 ', h('code', {}, name)));
      if (ctx.editable) { el.classList.add('wy-live'); el.contentEditable = 'false'; }
      if (creatable) el.append(h('button', { class: 'btn', type: 'button', onclick: () => App.createModule(name) }, '建立這個模組'));
      else el.append(h('span', { class: 'note' }, '（檔案還不存在）'));
      return el;
    }
    const chip = h('span', { class: 'chip missing' + (creatable ? ' creatable' : ''), dataset: { target: name, md: ref.raw || '' }, title: creatable ? '找不到模組，按一下建立' : '找不到模組：' + name + '.md' });
    if (ctx.editable) { chip.classList.add('wy-live'); chip.contentEditable = 'false'; }
    const go = h('a', { class: 'chip-go', href: '#' }, ref.label || name);
    go.addEventListener('click', e => { e.preventDefault(); if (creatable && confirm(`找不到模組「${name}」，要建立 ${name}.md 嗎？`)) App.createModule(name); });
    chip.append(go);
    return chip;
  },

  /* 清單記號（D28、R62）：Safari 會把原生號碼畫進卡片裡，而且 WebKit 與 Chrome 的原生記號度量不同——
     卡片項（自畫）配原生項（瀏覽器畫）在 Safari 永遠對不齊。所以閱讀畫面的清單記號**全部**自己畫：
     編號算好放 data-n（純文字項放在 li、卡片項放在卡片頭），圓點項標 data-b 由 CSS 依層級畫；
     核取方塊項目不標。編輯器裡沒有這些標記，維持原生記號。 */
  /* 表格合併（R80）：格子只寫 ^^＝併入上面那格、只寫 << ＝併入左邊那格；要照字面顯示寫成行內程式碼 `^^`。
     thead／tbody 各自處理（rowspan 不能跨區）；佔位網格對齊欄位，跨欄的上格也接得住 ^^ */
  mergeTables(container) {
    const mark = td => td.childElementCount === 0 ? td.textContent.trim() : '';
    for (const table of container.querySelectorAll('table')) {
      if (table.dataset.merged) continue;
      table.dataset.merged = '1';
      const nowrap = new Set();   // R82：表頭格開頭 ==＝該欄不換行
      [...table.children].forEach((sec, si) => {
        const trs = [...(sec.rows || [])];
        if (!trs.length) return;
        for (const tr of trs) for (const td of [...tr.children]) {
          if (mark(td) === '<<' && td.previousElementSibling) {
            td.previousElementSibling.colSpan += td.colSpan || 1; td.remove();
          }
        }
        const grid = [];
        trs.forEach((tr, r) => {
          grid[r] = grid[r] || [];
          for (const td of [...tr.children]) {
            let c = 0; while (grid[r][c] !== undefined) c++;
            if (si === 0 && r === 0) {
              const tn = td.firstChild;
              if (tn && tn.nodeType === 3 && tn.nodeValue.startsWith('==')) { tn.nodeValue = tn.nodeValue.slice(2); nowrap.add(c); }
            }
            if (nowrap.has(c)) td.classList.add('td-nw');
            if (mark(td) === '^^' && r > 0 && grid[r - 1][c]) {
              const up = grid[r - 1][c];
              up.rowSpan += 1;
              for (let j = 0; j < (up.colSpan || 1); j++) grid[r][c + j] = up;
              td.remove(); continue;
            }
            for (let i = 0; i < (td.rowSpan || 1); i++) for (let j = 0; j < (td.colSpan || 1); j++) (grid[r + i] = grid[r + i] || [])[c + j] = td;
          }
        });
      });
    }
  },
  /* 群組縮排收合時的提示（R104）：內文最上層的清單項目數與獨立一行的模組數，例「2 項、1 小節」；都沒有就空字串 */
  countLabel(mod) {
    const b = String(mod.body || '');
    const items = (b.match(/^(?:[-*+]|\d+[.)])\s+(?!\[\[)/gm) || []).length;
    const cards = (b.match(/^(?:(?:[-*+]|\d+[.)])\s+)?!?\[\[[^\]\n]+\]\]\s*$/gm) || []).length;
    const parts = []; if (items) parts.push(items + ' 項'); if (cards) parts.push(cards + ' 小節');
    return parts.length ? '（' + parts.join('、') + '）' : '';
  },
  numberListCards(container) {
    const alpha = n => { let s = ''; while (n > 0) { n--; s = String.fromCharCode(97 + (n % 26)) + s; n = Math.floor(n / 26); } return s; };
    const roman = n => { const T = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let s = ''; for (const [v, r] of T) while (n >= v) { s += r; n -= v; } return s; };
    const hasBox = li => !!li.querySelector(':scope > input[type="checkbox"], :scope > p:first-child > input[type="checkbox"]');
    for (const ol of container.querySelectorAll('ol')) {
      const items = [...ol.children].filter(el => el.tagName === 'LI');
      const rev = ol.hasAttribute('reversed');
      const start = ol.hasAttribute('start') ? (parseInt(ol.getAttribute('start'), 10) || 1) : (rev ? items.length : 1);
      const type = ol.getAttribute('type');
      items.forEach((li, idx) => {
        const n = rev ? start - idx : start + idx;
        let label = String(n);
        if (n > 0) {
          if (type === 'a') label = alpha(n); else if (type === 'A') label = alpha(n).toUpperCase();
          else if (type === 'i') label = roman(n); else if (type === 'I') label = roman(n).toUpperCase();
        }
        delete li.dataset.b;   // 換過種類的項目會留著舊記號（B7）
        if (hasBox(li)) { delete li.dataset.n; return; }
        li.dataset.n = label;   // 記號一律掛在 li 上（Safari 對 flex 容器〔卡片標題列〕的絕對定位 ::before 會算錯位置）
      });
    }
    for (const ul of container.querySelectorAll('ul')) {
      for (const li of ul.children) {
        if (li.tagName !== 'LI') continue;
        delete li.dataset.n;
        if (hasBox(li)) { delete li.dataset.b; continue; }
        li.dataset.b = '1';
      }
    }
  },
  /* owner／part：這個容器是哪個模組的摘要或內文（算出每個連結在檔案裡的序號，改寫模式用） */
  hydrate(container, ctx, owner, part) {
    const occ = new Map();
    const next = k => { const n = occ.get(k) || 0; occ.set(k, n + 1); return n; };
    const li = owner && owner.linkIndex;
    const fileIndex = k => !li ? null : (part === 'summary' ? li.pre + k : (k < li.pre ? k : li.summary + k));
    let k = 0;
    for (const ph of [...container.querySelectorAll('.mod-ph, .mod-ph-inline')]) {   // 文件順序，和 Refs.cards() 一致
      let ref; try { ref = JSON.parse(ph.dataset.ref); } catch { continue; }
      ref.raw = ph.dataset.raw || ''; ref.index = fileIndex(k++);
      const block = ph.classList.contains('mod-ph');
      const mod = Store.resolve(ref.target, ctx.basePath);
      if (block) ph.replaceWith(mod ? this.card(mod, ref, ctx, next(mod.id)) : this.missing(ref, ctx, true));
      else { const el2 = mod ? this.chip(ref, mod, ctx, next('i:' + mod.id)) : this.missing(ref, ctx, false); ph.replaceWith(el2); if (mod && (ref.mode || 1) > 1) el2._expand(ref.mode); }   // R87：句中模式字＝目前展開層級，載入即自動展開（程式路徑，不寫回）
    }
    this.mergeTables(container);
    this.numberListCards(container);
    if (!ctx.editable) TaskWriter.enable(container, owner, part);   // 核取方塊直接點、寫回檔案（R38）；可編輯時勾選是編輯的一部分（change → Editor.touch）
    // 注意：巢狀卡片的摘要／內文在上面 replaceWith 時已用「它自己的資料夾」解析過相對路徑，
    // 這裡再抓到它們會用父頁面的資料夾重算而蓋錯（HTTP 來源必回字串、蓋掉才會 404；1.1.7 修正），
    // 所以處理過的一律標記 data-hyd，外層跳過。
    for (const a of container.querySelectorAll('a[href]')) {
      if (a.dataset.hyd) continue;
      if (a.closest('.chip, .card-head')) continue;
      const href = a.getAttribute('href') || '';
      if (/^(https?:|mailto:|tel:)/i.test(href)) { a.target = '_blank'; a.rel = 'noopener'; continue; }
      if (href.startsWith('#')) continue;
      let dec = href; try { dec = decodeURIComponent(href); } catch {}
      if (/\.md$/i.test(dec)) {
        a.dataset.hyd = '1'; a.dataset.href = href;   // 原字留著：可編輯頁面序列化時寫回 x.md，不是 #/id
        const mod = Store.resolve(dec.replace(/\.md$/i, ''), ctx.basePath);
        if (mod) { a.href = Util.hashFor(mod.id); a.classList.add('mod-link'); }
      }
    }
    for (const img of container.querySelectorAll('img[src]')) {
      if (img.dataset.hyd) continue;
      const src = img.getAttribute('src') || '';
      if (/^(https?:|data:|blob:)/i.test(src)) continue;
      img.dataset.hyd = '1';
      let dec = src; try { dec = decodeURIComponent(src); } catch {}
      img.dataset.md = dec;   // 可編輯頁面序列化時寫回原路徑
      Store.assetUrl(dec, ctx.basePath).then(url => { if (url) img.src = url; });
    }
    for (const img of container.querySelectorAll('img')) {   // R65：預設半寬，按一下放大／縮回（只在閱讀畫面；編輯器沒跑 hydrate）
      if (img.dataset.z || img.closest('a[href]')) continue;
      img.dataset.z = '1';
      img.addEventListener('click', () => img.classList.toggle('img-full'));
    }
  },
};

/* ===================== Persist：記住資料夾、快取、偏好（每個 html 檔各自一份） ===================== */
// 同一台電腦上所有 file:// 網頁共用同一個瀏覽器儲存空間，所以一律用「這個 html 的路徑」當前綴：
// 複製到 A、B 兩個資料夾裡的 index.html 才會各記各的，互不干擾。
const PROFILE = (() => { let p = location.pathname; try { p = decodeURIComponent(p); } catch {} return ((location.origin && location.origin !== 'null') ? location.origin : 'file') + p; })();
const LS = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};
const Persist = {
  _db: undefined,   // undefined = 還沒試；null = IndexedDB 不可用（例如 Safari 的 file://），改用 localStorage
  key: k => `nm::${PROFILE}::${k}`,
  pref: { get: k => LS.get(Persist.key(k)), set: (k, v) => LS.set(Persist.key(k), v), del: k => LS.del(Persist.key(k)) },
  async db() {
    if (this._db !== undefined) return this._db;
    try {
      this._db = await new Promise((res, rej) => {
        const r = indexedDB.open('notes-modules', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked'));
        setTimeout(() => rej(new Error('timeout')), 4000);
      });
    } catch { this._db = null; }
    return this._db;
  },
  async get(k) {
    const db = await this.db();
    if (db) { try { return await new Promise((res, rej) => { const t = db.transaction('kv', 'readonly').objectStore('kv').get(this.key(k)); t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error); }); } catch {} }
    const raw = LS.get(this.key(k)); if (raw == null) return undefined;
    try { return JSON.parse(raw); } catch { return undefined; }
  },
  async set(k, v) {
    const db = await this.db();
    if (db) { try { await new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, this.key(k)); t.oncomplete = res; t.onerror = () => rej(t.error); }); return true; } catch {} }
    try {   // localStorage 退路：只能存純文字（圖片與資料夾 handle 存不進去），上限約 4 MB
      if (k === 'dirHandle') return false;
      if (v && v.assets) v = { ...v, assets: [] };
      const str = JSON.stringify(v); if (str === undefined || str.length > 4000000) return false;
      localStorage.setItem(this.key(k), str); return true;
    } catch { return false; }
  },
  async del(k) {
    const db = await this.db();
    if (db) { try { await new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').delete(this.key(k)); t.oncomplete = res; t.onerror = () => rej(t.error); }); } catch {} }
    LS.del(this.key(k));
  },
};

/* ===================== Memory：每頁的展開狀態（R22）與側欄樹的展開節點（R24） ===================== */
// 都是小小的 JSON，放 localStorage（同樣以 html 路徑為前綴）。cards 只記「和連結預設不同」的卡片（D24）。
const Memory = {
  _read(k) { try { return JSON.parse(Persist.pref.get(k) || '{}') || {}; } catch { return {}; } },
  _write(k, v) { Persist.pref.set(k, JSON.stringify(v)); },
  cards(id) { const all = this._read('cards'); return all[id] || null; },
  setCards(id, state) {
    if (!id) return;
    const all = this._read('cards');
    const empty = !Object.keys(state.modes || {}).length && !Object.keys(state.chips || {}).length && !Object.keys(state.styles || {}).length;
    if (empty) delete all[id]; else all[id] = { modes: state.modes, chips: state.chips, styles: state.styles || {}, t: Date.now() };
    const ids = Object.keys(all);
    if (ids.length > 400) ids.sort((a, b) => (all[a].t || 0) - (all[b].t || 0)).slice(0, ids.length - 400).forEach(k => delete all[k]);   // 最多記 400 頁
    this._write('cards', all);
  },
  clearCards(id) { const all = this._read('cards'); if (id in all) { delete all[id]; this._write('cards', all); } },
  treeOpen(path) { return !!this._read('tree')[path]; },
  setTreeOpen(path, open) { const t = this._read('tree'); if (open) t[path] = 1; else delete t[path]; this._write('tree', t); },
  forgetAll() { Persist.pref.del('cards'); Persist.pref.del('tree'); },
};

/* ===================== LinkWriter：把卡片的展開狀態寫進 .md（R22、D26） =====================
   改卡片模式 = 改寫父模組檔案裡那個 [[…]] 的模式字。位置靠「lexer 列出的連結（文件順序）」和
   「原文掃描到的 [[…]] 候選（跳過程式碼）」對齊；改完用 lexer 驗證才存檔。 */
const LinkWriter = {
  pending: new Map(), timer: null, busy: false,
  queue(parentId, index, raw, patch) {   // patch：{ mode } 或 { style } 或兩者
    if (!this.pending.has(parentId)) this.pending.set(parentId, new Map());
    const cur = this.pending.get(parentId).get(index) || { raw };
    this.pending.get(parentId).set(index, Object.assign(cur, patch, { raw }));
    clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 600);
  },
  async flush() {
    if (this.busy) { clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 300); return; }
    this.busy = true;
    try {
      const jobs = [...this.pending.entries()]; this.pending.clear();
      for (const [id, changes] of jobs) { try { await this.apply(id, changes); } catch (e) { console.warn(e); App.toast('無法寫回 ' + id + '：' + (e.message || e), true); } }
    } finally { this.busy = false; }
  },
  /* 原文裡所有 [[…]] 候選的位置（跳過圍欄程式碼與行內程式碼） */
  candidates(text) {
    const out = [];
    let i = 0, fence = null;
    const lines = text.split('\n'); let offset = 0;
    for (const line of lines) {
      const f = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
      if (fence) { if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null; offset += line.length + 1; continue; }
      if (f) { fence = f[1]; offset += line.length + 1; continue; }
      let j = 0;
      while (j < line.length) {
        if (line[j] === '`') { const m = /^`+/.exec(line.slice(j)); const close = line.indexOf(m[0], j + m[0].length); if (close >= 0) { j = close + m[0].length; continue; } j += m[0].length; continue; }
        if (line[j] === '[' && line[j + 1] === '[') {
          const end = line.indexOf(']]', j + 2);
          if (end >= 0 && !/[\[\]`]/.test(line.slice(j + 2, end))) { const bang = j > 0 && line[j - 1] === '!'; const s = bang ? j - 1 : j; const raw = line.slice(s, end + 2); out.push({ start: offset + s, end: offset + end + 2, raw, norm: raw.replace(/\\\|/g, '|') }); j = end + 2; continue; }
        }
        j++;
      }
      offset += line.length + 1; i++;
    }
    return out;
  },
  rewrite(text, changes) {
    const links = Refs.cards(text), cands = this.candidates(text);
    const pos = []; let c = 0;
    for (const l of links) { while (c < cands.length && cands[c].norm !== l.raw) c++; if (c >= cands.length) throw new Error('在原文裡找不到連結的位置'); pos.push(cands[c++]); }
    const edits = [...changes.entries()].map(([j, ch]) => ({ j, ...ch })).sort((a, b) => b.j - a.j);
    let out = text;
    for (const e of edits) {
      const link = links[e.j], p = pos[e.j];
      if (!link || !p || link.raw !== e.raw) throw new Error('檔案內容已經改變，這個連結對不上');
      const nr = Refs.escape(Refs.build({ ...link, ...(e.mode != null ? { mode: e.mode } : {}), ...(e.style ? { style: e.style } : {}) }), link);
      out = out.slice(0, p.start) + nr + out.slice(p.end);
    }
    const after = Refs.cards(out);
    if (after.length !== links.length) throw new Error('改寫後連結數不同，已放棄');
    for (let i = 0; i < links.length; i++) {
      const ch = changes.get(i) || {};
      const wantMode = ch.mode != null ? ch.mode : links[i].mode, wantStyle = ch.style || links[i].style;
      if (after[i].target !== links[i].target || after[i].mode !== wantMode || after[i].style !== wantStyle) throw new Error('改寫後驗證不符，已放棄');
    }
    return out;
  },
  /* 把檔案裡第 j 個 [[…]] 連結整個換成任意文字（併回用，R47）。
     在清單項目裡時，後續行縮排到項目內容的位置，讓多段內容仍屬於同一個項目。 */
  replaceWith(text, j, raw, replacement) {
    const links = Refs.cards(text), cands = this.candidates(text);
    const pos = []; let c = 0;
    for (const l of links) { while (c < cands.length && cands[c].norm !== l.raw) c++; if (c >= cands.length) throw new Error('在原文裡找不到連結的位置'); pos.push(cands[c++]); }
    const link = links[j], p = pos[j];
    if (!link || !p || link.raw !== raw) throw new Error('檔案內容已經改變，這個連結對不上');
    const lineStart = text.lastIndexOf('\n', p.start - 1) + 1;
    const prefix = text.slice(lineStart, p.start);
    let rep = replacement;
    const m = /^(\s*)([-*+]|\d+[.)])\s+$/.exec(prefix);
    if (m) {
      const ind = m[1] + ' '.repeat(m[2].length + 1);
      rep = replacement.split('\n').map((l, i) => (i && l.trim()) ? ind + l : (i ? '' : l)).join('\n');
    }
    const out = text.slice(0, p.start) + rep + text.slice(p.end);
    const expect = links.length - 1 + Refs.cards(replacement).length;
    if (Refs.cards(out).length !== expect) throw new Error('併回後連結數不符，已放棄');
    return out;
  },
  /* 連結在原文裡的位置（lexer 順序 ↔ 原文候選對齊）；j 對不上就丟錯 */
  locate(text, j, raw) {
    const links = Refs.cards(text), cands = this.candidates(text);
    const pos = []; let c = 0;
    for (const l of links) { while (c < cands.length && cands[c].norm !== l.raw) c++; if (c >= cands.length) throw new Error('在原文裡找不到連結的位置'); pos.push(cands[c++]); }
    const link = links[j], p = pos[j];
    if (!link || !p || link.raw !== raw) throw new Error('檔案內容已經改變，這個連結對不上');
    return { links, link, p };
  },
  /* 把第 j 個連結拿掉（R101）：整行只有這個連結（可帶清單記號）就整行拿掉、連同後面的空行；否則只拿掉連結本身 */
  removeLink(text, j, raw) {
    const { links, p } = this.locate(text, j, raw);
    const ls = text.lastIndexOf('\n', p.start - 1) + 1; let le = text.indexOf('\n', p.end); if (le < 0) le = text.length;
    const before = text.slice(ls, p.start), after = text.slice(p.end, le);
    let out;
    if (!after.trim() && /^\s*(?:[-*+]|\d+[.)])?\s*$/.test(before)) { let end = le < text.length ? le + 1 : le; if (text[end] === '\n') end++; out = text.slice(0, ls) + text.slice(end); }
    else out = text.slice(0, p.start) + text.slice(p.end);
    if (Refs.cards(out).length !== links.length - 1) throw new Error('拿掉連結後驗證不符，已放棄');
    return out;
  },
  /* 在第 j 個連結所在的那一行後面插一個新連結（R101）：在清單項目裡就接成下一個項目，否則獨立一段 */
  insertAfter(text, j, raw, newRaw) {
    const { links, p } = this.locate(text, j, raw);
    const ls = text.lastIndexOf('\n', p.start - 1) + 1; let le = text.indexOf('\n', p.end); if (le < 0) le = text.length;
    const m = /^(\s*)([-*+]|\d+[.)])\s+/.exec(text.slice(ls, p.start));
    const blankNext = le >= text.length || text[le + 1] === '\n' || le + 1 >= text.length;
    const ins = m ? '\n' + m[1] + m[2] + ' ' + newRaw : '\n\n' + newRaw + (blankNext ? '' : '\n');
    const out = text.slice(0, le) + ins + text.slice(le);
    if (Refs.cards(out).length !== links.length + 1) throw new Error('插入連結後驗證不符，已放棄');
    return out;
  },
  async apply(parentId, changes) {
    const mod = Store.modules.get(parentId); if (!mod || !App.canWriteLinks()) return;
    const out = this.rewrite(mod.raw, changes);
    if (out === mod.raw) return;
    const r = await App.source.save(mod.path, out);
    const nm = Parse.module(out, mod.path); nm.mtime = (r && r.mtime) || Date.now();
    Store.upsert(nm); Store.reindex(); App.renderSidebar(); App.updateCache();
    if (!Editor.open) App.refresh();   // 重畫但保留每張卡片的狀態與捲動位置
  },
};

/* ===================== TaskWriter：閱讀畫面上直接勾核取方塊，寫回 .md（R38） =====================
   和 LinkWriter 同一個思路：畫面上第 k 個核取方塊 ↔ 原文裡第 j 行「- [ ] / - [x]」（跳過圍欄程式碼）。 */
const TaskWriter = {
  RE: /^(\s*(?:>\s*)*)([-*+]|\d+[.)])\s+\[([ xX])\](?=\s|$)/,
  /* 原文裡所有核取項目：{ at: 方括號裡那個字元的位置, checked } */
  scan(text) {
    const out = []; let offset = 0, fence = null;
    for (const line of String(text || '').split('\n')) {
      const f = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
      if (fence) { if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null; }
      else if (f) fence = f[1];
      else { const m = this.RE.exec(line); if (m) out.push({ at: offset + m[0].length - 2, checked: m[3] !== ' ' }); }
      offset += line.length + 1;
    }
    return out;
  },
  /* 把容器裡的核取方塊變成可以點的（唯讀來源、編輯器預覽維持 disabled） */
  enable(container, owner, part) {
    if (!owner || Editor.open || !App.canEdit() || typeof App.source.save !== 'function') return;
    let k = 0;
    for (const cb of container.querySelectorAll('input[type="checkbox"]')) {
      if (cb.closest('.md') !== container) continue;   // 巢狀卡片裡的歸它自己的容器
      const idx = k++;
      cb.disabled = false; cb.title = '點一下會直接寫回檔案';
      cb.addEventListener('change', () => this.toggle(owner.id, part, idx, cb.checked).catch(e => { cb.checked = !cb.checked; App.toast('無法寫回：' + (e.message || e), true); }));
    }
  },
  async toggle(ownerId, part, k, checked) {
    const mod = Store.modules.get(ownerId); if (!mod) throw new Error('找不到模組');
    const ti = mod.taskIndex || { pre: 0, summary: 0 };
    const j = part === 'summary' ? ti.pre + k : (k < ti.pre ? k : ti.summary + k);   // 畫面序 → 檔案序（內文 = 前段＋內文段）
    const items = this.scan(mod.raw);
    const it = items[j]; if (!it) throw new Error('對不到檔案裡的核取項目');
    if (it.checked === checked) return;
    const out = mod.raw.slice(0, it.at) + (checked ? 'x' : ' ') + mod.raw.slice(it.at + 1);
    if (this.scan(out).length !== items.length) throw new Error('改寫後驗證不符，已放棄');
    const r = await App.source.save(mod.path, out);
    const nm = Parse.module(out, mod.path); nm.mtime = (r && r.mtime) || Date.now();
    Store.upsert(nm); Store.reindex(); App.updateCache();
    if (!Editor.open) App.refresh();
  },
};

/* ===================== Refactor：改名／搬移／刪除，連結一起更新（R34、R40） =====================
   改名＝先寫新檔、再刪舊檔；搬到別的資料夾時，自己內容裡的相對連結、圖片路徑也改寫；
   所有連到它的模組，用 LinkWriter 同一套「lexer 順序 ↔ 原文候選」對齊法改寫目標。 */
const Refactor = {
  normalizeId(name) {
    name = Util.norm(String(name || '')).trim().replace(/\.md$/i, '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '').replace(/\/{2,}/g, '/');
    if (!name || name.split('/').some(seg => !seg.trim() || seg === '..' || seg === '.' || seg.startsWith('.'))) return null;
    if (/[|\[\]#]/.test(name)) return null;
    return name;
  },
  /* 連到 mod 的其他模組：回傳 [{ m, text }]（text 為改寫後的內容；改不動的不列） */
  retargetAll(mod, newId) {
    const out = [];
    for (const m of Store.modules.values()) {
      if (m.id === mod.id) continue;
      const t = this.retarget(m, mod, newId);
      if (t != null && t !== m.raw) out.push({ m, text: t });
    }
    return out;
  },
  retarget(m, oldMod, newId) {
    const raw = m.raw, dir = Util.dirname(m.path);
    const links = Refs.extract(raw);
    if (!links.some(l => Store.resolve(l.target, dir) === oldMod)) return null;
    const wiki = links.filter(l => !l.mdlink), cands = LinkWriter.candidates(raw);
    const pos = []; let c = 0;
    for (const l of wiki) { while (c < cands.length && cands[c].norm !== l.raw) c++; if (c >= cands.length) throw new Error(`${m.path}：在原文裡找不到連結的位置`); pos.push(cands[c++]); }
    let out = raw;
    for (let i = wiki.length - 1; i >= 0; i--) {
      const l = wiki[i]; if (Store.resolve(l.target, dir) !== oldMod) continue;
      const nr = Refs.escape(Refs.build({ ...l, target: Store.linkTarget(newId, dir) }), l);
      out = out.slice(0, pos[i].start) + nr + out.slice(pos[i].end);
    }
    for (const l of links.filter(l => l.mdlink)) {   // 一般 Markdown 連結 [文字](x.md)：照原本相對與否改寫
      if (Store.resolve(l.target, dir) !== oldMod) continue;
      const wasRel = !Store.modules.has(Util.pathToId(l.target));
      const t = wasRel ? Util.relPath(dir, newId) : newId;
      const nr = l.raw.replace(/\]\([^)]*\)$/, `](${t}.md)`);
      const at = out.indexOf(l.raw); if (at >= 0) out = out.slice(0, at) + nr + out.slice(at + l.raw.length);
    }
    const after = Refs.extract(out);
    if (after.length !== links.length) throw new Error(`${m.path}：改寫後連結數不同，已放棄`);
    return out;
  },
  /* 搬到別的資料夾：自己內容裡「靠同資料夾找到」的 [[…]]、相對路徑的圖片與 .md 連結都要跟著改 */
  relocate(text, oldDir, newDir) {
    const links = Refs.extract(text), wiki = links.filter(l => !l.mdlink), cands = LinkWriter.candidates(text);
    const pos = []; let c = 0;
    for (const l of wiki) { while (c < cands.length && cands[c].norm !== l.raw) c++; if (c >= cands.length) throw new Error('在原文裡找不到連結的位置'); pos.push(cands[c++]); }
    let out = text;
    for (let i = wiki.length - 1; i >= 0; i--) {
      const l = wiki[i], target = Store.resolve(l.target, oldDir);
      if (!target || Store.modules.has(Util.pathToId(l.target))) continue;   // 寫完整路徑的不用動
      if (Store.resolveStrict(l.target, newDir) === target) continue;       // 搬過去之後（不靠檔名寬鬆比對）還是找得到
      out = out.slice(0, pos[i].start) + Refs.escape(Refs.build({ ...l, target: Store.linkTarget(target.id, newDir) }), l) + out.slice(pos[i].end);
    }
    // 圖片與 .md 連結的相對路徑（逐行、跳過圍欄程式碼）
    const lines = out.split('\n'); let fence = null;
    const fix = rel => { if (/^(https?:|data:|blob:|\/|#|mailto:)/i.test(rel)) return rel; return Util.relPath(newDir, Util.join(oldDir, rel)); };
    for (let i = 0; i < lines.length; i++) {
      const f = /^\s{0,3}(`{3,}|~{3,})/.exec(lines[i]);
      if (fence) { if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null; continue; }
      if (f) { fence = f[1]; continue; }
      lines[i] = lines[i].replace(/(!\[[^\]]*\]\()([^)\s]+)((?:\s+"[^"]*")?\))/g, (m0, a, rel, b) => a + fix(rel) + b)
                         .replace(/(^|[^!])(\[[^\]]*\]\()([^)\s]+\.md)(\))/gi, (m0, pre, a, rel, b) => pre + a + fix(rel) + b);
    }
    return lines.join('\n');
  },
  /* 標題行一起改（# 舊檔名 → # 新檔名）；有 frontmatter title 的不動 */
  retitle(text, newTitle) {
    const fm = Parse.frontmatter(text); if (fm.meta.title) return text;
    const lines = fm.rest.split('\n'); let i = 0; while (i < lines.length && !lines[i].trim()) i++;
    if (i < lines.length && /^#[ \t]+/.test(lines[i])) lines[i] = '# ' + newTitle;
    return fm.raw + lines.join('\n');
  },
  /* 抽出成模組（R47、D42）：選取的內容搬進新模組，放在「目前模組的配對資料夾」底下（D22 的世界觀）。
     不自動產生摘要（R31）；相對路徑用 relocate 改寫。回傳 { id, link }，原位置的取代由呼叫端做（編輯器）。 */
  async extract(parentMod, md, name) {
    name = Util.norm(String(name || '')).trim().replace(/\.md$/i, '');
    if (!name || /[|\[\]#/\\]/.test(name) || name.startsWith('.')) throw new Error('名稱不合法（不能空白、不能含 / | [ ] #）');
    const childId = parentMod.id + '/' + name;
    if (Store.modules.has(childId)) throw new Error('已經有同名的模組：' + childId);
    const parentDir = Util.dirname(parentMod.path), childDir = parentMod.id;
    let content = String(md || '').trim();
    content = this.relocate(content, parentDir, childDir);
    const text = content ? `# ${name}\n\n${content}\n` : `# ${name}\n`;   // 只抽一項、項目那行當標題時內文可以是空的（R112）
    const r = await App.source.save(childId + '.md', text);
    const nm = Parse.module(text, childId + '.md'); nm.mtime = (r && r.mtime) || Date.now();
    Store.upsert(nm); Store.reindex(); App.renderSidebar(); App.updateCache();
    return { id: childId, link: '[[' + Store.linkTarget(childId, parentDir) + ']]' };
  },
  /* 併回（R47、D42）：卡片的模組內容搬回上層檔案裡連結的位置，原檔刪除。
     格式：**標題**（＋一行摘要接在冒號後；多行摘要另起段）＋內文；相對路徑改寫到上層的資料夾。 */
  async inline(parentId, refIndex, mod, layout = 'flat') {
    if (LinkWriter.pending.size) { clearTimeout(LinkWriter.timer); await LinkWriter.flush(); }
    const parent = Store.modules.get(parentId);
    if (!parent) throw new Error('找不到上層模組');
    if (refIndex == null) throw new Error('對不到檔案裡的連結位置');
    const links = Refs.cards(parent.raw), link = links[refIndex];
    const parentDir = Util.dirname(parent.path), childDir = Util.dirname(mod.path);
    if (!link || Store.resolve(link.target, parentDir) !== mod) throw new Error('檔案內容已經改變，這個連結對不上，請重新整理再試');
    const inlined = this.inlineText(parent, refIndex, link, mod, layout);
    const out = LinkWriter.replaceWith(parent.raw, refIndex, link.raw, inlined);
    const r = await App.source.save(parent.path, out);
    const np = Parse.module(out, parent.path); np.mtime = (r && r.mtime) || Date.now(); Store.upsert(np);
    await this.remove(mod);
  },
  /* 併回後放進上層的文字（R124，兩種版面）：flat＝**標題**（：一行摘要）＋內文照貼；
     item＝標題當一個清單項目、原內容整個縮排在它底下——連結本來就在清單項目裡就用那一項（LinkWriter 會把後續行縮到項目內容位置），否則新開一個「- 」 */
  inlineText(parent, refIndex, link, mod, layout = 'flat') {
    const parentDir = Util.dirname(parent.path), childDir = Util.dirname(mod.path);
    const s = (mod.summary || '').trim(), b = (mod.body || '').trim();
    const tail = s && !s.includes('\n') ? '：' + s : '', rest = []; if (s && s.includes('\n')) rest.push(s); if (b) rest.push(b);
    let inlined;
    if (layout === 'item') {
      const { p } = LinkWriter.locate(parent.raw, refIndex, link.raw);
      const inList = /^(\s*)([-*+]|\d+[.)])\s+$/.test(parent.raw.slice(parent.raw.lastIndexOf('\n', p.start - 1) + 1, p.start));
      const indent = t => t.split('\n').map(l => l.trim() ? '  ' + l : '').join('\n');
      inlined = inList ? [mod.title + tail, ...rest].join('\n\n') : ['- ' + mod.title + tail, ...rest.map(indent)].join('\n\n');
    } else inlined = ['**' + mod.title + '**' + tail, ...rest].join('\n\n');
    return childDir !== parentDir ? this.relocate(inlined, childDir, parentDir) : inlined;
  },
  async rename(mod, newId, { retitle = false } = {}) {
    newId = this.normalizeId(newId); if (!newId) throw new Error('名稱不合法');
    if (newId === mod.id) return { id: mod.id, updated: 0 };
    if (Store.modules.has(newId)) throw new Error('已經有同名的模組');
    const oldDir = Util.dirname(mod.path), newDir = Util.dirname(newId), newPath = newId + '.md';
    let text = mod.raw;
    if (newDir !== oldDir) text = this.relocate(text, oldDir, newDir);
    if (retitle) text = this.retitle(text, Util.basename(newId));
    const edits = this.retargetAll(mod, newId);   // 先算好，任何一個對不上就整個不做
    const r = await App.source.save(newPath, text);
    await App.source.remove(mod.path);
    Store.remove(mod.id); Memory.clearCards(mod.id); Drafts.del(mod.id);
    const nm = Parse.module(text, newPath); nm.mtime = (r && r.mtime) || Date.now(); Store.upsert(nm);
    let n = 0;
    for (const e of edits) {
      try { const r2 = await App.source.save(e.m.path, e.text); const m2 = Parse.module(e.text, e.m.path); m2.mtime = (r2 && r2.mtime) || Date.now(); Store.upsert(m2); n++; }
      catch (err) { console.warn(err); App.toast(`${e.m.path} 的連結沒改到：` + (err.message || err), true); }
    }
    Store.reindex(); App.renderSidebar(); App.updateCache();
    return { id: newId, updated: n };
  },
  async remove(mod) {
    await App.source.remove(mod.path);
    Store.remove(mod.id); Memory.clearCards(mod.id); Drafts.del(mod.id);
    Store.reindex(); App.renderSidebar(); App.updateCache();
  },
  /* 整串搬（R63）：改名／搬移時，X 的同名資料夾底下的子模組全部跟著搬，
     每一個都走 rename（自己的相對路徑改寫＋所有引用連動）。
     順序＝深的子先搬、父最後搬：每搬一個，還沒搬的那些連到它的連結會被 retarget 指到新家，
     最後搬父時再把所有已搬子模組裡「指回舊父」的連結一次修正——收斂到全部正確。 */
  async renameTree(mod, newId, opts) {
    newId = this.normalizeId(newId); if (!newId) throw new Error('名稱不合法');
    if (newId === mod.id) return { id: mod.id, moved: 0, updated: 0 };
    if (newId.startsWith(mod.id + '/')) throw new Error('不能搬進自己底下');
    const oldPrefix = mod.id + '/';
    const kids = [...Store.modules.keys()].filter(id => id.startsWith(oldPrefix))
      .sort((a, b) => b.split('/').length - a.split('/').length);   // 深的先搬
    if (Store.modules.has(newId)) throw new Error('已經有同名的模組');
    for (const kid of kids) if (Store.modules.has(newId + '/' + kid.slice(oldPrefix.length))) throw new Error('目標底下已經有同名的子模組');
    let moved = 0, updated = 0;
    for (const kid of kids) {
      const m = Store.modules.get(kid); if (!m) continue;
      const rr = await this.rename(m, newId + '/' + kid.slice(oldPrefix.length));
      moved++; updated += rr.updated;
    }
    // 搬子模組時父的連結被改寫過、Store 裡已是新物件——要拿最新的，不能用面板開啟時抓的舊參照
    const fresh = Store.modules.get(mod.id) || mod;
    const r = await this.rename(fresh, newId, opts);
    moved++; updated += r.updated;
    return { id: newId, moved, updated };
  },
};

/* ===================== Drafts：編輯中自動存草稿（R41） =====================
   每次改動後 1 秒把編輯器內容存進 localStorage（以 html 路徑為前綴）；存檔或放棄時清掉；
   下次再開同一個模組的編輯器、草稿又和檔案不同時，問要不要還原。 */
const Drafts = {
  key: id => 'draft::' + id,
  get(id) { try { return JSON.parse(Persist.pref.get(this.key(id)) || 'null'); } catch { return null; } },
  set(id, text, base) { Persist.pref.set(this.key(id), JSON.stringify({ text, t: Date.now(), base: base || 0 })); },
  del(id) { Persist.pref.del(this.key(id)); },
  clearAll() { try { const pre = Persist.key('draft::'); for (const k of Object.keys(localStorage)) if (k.startsWith(pre)) localStorage.removeItem(k); } catch {} },
};

/* ===================== Autocomplete：打 [[ 跳出模組清單（R35） =====================
   原始碼文字框與直觀編輯都用：open(rect, query, onPick) 畫在游標下面；↑↓ 選、Enter／Tab 插入、Esc 關。 */
const Autocomplete = {
  pop: null, items: [], idx: 0, onPick: null, excludeId: null,
  get visible() { return !!this.pop; },
  matches(q) {
    q = (q || '').trim().toLowerCase();
    const all = Store.list().filter(m => m.id !== this.excludeId);
    const hit = q ? all.filter(m => (m.title + ' ' + m.path).toLowerCase().includes(q)) : all;
    return hit.sort((a, b) => { const ta = a.title.toLowerCase().startsWith(q) || Util.basename(a.id).toLowerCase().startsWith(q), tb = b.title.toLowerCase().startsWith(q) || Util.basename(b.id).toLowerCase().startsWith(q); return (tb - ta) || Util.collator.compare(a.path, b.path); }).slice(0, 8);
  },
  open(rect, query, excludeId, onPick, create) {
    this.excludeId = excludeId; this.onPick = onPick; this.items = this.matches(query); this.idx = 0;
    const t = (query || '').trim();   // R123：打的是新名字 → 最後加一列「＋ 建立新模組」；沒有符合的模組時它是唯一一列，Enter 直接建
    if (create && t && App.canEdit() && !App.existingModule(t, create.basePath, create.owner)) { const id = App.newModuleId(t, create.owner); if (!App.badModuleId(id)) this.items.push({ create: true, id, title: '＋ 建立新模組「' + Util.basename(id) + '」', path: id + '.md' }); }
    if (!this.items.length) { this.close(); return; }
    if (!this.pop) { this.pop = h('div', { class: 'ac-pop', role: 'listbox' }); document.body.append(this.pop); }
    this.render();
    const W = 320, H = this.pop.offsetHeight || 200;
    let left = Math.min(rect.left, window.innerWidth - W - 8), top = rect.bottom + 4;
    if (top + H > window.innerHeight - 8) top = Math.max(8, rect.top - H - 4);
    this.pop.style.left = Math.max(8, left) + 'px'; this.pop.style.top = top + 'px';
  },
  render() {
    this.pop.innerHTML = '';
    this.items.forEach((m, i) => this.pop.append(h('div', { class: 'ac-item' + (i === this.idx ? ' on' : '') + (m.create ? ' ac-new' : ''), role: 'option', onmousedown: e => { e.preventDefault(); this.idx = i; this.pick(); } },
      m.create ? h('span', { class: 'ac-title' }, m.title) : h('span', { class: 'ac-title', html: Util.titleHtml(m.title) }), h('span', { class: 'ac-path' }, m.path))));
  },
  move(d) { if (!this.visible) return; this.idx = (this.idx + d + this.items.length) % this.items.length; this.render(); },
  pick() { if (!this.visible) return; const m = this.items[this.idx], fn = this.onPick; this.close(); if (m && fn) fn(m); },
  close() { if (this.pop) { this.pop.remove(); this.pop = null; } this.items = []; this.onPick = null; },
  /* 共用的鍵盤處理：清單開著時攔 ↑↓ Enter Tab Esc；回傳 true 表示已處理 */
  key(e) {
    if (!this.visible) return false;
    if (e.key === 'ArrowDown') { e.preventDefault(); this.move(1); return true; }
    if (e.key === 'ArrowUp') { e.preventDefault(); this.move(-1); return true; }
    if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); this.pick(); return true; }
    if (e.key === 'Escape') { e.preventDefault(); this.close(); return true; }
    return false;
  },
  /* 游標前面是不是打到一半的 [[…：回傳 query（可為空字串）或 null */
  query(before) { const m = /(?:^|[^\[])\[\[([^\[\]\n|]*)$/.exec(before); return m ? m[1] : null; },
  /* 文字框裡游標的螢幕位置：用一個看不見的鏡像 div 量 */
  caretRect(ta) {
    const cs = getComputedStyle(ta), d = document.createElement('div');
    for (const k of ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingLeft', 'paddingRight', 'borderTopWidth', 'borderLeftWidth', 'boxSizing', 'tabSize']) d.style[k] = cs[k];
    d.style.cssText += ';position:fixed;left:0;top:0;visibility:hidden;white-space:pre-wrap;overflow-wrap:break-word;width:' + ta.clientWidth + 'px;';
    d.textContent = ta.value.slice(0, ta.selectionStart);
    const sp = document.createElement('span'); sp.textContent = '\u200b'; d.append(sp); document.body.append(d);
    const r = ta.getBoundingClientRect(), lh = parseFloat(cs.lineHeight) || 20;
    const top = r.top + sp.offsetTop - ta.scrollTop, left = r.left + sp.offsetLeft - ta.scrollLeft;
    d.remove();
    return { left, top, bottom: top + lh };
  },
};

/* ===================== Sources：各種讀（寫）來源 ===================== */
function decodeDataBlock(s) {
  const t = s.textContent;
  if (s.dataset.enc === 'base64') { const bin = atob(t.replace(/\s+/g, '')); return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))); }
  return t.replace(/<\\\//g, '</');
}

class EmbeddedSource {
  constructor() { this.kind = 'embedded'; this.label = document.querySelector('script[type="text/x-module"]')?.dataset.set || '內嵌筆記'; this.writable = false; }
  async load() {
    const modules = [], assets = [];
    document.querySelectorAll('script[type="text/x-module"]').forEach(s => modules.push({ path: s.dataset.path, text: decodeDataBlock(s), mtime: +s.dataset.mtime || 0 }));
    document.querySelectorAll('script[type="text/x-asset"]').forEach(s => assets.push({ path: s.dataset.path, url: `data:${s.dataset.type || 'application/octet-stream'};base64,${s.textContent.replace(/\s+/g, '')}` }));
    return { modules, assets };
  }
}

class FolderSource {
  constructor(handle) { this.kind = 'folder'; this.handle = handle; this.label = handle.name; this.writable = false; this.stamps = new Map(); this.timer = null; this.busy = false; }
  static supported() { return typeof window.showDirectoryPicker === 'function'; }
  static async pick() {
    try { return await window.showDirectoryPicker({ mode: 'readwrite', id: 'notes-modules', startIn: 'documents' }); }
    catch (e) {
      if (e && e.name === 'AbortError') return null;
      try { return await window.showDirectoryPicker({ id: 'notes-modules' }); } catch (e2) { if (e2 && e2.name === 'AbortError') return null; throw e2; }
    }
  }
  async ensurePermission(interactive) {
    const q = async mode => { try { return await this.handle.queryPermission({ mode }); } catch { return 'denied'; } };
    const r = async mode => { try { return await this.handle.requestPermission({ mode }); } catch { return 'denied'; } };
    if (await q('readwrite') === 'granted') { this.writable = true; return true; }
    if (interactive && await r('readwrite') === 'granted') { this.writable = true; return true; }
    if (await q('read') === 'granted') return true;
    if (interactive) return (await r('read')) === 'granted';
    return false;
  }
  async *walk(dir, prefix) {
    if (prefix) { try { await dir.getFileHandle('.noteignore'); return; } catch {} }   // 放了 .noteignore 的資料夾整個略過
    for await (const [name, entry] of dir.entries()) {
      if (name.startsWith('.') || name === 'node_modules') continue;
      if (entry.kind === 'file') yield { path: prefix + name, handle: entry };
      else yield* this.walk(entry, prefix + name + '/');
    }
  }
  async scan() { const out = []; for await (const f of this.walk(this.handle, '')) out.push(f); return out; }
  async load() {
    const modules = [], assets = []; this.stamps = new Map();
    for (const f of await this.scan()) {
      if (Util.isMd(f.path)) { const file = await f.handle.getFile(); this.stamps.set(f.path, Util.stamp(file)); modules.push({ path: f.path, text: await file.text(), mtime: file.lastModified }); }
      else if (Util.isImage(f.path)) assets.push({ path: f.path, handle: f.handle });
    }
    return { modules, assets };
  }
  watch(onDelta) { this.stopWatch(); this.timer = setInterval(() => { if (document.visibilityState === 'visible' && !this.busy) this.check(onDelta); }, CONFIG.pollMs); }
  stopWatch() { if (this.timer) clearInterval(this.timer); this.timer = null; }
  async check(onDelta) {
    this.busy = true;
    try {
      const seen = new Set(), upserts = [];
      for (const f of await this.scan()) {
        if (!Util.isMd(f.path)) continue;
        seen.add(f.path);
        const file = await f.handle.getFile(); const st = Util.stamp(file);
        if (this.stamps.get(f.path) !== st) { this.stamps.set(f.path, st); upserts.push({ path: f.path, text: await file.text(), mtime: file.lastModified }); }
      }
      const removed = [...this.stamps.keys()].filter(p => !seen.has(p)); removed.forEach(p => this.stamps.delete(p));
      if (upserts.length || removed.length) onDelta({ upserts, removed });
    } catch (e) { console.warn('檢查檔案變動時發生問題', e); }
    finally { this.busy = false; }
  }
  async save(path, text) {
    if (!this.writable) throw new Error('沒有這個資料夾的寫入權限');
    const parts = path.split('/'); let dir = this.handle;
    for (const p of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(p, { create: true });
    const fh = await dir.getFileHandle(parts[parts.length - 1], { create: true });
    const w = await fh.createWritable(); await w.write(text); await w.close();
    const file = await fh.getFile(); this.stamps.set(path, Util.stamp(file));
    return { mtime: file.lastModified, size: file.size };
  }
  async saveBinary(path, blob) {
    if (!this.writable) throw new Error('沒有這個資料夾的寫入權限');
    const parts = path.split('/'); let dir = this.handle;
    for (const p of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(p, { create: true });
    const fh = await dir.getFileHandle(parts[parts.length - 1], { create: true });
    const w = await fh.createWritable(); await w.write(blob); await w.close();
    return { handle: fh };
  }
  /* 刪除一個檔案（改名／搬移＝先 save 新檔再 remove 舊檔；R34） */
  async remove(path) {
    if (!this.writable) throw new Error('沒有這個資料夾的寫入權限');
    const parts = path.split('/'); let dir = this.handle;
    for (const p of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(p);
    await dir.removeEntry(parts[parts.length - 1]);
    this.stamps.delete(path);
  }
}

class FilesSource {
  constructor(entries, label) { this.kind = 'files'; this.entries = entries; this.label = label; this.writable = false; }
  async load() {
    const modules = [], assets = [];
    for (const e of this.entries) {
      if (Util.isMd(e.path)) modules.push({ path: e.path, text: await e.file.text(), mtime: e.file.lastModified });
      else if (Util.isImage(e.path)) assets.push({ path: e.path, file: e.file });
    }
    return { modules, assets };
  }
  static stripRoot(entries) {
    const firsts = new Set(entries.map(e => e.path.split('/')[0]));
    if (entries.length && firsts.size === 1 && entries.every(e => e.path.includes('/'))) {
      const root = [...firsts][0];
      return { root, entries: entries.map(e => ({ path: e.path.slice(root.length + 1), file: e.file })) };
    }
    return { root: null, entries };
  }
  static async fromDrop(dt) {
    const items = [...dt.items].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
    const out = [];
    const walk = async (entry, prefix) => {
      if (entry.isFile) { const file = await new Promise((res, rej) => entry.file(res, rej)); out.push({ path: prefix + entry.name, file }); }
      else if (entry.isDirectory) {
        if (entry.name.startsWith('.') || entry.name === 'node_modules') return;
        const reader = entry.createReader(); let batch; const all = [];
        do { batch = await new Promise((res, rej) => reader.readEntries(res, rej)); all.push(...batch); } while (batch.length);
        if (all.some(e => e.name === '.noteignore')) return;
        for (const e of all) await walk(e, prefix + entry.name + '/');
      }
    };
    if (items.length) for (const e of items) await walk(e, '');
    else for (const f of dt.files) out.push({ path: f.name, file: f });
    return this.stripRoot(out);
  }
  static fromInput(files) {
    let out = [...files].map(f => ({ path: (f.webkitRelativePath || f.name).replace(/\\/g, '/'), file: f }));
    const ignored = out.filter(e => Util.basename(e.path) === '.noteignore').map(e => Util.dirname(e.path) + '/');
    out = out.filter(e => !e.path.split('/').some(seg => seg.startsWith('.') || seg === 'node_modules') && !ignored.some(d => e.path.startsWith(d)));
    return this.stripRoot(out);
  }
}

class CacheSource {
  constructor(rec) { this.kind = 'cache'; this.rec = rec; this.label = `${rec.label || '上次匯入'}（快取）`; this.writable = false; this.when = rec.when; this.from = rec.kind || 'files'; }
  async load() { return { modules: this.rec.modules, assets: (this.rec.assets || []).map(a => ({ path: a.path, file: a.blob })) }; }
}

class HttpSource {
  constructor(url, man) {
    this.kind = 'http'; this.url = url; this.man = man; this.writable = !!man.writable; this.github = man.github || null;
    this.label = man.writable ? '本機伺服器' : (man.github ? 'GitHub Pages' : '網站');
    this.stamps = new Map(); this.timer = null; this.busy = false;
    this.token = null; this.shas = null; this.pending = new Map();   // GitHub 直接存檔（R43、D39）
    if (this.github && !this.writable) { const t = Persist.pref.get('ghToken'); if (t) this.enableToken(t); }
  }
  /* ---- GitHub 直接存檔（R43、D39）：存檔＝用 token 走 GitHub Contents API commit ---- */
  enableToken(token) { this.token = token; this.writable = true; this.writeThrough = false; this.label = 'GitHub（直接編輯）'; }
  disableToken() { this.token = null; this.writable = false; this.writeThrough = undefined; this.label = 'GitHub Pages'; Persist.pref.del('ghToken'); }
  ghPath(path) { const d = (this.github.dir || '').replace(/^\/|\/$/g, ''); return (d ? d + '/' : '') + path; }
  ghApi(path) { return `https://api.github.com/repos/${this.github.owner}/${this.github.repo}/contents/${Util.encodePath(this.ghPath(path))}`; }
  async gh(url, opt = {}) {
    const r = await fetch(url, { ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + this.token, ...(opt.headers || {}) } });
    if (r.status === 401) throw new Error('GitHub token 無效或過期（來源選單可更換）');
    const writing = opt.method === 'PUT' || opt.method === 'DELETE';
    if (writing && (r.status === 403 || r.status === 404)) throw new Error('GitHub 拒絕寫入（' + r.status + '）。最常見的原因：token 的 Contents 權限只有讀。到 github.com/settings/personal-access-tokens 點那把 token → Permissions → Contents 改成「Read and write」→ Update，然後直接再按一次儲存（token 那串不變、不用重貼）。');
    return r;
  }
  /* 驗證 token 能寫這個倉庫 */
  async verifyToken(token) {
    const r = await fetch(`https://api.github.com/repos/${this.github.owner}/${this.github.repo}`, { headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token } });
    if (r.status === 401) throw new Error('token 無效（貼錯或已過期）');
    if (!r.ok) throw new Error('讀不到倉庫（' + r.status + '）——fine-grained token 記得把 Repository access 選到這個倉庫');
    const j = await r.json();
    if (!j.permissions || !j.permissions.push) throw new Error('這個 token 沒有寫入權限——Permissions 要給 Contents: Read and write');
    return true;
  }
  /* 整棵樹的 sha 一次抓齊（改檔要帶舊 sha） */
  async ensureShas(force) {
    if (this.shas && !force) return;
    const r = await this.gh(`https://api.github.com/repos/${this.github.owner}/${this.github.repo}/git/trees/${encodeURIComponent(this.github.branch || 'main')}?recursive=1`);
    if (!r.ok) throw new Error('讀取檔案清單失敗（' + r.status + '）');
    const j = await r.json();
    this.shas = new Map();
    for (const it of j.tree || []) if (it.type === 'blob') this.shas.set(it.path, it.sha);
  }
  static b64(bytes) { let out = ''; for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(out); }
  async ghPut(path, bytes, msg) {
    await this.ensureShas();
    const full = this.ghPath(path);
    const body = { message: msg, content: HttpSource.b64(bytes), branch: this.github.branch || 'main' };
    if (this.shas.has(full)) body.sha = this.shas.get(full);
    let r = await this.gh(this.ghApi(path), { method: 'PUT', body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) {   // sha 過期（別處剛改過）→ 重抓一次再試
      await this.ensureShas(true);
      if (this.shas.has(full)) body.sha = this.shas.get(full); else delete body.sha;
      r = await this.gh(this.ghApi(path), { method: 'PUT', body: JSON.stringify(body) });
    }
    if (!r.ok) throw new Error('GitHub 回應 ' + r.status);
    const j = await r.json();
    if (j.content && j.content.sha) this.shas.set(full, j.content.sha);
    this.pending.set(path, { t: Date.now() });   // 部署跟上之前，輪詢不要用舊資料蓋掉
    Persist.pref.set('ghSavedAt', String(Date.now()));   // 重新整理後若部署還沒跟上，要提示（D39）
    return j;
  }
  static normalize(d) { return Array.isArray(d) ? { modules: d } : { modules: d.modules || [], writable: !!d.writable, github: d.github || null, generated: d.generated || 0 }; }
  static async detect() {
    if (!/^https?:$/.test(location.protocol)) return null;
    for (const url of ['api/modules', 'modules.json']) {
      // serve.py 第一次就抓帶內容的版本（?text=1，D55）：一次請求帶齊、不必逐檔抓；舊版 serve.py 忽略參數只回清單，load() 再逐檔抓。輪詢用的 url 不帶 text
      try { const r = await fetch(url === 'api/modules' ? url + '?text=1' : url, { cache: 'no-cache' }); if (!r.ok) continue; const ct = r.headers.get('content-type') || ''; if (!/json/.test(ct) && url === 'api/modules') continue; return new HttpSource(url, this.normalize(await r.json())); } catch {}
    }
    return null;
  }
  /* 抓一個檔案。連線層失敗（fetch 拋 TypeError：被 reset、socket 斷掉）重試兩次（150／300 ms）——瀏覽器對同一主機最多 6 條連線、
     HTTP/1.0 的伺服器每個請求重連，簡單的伺服器（python -m http.server）backlog 滿了就 reset；HTTP 錯誤（404 等）不重試（D55） */
  async text(path, tries = 3) {
    for (let k = 1; ; k++) {
      try { const r = await fetch(Util.encodePath(path), { cache: 'no-store' }); if (!r.ok) throw new Error(`${r.status} ${path}`); return await r.text(); }
      catch (e) { if (k >= tries || !(e instanceof TypeError)) throw e; await new Promise(res => setTimeout(res, 150 * k)); }
    }
  }
  /* 逐檔抓內容（清單沒帶 text 時）：固定 CONFIG.fetchParallel 條工作線輪流抓，任何時刻在途請求不超過這個數——
     1622 個 .md 一起 fetch 會被 Chromium 以 ERR_INSUFFICIENT_RESOURCES 拒絕、伺服器也會 reset（R102、D55）。
     回 Map(path → text)；strict＝任一失敗就拋（初次載入），否則略過失敗的、由呼叫端下一輪重試（輪詢） */
  async texts(mods, strict) {
    const out = new Map(); let i = 0;
    const worker = async () => { while (i < mods.length) { const m = mods[i++]; try { out.set(m.path, await this.text(m.path)); } catch (e) { if (strict) throw e; console.warn('讀取失敗，下一輪重試：' + m.path, e); } } };
    await Promise.all(Array.from({ length: Math.min(CONFIG.fetchParallel || 16, mods.length) }, worker));
    return out;
  }
  async load() {
    const got = await this.texts(this.man.modules.filter(m => m.text == null), true);   // serve.py 的 ?text=1 都帶了 → 這裡一個都不用抓
    const modules = this.man.modules.map(m => { this.stamps.set(m.path, `${m.mtime || 0}:${m.size || 0}`); return { path: m.path, text: m.text != null ? m.text : got.get(m.path), mtime: m.mtime || 0 }; });
    return { modules, assets: [] };
  }
  watch(onDelta) {
    this.stopWatch();
    this.timer = setInterval(async () => {
      if (document.visibilityState !== 'visible' || this.busy) return;
      this.busy = true;
      try {
        const r = await fetch(this.url, { cache: 'no-cache' }); if (!r.ok) return;
        const man = HttpSource.normalize(await r.json()); const seen = new Set(), changed = [];
        for (const [p, info] of this.pending) if (man.generated && man.generated >= info.t) this.pending.delete(p);   // 部署已包含這筆變更
        for (const m of man.modules) {
          if (this.pending.has(m.path)) { if (!this.pending.get(m.path).removed) seen.add(m.path); continue; }   // 剛存／剛刪的：等部署跟上
          seen.add(m.path); const st = `${m.mtime || 0}:${m.size || 0}`;
          if (this.stamps.get(m.path) !== st) changed.push({ m, st });
        }
        // 變了的檔案一起抓（最多同時 fetchParallel 個，D55）；抓到才更新時間戳，抓失敗的下一輪再試
        const got = await this.texts(changed.filter(c => c.m.text == null).map(c => c.m), false); const upserts = [];
        for (const { m, st } of changed) {
          const text = m.text != null ? m.text : got.get(m.path); if (text == null) continue;
          this.stamps.set(m.path, st); upserts.push({ path: m.path, text, mtime: m.mtime || 0 });
        }
        const removed = [...this.stamps.keys()].filter(p => !seen.has(p) && !this.pending.has(p)); removed.forEach(p => this.stamps.delete(p));
        this.man = man;
        if (upserts.length || removed.length) onDelta({ upserts, removed });
      } catch (e) { console.warn(e); } finally { this.busy = false; }
    }, this.writable ? CONFIG.pollMs : CONFIG.staticPollMs);
  }
  stopWatch() { if (this.timer) clearInterval(this.timer); this.timer = null; }
  async save(path, text) {
    if (this.token) {
      await this.ghPut(path, new TextEncoder().encode(text), '更新 ' + path);
      const mtime = Date.now(); this.stamps.set(path, `${mtime}:${text.length}`);
      return { mtime };
    }
    const r = await fetch('api/file?path=' + encodeURIComponent(path), { method: 'PUT', headers: { 'Content-Type': 'text/markdown; charset=utf-8' }, body: text });
    if (!r.ok) throw new Error('伺服器回應 ' + r.status);
    const j = await r.json().catch(() => ({}));
    if (j.mtime) this.stamps.set(path, `${j.mtime}:${j.size || 0}`);
    return j;
  }
  async saveBinary(path, blob) {
    if (this.token) { await this.ghPut(path, new Uint8Array(await blob.arrayBuffer()), '新增 ' + path); return {}; }
    const r = await fetch('api/file?path=' + encodeURIComponent(path), { method: 'PUT', headers: { 'Content-Type': blob.type || 'application/octet-stream' }, body: blob });
    if (!r.ok) throw new Error('伺服器回應 ' + r.status);
    return await r.json().catch(() => ({}));
  }
  async remove(path) {
    if (this.token) {
      await this.ensureShas();
      const full = this.ghPath(path); const sha = this.shas.get(full);
      if (sha) {
        const r = await this.gh(this.ghApi(path), { method: 'DELETE', body: JSON.stringify({ message: '刪除 ' + path, sha, branch: this.github.branch || 'main' }) });
        if (!r.ok) throw new Error('GitHub 回應 ' + r.status);
        this.shas.delete(full);
      }
      this.stamps.delete(path); this.pending.set(path, { t: Date.now(), removed: true });
      Persist.pref.set('ghSavedAt', String(Date.now()));
      return {};
    }
    const r = await fetch('api/file?path=' + encodeURIComponent(path), { method: 'DELETE' });
    if (!r.ok) throw new Error('伺服器回應 ' + r.status);
    this.stamps.delete(path);
    return await r.json().catch(() => ({}));
  }
  editUrl(path) {
    if (!this.github || !this.github.owner || !this.github.repo) return null;
    const g = this.github; const dir = g.dir ? g.dir.replace(/^\/|\/$/g, '') + '/' : '';
    return `https://github.com/${g.owner}/${g.repo}/edit/${g.branch || 'main'}/${dir}${Util.encodePath(path)}`;
  }
}

/* ===================== Theme ===================== */
const Theme = {
  init() { const t = Persist.pref.get('theme'); if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t; },
  toggle() {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark'; Persist.pref.set('theme', root.dataset.theme);
  },
};

const Style = {
  init() {
    const saved = Persist.pref.get('style'); const key = (saved && CONFIG.styles[saved]) ? saved : CONFIG.defaultStyle;
    this.set(key, false);
    const sel = document.getElementById('styleSel');
    if (sel) {
      sel.innerHTML = ''; for (const [k, name] of Object.entries(CONFIG.styles)) sel.append(h('option', { value: k }, name));
      sel.value = key; sel.hidden = !CONFIG.showStylePicker;
      sel.addEventListener('change', () => this.set(sel.value, true));
    }
  },
  set(key, persist) { document.documentElement.dataset.style = key; if (persist) Persist.pref.set('style', key); const sel = document.getElementById('styleSel'); if (sel && sel.value !== key) sel.value = key; },
};

/* ===================== Wysi：所見即所得編輯（R25、D23） =====================
   原理：把 Markdown 用同一套 marked 渲染成 HTML 放進 contenteditable；[[模組]]、數學式、圖片變成
   不可在裡面打字的「原子」（data-md 保存原文）；存檔時把 HTML 走訪一遍序列化回 Markdown。
   只用瀏覽器內建的 execCommand，不引入編輯器框架。 */
const Wysi = {
  BLOCK: /^(P|DIV|H[1-6]|UL|OL|LI|BLOCKQUOTE|PRE|HR|TABLE|THEAD|TBODY|TR|FIGURE|SECTION|ARTICLE|HEADER|FOOTER|DL|DT|DD)$/,
  /* 原子：不能在裡面打字、序列化時原樣寫回 data-md 的節點——wy-atom（數學式、互動圖、沒有頁面脈絡時的 [[…]] 灰塊）
     與 wy-live（頁面即編輯器 R100 裡活的卡片／膠囊／找不到的模組：卡頭不能打字，摘要與內文是子模組自己的可編輯區）。
     wy-skip＝只給畫面用的附屬節點（膠囊就地展開出來的卡片），序列化跳過 */
  isAtom: el => !!(el && el.classList && (el.classList.contains('wy-atom') || el.classList.contains('wy-live'))),
  isBlockAtom: el => Wysi.isAtom(el) && /^(DIV|SECTION)$/.test(el.tagName),
  isSkip: el => !!(el && el.classList && el.classList.contains('wy-skip')),
  /* 容器裡「屬於這一層」的節點：巢狀卡片裡面的歸它自己的區域（它建立時已處理過） */
  own: (root, el) => { const p = el.parentElement && el.parentElement.closest('.wy-live'); return !p || !root.contains(p); },

  /* ---------- Markdown → 可編輯 HTML ---------- */
  /* live＝{ ctx, owner, part }：在頁面上編輯（R100）——[[…]] 變成活的卡片／膠囊（Cards.hydrate），翻頁、就地編輯都照常；沒有 live 就變成不能動的原子 */
  field(md, basePath, placeholder, live) {
    const el = h('div', { class: 'wy-field md', contenteditable: 'true', spellcheck: 'false', 'data-placeholder': placeholder || '' });
    el.innerHTML = MD.render(md || '');
    this.hydrate(el, basePath, live);
    return el;
  },
  hydrate(root, basePath, live) {
    root._basePath = basePath;
    if (live) { root._ctx = live.ctx; root._owner = live.owner; root._part = live.part; Cards.hydrate(root, live.ctx, live.owner, live.part); }
    else {
      for (const ph of [...root.querySelectorAll('.mod-ph, .mod-ph-inline')]) ph.replaceWith(this.atomFromRaw(ph.dataset.raw || '', ph.classList.contains('mod-ph'), basePath));
      Cards.mergeTables(root);   // 直觀編輯也要看到合併格，序列化才寫得回 ^^／<<（R80）
    }
    const own = el => this.own(root, el);
    for (const m of root.querySelectorAll('.math-block, .math-inline')) { if (!own(m)) continue; m.classList.add('wy-atom', 'wy-math'); m.contentEditable = 'false'; m.dataset.md = m.dataset.raw || ''; m.title = '點一下修改數學式'; }
    for (const d of root.querySelectorAll('.diagram-block')) {   // 互動圖：整塊不動、原樣寫回；圖的內容在原始碼模式改
      if (!own(d)) continue;
      d.classList.add('wy-atom', 'wy-diagram'); d.contentEditable = 'false'; d.dataset.md = d.dataset.raw || ''; d.title = '互動圖：圖的內容在原始碼模式裡改';
    }
    for (const img of root.querySelectorAll('img[src]')) {
      if (!own(img) || img.dataset.md) continue;
      const src = img.getAttribute('src') || ''; if (/^(https?:|data:|blob:)/i.test(src)) continue;
      let dec = src; try { dec = decodeURIComponent(src); } catch {}
      img.dataset.md = dec; Store.assetUrl(dec, basePath).then(url => { if (url) img.src = url; });
    }
    for (const cb of root.querySelectorAll('input[type="checkbox"]')) { if (!own(cb)) continue; cb.disabled = false; cb.contentEditable = 'false'; }
    for (const a of root.querySelectorAll('a[href]')) { if (!own(a) || a.closest('.chip, .card-head')) continue; a.title = a.dataset.href || a.getAttribute('href'); }
    this.tidy(root);
  },
  /* 區塊原子前後要有可以放游標的段落，否則游標進不去；序列化時空段落會被丟掉 */
  tidy(root) {
    const spacer = () => h('p', { class: 'wy-sp' }, h('br'));   // wy-sp＝給游標用的空段落（R117 的樣式靠它認；打了字就在 selectionchange 裡拿掉）
    const next = a => { let n = a.nextSibling; while (n && this.isSkip(n)) n = n.nextSibling; return n; };
    for (const a of [...root.querySelectorAll('.wy-atom, .wy-live')]) {
      if (!this.isBlockAtom(a) || this.isSkip(a) || !this.own(root, a)) continue;
      const n = next(a);
      if (!n || this.isBlockAtom(n)) a.after(spacer());
    }
    let last = root.lastElementChild; while (last && this.isSkip(last)) last = last.previousElementSibling;
    if (!last || this.isBlockAtom(last)) root.append(spacer());
    let first = root.firstChild; while (first && (first.nodeType === 3 ? !first.nodeValue.trim() : first.nodeType !== 1 || this.isSkip(first))) first = first.nextSibling;
    if (first && first.nodeType === 1 && this.isBlockAtom(first)) root.insertBefore(spacer(), first);   // 開頭就是卡片：前面也要能打字（R113）
    if (!root.firstChild) root.append(spacer());
    // 空的清單項目（存成「1.」再打開）要有 <br>：Safari 的空 li 沒有高度，游標進不去，只會停在記號前面（R108）
    for (const li of root.querySelectorAll('li')) if (!li.children.length && !li.textContent.trim() && this.own(root, li)) li.replaceChildren(h('br'));
  },
  atomFromRaw(raw, block, basePath) {
    const m = /^(!?)\[\[([^\[\]\n`]+?)\]\]$/.exec(raw.trim());
    const ref = m ? Refs.parse(m[2], !!m[1]) : { target: raw, mode: 1, label: null };
    const mod = Store.resolve(ref.target, basePath);
    const name = ref.label || (mod ? mod.title : ref.target);
    const modeName = ['', '標題', '摘要', '全文'][ref.mode] || '標題';
    const el = h(block ? 'div' : 'span', { class: 'wy-atom ' + (block ? 'wy-card' : 'wy-chip') + (mod ? '' : ' missing'), contenteditable: 'false', dataset: { md: raw.trim() }, title: '模組連結：點一下修改' });
    el.append(h('span', { class: 'wy-atom-icon', html: ICON.chev }), h('span', { class: 'wy-atom-name', html: Util.titleHtml(name) }));
    if (block) el.append(h('span', { class: 'wy-atom-mode' }, modeName + (ref.style === 'flat' ? ' · 膠囊' : ref.style === 'group' ? ' · 群組縮排' : '')));
    else if (ref.style === 'flat') el.classList.add('flat');
    return el;
  },
  mathAtom(tex, block) {
    const raw = block ? `$$\n${tex.trim()}\n$$` : `$${tex.trim()}$`;
    const html = MD.render(raw);
    const tmp = h('div', { html }); const el = tmp.querySelector('.math-block, .math-inline');
    if (!el) return null;
    el.classList.add('wy-atom', 'wy-math'); el.contentEditable = 'false'; el.dataset.md = raw; el.title = '點一下修改數學式';
    return el;
  },

  /* ---------- HTML → Markdown ---------- */
  toMarkdown(root) { return this.blocks(root).join('\n\n').replace(/\n{3,}/g, '\n\n').trim(); },
  blocks(container) {
    const out = []; let run = [];
    const flush = () => { if (!run.length) return; const t = this.inlineRun(run); if (t.trim()) out.push(this.protectLines(t)); run = []; };
    for (const node of container.childNodes) {
      if (node.nodeType === 3) { if (node.nodeValue.trim() || run.length) run.push(node); continue; }
      if (node.nodeType !== 1) continue;
      if (this.isSkip(node) || node.tagName === 'X-LIVE') continue;   // 膠囊就地展開的卡片、復原快照的標記：不是內容
      if (this.isBlockAtom(node) || node.tagName === 'IMG' && !run.length) { flush(); out.push(this.isBlockAtom(node) ? node.dataset.md : this.img(node)); continue; }
      if (!this.BLOCK.test(node.tagName) || (node.tagName === 'DIV' && !this.hasBlockChild(node) && !this.isBlockAtom(node))) {
        if (node.tagName === 'DIV') { flush(); const t = this.inline(node); if (t.trim()) out.push(this.protectLines(t)); continue; }   // contenteditable 的 <div> = 一段
        if (node.tagName === 'BR' && !run.length) continue;
        run.push(node); continue;
      }
      flush();
      const md = this.block(node); if (md != null && md !== '') out.push(md);
    }
    flush();
    return out;
  },
  hasBlockChild(el) { return [...el.children].some(c => this.BLOCK.test(c.tagName) || this.isBlockAtom(c)); },
  block(el) {
    const tag = el.tagName;
    if (/^H[1-6]$/.test(tag)) { const t = this.inline(el).replace(/\s*\n\s*/g, ' ').trim(); return t ? '#'.repeat(+tag[1]) + ' ' + t : null; }
    if (tag === 'P') { if (this.hasBlockChild(el)) { const parts = this.blocks(el); return parts.length ? parts.join('\n\n') : null; } const t = this.inline(el); return t.trim() ? this.protectLines(t) : null; }   // 含區塊的 <p>（瀏覽器把新清單塞進段落裡）當容器處理（R96）
    if (tag === 'DIV' || tag === 'SECTION' || tag === 'ARTICLE' || tag === 'FIGURE' || tag === 'HEADER' || tag === 'FOOTER' || tag === 'DL' || tag === 'DD' || tag === 'DT') { const parts = this.blocks(el); return parts.length ? parts.join('\n\n') : null; }
    if (tag === 'UL' || tag === 'OL') return this.list(el);
    if (tag === 'BLOCKQUOTE') { const parts = this.blocks(el); return parts.length ? parts.join('\n\n').split('\n').map(l => ('> ' + l).replace(/\s+$/, '')).join('\n') : null; }
    if (tag === 'PRE') {
      const code = el.querySelector('code'); const lang = ((code && code.className.match(/language-([\w+-]+)/)) || [])[1] || '';
      const text = this.preText(code || el).replace(/\n+$/, '');
      const fence = '`'.repeat(Math.max(3, ((text.match(/`+/g) || []).reduce((m, s) => Math.max(m, s.length), 0)) + 1));
      return `${fence}${lang}\n${text}\n${fence}`;
    }
    if (tag === 'HR') return '---';
    if (tag === 'TABLE') return this.table(el);
    if (tag === 'LI') return this.list(h('ul', {}, el.cloneNode(true)));
    if (tag === 'THEAD' || tag === 'TBODY' || tag === 'TR') return this.table(h('table', {}, el.cloneNode(true)));
    return this.protectLines(this.inline(el));
  },
  preText(el) {
    let s = '';
    const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) s += c.nodeValue; else if (c.nodeType === 1) { if (c.tagName === 'BR') s += '\n'; else { if (this.BLOCK.test(c.tagName) && s && !s.endsWith('\n')) s += '\n'; walk(c); if (this.BLOCK.test(c.tagName) && !s.endsWith('\n')) s += '\n'; } } } };
    walk(el); return s.replace(/\u200b/g, '').replace(/\u00a0/g, ' ');
  },
  list(el, indent = '') {
    const ordered = el.tagName === 'OL'; let n = parseInt(el.getAttribute('start') || '1', 10) || 1;
    const loose = [...el.children].some(li => li.tagName === 'LI' && [...li.children].some(c => c.tagName === 'P' && (c.textContent.replace(/[\s\u200b]/g, '') || c.querySelector('img, input, .wy-atom, .wy-live'))));   // 原檔項目之間有空行（marked 的 loose list）→ 照樣留空行；卡片後面給游標用的空段落不算（R112）
    const lines = []; let lastPad = '  ';
    for (const li of this.listItems(el)) {
      if (li.tagName === 'UL' || li.tagName === 'OL') { lines.push(this.list(li, indent + lastPad)); continue; }   // 瀏覽器縮排出來的巢狀清單是上一項的兄弟節點：縮到上一項的內容欄（- 底下 2 格、1. 底下 3 格，R96）
      if (li.tagName !== 'LI') continue;
      if (loose && lines.length) lines.push('');
      const marker = ordered ? `${n++}. ` : '- ', pad = ' '.repeat(marker.length); lastPad = pad;
      let check = '';
      const cb = li.querySelector(':scope > input[type="checkbox"], :scope > p > input[type="checkbox"]');
      if (cb && this.isFirstContent(cb, li)) check = cb.checked ? '[x] ' : '[ ] ';
      const parts = this.blocks(li).filter(p => p.trim());
      let first = parts.length && !this.isListMd(parts[0]) ? parts.shift() : '';   // 項目的第一塊（文字或原子卡片）直接接在記號後面：- [[x|扁平]]
      const head = indent + marker + check + first.split('\n').join('\n' + indent + pad);
      lines.push(head.replace(/\s+$/, ''));
      for (const p of parts) {
        if (this.isListMd(p)) lines.push(p.split('\n').map(l => l ? indent + pad + l : l).join('\n'));   // 鬆散子清單的空行不補空格
        else if (!loose && /^(>|```|~~~|#{1,6} |---$)/.test(p)) lines.push(p.split('\n').map(l => l ? indent + pad + l : l).join('\n'));   // 緊湊清單裡的引言、程式碼、標題可直接接在項目下
        else lines.push('', p.split('\n').map(l => l ? indent + pad + l : l).join('\n'));
      }
    }
    return lines.join('\n');
  },
  isFirstContent(node, li) { for (const c of li.childNodes) { if (c === node || (c.nodeType === 1 && c.contains(node))) return true; if (c.nodeType === 3 ? c.nodeValue.trim() : c.tagName !== 'BR') return false; } return false; },
  isListMd: s => /^\s*(?:[-*+] |\d+\. )/.test(s),
  isAtomMd: s => /^!?\[\[/.test(s) || /^\$\$/.test(s),
  table(el) {
    const trs = [...el.querySelectorAll('tr')];
    if (!trs.length) return null;
    const cellMd = td => this.inline(td).replace(/\s*\n\s*/g, '<br>').replace(/\|/g, '\\|').trim();
    const grid = [];   // 合併格（R80）：被上格蓋住的位置寫回 ^^、被左格蓋住的寫回 <<
    trs.forEach((tr, r) => {
      grid[r] = grid[r] || [];
      let c = 0;
      for (const td of tr.children) {
        while (grid[r][c] !== undefined) c++;
        grid[r][c] = (r === 0 && td.classList.contains('td-nw') ? '==' : '') + cellMd(td);
        const cs = td.colSpan || 1, rs = td.rowSpan || 1;
        for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) {
          if (i === 0 && j === 0) continue;
          (grid[r + i] = grid[r + i] || [])[c + j] = i > 0 ? '^^' : '<<';
        }
        c += cs;
      }
    });
    const w = Math.max(...grid.map(r => r.length));
    const norm = r => { const o = []; for (let c = 0; c < w; c++) o.push(r[c] === undefined ? '' : r[c]); return '| ' + o.join(' | ') + ' |'; };
    return [norm(grid[0]), '|' + '---|'.repeat(w), ...grid.slice(1).map(norm)].join('\n');
  },
  /* 行內：走訪子節點 */
  inlineRun(nodes) { const tmp = h('span'); for (const n of nodes) tmp.append(n.cloneNode(true)); return this.inline(tmp); },
  inline(el) {
    let s = '';
    for (const c of el.childNodes) {
      if (c.nodeType === 3) { s += this.text(c.nodeValue, c); continue; }
      if (c.nodeType !== 1) continue;
      if (this.isSkip(c) || c.tagName === 'X-LIVE') continue;
      const tag = c.tagName, st = c.style || {};
      if (this.isAtom(c)) { s += this.isBlockAtom(c) ? `\n\n${c.dataset.md}\n\n` : c.dataset.md; continue; }
      if (tag === 'BR') { s += '\n'; continue; }
      if (tag === 'IMG') { s += this.img(c); continue; }
      if (tag === 'INPUT') continue;
      if (tag === 'SCRIPT' || tag === 'STYLE') continue;
      const inner = () => this.inline(c);
      if (tag === 'STRONG' || tag === 'B' || (tag === 'SPAN' && /^(bold|[6-9]00)$/.test(st.fontWeight))) { s += this.wrap('**', inner()); continue; }
      if (tag === 'EM' || tag === 'I' || (tag === 'SPAN' && st.fontStyle === 'italic')) { s += this.wrap('*', inner()); continue; }
      if (tag === 'DEL' || tag === 'S' || tag === 'STRIKE' || (tag === 'SPAN' && /line-through/.test(st.textDecorationLine || st.textDecoration))) { s += this.wrap('~~', inner()); continue; }
      if (tag === 'U' || (tag === 'SPAN' && /underline/.test(st.textDecorationLine || st.textDecoration))) { s += this.tagWrap('u', inner()); continue; }
      if (tag === 'MARK') { s += c.classList.contains('hl') ? inner() : this.tagWrap('mark', inner()); continue; }   // 搜尋高亮（R39）只是畫面，不寫回
      if (tag === 'SUP' || tag === 'SUB' || tag === 'KBD') { s += this.tagWrap(tag.toLowerCase(), inner()); continue; }
      if (tag === 'CODE') { const t = this.preText(c).replace(/\n/g, ' '); if (!t) continue; const run = Math.max(0, ...(t.match(/`+/g) || []).map(x => x.length)); const f = '`'.repeat(run + 1); s += `${f}${/^`|`$/.test(t) ? ' ' + t + ' ' : t}${f}`; continue; }
      if (tag === 'A') { const href = c.dataset.href || c.getAttribute('href') || '';   /* 閱讀畫面把 x.md 改寫成 #/id（Cards.hydrate 把原字留在 data-href） */ const t = inner().trim(); if (!href) { s += t; continue; } s += (!t || t === href) ? href : `[${t}](${href})`; continue; }
      if (this.BLOCK.test(tag)) { const md = this.block(c); if (md) s += (s && !s.endsWith('\n') ? '\n' : '') + md + '\n'; continue; }
      s += inner();   // span、font 與其他：透明
    }
    return s;
  },
  img(c) { const src = c.dataset.md || c.getAttribute('src') || ''; const alt = (c.getAttribute('alt') || '').replace(/[\[\]]/g, ''); return `![${alt}](${src})`; },
  wrap(mark, inner) {
    const lead = /^\s/.test(inner) ? ' ' : '', trail = /\s$/.test(inner) ? ' ' : '', core = inner.trim();
    if (!core) return inner ? ' ' : '';
    return `${lead}${mark}${core}${mark}${trail}`;
  },
  tagWrap(tag, inner) { const lead = /^\s/.test(inner) ? ' ' : '', trail = /\s$/.test(inner) ? ' ' : '', core = inner.trim(); return core ? `${lead}<${tag}>${core}</${tag}>${trail}` : (inner ? ' ' : ''); },
  /* 文字：壓掉多餘空白、把會被當成語法的字元加上反斜線 */
  text(t, node) {
    if (node && node.parentElement && node.parentElement.closest('pre, code')) return t;
    t = t.replace(/\u200b/g, '').replace(/\u00a0/g, ' ').replace(/[ \t\r\n]+/g, ' ');   // \u200b：行內自動格式留下的游標落點（R96）
    return t.replace(/[\\`*\[\]$]/g, '\\$&').replace(/~~/g, '\\~\\~').replace(/(^|[^\w])_/g, '$1\\_').replace(/_(?=[^\w]|$)/g, '\\_').replace(/<(?=[a-zA-Z\/!])/g, '\\<');
  },
  /* 段落裡每一行的開頭若像標題、清單、引言、分隔線等區塊語法，補上反斜線（原子寫出的 [[…]]、$$ 行不碰） */
  protectLines(t) {
    return t.split('\n').map(l => {
      const s = l.replace(/^\s+/, '');
      if (/^!?\[\[.+\]\]$/.test(s) || /^\$\$/.test(s)) return s;
      return /^(#{1,6}\s|#{1,6}$|[-+*]\s|[-+*]$|\d+[.)]\s|>|---|\*\*\*|___|```|~~~|\|)/.test(s) ? '\\' + s : s;
    }).join('\n').trim();
  },

  /* ---------- 編輯動作 ---------- */
  exec(cmd, val) { document.execCommand(cmd, false, val == null ? undefined : val); },
  currentBlock(field) {
    const sel = window.getSelection(); if (!sel.rangeCount) return null;
    let n = sel.getRangeAt(0).startContainer; if (n.nodeType === 3) n = n.parentNode;
    while (n && n !== field && !(this.BLOCK.test(n.tagName) && n.tagName !== 'LI')) n = n.parentNode;
    return n && n !== field ? n : null;
  },
  inList(field) { const sel = window.getSelection(); if (!sel.rangeCount) return null; let n = sel.getRangeAt(0).startContainer; if (n.nodeType === 3) n = n.parentNode; const li = n.closest && n.closest('li'); return li && field.contains(li) ? li : null; },
  /* 用 <mark>／<code> 這類 execCommand 沒有的標籤包住選取範圍；已經在裡面就解除 */
  toggleTag(field, tag) {
    const sel = window.getSelection(); if (!sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    let n = range.commonAncestorContainer; if (n.nodeType === 3) n = n.parentNode;
    const inside = n.closest && n.closest(tag);
    if (inside && field.contains(inside)) { const frag = document.createDocumentFragment(); while (inside.firstChild) frag.append(inside.firstChild); inside.replaceWith(frag); return; }
    if (range.collapsed) return;
    const wrapper = document.createElement(tag);
    try { range.surroundContents(wrapper); }
    catch { const frag = range.extractContents(); wrapper.append(frag); range.insertNode(wrapper); }
    sel.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(wrapper); sel.addRange(r);
  },
  insertHtml(html) { this.exec('insertHTML', html); },
  insertNode(node) {
    const sel = window.getSelection(); if (!sel.rangeCount) return;
    const range = sel.getRangeAt(0); range.deleteContents(); range.insertNode(node);
    range.setStartAfter(node); range.collapse(true); sel.removeAllRanges(); sel.addRange(range);
  },
  insertBlockNode(field, node) {
    const blk = this.currentBlock(field);
    if (blk && blk.parentNode === field) {
      if (!blk.textContent.trim() && !blk.querySelector('img, .wy-atom, .wy-live')) blk.replaceWith(node); else blk.after(node);
    } else field.append(node);
    const p = h('p', {}, h('br')); node.after(p);
    const sel = window.getSelection(), r = document.createRange(); r.setStart(p, 0); r.collapse(true); sel.removeAllRanges(); sel.addRange(r);
  },
  /* 行首打 「- 」「1. 」「# 」「> 」「[] 」自動變格式 */
  autoformat(field) {
    const sel = window.getSelection(); if (!sel.rangeCount || !sel.isCollapsed) return false;
    const blk = this.currentBlock(field); if (!blk || !/^(P|DIV)$/.test(blk.tagName)) return false;
    const r = sel.getRangeAt(0); const pre = document.createRange(); pre.setStart(blk, 0); pre.setEnd(r.startContainer, r.startOffset);
    const before = pre.toString().replace(/\u00a0/g, ' ').replace(/\u200b/g, '');
    const m = /^(-|\*|\+|\d+\.|#|##|###|>|\[\]|\[ \])\s$/.exec(before); if (!m) return false;
    sel.removeAllRanges(); sel.addRange(pre); this.exec('delete');
    const k = m[1];
    if (k === '-' || k === '*' || k === '+') this.exec('insertUnorderedList');
    else if (/^\d+\.$/.test(k)) {   // 「2. 」也算：清單從那個號碼開始（R96）
      this.exec('insertOrderedList');
      const n = parseInt(k, 10), li = this.inList(field), ol = li && li.parentElement;
      if (ol && ol.tagName === 'OL' && n > 1 && ol.children.length === 1) ol.setAttribute('start', String(n));
    }
    else if (k === '>') this.exec('formatBlock', 'blockquote');
    else if (k[0] === '#') this.exec('formatBlock', 'h' + (k.length + 1));
    else if (k[0] === '[') { this.exec('insertUnorderedList'); const li = this.inList(field); if (li) li.prepend(h('input', { type: 'checkbox', contenteditable: 'false' }), ' '); }
    this.unwrapLists(field);   // 瀏覽器會把新清單塞進游標所在的 <p>，拆出來（R96）
    return true;
  },
  placeCaretAtEnd(el) { const sel = window.getSelection(), r = document.createRange(); r.selectNodeContents(el); r.collapse(false); sel.removeAllRanges(); sel.addRange(r); el.focus(); },

  /* ---------- 清單修正（R96） ----------
     Chrome／Safari 會把 execCommand 建出來的清單塞進游標所在的 <p>（或 <div>）裡：<p><ul>…</ul></p>。
     序列化會把這種 <p> 當一般段落（記號被跳脫成 \-、縮排被砍掉），空項目按 Enter 也跳不出清單——建完就拆出來。
     拆出來後若前面緊鄰同種清單就併進去：Markdown 裡兩個相鄰的同種清單本來就是同一個。 */
  unwrapLists(field) {
    this.keepCaret(() => {
      for (const list of [...field.querySelectorAll('ul, ol')]) {
        const p = list.parentElement;
        if (!p || p === field || !/^(P|DIV|H[1-6])$/.test(p.tagName) || this.isAtom(p) || !this.own(field, list)) continue;   // 巢狀卡片裡的清單歸它自己的區域
        const kids = [...p.childNodes], at = kids.indexOf(list);
        const meaningful = n => n.nodeType === 3 ? !!n.nodeValue.replace(/[\s​]/g, '') : n.tagName !== 'BR';
        const before = kids.slice(0, at).some(meaningful), after = kids.slice(at + 1);
        p.after(list);
        if (after.some(meaningful)) { const q = document.createElement(p.tagName); q.append(...after); list.after(q); } else after.forEach(n => n.remove());
        if (!before) p.remove();
        const prev = list.previousElementSibling;
        if (prev && prev.tagName === list.tagName && !this.isAtom(prev) && !list.hasAttribute('start')) { prev.append(...list.childNodes); list.remove(); }
      }
    });
  },
  /* 搬動節點時游標會掉出去（Range 跟著被移除的節點收合）：先記住文字節點與位移，搬完放回去 */
  keepCaret(fn) {
    const sel = window.getSelection(); const n = sel && sel.rangeCount ? sel.anchorNode : null, o = n ? sel.anchorOffset : 0;
    fn();
    if (n && n.isConnected) { try { sel.collapse(n, Math.min(o, n.nodeType === 3 ? n.nodeValue.length : n.childNodes.length)); } catch {} }
  },
  /* 清單的項目：直接掉在 <ul>／<ol> 裡、不在 <li> 的內容（Safari 輸入法在空項目裡選字後會這樣，R111）當成一項，存檔才不會丟字 */
  listItems(el) {
    const out = []; let stray = null;
    for (const c of el.childNodes) {
      if (c.nodeType === 1 && /^(LI|UL|OL)$/.test(c.tagName)) { out.push(c); stray = null; continue; }
      if (c.nodeType === 3 ? !c.nodeValue.replace(/[\s\u200b]/g, '') : c.nodeType !== 1) continue;
      if (!stray) { stray = document.createElement('li'); out.push(stray); }
      stray.append(c.cloneNode(true));
    }
    return out;
  },
  /* 把直接掉在清單裡的內容收回 <li>（R111）：前面是空項目就放進它，否則新開一項；游標跟著字走。回傳有沒有改 */
  healLists(field) {
    let changed = false;
    this.keepCaret(() => {
      for (const list of field.querySelectorAll('ul, ol')) {
        if (!this.own(field, list)) continue;
        for (const c of [...list.childNodes]) {
          if (c.nodeType === 1 && /^(LI|UL|OL)$/.test(c.tagName)) continue;
          if (c.nodeType === 3 ? !c.nodeValue.replace(/[\s\u200b]/g, '') : c.nodeType !== 1) continue;
          let li = c.previousSibling; while (li && li.nodeType === 3 && !li.nodeValue.trim()) li = li.previousSibling;
          if (!(li && li.nodeType === 1 && li.tagName === 'LI' && (li._healed || (!li.textContent.trim() && !li.querySelector('img, input, .wy-atom, .wy-live, ul, ol'))))) { li = document.createElement('li'); c.before(li); }
          if (!li._healed) { li.querySelectorAll(':scope > br').forEach(b => b.remove()); li._healed = true; }
          li.append(c); changed = true;
        }
        for (const li of list.children) delete li._healed;
      }
    });
    return changed;
  },
  /* 游標是否在 el 的最前面（前面沒有任何字、圖、原子、核取方塊） */
  caretAtStart(el) {
    const sel = window.getSelection(); if (!sel || !sel.rangeCount || !sel.isCollapsed) return false;
    const r = document.createRange(); r.setStart(el, 0);
    try { r.setEnd(sel.anchorNode, sel.anchorOffset); } catch { return false; }
    if (r.toString().replace(/[\s​ ]/g, '')) return false;
    return !r.cloneContents().querySelector('img, .wy-atom, .wy-live, input, li');
  },
  /* 項目開頭按 Backspace（R96）：巢狀項目退回上一層（後面的同層項目變成它的子項目）；頂層項目變成段落、清單在這裡斷開。
     兩種巢狀結構都處理：marked 的 <li>a<ul><li>b</li></ul></li>、瀏覽器縮排出來的 <ul><li>a</li><ul><li>b</li></ul></ul> */
  /* 選取範圍碰到的清單項目（R126）：兩端各找所在的 <li>，層級不同就往上爬到同一個清單裡，回傳 { list, items }（同一清單裡連續的幾項）；不在清單裡回傳 null */
  selectedItems(field) {
    const sel = window.getSelection(); if (!sel || !sel.rangeCount) return null;
    const r = sel.getRangeAt(0);
    const liOf = n => { if (n.nodeType === 3) n = n.parentNode; const li = n.closest && n.closest('li'); return li && field.contains(li) ? li : null; };
    const up = li => { const p = li.parentElement && li.parentElement.parentElement; return p && p.tagName === 'LI' && field.contains(p) ? p : null; };
    const depth = li => { let d = 0; for (let n = li; n && n !== field; n = n.parentNode) if (n.tagName === 'LI') d++; return d; };
    let a = liOf(r.startContainer), b = liOf(r.endContainer); if (!a) return null; if (!b) b = a;
    while (a !== b && a.parentElement !== b.parentElement) { const u = depth(a) >= depth(b) ? up(a) : up(b); if (!u) return null; if (depth(a) >= depth(b)) a = u; else b = u; }
    const list = a.parentElement; if (!/^(UL|OL)$/.test(list.tagName)) return null;
    const kids = [...list.children].filter(n => n.tagName === 'LI');
    let i = kids.indexOf(a), j = kids.indexOf(b); if (i < 0 || j < 0) return null; if (i > j) [i, j] = [j, i];
    return { list, items: kids.slice(i, j + 1) };
  },
  selSave() { const s = window.getSelection(); if (!s || !s.rangeCount) return null; const r = s.getRangeAt(0); return [r.startContainer, r.startOffset, r.endContainer, r.endOffset]; },
  selRestore(v) { if (!v) return; try { const r = document.createRange(); r.setStart(v[0], v[1]); r.setEnd(v[2], v[3]); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { /* 節點已不在畫面上就算了 */ } },
  /* 清單種類切換（R126）：游標或選取所在的那幾項改成編號／項目符號，子清單原封不動——瀏覽器的 insertOrderedList 碰到巢狀清單會把它拆散（Chromium 留下空項目、Safari 把子項目攤平成同層）。
     不在清單裡：交給瀏覽器把段落變成新清單；同種類再按一次＝退出清單（和瀏覽器的 toggle 一樣：巢狀的往外一層、頂層的變段落）；重新編號是另一顆鈕（renumberList） */
  setListType(field, tag) {
    const hit = this.selectedItems(field);
    if (!hit) return this.listifyBlocks(field, tag);
    const { list, items } = hit;
    if (list.tagName === tag) return this.outdentItems(field);
    const sel = this.selSave();
    const kids = [...list.children].filter(n => n.tagName === 'LI'), i = kids.indexOf(items[0]), j = kids.indexOf(items[items.length - 1]);
    const nl = document.createElement(tag); nl.append(...items);
    if (i === 0 && j === kids.length - 1) list.replaceWith(nl);   // 整個清單換種類
    else {   // 只換其中幾項：原清單切成前／中／後，後段的編號接著數
      const after = kids.slice(j + 1); list.after(nl);
      if (after.length) { const tail = document.createElement(list.tagName); tail.append(...after); nl.after(tail); if (list.tagName === 'OL') tail.setAttribute('start', String((parseInt(list.getAttribute('start') || '1', 10) || 1) + j + 1)); }
      if (!list.children.length) list.remove();
    }
    this.mergeAdjacentLists(nl);   // 換回來的那幾項要接回前後同種類的清單，編號才會接著數
    this.selRestore(sel); if (field._ctx) Cards.numberListCards(field); return true;
  },
  /* 重新編號（R126）：游標或選取所在的編號清單從 1 重新數——拿掉 start／reversed、重畫記號；不在編號清單裡回傳 false（呼叫端提示） */
  renumberList(field) {
    const hit = this.selectedItems(field); const list = hit && hit.list;
    if (!list || list.tagName !== 'OL') return false;
    list.removeAttribute('start'); list.removeAttribute('reversed');
    if (field._ctx) Cards.numberListCards(field);
    return true;
  },
  /* 不在清單裡的段落放進清單（B5）：選取蓋到的頂層區塊各自變一個 <li>，不靠 execCommand——瀏覽器會把前後的清單一起併進來、還保留後段的 start，變成 3、4、5 */
  listifyBlocks(field, tag) {
    const sel = window.getSelection(); if (!sel || !sel.rangeCount) return false;
    const r = sel.getRangeAt(0), top = n => { while (n && n.parentNode !== field) n = n.parentNode; return n; };
    const s = top(r.startContainer), e = top(r.endContainer); if (!s || !e) return false;
    const blocks = []; for (let n = s; n; n = n.nextSibling) { if ((n.nodeType === 1 && !/^(UL|OL|HR|TABLE|PRE|SECTION|DIV)$/.test(n.tagName)) || (n.nodeType === 3 && n.nodeValue.trim())) blocks.push(n); if (n === e) break; }
    if (!blocks.length) return false;
    const saved = this.selSave();
    const list = document.createElement(tag); blocks[0].before(list);
    for (const b of blocks) { const li = document.createElement('li'); if (b.nodeType === 1 && b.tagName === 'P') { li.append(...b.childNodes); b.remove(); } else li.append(b); if (!li.firstChild) li.append(document.createElement('br')); list.append(li); }
    this.mergeAdjacentLists(list);
    this.selRestore(saved); if (field._ctx) Cards.numberListCards(field); return true;
  },
  /* 前後緊鄰的同種類清單併成一個（R126）：Markdown 存檔重讀本來就會把它們當同一個清單，畫面上要一樣；後段的 start 也就不需要了 */
  mergeAdjacentLists(el) {
    const isList = n => n && n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName);
    const skipWs = (n, dir) => { while (n && n.nodeType === 3 && !n.nodeValue.trim()) n = n[dir]; return n; };
    const prev = skipWs(el.previousSibling, 'previousSibling');
    if (isList(prev) && prev.tagName === el.tagName) { prev.append(...el.childNodes); el.remove(); el = prev; }
    const next = skipWs(el.nextSibling, 'nextSibling');
    if (isList(next) && next.tagName === el.tagName) { el.append(...next.childNodes); next.remove(); }
    return el;
  },
  /* Tab／Shift+Tab（R126）：選到的那幾項一起進一層（掛到上一項底下，沒有子清單就開一個同種類的）／退一層；第一項沒有上一項就不能進 */
  indentItems(field) {
    const hit = this.selectedItems(field); if (!hit) return false;
    const { list, items } = hit; let prev = items[0].previousElementSibling;
    if (!prev || prev.tagName !== 'LI') {   // 換過種類的項目是自己那個清單的第一項：看前面緊鄰的清單，用它的最後一項當上一項（B6）
      let pl = list.previousSibling; while (pl && pl.nodeType === 3 && !pl.nodeValue.trim()) pl = pl.previousSibling;
      prev = pl && pl.nodeType === 1 && /^(UL|OL)$/.test(pl.tagName) ? [...pl.children].filter(n => n.tagName === 'LI').pop() : null;
      if (!prev) return false;
    }
    const sel = this.selSave();
    let sub = [...prev.children].reverse().find(n => /^(UL|OL)$/.test(n.tagName));
    if (!sub || sub.tagName !== list.tagName) { sub = document.createElement(list.tagName); prev.append(sub); }   // 保持自己的種類：編號項進層後還是編號
    sub.append(...items);
    if (!list.querySelector(':scope > li')) list.remove();   // 搬空了就拿掉，前後同種類的清單再併起來
    this.mergeAdjacentLists(prev.parentElement);
    this.selRestore(sel); if (field._ctx) Cards.numberListCards(field); return true;
  },
  outdentItems(field) {
    const hit = this.selectedItems(field); if (!hit) return false;
    const sel = this.selSave();
    for (const li of [...hit.items].reverse()) this.outdentItem(field, li);   // 從最後一項開始退，順序才會保持
    for (const li of hit.items) if (li.parentElement && /^(UL|OL)$/.test(li.parentElement.tagName)) this.mergeAdjacentLists(li.parentElement);
    this.selRestore(sel); if (field._ctx) Cards.numberListCards(field); return true;
  },
  outdentItem(field, li, { skipSelf = false } = {}) {
    const list = li.parentElement; if (!list || !/^(UL|OL)$/.test(list.tagName)) return;
    const sel = window.getSelection(); const an = sel && sel.rangeCount ? sel.anchorNode : null, ao = an ? sel.anchorOffset : 0;
    const after = []; for (let n = li.nextSibling; n; n = n.nextSibling) if (n.nodeType === 1) after.push(n);   // 只收元素：<li> 之間的換行文字不算，否則最後一項也會長出空的尾段清單（B4）
    const outer = list.parentElement, isList = n => n && n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName);
    const BLOCK = /^(P|H[1-6]|BLOCKQUOTE|PRE|TABLE|DIV|FIGURE)$/;
    let target = li;
    if (isList(outer) || (outer && outer.tagName === 'LI')) {
      (isList(outer) ? list : outer).after(li);
      if (after.length) { const nl = document.createElement(list.tagName); nl.append(...after); li.append(nl); }
      if (!list.children.length) list.remove();
    } else {
      // 項目內容變回段落：鬆散清單的 <li><p> 本身已是區塊，直接搬出來；只有行內內容才包一個新的 <p>（B3：以前會包成 <p><p>）
      const head = []; while (li.firstChild && !isList(li.firstChild)) head.push(li.removeChild(li.firstChild));
      const blocks = head.filter(n => n.nodeType === 1 && BLOCK.test(n.tagName));
      let out;
      if (blocks.length && head.every(n => (n.nodeType === 1 && BLOCK.test(n.tagName)) || (n.nodeType === 3 && !n.nodeValue.trim()))) { out = blocks; target = blocks[0]; }
      else { const p = document.createElement('p'); p.append(...head); if (!p.firstChild) p.append(document.createElement('br')); out = [p]; target = p; }
      const rest = [...li.childNodes];   // 自己底下的子清單接在段落後面
      if (after.length && isList(after[0])) rest.push(after.shift());
      const idx = [...list.children].indexOf(li);
      let last = list; for (const r of [...out, ...rest]) { last.after(r); last = r; }
      if (after.length) {
        const nl = document.createElement(list.tagName); nl.append(...after);
        if (list.tagName === 'OL') nl.setAttribute('start', String((parseInt(list.getAttribute('start') || '1', 10) || 1) + idx + (skipSelf ? 0 : 1)));   // 空項目跳出時它不算一個號碼（B9）
        last.after(nl);
        this.mergeAdjacentLists(nl);   // 尾段緊接著退出項目的子清單（同種類）時併成一個：Markdown 重讀本來就會併，畫面要一致（B1）
      }
      li.remove(); if (!list.children.length) list.remove();
    }
    if (an && an.isConnected && field.contains(an)) { try { sel.collapse(an, ao); return; } catch {} }
    sel.collapse(target, 0);
  },
  /* 貼上文字（R96）：當 Markdown 解析——清單、粗體、[[模組]]、數學式都變成對應的格式；在程式碼區塊與表格格子裡維持純文字 */
  pasteText(field, text, basePath) {
    text = text.replace(/\r\n?/g, '\n');
    const sel = window.getSelection(); if (!sel || !sel.rangeCount) return;
    let n = sel.anchorNode; if (n && n.nodeType === 3) n = n.parentNode;
    const plain = n && n.closest && n.closest('pre, code, td, th');
    if (plain || !/[\n*_`~#>\[\]$!|\\<-]/.test(text)) { this.exec('insertText', text); return; }
    const tmp = h('div', { html: MD.render(text) }); this.hydrate(tmp, basePath, field._ctx ? { ctx: field._ctx, owner: null, part: field._part } : null);   // 頁面上：貼進來的 [[…]] 也是活的卡片（R100）
    const nodes = [...tmp.childNodes].filter(x => x.nodeType === 1 || (x.nodeType === 3 && x.nodeValue.trim()));
    if (!nodes.length) return;
    const single = nodes.length === 1 && nodes[0].nodeType === 1 && nodes[0].tagName === 'P' && !this.hasBlockChild(nodes[0]);
    if (single) { this.exec('insertHTML', nodes[0].innerHTML); return; }   // 一段行內內容：接在游標處
    const li = this.inList(field);
    let anchor = li || this.currentBlock(field);
    if (anchor && !field.contains(anchor)) anchor = null;
    const empty = el => !el.textContent.replace(/[\s​]/g, '') && !el.querySelector('img, .wy-atom, .wy-live, input');
    if (li && nodes.length === 1 && /^(UL|OL)$/.test(nodes[0].tagName)) {   // 在清單項目裡貼清單：併入同一個清單
      const items = [...nodes[0].childNodes].filter(x => x.nodeType === 1);
      if (empty(li)) li.replaceWith(...items); else li.after(...items);
      this.caretEnd(items[items.length - 1]); return;
    }
    if (!anchor) field.append(...nodes);
    else if (empty(anchor)) anchor.replaceWith(...nodes);
    else anchor.after(...nodes);
    this.tidy(field);
    this.caretEnd(nodes[nodes.length - 1]);
  },
  /* Ctrl／⌘+Enter（R98，照 Notion）：核取清單項目＝勾／取消勾選；其他清單項目＝跳出整個清單、接一個新段落；不在清單裡＝在目前區塊後面接新段落 */
  ctrlEnter(field) {
    const li = this.inList(field);
    if (li) {
      const cb = li.querySelector(':scope > input[type="checkbox"], :scope > p:first-child > input[type="checkbox"]');
      if (cb) { cb.checked = !cb.checked; cb.toggleAttribute('checked', cb.checked); return true; }
    }
    let top = li || this.currentBlock(field);
    while (top && top.parentNode && top.parentNode !== field) top = top.parentNode;   // 最外層的區塊（整個清單）
    const p = h('p', {}, h('br'));
    if (top && top.parentNode === field) top.after(p); else field.append(p);
    window.getSelection().collapse(p, 0);
    return true;
  },
  /* 清單項目裡按 Enter（R99，照 Notion）：一律產生下一項——鬆散清單（項目之間有空行，瀏覽器把文字包成 <p>，原生 Enter 只會在同一項裡多一段）、
     核取清單（下一項也帶未勾的方塊）都一樣；游標後面的字搬到新項目；項目有子清單時，游標在尾端＝新項目變成第一個子項、否則子清單跟著搬到新項目；
     空項目＝退一層／跳出清單。 */
  enterInList(field, li) {
    const sel = window.getSelection(); if (!sel || !sel.rangeCount || !sel.isCollapsed) return false;
    const isList = n => n && n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName);
    const clean = t => t.replace(/[\s​ ]/g, '');
    const cbSel = ':scope > input[type="checkbox"], :scope > p:first-child > input[type="checkbox"]';
    const cb = li.querySelector(cbSel);
    if (!clean(li.textContent) && !li.querySelector('img, .wy-atom, .wy-live') && ![...li.children].some(isList)) {   // 空項目：退一層／跳出
      if (cb) cb.remove();
      this.outdentItem(field, li, { skipSelf: true }); return true;
    }
    const r0 = sel.getRangeAt(0);
    let n = r0.startContainer; if (n.nodeType === 3) n = n.parentNode;
    const p = n.closest && n.closest('p'); const host = p && p.parentElement === li ? p : li;   // 鬆散清單：文字在 li > p 裡
    const kids = [...host.childNodes], firstSub = kids.find(isList);
    const r = document.createRange(); r.setStart(r0.startContainer, r0.startOffset); r.setEnd(host, firstSub ? kids.indexOf(firstSub) : kids.length);
    const tail = r.extractContents();
    if (!host.hasChildNodes()) host.append(document.createElement('br'));
    const nli = document.createElement('li'), box = host === li ? nli : document.createElement('p');
    if (box !== nli) nli.append(box);
    if (cb) box.append(h('input', { type: 'checkbox', contenteditable: 'false' }), ' ');
    box.append(tail);
    const emptyTail = !clean(box.textContent) && !box.querySelector('img, .wy-atom, .wy-live');
    if (emptyTail && !box.querySelector('br')) box.append(document.createElement('br'));
    const subs = [...li.children].filter(isList);
    if (subs.length && emptyTail) subs[0].prepend(nli);   // 尾端 Enter、底下有子項：新項目當第一個子項
    else { li.after(nli); if (subs.length) nli.append(...subs); }   // 中間切開：後半段連同子清單搬到新項目
    sel.collapse(box, cb ? 2 : 0);
    return true;
  },
  caretEnd(node) {
    while (node.nodeType === 1 && /^(UL|OL)$/.test(node.tagName) && node.lastElementChild) node = node.lastElementChild;
    const sel = window.getSelection(), r = document.createRange();
    if (node.nodeType !== 1 || this.isBlockAtom(node) || /^(HR|IMG|TABLE)$/.test(node.tagName)) r.setStartAfter(node); else r.selectNodeContents(node);
    r.collapse(false); sel.removeAllRanges(); sel.addRange(r);
  },
  /* 行內自動格式（R96）：打完 **粗體**、*斜體*、`程式碼`、~~刪除~~ 的最後一個記號，馬上變成對應格式；
     格式後面補一個零寬空白讓游標落在格式外面（存檔時去掉） */
  INLINE_RULES: [[/\*\*([^*\n]+?)\*\*$/, 'strong'], [/~~([^~\n]+?)~~$/, 'del'], [/`([^`\n]+?)`$/, 'code'], [/\*([^*\n]+?)\*$/, 'em']],
  inlineAutoformat(field) {
    const sel = window.getSelection(); if (!sel || !sel.rangeCount || !sel.isCollapsed) return false;
    const node = sel.anchorNode, off = sel.anchorOffset;
    if (!node || node.nodeType !== 3 || !field.contains(node)) return false;
    const el = node.parentElement; if (!el || el.closest('pre, code, .wy-atom, strong, em, del')) return false;
    const before = node.nodeValue.slice(0, off);
    for (const [re, tag] of this.INLINE_RULES) {
      const m = re.exec(before); if (!m || !m[1].trim()) continue;
      if (tag === 'em' && m.index > 0 && before[m.index - 1] === '*') continue;   // **x* 還沒打完
      const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, off);
      sel.removeAllRanges(); sel.addRange(r);
      this.exec('insertHTML', `<${tag}>${Util.esc(m[1])}</${tag}>​`);
      return true;
    }
    return false;
  },
};

/* ===================== History：直觀編輯的復原／取消復原（R97、D51；R100 起跨模組） =====================
   瀏覽器自己的復原堆疊碰到程式直接改 DOM（插原子、拆清單、貼上、抽成模組）就會亂掉或失效，所以自己記。
   一條堆疊、每一步記「哪一個區域、改完的內容」：根模組與每張展開卡片的標題／摘要／內文都是區域，⌘Z 一律退最後一步（不管在哪個模組）。
   快照裡活的卡片／膠囊（wy-live）換成 <x-live> 標記、節點本身留著：復原時把活的節點放回去，閉包、展開狀態、裡面的子區域都不會丟。
   連續打字 1 秒內合併成一步；原始碼模式的文字框用瀏覽器內建的。 */
const History = {
  steps: [], idx: -1, base: new Map(), limit: 200, lastT: 0, lastKind: null, applying: false, _hid: 0,
  reset() { this.steps = []; this.idx = -1; this.base = new Map(); this.lastKind = null; },
  /* 區域開始被編輯時先記一份原狀（wireField、標題欄位建立時呼叫），第一步才退得回去 */
  track(field) { if (field && !this.base.has(field)) this.base.set(field, this.state(field)); },
  isInput: f => !!f && (f.tagName === 'INPUT' || f.tagName === 'TEXTAREA'),
  /* 區域的內容：輸入框記 value；可編輯區記 HTML（活的節點換成標記，節點本身記在 live）與游標 */
  state(field) {
    if (this.isInput(field)) return { value: field.value, caret: this.caret(field) };
    const live = new Map();
    for (const cb of field.querySelectorAll('input[type="checkbox"]')) if (!cb.closest('.wy-live')) cb.toggleAttribute('checked', cb.checked);   // HTML 只留屬性
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const walk = n => {
      let out = '';
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { out += esc(c.nodeValue); continue; }
        if (c.nodeType !== 1) continue;
        if (c.classList.contains('wy-live')) { if (!c.dataset.hid) c.dataset.hid = String(++this._hid); live.set(c.dataset.hid, c); out += `<x-live data-hid="${c.dataset.hid}"></x-live>`; continue; }
        const o = c.cloneNode(false).outerHTML, close = '</' + c.tagName.toLowerCase() + '>';
        out += o.endsWith(close) ? o.slice(0, -close.length) + walk(c) + close : o;   // void 元素（br、img、input、hr）沒有結尾標籤
      }
      return out;
    };
    return { html: walk(field), live, caret: this.caret(field) };
  },
  same(a, b) { return !!a && !!b && a.html === b.html && a.value === b.value; },
  lastFor(field, upto = this.idx) { for (let i = upto; i >= 0; i--) if (this.steps[i].field === field) return this.steps[i]; return null; },
  record(kind, field) {
    if (this.applying) return;
    field = field || Editor.activeField;
    if (!field || kind === 'init' || !field.isConnected) return;   // init：區域的原狀在 track() 已記
    if (!this.base.has(field)) this.base.set(field, this.state(field));
    const s = this.state(field), last = this.lastFor(field) || this.base.get(field);
    if (this.same(last, s)) { last.caret = s.caret; return; }   // 內容沒變（同一個改動被通知兩次、翻卡片）：只更新游標
    const now = Date.now();
    if (kind === 'type' && this.lastKind === 'type' && now - this.lastT < 1000 && this.idx >= 0 && this.steps[this.idx].field === field) this.steps[this.idx] = { field, ...s };   // 連續打字：合併成一步
    else { this.steps.length = this.idx + 1; this.steps.push({ field, ...s }); if (this.steps.length > this.limit) this.steps.shift(); this.idx = this.steps.length - 1; }
    this.lastT = now; this.lastKind = kind;
  },
  get canUndo() { return this.idx >= 0; },
  get canRedo() { return this.idx < this.steps.length - 1; },
  undo() { if (!this.canUndo) return false; const st = this.steps[this.idx]; const prev = this.lastFor(st.field, this.idx - 1) || this.base.get(st.field); this.idx--; this.apply(st.field, prev); return true; },
  redo() { if (!this.canRedo) return false; this.idx++; const st = this.steps[this.idx]; this.apply(st.field, st); return true; },
  apply(field, s) {
    if (!field || !s || !field.isConnected) return;
    this.applying = true;
    try {
      Autocomplete.close();
      if (this.isInput(field)) field.value = s.value;
      else {
        field.innerHTML = s.html;
        for (const m of [...field.querySelectorAll('x-live')]) { const node = s.live && s.live.get(m.dataset.hid); if (node) m.replaceWith(node); else m.remove(); }
        for (const cb of field.querySelectorAll('input[type="checkbox"]')) if (!cb.closest('.wy-live')) cb.checked = cb.hasAttribute('checked');
      }
      this.setCaret(field, s.caret);
      this.lastKind = null;
      Editor.touch('restore', field);   // dirty、草稿、並排同步、自動存檔照常；applying 擋住新快照
    } finally { this.applying = false; }
  },
  key(e) {
    if (!(e.metaKey || e.ctrlKey) || e.altKey) return false;
    const k = e.key.toLowerCase();
    if (k === 'z') { e.preventDefault(); if (e.shiftKey) this.redo(); else this.undo(); return true; }
    if (k === 'y' && e.ctrlKey && !e.metaKey) { e.preventDefault(); this.redo(); return true; }
    return false;
  },
  caret(field) {
    if (!field) return null;
    if (this.isInput(field)) return document.activeElement === field ? { off: field.selectionStart || 0 } : null;
    const sel = window.getSelection(); if (!sel || !sel.rangeCount) return null;
    const r = sel.getRangeAt(0);
    if (!(field === r.startContainer || field.contains(r.startContainer))) return null;
    const path = []; let n = r.startContainer;
    while (n && n !== field) { path.unshift([...n.parentNode.childNodes].indexOf(n)); n = n.parentNode; }
    return { path, off: r.startOffset };
  },
  setCaret(field, c) {
    if (this.isInput(field)) { field.focus(); if (c) { try { field.setSelectionRange(c.off, c.off); } catch {} } return; }
    let n = field;
    if (c) for (const i of c.path) { if (!n.childNodes[i]) break; n = n.childNodes[i]; }
    field.focus(); Editor.activeField = field;
    const sel = window.getSelection(), r = document.createRange();
    try { r.setStart(n, Math.min(c ? c.off : 0, n.nodeType === 3 ? n.nodeValue.length : n.childNodes.length)); } catch { r.selectNodeContents(field); r.collapse(false); }
    r.collapse(true); sel.removeAllRanges(); sel.addRange(r);
  },
};

/* ===================== SrcKeys：原始碼文字框的 Tab（R96、R110） =====================
   原始碼模式打什麼就是什麼：Enter 照原生換行（R109）；Tab＝游標處插兩格空白，選了多行就每行行首加兩格；
   Shift+Tab＝每行刪掉行首最多兩格。不看清單、不改編號。改動都走 insertText，瀏覽器內建的復原（⌘Z）照常可用。 */
const SrcKeys = {
  lineAt(v, pos) { const s = v.lastIndexOf('\n', pos - 1) + 1; let e = v.indexOf('\n', pos); if (e < 0) e = v.length; return { s, e, text: v.slice(s, e) }; },
  replace(ta, s, e, text) {
    ta.setSelectionRange(s, e);
    let ok = false; try { ok = document.execCommand('insertText', false, text); } catch {}
    if (!ok) { ta.setRangeText(text, s, e, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); }
  },
  key(ta, e) {
    if (e.key === 'Tab' && !e.altKey && !e.metaKey && !e.ctrlKey) { this.tab(ta, e.shiftKey); return true; }
    return false;
  },
  tab(ta, back) {
    const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd, span = v.slice(a, b).includes('\n');
    if (!back && !span) { this.replace(ta, a, b, '  '); return; }   // 沒跨行：游標處兩格
    const first = this.lineAt(v, a), last = this.lineAt(v, b > a && v[b - 1] === '\n' ? b - 1 : b);   // 選到下一行行首不算那一行
    const lines = v.slice(first.s, last.e).split('\n');
    const out = lines.map(l => back ? l.replace(/^ {1,2}/, '') : '  ' + l).join('\n');
    if (out === lines.join('\n')) return;
    this.replace(ta, first.s, last.e, out);
    if (!span) { const n = lines[0].length - out.length; ta.setSelectionRange(Math.max(first.s, a - n), Math.max(first.s, b - n)); }   // 單行 Shift+Tab：游標跟著左移
    else ta.setSelectionRange(first.s, first.s + out.length);
  },
};

/* ===================== Editor ===================== */
const Editor = {
  /* 頁面即編輯器（R100）：可寫入的來源打開模組頁面＝直觀編輯（除非上鎖，App.locked）。
     根模組與每張展開（可編輯）的卡片各是一份「文件」（docs: id → { mod, el, fields:{title,summary,body}, dirty, root }），
     各自序列化、各自存檔；「儲存」一次寫回所有改過的檔案。原始碼／並排模式只編輯根模組。 */
  MODES: ['wysiwyg', 'source', 'split'],   // 直觀編輯｜原始碼｜並排（R29）
  mod: null, docs: new Map(), ta: null, preview: null, mode: 'source', fields: null, activeField: null, savedRange: null, composing: false,
  side: 'source',      // 並排模式：最近在哪一邊打字（'source'｜'wysi'），存檔與同步都以那一邊為準
  _toSource: null,     // 並排模式：直觀 → 原始碼的同步（renderSplit 設定）
  get open() { return !!this.mod; },
  get rootDoc() { return this.mod ? this.docs.get(this.mod.id) : null; },
  get dirty() { for (const d of this.docs.values()) if (d.dirty) return true; return false; },
  set dirty(v) { if (v) { const r = this.rootDoc; if (r) { r.dirty = true; r.rev = (r.rev || 0) + 1; } } else for (const d of this.docs.values()) d.dirty = false; },
  /* 一張卡片（或根）要變成可編輯時登記文件；同一個模組在同一頁只有第一處可編輯（兩處同時改會互相蓋掉），其餘回 null */
  claim(mod, el) {
    if (!this.mod) return null;
    const cur = this.docs.get(mod.id);
    if (cur) {
      if (cur.el === el) return cur;
      if (cur.root || cur.dirty || (cur.el && cur.el.isConnected)) return null;
      this.docs.delete(mod.id);   // 原本那一處已經不在畫面上（卡片被刪、重畫）：讓位
    }
    const doc = { mod, el, fields: {}, dirty: false, rev: 0, root: mod === this.mod };
    this.docs.set(mod.id, doc);
    if (!doc.root) this.offerDraft(doc);
    return doc;
  },
  docOf(field) { return (field && field._doc) || this.rootDoc; },
  start(mod) {
    if (this.mod && this.dirty && !confirm('目前的修改還沒儲存，要放棄嗎？')) return false;
    const pref = Persist.pref.get('editMode');
    this.mode = App.canEdit() ? (this.MODES.includes(pref) ? pref : CONFIG.editorDefault) : 'source';   // 唯讀只有原始碼（檢視）
    this.mod = mod; this.docs.clear(); this.fields = null; this.ta = null; this.activeField = null; App.renderEditor();
    const r = this.rootDoc; if (r) this.offerDraft(r);
    return true;
  },
  /* 草稿（R41）：上次編輯到一半沒存（關掉分頁、當機）→ 問要不要還原 */
  offerDraft(doc) {
    if (!App.canEdit()) return;
    const mod = doc.mod, d = Drafts.get(mod.id); if (!d || typeof d.text !== 'string' || d.text === mod.raw) { if (d) Drafts.del(mod.id); return; }
    const when = Util.fmtTime(d.t), newer = mod.mtime && d.base && mod.mtime > d.base;
    App.showBanner(`「${mod.title}」有 ${when} 自動儲存、還沒存進檔案的草稿${newer ? '（檔案在那之後也被改過）' : ''}。`, '還原草稿', () => { this.loadDoc(doc, d.text); doc.dirty = true; doc.rev = (doc.rev || 0) + 1; App.hideBanner(); }, ['丟棄草稿', () => { Drafts.del(mod.id); App.hideBanner(); }]);
  },
  saveDrafts: Util.debounce(() => {
    const E = Editor; if (!E.open || !App.canEdit()) return;
    for (const doc of E.docs.values()) { if (!doc.dirty) continue; const t = E.textOf(doc); if (t === doc.mod.raw) Drafts.del(doc.mod.id); else Drafts.set(doc.mod.id, t, doc.mod.mtime); }
  }, 1000),
  /* 自動存檔（R100、D53）：資料夾／serve.py 停止打字 CONFIG.autosaveMs 後寫回；GitHub（每次存檔一個 commit）預設手動 */
  autosaveOn() { if (!this.open || !App.canEdit()) return false; return CONFIG.autosave === 'all' || (CONFIG.autosave === 'local' && App.source.writeThrough !== false); },
  scheduleAutosave() {
    clearTimeout(this._autoT); if (!this.autosaveOn()) return;
    this._autoT = setTimeout(() => { if (this.composing) { this.scheduleAutosave(); return; } this.save({ auto: true }); }, CONFIG.autosaveMs);
  },
  cancel() {
    if (this.dirty && !confirm('放棄這次的修改？')) return;
    for (const doc of this.docs.values()) Drafts.del(doc.mod.id);
    this.lock();
  },
  /* 存完或放棄 → 上鎖回到閱讀（頁面重畫；R100 的「閱讀｜編輯」段控記住狀態） */
  lock() {
    const id = this.mod ? this.mod.id : App.currentId; clearTimeout(this._autoT);
    this.mod = null; this.docs.clear(); this.fields = null; this.activeField = null;
    if (App.canEdit()) Persist.pref.set('locked', '1');
    if (id) App.show(id, true);
  },
  /* 某個區域改了東西（打字、貼圖、插模組、翻卡片……）：標記所屬文件未儲存；復原堆疊記一步；並排模式再把原始碼那邊同步過去；排程自動存檔 */
  touch(kind, field) {
    field = field || this.activeField;
    const doc = this.docOf(field); if (doc) { doc.dirty = true; doc.rev = (doc.rev || 0) + 1; }
    this.saveDrafts();
    if (field && field !== this.ta) History.record(kind || 'op', field);   // 復原堆疊（R97）：每個改動一份快照，連續打字合併成一步
    if (this.mode === 'split') { this.side = 'wysi'; if (this._toSource) this._toSource(); }
    this.scheduleAutosave(); this.showState();
  },
  /* 不經過區域的改動（按兩下改卡頭標題）：只標文件未儲存、排程自動存檔，不進復原堆疊 */
  touchDoc(doc) { doc.dirty = true; doc.rev = (doc.rev || 0) + 1; this.saveDrafts(); this.scheduleAutosave(); this.showState(); },
  /* 編輯列右邊的小字：未儲存／已儲存 時間／儲存失敗 */
  showState(text, cls) {
    const s = App.page && App.page.querySelector('.ed-bar .save-state'); if (!s) return;
    s.textContent = text != null ? text : (this.dirty ? '未儲存' : ''); s.className = 'save-state' + (cls ? ' ' + cls : '');
  },
  /* 一份文件目前的內容（Markdown 全文）：根模組在原始碼／並排模式以文字框為準；沒展開的部分照檔案裡的 */
  textOf(doc) {
    if (doc.root && this.mode !== 'wysiwyg' && this.ta) return this.text();
    const f = doc.fields, mod = doc.mod;
    const title = f.title ? (((f.title.tagName === 'INPUT' ? f.title.value : f.title.textContent) || '').replace(/\s+/g, ' ').trim() || Util.basename(mod.id)) : (doc.titleText != null ? doc.titleText : mod.title);
    return this.composeText(Parse.frontmatter(mod.raw).raw, title, f.summary ? Wysi.toMarkdown(f.summary) : mod.summary, f.body ? Wysi.toMarkdown(f.body) : mod.body);
  },
  /* 正式格式（§4）：frontmatter 原樣、# 標題、## 摘要、## 內文 */
  composeText(fm, title, summary, body) { return `${fm}# ${title}\n\n## 摘要\n${summary}${summary ? '\n' : ''}\n## 內文\n${body}\n`; },
  /* 根模組目前的內容（不論哪種模式） */
  text() {
    if (this.mode === 'wysiwyg' && this.fields) return this.compose();
    if (this.mode === 'split' && this.fields && this.ta) return this.side === 'wysi' ? this.compose() : this.ta.value;
    return this.ta ? this.ta.value : this.mod.raw;
  },
  compose() {
    const f = this.fields; const title = ((f.title.tagName === 'INPUT' ? f.title.value : f.title.textContent) || '').replace(/\s+/g, ' ').trim() || Util.basename(this.mod.id);
    return this.composeText(Parse.frontmatter(this.mod.raw).raw, title, Wysi.toMarkdown(f.summary), Wysi.toMarkdown(f.body));
  },
  nestedDirty() { return [...this.docs.values()].some(d => !d.root && d.dirty); },
  async switchMode(mode) {
    if (mode === this.mode || !this.mod) return;
    if (this.nestedDirty()) { await this.save({ auto: true, nested: true }); if (this.nestedDirty()) return; }   // 子模組的修改只活在頁面上：切模式前先存
    const text = this.text(), wasDirty = this.rootDoc ? this.rootDoc.dirty : false;
    this.mode = mode; Persist.pref.set('editMode', mode);
    App.renderEditor(text);
    this.dirty = wasDirty || text !== this.mod.raw;
  },
  /* 外部改了檔案、或切換模式時，用指定的文字重畫（根模組） */
  load(text) { App.renderEditor(text); this.dirty = text !== this.mod.raw; },
  /* 用指定的文字重畫一份文件：根＝整個編輯器；卡片＝它自己的標題／摘要／內文 */
  loadDoc(doc, text) {
    if (doc.root) { this.load(text); return; }
    const m = Parse.module(text, doc.mod.path), f = doc.fields, basePath = Util.dirname(doc.mod.path);
    if (f.title) f.title.textContent = m.title;
    for (const part of ['summary', 'body']) { const el = f[part]; if (!el) continue; el.innerHTML = MD.render(m[part] || ''); Wysi.hydrate(el, basePath, { ctx: el._ctx, owner: doc.mod, part }); }
    History.reset(); for (const el of Object.values(f)) History.track(el);
  },
  /* 存檔後畫面不重畫，但卡片記的「檔案裡第幾個連結」要跟上（併回、搬移、鎖定後的寫回都靠它） */
  reindexLinks(doc) {
    const li = doc.mod.linkIndex; if (!li) return;
    for (const part of ['summary', 'body']) {
      const f = doc.fields[part]; if (!f) continue; let k = 0;
      for (const el of f.querySelectorAll('.wy-live[data-md]:not(.wy-skip)')) {
        if (el.parentElement.closest('.wy-field') !== f) continue;
        const idx = part === 'summary' ? li.pre + k : (k < li.pre ? k : li.summary + k); k++;
        el.dataset.link = String(idx); if (el._ref) { el._ref.index = idx; el._ref.raw = el.dataset.md; }
      }
    }
  },
  /* 從第 0 欄開始的清單 Markdown 只有一個頂層項目時：head＝記號後的那行，body＝其餘各行退掉記號寬度（R112）；否則 null */
  singleItem(md) {
    const lines = md.split('\n'), m = /^(?:[-*+]|\d+[.)])( +)/.exec(lines[0]);
    if (!m || lines.slice(1).some(l => /^(?:[-*+]|\d+[.)]) /.test(l) || /^\S/.test(l))) return null;
    const pad = m[0].length;
    return { head: lines[0].slice(pad), body: lines.slice(1).map(l => l.replace(new RegExp('^ {0,' + pad + '}'), '')).join('\n').replace(/^\n+/, '').replace(/\s+$/, '') };
  },
  /* 抽成模組（R47、D42）：選取的內容搬進新模組、原位置換成 [[連結]]。
     原始碼／並排（原始碼側）＝文字框選取範圍；直觀編輯＝選取範圍蓋到的整個段落（在哪個區域就抽進那個模組底下）。
     選取落在清單裡（R112）：以「選取碰到的最淺一層項目」為單位、子項目一起搬，連結留在原來的項目位置（同一個號碼）；
     只抽一項時，項目那行預設當新模組的標題、底下的子項目退回左邊當內文——名稱改了就整項照搬，不丟字。 */
  async extractSelection() {
    if (!this.mod || !App.canEdit()) return;
    let md = '', replace = null, owner = this.mod;
    const useTa = this.mode === 'source' || (this.mode === 'split' && this.side === 'source');
    if (useTa && this.ta) {
      const ta = this.ta, v = ta.value, a = ta.selectionStart; let b = ta.selectionEnd;
      if (a === b) return App.toast('先在原始碼裡選取要抽出的內容', true);
      if (b > a && v[b - 1] === '\n') b--;
      const ls = v.lastIndexOf('\n', a - 1) + 1; let le = v.indexOf('\n', b); if (le < 0) le = v.length;
      const m = /^( *)([-*+]|\d+[.)])( +)/.exec(v.slice(ls, le));
      if (m && !v.slice(ls, a).replace(/^ *([-*+]|\d+[.)]) */, '').trim()) {   // 從某個清單項目的開頭選起：整行為單位，往左退到項目的層級
        const ind = m[1].length, body = v.slice(ls, le).split('\n').map(l => l.slice(Math.min(ind, l.match(/^ */)[0].length))).join('\n');
        md = body;
        replace = link => { ta.setRangeText(link, ls + m[0].length, le, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); };
      } else {
        md = v.slice(a, ta.selectionEnd);
        replace = link => {
          const before = ta.value.slice(0, a), after = ta.value.slice(ta.selectionEnd);
          const nl1 = before && !before.endsWith('\n') ? '\n' : '', nl2 = after && !after.startsWith('\n') ? '\n' : '';
          ta.value = before + nl1 + link + nl2 + after;
          ta.dispatchEvent(new Event('input', { bubbles: true }));
          ta.focus();
        };
      }
    } else if (this.fields) {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || sel.isCollapsed) return App.toast('先選取要抽出的內容（以整個段落為單位）', true);
      const range = sel.getRangeAt(0);
      let cn = range.commonAncestorContainer; if (cn.nodeType === 3) cn = cn.parentNode;
      const field = cn.closest && cn.closest('.wy-field');
      if (!field) return App.toast('請在內文或摘要區域裡選取', true);
      owner = field._owner || this.mod;
      const list = cn.closest('ul, ol');
      if (list && field.contains(list) && Wysi.own(field, list)) {   // 清單裡：以項目為單位
        const kids = [...list.childNodes], child = n => { while (n && n.parentNode !== list) n = n.parentNode; return n; };
        const text = (sa, so, ea, eo) => { const r = document.createRange(); try { r.setStart(sa, so); r.setEnd(ea, eo); } catch { return 'x'; } return r.toString().replace(/[\s​]/g, ''); };
        const len = n => n.nodeType === 3 ? n.length : n.childNodes.length;
        let i = kids.indexOf(child(range.startContainer)), j = kids.indexOf(child(range.endContainer));
        if (i < 0 || j < 0) return App.toast('選取範圍對不到清單項目', true);
        if (i < j && !text(range.startContainer, range.startOffset, kids[i], len(kids[i]))) i++;   // 從上一項的尾巴選起：不算那一項
        if (j > i && !text(kids[j], 0, range.endContainer, range.endOffset)) j--;   // 選到下一項的開頭：不算那一項
        const nodes = kids.slice(i, j + 1).filter(n => n.nodeType === 1);
        if (!nodes.length) return App.toast('選取的內容是空的', true);
        for (let n = nodes[nodes.length - 1].nextSibling; n; n = n.nextSibling) {   // 瀏覽器縮排出來的子清單是兄弟節點：跟著最後一項走
          if (n.nodeType === 3 && !n.nodeValue.trim()) continue;
          if (n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName)) nodes.push(n); else break;
        }
        const tmp = h(list.tagName.toLowerCase()); nodes.forEach(n => tmp.append(n.cloneNode(true)));
        md = Wysi.toMarkdown(h('div', {}, tmp));
        replace = link => {
          const li = h('li'); li.append(App.linkNode(field, link, true));
          nodes[0].before(li); nodes.forEach(n => n.remove());
          if (field._ctx) Cards.numberListCards(field);
          Wysi.tidy(field); this.touch('op', field);
        };
      } else {
        const top = n => { while (n && n.parentNode !== field) n = n.parentNode; return n; };
        const s = top(range.startContainer), e = top(range.endContainer);
        if (!s || !e) return App.toast('選取範圍對不到段落', true);
        const blocks = []; for (let n = s; n; n = n.nextSibling) { blocks.push(n); if (n === e) break; }
        if (!blocks.includes(e)) return App.toast('選取範圍對不到段落', true);
        const tmp = h('div'); blocks.forEach(n => tmp.append(n.cloneNode(true)));
        md = Wysi.toMarkdown(tmp);
        replace = link => {
          const atom = App.linkNode(field, link, true);
          s.parentNode.insertBefore(atom, s);
          blocks.forEach(n => n.remove());
          Wysi.tidy(field);
          this.touch('op', field);
        };
      }
    } else return;
    md = (md || '').replace(/\s+$/, '').replace(/^\n+/, '');
    if (!md.trim()) return App.toast('選取的內容是空的', true);
    const plain = t => t.replace(/[*_`~\[\]!|]/g, '').trim();
    const one = this.singleItem(md);   // 只有一個頂層項目：{ head（記號後那行）, body（子項目退回左邊） }
    const lines = md.split('\n'), fi = lines.findIndex(l => l.trim());
    const fullFirst = one ? plain(one.head) : plain((lines[fi] || '').replace(/^[\s>]*(?:[-*+]|\d+[.)])?\s*(?:\[[ xX]\]\s*)?#{0,6}\s*/, ''));
    const firstLine = fullFirst.slice(0, 40) || '新模組';
    const name = prompt('新模組的名稱（會放在 ' + owner.id + '/ 底下）：', firstLine);
    if (name == null) return;
    try {
      const nm = name.trim() || firstLine;
      // 名稱就是第一行（項目那行／第一段的第一行／標題行）：那行變標題、不再留在內文；名稱改了就整段照搬，不丟字（R124）
      const renumber = t => { let n = 0; return t.split('\n').map(l => /^\d+[.)] /.test(l) ? l.replace(/^\d+/, String(++n)) : l).join('\n'); };   // 頂層編號項從 1 重排（第一項被拿去當標題後剩下的會從 2 開始）
      const body = one ? ((nm === one.head.trim() || nm === plain(one.head)) ? one.body : md) : (nm === fullFirst && fi >= 0 ? renumber(lines.slice(fi + 1).join('\n').replace(/^\n+/, '')) : md);   // 項目含粗體／核取方塊時 head 帶標記，也要比得上（B8）
      const r = await Refactor.extract(owner, body, nm);
      replace(r.link);
      if (useTa) { this.dirty = this.ta.value !== this.mod.raw; this.saveDrafts(); this.scheduleAutosave(); }
      App.toast('已建立 ' + r.id + '，記得儲存這一篇');
    } catch (e) { console.warn(e); App.toast('抽出失敗：' + (e.message || e), true); }
  },
  /* 儲存（R96、R100、D53）：所有改過的文件各自寫回；成功的更新基準、失敗的留著下次再存（toast 列出）。
     預設留在編輯器繼續改（⌘S、「儲存」鈕、自動存檔）；close＝存完上鎖回到閱讀（「完成」鈕、按「閱讀」）；nested＝只存子模組（切模式前） */
  async save(opts = {}) {
    if (!this.mod || !App.canEdit()) return false;
    clearTimeout(this._autoT);
    const jobs = [];
    for (const doc of this.docs.values()) {
      if (opts.nested && doc.root) continue;
      if (!doc.dirty && !(doc.root && this.ta)) continue;   // 原始碼／並排的文字框：dirty 是 180 ms 後才標的，一律用內容比對
      const text = this.textOf(doc);
      if (text === doc.mod.raw) { doc.dirty = false; Drafts.del(doc.mod.id); continue; }
      jobs.push({ doc, text, rev: doc.rev });
    }
    if (!jobs.length) { this.showState(); if (opts.close) this.lock(); else if (!opts.auto) App.toast('沒有新的修改'); return true; }
    const ok = [], failed = [];
    for (const { doc, text, rev } of jobs) {
      try {
        const r = await App.source.save(doc.mod.path, text);
        const nm = Parse.module(text, doc.mod.path); nm.mtime = (r && r.mtime) || Date.now();
        Object.assign(doc.mod, nm);   // 同一個物件：編輯器裡抓著 mod 的閉包（原始碼文字框、並排同步、卡片）都以存進去的內容為新基準
        Store.upsert(doc.mod); Drafts.del(doc.mod.id); ok.push(doc.mod.path);
        if (doc.rev === rev) { doc.dirty = false; delete doc.titleText; } else this.scheduleAutosave();   // 寫檔期間又改了：維持未儲存
        this.reindexLinks(doc);
      } catch (e) { console.warn(e); failed.push(`${doc.mod.path}（${e.message || e}）`); }
    }
    Store.reindex(); App.renderSidebar(); App.updateCache();
    if (failed.length) { App.toast(`儲存失敗 ${failed.length} 檔：${failed.join('；')}` + (ok.length ? `（已存 ${ok.length} 檔）` : ''), true); this.showState('儲存失敗：' + failed.join('；'), 'err'); return false; }
    const gh = App.source && App.source.token;
    if (!opts.auto) App.toast(gh ? `已 commit 到 GitHub：${ok.join('、')}（公開頁面約 1–2 分鐘後更新）` : (ok.length > 1 ? `已儲存 ${ok.length} 個檔案：${ok.join('、')}` : '已儲存 ' + ok[0]));
    this.showState('已儲存 ' + new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' }), 'ok');
    if (opts.close) { this.lock(); return true; }
    if (this.mod) document.title = `編輯 ${this.mod.title} · ${CONFIG.appName}`;
    return true;
  },
};

/* ===================== App ===================== */
const App = {
  source: null, currentId: null, pendingHandle: null, _toastT: null,
  $: id => document.getElementById(id),
  canEdit() { return !!(this.source && this.source.writable); },
  canSaveImages() { return this.canEdit() && typeof this.source.saveBinary === 'function'; },
  /* 把圖片存到模組旁邊的 圖片/ 資料夾，回傳可寫進 Markdown 的相對路徑 */
  async saveImage(file, mod) {
    if (!this.canSaveImages()) throw new Error('目前的來源無法儲存圖片');
    const ext = (file.name && file.name.includes('.') ? file.name.split('.').pop() : (file.type.split('/')[1] || 'png')).toLowerCase().replace('jpeg', 'jpg');
    if (!CONFIG.imageExts.includes(ext)) throw new Error('不支援的圖片格式：' + ext);
    const d = new Date(), pad = n => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
    const base = (file.name && !/^image\.(png|jpe?g|gif|webp)$/i.test(file.name)) ? file.name.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|#\[\]]/g, '_').slice(0, 40) : 'img';
    const rel = `${CONFIG.imageFolder}/${stamp}-${base}.${ext}`;
    const full = Util.join(Util.dirname(mod.path), rel);
    const r = await this.source.saveBinary(full, file);
    Store.addAsset({ path: full, handle: r && r.handle, file: r && r.handle ? undefined : file });
    return rel;
  },
  insertAtCursor(ta, text) {
    const s = ta.selectionStart, e = ta.selectionEnd;
    ta.setRangeText(text, s, e, 'end'); ta.dispatchEvent(new Event('input')); ta.focus();
  },
  async handleEditorFiles(files, ta, mod) {
    const imgs = [...files].filter(f => f.type.startsWith('image/') || CONFIG.imageExts.includes(Util.ext(f.name || '')));
    if (!imgs.length) return false;
    if (!this.canSaveImages()) { this.toast('這個來源無法儲存圖片；請把圖片放進資料夾後用 ![](路徑) 引用', true); return true; }
    for (const f of imgs) {
      try {
        const rel = await this.saveImage(f, mod);
        const alt = (f.name && !/^(image|img|screenshot|擷取|截圖)[\w\- ]*\.\w+$/i.test(f.name)) ? f.name.replace(/\.[^.]+$/, '') : '';
        this.insertAtCursor(ta, `![${alt}](${rel})\n`); this.toast('已儲存圖片 ' + rel);
      }
      catch (e) { this.toast('圖片儲存失敗：' + (e.message || e), true); }
    }
    return true;
  },

  async init() {
    Theme.init(); Style.init();
    this.page = this.$('page'); this.main = this.$('main');
    this.bindUI();
    if (document.querySelector('script[type="text/x-module"]')) await this.useSource(new EmbeddedSource());
    else {
      const http = await HttpSource.detect();
      if (http) await this.useSource(http); else await this.tryRestore();
    }
    window.addEventListener('hashchange', () => this.onHash());
    if (!this.source) this.renderWelcome();
    this.updateChrome();
  },

  /* 打開頁面時：有記住的資料夾且權限還在 → 直接連；否則先顯示上次的快取，再請使用者按一下重新連接 */
  async tryRestore() {
    let handle = null;
    try { handle = await Persist.get('dirHandle'); } catch {}
    if (handle && typeof handle.queryPermission !== 'function') handle = null;   // 不是真的 handle（例如壞掉的快取）
    if (handle && FolderSource.supported()) {
      try {
        const src = new FolderSource(handle);
        if (await src.ensurePermission(false)) { await this.useSource(src); return; }
        this.pendingHandle = handle;
      } catch (e) { console.warn(e); }
    }
    let rec = null;
    try { rec = await Persist.get('cache'); } catch {}
    if (rec && rec.modules && rec.modules.length) {
      await this.useSource(new CacheSource(rec));
      if (this.pendingHandle) this.showNotice(`目前顯示的是上次的快取（唯讀）。重新連接資料夾「${this.pendingHandle.name}」就能編輯並自動更新。`, '重新連接資料夾', () => this.reopen());
    }
  },

  async useSource(src) {
    if (Editor.open && Editor.dirty && !confirm('目前的修改還沒儲存，要放棄嗎？')) return false;
    if (this.source && this.source.stopWatch) this.source.stopWatch();
    this.source = src; this.setStatus('載入中…', 'warn'); this.hideNotice();
    let loaded;
    try { loaded = await src.load(); }
    catch (e) { console.error(e); this.toast('載入失敗：' + (e.message || e), true); this.source = null; this.renderWelcome(); this.updateChrome(); return false; }
    Store.clear();
    for (const m of loaded.modules) { const mod = Parse.module(m.text, m.path); mod.mtime = m.mtime || 0; Store.upsert(mod); }
    for (const a of loaded.assets || []) Store.addAsset(a);
    Store.reindex();
    if (src.watch) src.watch(d => this.applyDelta(d));
    if (src.kind === 'http' && src.github && src.token) {   // 剛在別次重新整理前存過檔？部署（約 1–2 分鐘）沒跟上前先說清楚（D39）
      const t = +Persist.pref.get('ghSavedAt') || 0;
      const gen = (src.man && src.man.generated) || 0;
      if (t && gen && gen < t && Date.now() - t < 15 * 60 * 1000) { this._ghLagNotice = true; this.showNotice('剛存進 GitHub 的修改正在部署（通常 1–2 分鐘）。這頁目前顯示的是部署前的版本——修改都在，部署完會自動換上，不用重打。'); }
    }
    if (src.kind === 'folder') { this.pendingHandle = null; Persist.set('dirHandle', src.handle); }
    if (src.kind === 'files') { this.pendingHandle = null; Persist.del('dirHandle'); }   // 新的匯入取代舊的記憶
    if (src.kind === 'folder' || src.kind === 'files') this.writeCache();
    Editor.mod = null; Editor.docs.clear(); Editor.fields = null;
    this.updateChrome(); this.renderSidebar(); this.onHash();
    return true;
  },

  writeCache() {
    const src = App.source; if (!src || !(src.kind === 'folder' || src.kind === 'files')) return;
    const rec = { kind: src.kind, label: src.label, when: Date.now(), modules: [...Store.modules.values()].map(m => ({ path: m.path, text: m.raw, mtime: m.mtime })) };
    if (src.kind === 'files') {   // 檔案匯入：圖片也一起記住（上限 20 MB），下次打開才看得到
      let total = 0; rec.assets = [];
      for (const a of Store.assets.values()) { if (!a.file) continue; total += a.file.size; if (total > 20 * 1024 * 1024) break; rec.assets.push({ path: a.path, blob: a.file }); }
    }
    Persist.set('cache', rec);
  },
  /* 忘記這個頁面匯入的一切（不會動到任何 .md 檔），回到待匯入的起點 */
  async forget() {
    if (!confirm('忘記這個頁面匯入的內容，回到起點？\n只會清掉瀏覽器裡的記憶；你的 .md 檔案不會有任何變動。')) return;
    if (Editor.open && Editor.dirty && !confirm('目前的修改還沒儲存，確定放棄？')) return;
    if (this.source && this.source.stopWatch) this.source.stopWatch();
    await Promise.all(['dirHandle', 'cache'].map(k => Persist.del(k)));
    Persist.pref.del('last'); Memory.forgetAll(); Drafts.clearAll();
    this.source = null; this.pendingHandle = null; Editor.mod = null; Editor.docs.clear(); Editor.fields = null; this.currentId = null;
    Store.clear(); this.hideNotice();
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    this.renderSidebar(); this.renderWelcome(); this.updateChrome(); this.toast('已忘記，回到起點');
  },
  showNotice(text, actionLabel, action) {
    const n = this.$('notice'); n.innerHTML = ''; n.hidden = false;
    n.append(h('span', {}, text));
    if (actionLabel) n.append(h('button', { class: 'btn primary', type: 'button', onclick: action }, actionLabel));
    n.append(h('button', { class: 'icon-btn', type: 'button', title: '關閉', 'aria-label': '關閉', onclick: () => this.hideNotice(), html: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>' }));
  },
  hideNotice() { const n = this.$('notice'); if (n) { n.hidden = true; n.innerHTML = ''; } },
  updateCache: Util.debounce(() => App.writeCache(), 800),

  applyDelta({ upserts, removed }) {
    if (this._ghLagNotice) { this._ghLagNotice = false; this.hideNotice(); this.toast('部署完成，內容已更新'); }   // 新的 manifest 到了
    const changed = new Set();
    for (const u of upserts) { const m = Parse.module(u.text, u.path); m.mtime = u.mtime || Date.now(); Store.upsert(m); changed.add(m.id); }
    for (const p of removed) { const id = Util.pathToId(p); Store.remove(id); changed.add(id); }
    Store.reindex(); this.renderSidebar(); this.updateCache(); this.setStatus();
    if (Editor.open) {   // 頁面即編輯器（R100）：沒有未儲存的修改就整頁重畫（保留展開狀態）；正在改的那份被外部改了 → 橫幅
      if (!Store.modules.has(Editor.mod.id)) { this.toast('這個檔案已在外部被移除', true); return; }
      const dirtyHit = [...changed].filter(id => Editor.docs.has(id) && Editor.docs.get(id).dirty);
      if (dirtyHit.length) {
        const names = dirtyHit.map(id => (Store.modules.get(id) || { title: id }).title).join('、');
        this.showBanner(`「${names}」剛在外部被修改，而你這裡也有未儲存的變更。`, '改用外部版本', () => { for (const id of dirtyHit) { const d = Editor.docs.get(id); if (d) { d.dirty = false; Drafts.del(id); } } this.hideBanner(); this.refresh(); });
        return;
      }
      if (Editor.dirty) return;   // 別的檔案變了、這裡還有沒存的修改：側欄已更新，畫面等存檔後再重畫
      if ([...changed].some(id => Editor.docs.has(id))) this.toast('已載入外部的修改');
      this.refresh(); return;
    }
    const cur = Util.idFromHash();
    if (cur && cur.startsWith('__')) { this.renderSpecial(cur); return; }
    if (this.currentId && !Store.modules.has(this.currentId)) { location.hash = ''; return; }
    this.refresh();
  },

  /* ---------- 導覽 ---------- */
  homeId() {
    for (const n of CONFIG.home) { const m = Store.resolve(n); if (m) return m.id; }
    const last = Persist.pref.get('last'); if (last && Store.modules.has(last)) return last;
    const first = Store.list()[0]; return first ? first.id : null;
  },
  onHash() {
    if (!this.source) return;
    const id = Util.idFromHash() || this.homeId();
    if (Editor.open) {
      if (Editor.mod.id === id) return;
      if (Editor.dirty) {
        if (Editor.autosaveOn()) Editor.save({ auto: true });   // 離開前把沒存的寫回（內容已在這一刻取出，之後重畫不影響）
        else if (!confirm('目前的修改還沒儲存，要離開嗎？')) { location.hash = Util.hashFor(Editor.mod.id); return; }
      }
      Editor.mod = null; Editor.docs.clear(); Editor.fields = null;
    }
    this.show(id);
  },
  trail: [], _navFrom: null,   // 麵包屑（R36）：從哪些模組一路點進來的
  _treeOpen: null,   // R92：側欄展開集合——暫時狀態，換頁時重設為目前頁的祖先路徑；「標籤」節點另記在 Memory
  show(id, force) {
    if (id && id.startsWith('__')) { this.renderSpecial(id); return; }
    if (!id) { this.renderNoModules(); return; }
    const mod = Store.modules.get(id) || Store.resolve(id);
    if (!mod) { this.renderMissingRoot(id); return; }
    // 軌跡：從頁面裡的卡片／晶片點進來 → 接在來源後面；其他方式（側欄、搜尋、網址）→ 回到軌跡裡的那一點或重新開始
    const from = this._navFrom; this._navFrom = null;
    if (from && from !== mod.id && Store.modules.has(from)) { const i = this.trail.indexOf(from); this.trail = (i >= 0 ? this.trail.slice(0, i + 1) : [from]).concat(mod.id); }
    else { const i = this.trail.indexOf(mod.id); this.trail = i >= 0 ? this.trail.slice(0, i + 1) : [mod.id]; }
    if (mod.id !== this.currentId || force || !this.page.querySelector('.root')) {
      this.currentId = mod.id; Persist.pref.set('last', mod.id);
      if (this.canEdit() && !this.locked) Editor.start(mod);   // 預設可編輯（R100）：頁面本身就是直觀編輯器
      else { Editor.mod = null; Editor.docs.clear(); Editor.fields = null; this.page.innerHTML = ''; this.page.append(...this.buildRoot(mod, {})); }
      this.restoreMemory(mod.id);
      this.highlight();
      this.main.scrollTop = 0;
    }
    document.title = (Editor.open && this.canEdit() ? '編輯 ' : '') + `${mod.title} · ${CONFIG.appName}`;
    this._treeOpen = this._treeFollowSet(); this.renderSidebar(); document.body.classList.remove('rail-open');   // R92：嚴格跟隨——只開目前頁的路徑
  },
  /* 閱讀｜編輯（R100）：上鎖＝閱讀畫面（翻卡片直接寫回檔案、不會誤改）；解鎖＝頁面即編輯器。記在 locked，換頁沿用；預設解鎖 */
  get locked() { return Persist.pref.get('locked') === '1'; },
  async setLocked(v) {
    if (v) {
      if (!Editor.open) { Persist.pref.set('locked', '1'); return; }
      if (Editor.dirty) await Editor.save({ close: true }); else Editor.lock();   // 有沒存的修改：先存再鎖（存失敗就留在編輯）
      return;
    }
    Persist.pref.set('locked', '0'); if (this.currentId) this.show(this.currentId, true);
  },
  /* ---------- 展開狀態：可寫入時寫進檔案（D26），否則記在瀏覽器（D24） ---------- */
  _restoring: false,
  canWriteLinks() { return this.canEdit() && typeof this.source.save === 'function' && this.source.writeThrough !== false; },   // GitHub 直接編輯：翻卡片不 commit（D39），記在瀏覽器
  onCardMode(el) { this.onCardChange(el, { mode: +el.dataset.mode }); },
  onCardStyle(el) { this.onCardChange(el, { style: el.dataset.style }); },
  onChipMode(chip) {   // R87：晶片循環寫回句中連結的模式字（收合＝拿掉模式字；規則、驗證同卡片 D26）
    if (this._restoring) return;
    if (this.editing() && chip.closest('.wy-field')) { this.flipLive(chip, { mode: chip._card ? +chip._card.dataset.mode : 1 }); return; }
    if (Editor.open) return;
    if (chip.dataset.link == null || !chip._parent) { if (!this.canWriteLinks()) this.remember(); return; }
    if (this.canWriteLinks()) LinkWriter.queue(chip._parent, +chip.dataset.link, chip._ref.raw, { mode: chip._card ? +chip._card.dataset.mode : 1 });
    else this.remember();
  },
  onCardChange(el, patch) {
    if (this._restoring) return;
    if (this.editing() && el.closest('.wy-field')) { this.flipLive(el, patch); return; }
    if (Editor.open) return;
    if (el.dataset.inline || el.dataset.link == null || !el._parent) { if (!this.canWriteLinks()) this.remember(); return; }   // 晶片就地展開的卡片：檔案沒有對應寫法
    if (this.canWriteLinks()) LinkWriter.queue(el._parent, +el.dataset.link, el._ref.raw, patch);
    else this.remember();
  },
  editing() { return Editor.open && Editor.mode !== 'source'; },   // 頁面本身是直觀編輯器（R100）
  /* 可編輯頁面上翻卡片／膠囊（R100）：改連結原子的模式字或外觀字，等於編輯了所屬模組（自動存檔或 ⌘S 一起寫回，D26 的寫回規則不變）；
     GitHub 直接編輯不 commit 翻卡片（D39）→ 和唯讀一樣記在瀏覽器 */
  flipLive(el, patch) {
    if (el.dataset.inline || !el._ref) return;
    if (!this.canWriteLinks()) { this.remember(); return; }
    Object.assign(el._ref, patch); el.dataset.md = Refs.build(el._ref);
    Editor.touch('flip', el.closest('.wy-field'));
  },
  restoreMemory(id) {
    if (!CONFIG.rememberCards || this.canWriteLinks()) return;   // 可寫入時檔案就是真相，不用記憶
    const saved = Memory.cards(id); if (!saved) return;
    this._restoring = true;
    try { this.restoreState({ modes: saved.modes || {}, chips: saved.chips || {}, styles: saved.styles || {}, scroll: 0 }); } finally { this._restoring = false; }
  },
  remember() { if (!CONFIG.rememberCards || this._restoring || this.canWriteLinks()) return; clearTimeout(this._rememberTimer); this._rememberTimer = setTimeout(() => this._rememberNow(), 250); },
  _rememberNow() {
    const a = App; if (!CONFIG.rememberCards || a._restoring || !a.currentId) return;
    const s = { modes: {}, chips: {}, styles: {} };
    a.page.querySelectorAll('.card[data-key]:not([data-inline])').forEach(c => { if (c.dataset.mode !== c.dataset.init) s.modes[c.dataset.key] = +c.dataset.mode; if (c.dataset.style !== c.dataset.initStyle) s.styles[c.dataset.key] = c.dataset.style; });
    a.page.querySelectorAll('.chip[data-key]').forEach(c => { const m = c._card ? +c._card.dataset.mode : 1; if (m !== +(c.dataset.init || 1)) s.chips[c.dataset.key] = m; });   // R87：記與檔案預設的差異（含預設展開下的手動收合＝記 1）
    Memory.setCards(a.currentId, s);
    const b = a.page.querySelector('.toolbar .reset-btn'); if (b) b.hidden = !Memory.cards(a.currentId);
  },
  resetMemory() { if (!this.currentId) return; Memory.clearCards(this.currentId); this.show(this.currentId, true); this.toast('已回到這一頁的預設展開狀態'); },
  refresh() {
    if (!this.currentId || (Editor.open && Editor.dirty)) return;   // 編輯中有未儲存的修改：不重畫（外部變動由 applyDelta 用橫幅處理）
    const mod = Store.modules.get(this.currentId); if (!mod) return;
    const state = this.captureState();
    this.show(this.currentId, true);
    this.restoreState(state); this.highlight();
  },
  captureState() {
    const s = { modes: {}, chips: {}, styles: {}, scroll: this.main.scrollTop };
    this.page.querySelectorAll('.card[data-key]:not([data-inline])').forEach(c => { s.modes[c.dataset.key] = +c.dataset.mode; s.styles[c.dataset.key] = c.dataset.style; });
    this.page.querySelectorAll('.chip[data-key]').forEach(c => { const m = c._card ? +c._card.dataset.mode : 1; if (m !== +(c.dataset.init || 1)) s.chips[c.dataset.key] = m; });   // R87：同上
    this.page.querySelectorAll('.card[data-inline][data-key]').forEach(c => { s.modes[c.dataset.key] = +c.dataset.mode; });
    return s;
  },
  restoreState(s) {
    const was = this._restoring; this._restoring = true;
    let guard = 0, progressed = true;
    while (progressed && guard++ < 60) {
      progressed = false;
      for (const ch of this.page.querySelectorAll('.chip[data-key]:not([data-restored])')) { ch.dataset.restored = '1'; const m = s.chips[ch.dataset.key]; if (m != null) ch._expand(m); progressed = true; }   // R87：m 可為 1（收合檔案預設展開的晶片）；_expand(m) 冪等
      for (const c of this.page.querySelectorAll('.card[data-key]:not([data-restored])')) { c.dataset.restored = '1'; const st = s.styles && s.styles[c.dataset.key]; if (st && st !== c.dataset.style) c._setStyle(st); const m = s.modes[c.dataset.key]; if (m != null && m !== +c.dataset.mode) c._setMode(m); progressed = true; }
    }
    this._restoring = was;
    this.main.scrollTop = s.scroll;
  },
  expandAll(mode) {   // 閱讀用的暫時動作：不寫檔、不記憶（D26）
    clearTimeout(this._rememberTimer); this._restoring = true;
    let guard = 0, progressed = true;
    while (progressed && guard++ < 60) {
      progressed = false;
      for (const c of this.page.querySelectorAll('.card')) {
        if (+c.dataset.mode === mode) continue;
        const before = c.dataset.mode; c._setMode(mode);
        if (c.dataset.mode !== before) progressed = true;
      }
      if (mode === 1) for (const ch of this.page.querySelectorAll('.chip.open')) { ch._expand(1); progressed = true; }   // R86：循環語意下要明確收合
    }
    for (const ch of this.page.querySelectorAll('.chip[data-key]')) ch._sync?.();   // R86：全部展開後晶片箭頭跟上插入卡的層級
    this._restoring = false;
  },

  /* ---------- 根模組 ---------- */
  buildRoot(mod, { preview = false } = {}) {   // 閱讀（上鎖）畫面：工具列＋麵包屑＋文章；preview＝原始碼模式的預覽（只有文章）
    const out = [];
    if (!preview) { out.push(this.buildToolbar(mod, false)); const c = this.buildCrumbs(mod); if (c) out.push(c); }
    out.push(this.buildArticle(mod, { editable: false }));
    return out;
  },
  /* 模組工具列（閱讀與編輯共用，R100）：返回、路徑、全部展開／收合、回到預設、列印、閱讀｜編輯 段控、取消（編輯中）、改名／搬移、刪除 */
  buildToolbar(mod, unlocked) {
    const tb = h('div', { class: 'toolbar' },
      h('button', { class: 'btn quiet', type: 'button', onclick: () => history.back() }, '← 返回'),
      h('span', { class: 'path', title: mod.path }, mod.path),
      h('span', { class: 'spacer' }),
      h('button', { class: 'btn quiet', type: 'button', onclick: () => this.expandAll(3) }, '全部展開'),
      h('button', { class: 'btn quiet', type: 'button', onclick: () => this.expandAll(1) }, '全部收合'),
      h('button', { class: 'btn quiet reset-btn', type: 'button', title: '忘掉這一頁記住的展開狀態，回到連結寫的預設', hidden: !(CONFIG.rememberCards && !this.canWriteLinks() && Memory.cards(mod.id)), onclick: () => this.resetMemory() }, '回到預設'),
      h('button', { class: 'btn quiet', type: 'button', onclick: () => window.print() }, '列印'),
    );
    if (this.canEdit()) {
      tb.append(h('div', { class: 'seg lock-seg', role: 'group', 'aria-label': '閱讀或編輯' },
        h('button', { type: 'button', class: unlocked ? '' : 'on', dataset: { lock: '1' }, title: '閱讀：上鎖，不會誤改；翻卡片直接寫回檔案', onclick: () => this.setLocked(true) }, '閱讀'),
        h('button', { type: 'button', class: unlocked ? 'on' : '', dataset: { lock: '0' }, title: '編輯：直接在頁面上打字，展開的子模組也能改（⌘S 儲存）', onclick: () => this.setLocked(false) }, '編輯')));
      if (unlocked) tb.append(h('button', { class: 'btn quiet', type: 'button', title: '放棄沒存的修改，回到閱讀', onclick: () => Editor.cancel() }, '取消'));
      if (typeof this.source.remove === 'function') tb.append(
        h('button', { class: 'btn quiet', type: 'button', title: '改檔名或搬到別的資料夾，連到它的連結會一起更新', onclick: () => this.renamePanel(mod) }, '改名／搬移'),
        h('button', { class: 'btn quiet danger-hover', type: 'button', title: '刪除這個檔案', onclick: () => this.deleteModule(mod) }, '刪除'));
    }
    else if (this.source && this.source.editUrl && this.source.editUrl(mod.path)) {
      tb.append(h('button', { class: 'btn primary', type: 'button', title: '輸入一次 GitHub token，之後就能像在電腦上一樣直接編輯（R43）', onclick: () => this.githubTokenPanel() }, '啟用編輯'));
      tb.append(h('a', { class: 'btn', href: this.source.editUrl(mod.path), target: '_blank', rel: 'noopener' }, '在 GitHub 編輯'));
    }
    else if (this.pendingHandle) tb.append(h('button', { class: 'btn primary', type: 'button', title: '重新取得資料夾權限後直接進入編輯', onclick: async () => { if (await this.reopen()) this.edit(mod.id); } }, '重新連接後編輯'));
    else if (this.source) {
      tb.append(h('button', { class: 'btn', type: 'button', onclick: () => this.viewSource(mod.id) }, '檢視原始檔'));
      tb.append(h('button', { class: 'btn quiet', type: 'button', title: '為什麼不能編輯？', onclick: () => this.explainReadOnly() }, '唯讀？'));
    }
    return tb;
  },
  /* 文章本體：標題、資訊列、摘要、內文。editable（R100）＝標題是輸入框、摘要與內文是可編輯區（裡面的 [[…]] 是活的卡片） */
  buildArticle(mod, { editable = false, doc = null } = {}) {
    const root = h('article', { class: 'root', dataset: { id: mod.id } });
    const children = new Set(mod.links.map(r => Store.resolve(r.target, Util.dirname(mod.path))).filter(m => m && m.id !== mod.id).map(m => m.id));
    const meta = h('div', { class: 'root-meta' });
    if (mod.date) meta.append(h('span', { class: 'date', title: 'frontmatter 的 date' }, mod.date));
    if (mod.mtime) meta.append(h('span', {}, '更新 ' + Util.fmtTime(mod.mtime)));
    meta.append(h('span', {}, `約 ${Util.wordCount(mod.summary + mod.body)} 字`));
    if (children.size) meta.append(h('span', {}, `${children.size} 個子模組`));
    if (mod.tags && mod.tags.length) meta.append(h('span', { class: 'tags' }, mod.tags.map(t => h('a', { class: 'tag', href: '#', title: '列出有這個標籤的模組', onclick: e => { e.preventDefault(); this.searchTag(t); } }, '#' + t))));
    const titleEl = editable ? h('h1', { class: 'root-title wy-title', contenteditable: 'plaintext-only', spellcheck: 'false', 'aria-label': '標題', 'data-placeholder': '標題', title: '直接改標題（Enter 跳到摘要）' }, mod.title) : h('h1', { class: 'root-title', html: Util.titleHtml(mod.title) });
    root.append(h('header', { class: 'root-head' }, titleEl, meta));
    const ctx = { ancestors: [mod.id], key: 'root', depth: 1, basePath: Util.dirname(mod.path), editable };
    if (editable && doc) {
      doc.el = root; doc.fields.title = titleEl; titleEl._doc = doc; History.track(titleEl);
      titleEl.addEventListener('input', () => Editor.touch('type', titleEl));
      titleEl.addEventListener('keydown', e => { if (Util.ime(e) || History.key(e)) return; if (e.key === 'Enter') { e.preventDefault(); doc.fields.summary.focus(); } });
      titleEl.addEventListener('paste', e => { e.preventDefault(); const t = ((e.clipboardData && e.clipboardData.getData('text/plain')) || '').replace(/\s+/g, ' '); document.execCommand('insertText', false, t); });
      const owner = Store.modules.get(mod.id) || mod;   // 卡片、連結面板與存檔都抓 Store 裡的模組物件
      const field = (part, md, cls, ph) => {
        const f = h('div', { class: cls + ' md wy-field', contenteditable: 'true', spellcheck: 'false', 'data-placeholder': ph });
        f.innerHTML = MD.render(md || '');
        Wysi.hydrate(f, ctx.basePath, { ctx, owner, part }); f._doc = doc; this.wireField(f, owner, ctx.basePath); doc.fields[part] = f;
        return f;
      };
      root.append(field('summary', mod.summary, 'root-summary', '摘要：一兩句話說這篇在講什麼（可留白）'), field('body', mod.body, 'root-body', '內文：直接打字；行首打 - 、1. 、# 、> 會自動變成清單、標題、引言'));
      return root;
    }
    if (mod.summary) { const s = h('div', { class: 'root-summary md', html: MD.render(mod.summary) }); Cards.hydrate(s, ctx, mod, 'summary'); root.append(s); }
    if (mod.body) { const b = h('div', { class: 'root-body md', html: MD.render(mod.body) }); Cards.hydrate(b, ctx, mod, 'body'); root.append(b); }
    if (!mod.summary && !mod.body) root.append(h('p', { class: 'note' }, '（這個模組還沒有內容）'));
    return root;
  },
  /* 麵包屑（R36）：一路點進來的軌跡（可一鍵跳回）＋完整的「被引用於」（R76：1.3.28 起從頁底移上來、不再依軌跡過濾） */
  buildCrumbs(mod) {
    const trail = this.trail.slice(0, -1).filter(t => Store.modules.has(t));
    const parents = Store.backlinks(mod.id);
    if (!trail.length && !parents.length) return null;
    const nav = h('nav', { class: 'crumbs', 'aria-label': '位置' });
    if (trail.length) {
      for (const t of trail) { const m = Store.modules.get(t); nav.append(h('a', { class: 'crumb', href: Util.hashFor(t), title: m.path, html: Util.titleHtml(m.title) }), h('span', { class: 'crumb-sep' }, '›')); }
      nav.append(h('span', { class: 'crumb cur', html: Util.titleHtml(mod.title) }));
    }
    if (parents.length) nav.append(h('span', { class: 'parents' }, h('span', { class: 'lbl' }, '被引用於'), parents.slice(0, 8).map(p => h('a', { class: 'crumb', href: Util.hashFor(p.id), title: p.path, html: Util.titleHtml(p.title) })), parents.length > 8 ? h('span', { class: 'lbl' }, `…共 ${parents.length} 個`) : null));
    return nav;
  },
  /* 標籤（R37）：點標題旁或側欄的標籤 → 側欄改列有這個標籤的模組 */
  searchTag(t) { const s = this.$('search'); s.value = '#' + t; this.renderSidebar(); if (window.innerWidth <= 900) document.body.classList.add('rail-open'); },
  /* 解析搜尋字：#標籤 要全中；其他字（空白分隔）要全部出現在標題／路徑／摘要／內文 */
  parseQuery(q) {
    const terms = (q || '').trim().split(/\s+/).filter(Boolean);
    return { tags: terms.filter(t => t.startsWith('#') && t.length > 1).map(t => t.slice(1).toLowerCase()), words: terms.filter(t => !t.startsWith('#')).map(t => t.toLowerCase()) };
  },
  matchQuery(m, pq) {
    if (pq.tags.length && !pq.tags.every(t => (m.tags || []).some(x => x.toLowerCase() === t))) return false;
    if (!pq.words.length) return true;
    const hay = (m.title + ' ' + m.path + ' ' + m.summary + ' ' + m.body).toLowerCase();
    return pq.words.every(w => hay.includes(w));
  },
  escRe(w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); },
  /* Markdown 去掉記號變成純文字（搜尋片段用）：連結留文字、圖片留說明、清單與核取記號拿掉 */
  plainText(md) {
    return String(md || '')
      .replace(/```[\s\S]*?```/g, s => s.replace(/```[^\n]*\n?/g, ''))
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/!?\[\[([^\]|]+)[^\]]*\]\]/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/^\s{0,3}#{1,6}\s+/gm, '').replace(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s*)?/gm, '').replace(/^\s*>\s?/gm, '')
      .replace(/[*_~`]+/g, '').replace(/<\/?[a-z][^>]*>/gi, '').replace(/\|/g, ' ').replace(/-{3,}/g, '')
      .replace(/\s+/g, ' ').trim();
  },
  /* 搜尋結果的摘要片段：第一個命中處前後各 30 字，命中的字 <mark> */
  snippet(m, words) {
    if (!words.length) return null;
    const text = this.plainText(m.summary + '\n' + m.body), low = text.toLowerCase();
    let at = -1, w0 = '';
    for (const w of words) { const i = low.indexOf(w); if (i >= 0 && (at < 0 || i < at)) { at = i; w0 = w; } }
    if (at < 0) return null;
    const start = Math.max(0, at - 30), end = Math.min(text.length, at + w0.length + 40);
    const piece = (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
    const re = new RegExp(words.map(w => this.escRe(w)).join('|'), 'gi');
    return h('div', { class: 'snip', html: Util.esc(piece).replace(re, x => '<mark>' + x + '</mark>') });
  },
  /* 有搜尋字時，把目前頁面裡命中的字標起來（R39） */
  highlight() {   // 可編輯頁面也標：序列化把 mark.hl 當透明（R100）
    const { words } = this.parseQuery(this.$('search').value);
    const root = this.page.querySelector('.root'); if (!root || !words.length) return;
    const re = new RegExp(words.map(w => this.escRe(w)).join('|'), 'gi'), test = new RegExp(re.source, 'i');
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (test.test(n.nodeValue) && !n.parentElement.closest('.card-tools, .tri, .katex, script, style')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const sv = n.nodeValue, frag = document.createDocumentFragment(); let last = 0, m; re.lastIndex = 0;
      while ((m = re.exec(sv))) { frag.append(sv.slice(last, m.index), h('mark', { class: 'hl' }, m[0])); last = m.index + m[0].length; if (!m[0]) re.lastIndex++; }
      frag.append(sv.slice(last)); n.replaceWith(frag);
    }
  },
  /* 改名／搬移（R34、R40）：面板放在工具列下面 */
  /* 卡片工具列的「併回」（R47）：確認後把模組內容搬回上層、刪掉模組檔 */
  async inlineCard(el, mod, ref) {
    if (!this.canEdit() || typeof this.source.remove !== 'function') return;
    if (Editor.open && Editor.dirty) { await Editor.save({ auto: true }); if (Editor.dirty) return this.toast('先儲存這一頁的修改（⌘S）再併回', true); }   // 併回會改寫檔案：以存進去的內容為準（R100）
    const parentId = el._parent, parent = Store.modules.get(parentId);
    if (!parent) return this.toast('找不到上層模組', true);
    if (ref.index == null) return this.toast('對不到檔案裡的連結位置（晶片就地展開的卡片不能併回，請到上層模組的頁面操作）', true);
    const others = Store.backlinks(mod.id).filter(m => m.id !== parentId);
    const metaKeys = Object.keys(mod.meta || {}).filter(k => k !== 'title');
    const kids = [...Store.modules.keys()].some(id => id.startsWith(mod.id + '/'));
    let msg = `併回：「${mod.title}」的內容會搬進 ${parent.path}，原檔 ${mod.path} 會刪除。`;
    if (others.length) msg += `\n\n注意：另有 ${others.length} 個模組連到它，併回後那些連結會變成「找不到」。`;
    if (kids) msg += `\n它底下的子模組會留在原資料夾，內容裡連到它們的連結會改寫、仍然可用。`;
    if (metaKeys.length) msg += `\n它的 frontmatter（${metaKeys.join('、')}）不會保留。`;
    const link = Refs.cards(parent.raw)[ref.index];
    const preview = layout => { try { return Refactor.inlineText(parent, ref.index, link, mod, layout); } catch (e) { return '（' + (e.message || e) + '）'; } };
    const go = async layout => {
      this.closePanel();
      try { await Refactor.inline(parentId, ref.index, mod, layout); this.toast('已併回 ' + parent.path + '，並刪除 ' + mod.path); this.refresh(); }
      catch (e) { console.warn(e); this.toast('併回失敗：' + (e.message || e), true); }
    };
    const opt = (layout, title, desc) => h('button', { type: 'button', class: 'wy-result inl-opt', onclick: () => go(layout) }, h('span', { class: 'wy-rt' }, title), h('span', { class: 'note' }, desc), h('pre', { class: 'inl-prev' }, preview(layout)));
    this.showPanel('併回「' + mod.title + '」', [
      h('p', { class: 'note', style: 'white-space:pre-line;margin:0 0 8px' }, msg),
      h('div', { class: 'wy-results inl-opts' },
        opt('flat', '照貼回去：**' + mod.title + '**＋內容', '標題變粗體一行，摘要與內文照原樣接在後面'),
        opt('item', '縮成一項：• ' + mod.title + '，內容縮排在底下', '標題當清單項目，原內容整個往右一層變成它的子內容'))],
      [{ label: '取消', fn: () => this.closePanel() }], { top: true });
  },
  renamePanel(mod) {
    this.closePanel();
    const input = h('input', { class: 'wy-q', type: 'text', value: mod.id, placeholder: '新的檔名，可含資料夾：專案/想法', spellcheck: 'false', autocomplete: 'off' });
    const sameTitle = mod.title === Util.basename(mod.id);
    const cb = h('input', { type: 'checkbox' }); cb.checked = sameTitle;
    const refs = Store.backlinks(mod.id);
    const kidCount = [...Store.modules.keys()].filter(id => id.startsWith(mod.id + '/')).length;
    // 搬進模組（R63）：輸入或選一個目標模組，路徑自動填成「目標/原名」（配對資料夾世界觀）
    const dl = h('datalist', { id: 'move-into-dl' });
    for (const m of Store.modules.values()) { if (m.id !== mod.id && !m.id.startsWith(mod.id + '/')) dl.append(h('option', { value: m.id })); }
    const lb1 = h('div', { style: 'font-size:12.5px;color:var(--ink-2);margin:2px 0 0' }, '新檔名（整段路徑；只想改名就改最後一段。檔名不能含 /，要斜線用全形 ／ 或寫進標題）');
    const lb2 = h('div', { style: 'font-size:12.5px;color:var(--ink-2);margin:6px 0 0' }, '或：搬進某個模組（自動放進它的同名資料夾）');
    const into = h('input', { class: 'wy-q', type: 'text', list: 'move-into-dl', placeholder: '輸入目標模組名稱', spellcheck: 'false', autocomplete: 'off' });
    into.addEventListener('input', () => {
      const t = Store.modules.get(into.value) || Store.resolve(into.value, Util.dirname(mod.path));
      if (t && t.id !== mod.id && !t.id.startsWith(mod.id + '/')) input.value = t.id + '/' + Util.basename(mod.id);
    });
    const info = h('div', { class: 'note' }, refs.length ? `有 ${refs.length} 個模組連到它（${refs.slice(0, 5).map(r => r.title).join('、')}${refs.length > 5 ? '…' : ''}），連結會一起改。` : '沒有其他模組連到它。', ' 搬到別的資料夾時，它自己的相對連結與圖片路徑也會跟著改。', kidCount ? ` 它底下有 ${kidCount} 個子模組，會整串一起搬。` : '');
    const doIt = async () => {
      if (Editor.open && Editor.dirty) { await Editor.save({ auto: true }); if (Editor.dirty) { this.toast('先儲存這一頁的修改（⌘S）再改名', true); return; } }
      const newId = Refactor.normalizeId(input.value);
      if (!newId) { this.toast('名稱不合法（不能含 | [ ] #，不能用 .. ）', true); return; }
      if (newId === mod.id) { this.toast('檔名沒有變，沒有做任何事'); return; }
      if (Store.modules.has(newId)) { this.toast('已經有同名的模組', true); return; }
      try {
        const r = await Refactor.renameTree(mod, newId, { retitle: cb.checked });
        this.closePanel(); this.toast(`已改成 ${newId}.md` + (r.moved > 1 ? `（含 ${r.moved - 1} 個子模組）` : '') + (r.updated ? `，更新了 ${r.updated} 個模組的連結` : ''));
        this.trail = []; this.currentId = null;
        if (Util.idFromHash() === r.id) this.show(r.id, true); else location.hash = Util.hashFor(r.id);
      } catch (e) { this.toast('改名失敗：' + (e.message || e), true); }
    };
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !Util.ime(e)) { e.preventDefault(); doIt(); } });
    into.addEventListener('keydown', e => { if (e.key === 'Enter' && !Util.ime(e)) { e.preventDefault(); doIt(); } });
    this.showPanel('改名／搬移 ' + mod.path, [lb1, input, lb2, into, dl, h('label', { class: 'wy-check' }, cb, ' 標題也改成新檔名'), info], [
      { label: '改名', primary: true, fn: doIt }, { label: '取消', fn: () => this.closePanel() }], { top: true });
    input.focus(); input.select();
  },
  async deleteModule(mod) {
    const refs = Store.backlinks(mod.id);
    const msg = `刪除 ${mod.path}？` + (refs.length ? `\n\n有 ${refs.length} 個模組連到它（${refs.slice(0, 5).map(r => r.title).join('、')}${refs.length > 5 ? '…' : ''}），刪除後那些連結會變成「找不到模組」。` : '') + '\n\n圖片資料夾不會被刪除。';
    if (!confirm(msg)) return;
    try { await Refactor.remove(mod); this.toast('已刪除 ' + mod.path); this.trail = []; this.currentId = null; if (location.hash) location.hash = ''; else this.onHash(); }
    catch (e) { this.toast('刪除失敗：' + (e.message || e), true); }
  },
  /* GitHub 直接編輯（R43、D39）：輸入 token 的面板；驗證通過才存起來 */
  githubTokenPanel() {
    const src = this.source; if (!src || src.kind !== 'http' || !src.github) return;
    this.closePanel();
    const g = src.github, repo = `${g.owner}/${g.repo}`;
    const input = h('input', { class: 'wy-q', type: 'password', placeholder: 'github_pat_… 或 ghp_…', autocomplete: 'off', spellcheck: 'false' });
    const steps = h('div', { class: 'note', style: 'line-height:1.7' },
      h('div', {}, '到 GitHub 申請一把只能動這個倉庫的鑰匙（一次就好）：'),
      h('div', {}, '1. 開 ', h('a', { href: 'https://github.com/settings/personal-access-tokens/new', target: '_blank', rel: 'noopener' }, 'github.com/settings/personal-access-tokens/new'), '（用同一個 GitHub 帳號登入）'),
      h('div', {}, `2. Repository access 選 Only select repositories → 勾 ${repo}`),
      h('div', {}, '3. Permissions → Repository permissions → Contents 選 Read and write'),
      h('div', {}, '4. 按 Generate token，把整串貼進上面的框裡'),
      h('div', {}, 'token 只會存在這台裝置的這個瀏覽器裡；存檔＝自動 commit 到倉庫，網站約 1–2 分鐘後跟著更新。'));
    const doIt = async () => {
      const v = input.value.trim(); if (!v) return;
      try {
        await src.verifyToken(v);
        Persist.pref.set('ghToken', v); src.enableToken(v);
        this.closePanel(); this.updateChrome(); this.renderSidebar();
        if (this.currentId) this.show(this.currentId, true);
        this.toast('可以直接編輯了：存檔會自動 commit 到 ' + repo);
      } catch (e) { this.toast(String(e.message || e), true); }
    };
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doIt(); } });
    this.showPanel('啟用直接編輯（' + repo + '）', [input, steps], [{ label: '啟用', primary: true, fn: doIt }, { label: '取消', fn: () => this.closePanel() }], { top: true });
    input.focus();
  },
  renderSpecial(id) {
    this.currentId = null; this.page.innerHTML = ''; document.body.classList.remove('rail-open');
    if (id === '__links') {
      const broken = Store.brokenLinks();
      const w = h('div', { class: 'welcome report' }, h('h1', {}, '連結檢查'), h('p', { class: 'lead' }, broken.length ? `有 ${broken.length} 個被引用但不存在的模組。建立檔案或修正連結後，這裡會自動更新。` : '所有連結都找得到對應的模組。'));
      for (const b of broken) {
        const row = h('div', { class: 'row' }, h('span', { class: 'target' }, '[[' + b.target + ']]'), h('span', { class: 'from' }, h('span', { class: 'note' }, '引用自'), b.from.map(m => h('a', { class: 'chip', href: Util.hashFor(m.id) }, h('span', { class: 'chip-go' }, m.title)))));
        if (this.canEdit()) row.append(h('button', { class: 'btn', type: 'button', onclick: () => this.createModule(b.target) }, '建立 ' + b.target + '.md'));
        w.append(row);
      }
      this.page.append(w); document.title = `連結檢查 · ${CONFIG.appName}`;
    } else this.renderMissingRoot(id);
    this.markSidebar();
  },
  renderMissingRoot(id) {
    this.currentId = null; this.page.innerHTML = '';
    const w = h('div', { class: 'welcome' }, h('h1', {}, '找不到模組'), h('p', { class: 'lead' }, h('code', {}, id + '.md'), ' 不在目前載入的來源裡。'));
    if (this.canEdit()) w.append(h('button', { class: 'btn primary', type: 'button', onclick: () => this.createModule(id) }, `建立 ${id}.md`));
    w.append(' ', h('a', { class: 'btn', href: '#' }, '回首頁'));
    this.page.append(w); this.markSidebar();
  },
  renderNoModules() {
    this.currentId = null; this.page.innerHTML = '';
    const w = h('div', { class: 'welcome' }, h('h1', {}, '這裡還沒有任何模組'), h('p', { class: 'lead' }, '來源裡沒有 .md 檔。'));
    if (this.canEdit()) w.append(h('button', { class: 'btn primary', type: 'button', onclick: () => this.newModule() }, '＋ 新增第一個模組'));
    this.page.append(w);
  },

  /* ---------- 編輯 ---------- */
  edit(id) {   // 解鎖並打開這個模組（卡片 ✎、新增模組、建立缺少的模組）
    const mod = Store.modules.get(id); if (!mod) return;
    Persist.pref.set('locked', '0');
    if (location.hash !== Util.hashFor(id)) { this.currentId = null; location.hash = Util.hashFor(id); }
    else this.show(id, true);
    this.markSidebar();
  },
  viewSource(id) {   // 唯讀來源的「檢視原始檔」：可看、複製、下載
    const mod = Store.modules.get(id); if (!mod) return;
    if (location.hash !== Util.hashFor(id)) { this.currentId = id; location.hash = Util.hashFor(id); }
    Editor.start(mod); this.markSidebar();
  },
  /* 編輯器外框（R100：可寫入的頁面預設就是它）：工具列（閱讀｜編輯 段控、取消）＋ 釘在頂端的編輯列（模式切換、格式鈕、儲存；R28）＋ 麵包屑 ＋ 依模式畫出內容 */
  renderEditor(text) {
    const mod = Editor.mod, writable = this.canEdit();
    if (text == null) text = mod.raw;
    this.page.innerHTML = ''; this.currentId = mod.id; Editor.ta = null; Editor.fields = null; Editor.preview = null; Editor.side = 'source'; Editor.activeField = null; Editor.docs.clear(); Autocomplete.close();
    Editor.claim(mod, null);   // 根模組的文件（直觀模式的欄位由 buildWysiDoc 填進去；原始碼模式以文字框為準）
    let tb;
    if (writable) tb = this.buildToolbar(mod, true);
    else {
      tb = h('div', { class: 'toolbar' }, h('span', { class: 'path' }, '原始檔 ' + mod.path), h('span', { class: 'spacer' }));
      tb.append(h('button', { class: 'btn', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(Editor.text()); this.toast('已複製全文'); } catch { this.toast('無法複製', true); } } }, '複製全文'));
      if (window.self === window.top) tb.append(h('button', { class: 'btn', type: 'button', onclick: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Editor.text()], { type: 'text/markdown;charset=utf-8' })); a.download = Util.basename(mod.path); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } }, '下載 .md'));
      tb.append(h('button', { class: 'btn quiet', type: 'button', onclick: () => Editor.cancel() }, '關閉'));
    }
    const banner = h('div', { id: 'editBanner', class: 'banner warn', hidden: true });
    const mode = writable ? Editor.mode : 'source';
    const wrap = h('div', { class: 'editor ' + mode });
    if (writable) wrap.append(this.buildEditorBar(mod));
    const crumbs = writable ? this.buildCrumbs(mod) : null;
    this.page.append(tb, banner, ...(crumbs ? [crumbs] : []), wrap);
    if (mode === 'wysiwyg') this.renderWysiwyg(text, mod, wrap);
    else if (mode === 'split') this.renderSplit(text, mod, wrap);
    else this.renderSource(text, mod, writable, wrap);
    Editor.showState();
    document.title = (writable ? '編輯 ' : '') + `${mod.title} · ${CONFIG.appName}`;
  },
  /* 編輯列（R28）：position: sticky 釘在捲動區頂端，捲到哪都看得到——模式切換｜格式鈕（原始碼模式藏起來）｜狀態｜儲存｜完成 */
  buildEditorBar(mod) {
    const basePath = Util.dirname(mod.path);
    const modes = [['wysiwyg', '直觀編輯', '直接在畫面上打字、選字後按格式鈕；展開的子模組也能改'], ['source', '原始碼', 'Markdown 原始碼，下方有預覽（只有這一篇）'], ['split', '並排', '左邊直觀編輯、右邊原始碼，兩邊即時同步（R29）']];
    const seg = h('div', { class: 'seg mode-seg', role: 'group', 'aria-label': '編輯模式' },
      modes.map(([m, label, title]) => h('button', { type: 'button', class: Editor.mode === m ? 'on' : '', dataset: { mode: m }, title, onclick: () => Editor.switchMode(m) }, label)));
    const extractBtn = App.canEdit() ? h('button', { class: 'btn quiet ex-btn', type: 'button', title: '把選取的內容搬進一個新模組（放在這個模組底下），原位置換成連結；直觀編輯以整個段落為單位（R47）', onclick: () => Editor.extractSelection() }, '抽成模組') : null;
    const bar = h('div', { class: 'wy-tools ed-bar' + (Editor.mode === 'source' ? ' no-fmt' : '') },
      seg, extractBtn, h('span', { class: 'wy-sep' }), this.buildWysiTools(mod, basePath), h('span', { class: 'spacer' }), h('span', { class: 'save-state' }),
      h('button', { class: 'btn primary', type: 'button', title: Editor.autosaveOn() ? '立刻存檔（停止打字後也會自動存；⌘/Ctrl+S）' : '存檔，留在編輯器繼續改（⌘/Ctrl+S）', onclick: () => Editor.save() }, '儲存'),
      h('button', { class: 'btn', type: 'button', title: '存檔並回到閱讀（上鎖）', onclick: () => Editor.save({ close: true }) }, '完成'));
    bar.addEventListener('mousedown', e => { if (e.target.tagName !== 'SELECT') e.preventDefault(); });   // 不搶焦點，直觀編輯的選取範圍才會留著
    return bar;
  },
  /* ----- 原始碼模式：文字框＋即時預覽 ----- */
  renderSource(text, mod, writable, wrap) {
    const ta = this.makeTextarea(text, mod, () => { if (Editor.ta !== ta) return; Editor.dirty = ta.value !== mod.raw; this.renderPreview(); });   // 180 ms 後才跑：切了模式或重開編輯器，舊文字框的回呼不能再改 dirty（R96）
    const hint = h('div', { class: 'hint' },
      writable ? h('span', {}, h('span', { class: 'kbd' }, '⌘/Ctrl + S'), ' 儲存') : h('span', {}, '這個來源無法直接寫回檔案；可以複製或下載後自己存檔。'),
      h('span', {}, '連結寫法：', h('code', {}, '[[模組名]]'), '、', h('code', {}, '[[模組名|摘要]]'), '、', h('code', {}, '[[資料夾/模組名|全文]]')),
      this.canSaveImages() ? h('span', {}, '圖片直接貼上或拖進來，會存到 ', h('code', {}, Util.join(Util.dirname(mod.path), CONFIG.imageFolder) + '/')) : null);
    Editor.preview = h('div');
    wrap.append(ta, hint, h('div', { class: 'preview-lbl' }, '預覽'), Editor.preview);
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.max(280, Math.min(ta.scrollHeight + 4, window.innerHeight * 0.72)) + 'px'; };
    ta.addEventListener('input', grow);
    this.renderPreview(); grow();
    if (writable) ta.focus();
  },
  /* 原始碼文字框（原始碼模式與並排模式共用）：Tab 縮排、貼圖、拖圖 */
  makeTextarea(text, mod, onInput) {
    const ta = h('textarea', { spellcheck: 'false', 'aria-label': '模組原始內容' }); ta.value = text;
    Editor.ta = ta;
    ta.addEventListener('input', Util.debounce(onInput, 180));
    ta.addEventListener('input', () => { Editor.saveDrafts(); Editor.scheduleAutosave(); this.textareaAutocomplete(ta, mod); });
    ta.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== ta) Autocomplete.close(); }, 120));
    ta.addEventListener('keydown', e => {
      if (Util.ime(e) || Autocomplete.key(e)) return;
      if (SrcKeys.key(ta, e)) e.preventDefault();   // Tab＝兩格空白（R110）；Enter 照原生換行（R109）
    });
    ta.addEventListener('paste', e => { const files = e.clipboardData && e.clipboardData.files; if (files && files.length && [...files].some(f => f.type.startsWith('image/'))) { e.preventDefault(); this.handleEditorFiles(files, ta, mod); } });
    ta.addEventListener('drop', e => { const files = e.dataTransfer && e.dataTransfer.files; if (files && files.length) { e.preventDefault(); e.stopPropagation(); document.body.classList.remove('dragging'); this.handleEditorFiles(files, ta, mod); } });
    return ta;
  },
  /* 連結自動完成（R35）——文字框：游標前是 [[… 就列出模組，選了補成 [[目標]]；打的是新名字就多一列「＋ 建立新模組」（R123） */
  textareaAutocomplete(ta, mod) {
    const q = Autocomplete.query(ta.value.slice(0, ta.selectionStart));
    if (q == null) { Autocomplete.close(); return; }
    const basePath = Util.dirname(mod.path);
    Autocomplete.open(Autocomplete.caretRect(ta), q, mod.id, async m => {
      const end = ta.selectionStart, start = end - q.length;
      let tail = ']]';
      if (m.create) {   // R123：先建檔再補連結；新模組是空的，預設全文
        try { m = await this.saveNewModule(m.id); } catch (e) { return this.toast('建立失敗：' + (e.message || e), true); }
        this.toast('已建立 ' + m.path); tail = '|全文]]';
      }
      ta.setRangeText(Store.linkTarget(m.id, basePath) + tail, start, end, 'end');
      ta.focus(); ta.dispatchEvent(new Event('input'));
    }, { owner: mod, basePath });
  },
  /* 直觀編輯：游標所在文字節點的前面是 [[… 就列出模組，選了換成活的卡片／膠囊（該行沒別的字 → 卡片，否則膠囊） */
  fieldAutocomplete(f, mod) {
    const sel = window.getSelection(); const n = sel && sel.rangeCount ? sel.anchorNode : null;
    if (!n || n.nodeType !== 3 || !f.contains(n)) { Autocomplete.close(); return; }
    const q = Autocomplete.query(n.nodeValue.slice(0, sel.anchorOffset));
    if (q == null) { Autocomplete.close(); return; }
    let rect = sel.getRangeAt(0).getBoundingClientRect(); if (!rect.width && !rect.height) rect = n.parentElement.getBoundingClientRect();
    const basePath = Util.dirname(mod.path), off = sel.anchorOffset, owner = f._owner || mod;
    Autocomplete.open(rect, q, mod.id, async m => {
      f.focus();
      const r = document.createRange(); r.setStart(n, off - q.length - 2); r.setEnd(n, off); r.deleteContents();
      const s2 = window.getSelection(); s2.removeAllRanges(); s2.addRange(r);
      let created = null;
      if (m.create) {   // R123：先建檔（游標位置先記下來），失敗就把打到一半的 [[ 字還回去
        const saved = this.saveRange(f);
        try { created = await this.saveNewModule(m.id); } catch (e) { this.restoreRange(f, saved); Wysi.insertNode(document.createTextNode('[[' + q)); return this.toast('建立失敗：' + (e.message || e), true); }
        this.restoreRange(f, saved); m = created;
      }
      const target = Store.linkTarget(m.id, basePath), blk = Wysi.currentBlock(f);
      let node = null;
      if (blk && !blk.textContent.trim() && !blk.querySelector('img, .wy-atom, .wy-live')) { node = this.linkNode(f, `[[${target}|${created ? '全文' : '摘要'}]]`, true); Wysi.insertBlockNode(f, node); }
      else { Wysi.insertNode(this.linkNode(f, `[[${target}]]`, false)); Wysi.insertNode(document.createTextNode(' ')); }
      Wysi.tidy(f); Editor.touch('op', f);
      if (created) { this.toast('已建立 ' + created.path); const body = node && node.querySelector(':scope > .card-body.wy-field'); if (body) Wysi.placeCaretAtEnd(body); }   // 游標進新模組的內文，接著打字
    }, { owner, basePath });
  },
  renderPreview() {
    if (!Editor.open || !Editor.preview || !Editor.ta) return;
    const m = Parse.module(Editor.ta.value, Editor.mod.path); m.mtime = Editor.mod.mtime;
    Editor.preview.innerHTML = ''; Editor.preview.append(...this.buildRoot(m, { preview: true }));
  },
  /* ----- 直觀編輯模式（R25、R100）：頁面本身——標題、摘要、內文直接打字，展開的卡片也能改 ----- */
  renderWysiwyg(text, mod, wrap) {
    const basePath = Util.dirname(mod.path);
    wrap.append(this.buildWysiDoc(text, mod),
      h('div', { class: 'hint' }, h('span', {}, h('span', { class: 'kbd' }, '⌘/Ctrl + S'), Editor.autosaveOn() ? ' 立刻儲存（停止打字後也會自動存）' : ' 儲存'), h('span', {}, '展開的卡片可以直接改；點卡頭選取卡片後 Tab／Shift+Tab 把它搬進上一張卡片／搬出來。行首打 - 、1. 、# 、> 變清單、標題、引言；**粗體** 打完就轉；貼上 Markdown 直接解析；⌘Z 復原。'), this.canSaveImages() ? h('span', {}, '貼上或拖入圖片會存到模組旁邊的 ', h('code', {}, CONFIG.imageFolder + '/')) : null));
  },
  /* ----- 並排模式（R29）：左邊直觀編輯、右邊原始碼；哪邊在打字就以哪邊為準，停下來 0.3 秒後同步到另一邊 ----- */
  renderSplit(text, mod, wrap) {
    const basePath = Util.dirname(mod.path);
    const left = h('div', { class: 'ed-pane ed-left' }), right = h('div', { class: 'ed-pane ed-right' });
    const split = h('div', { class: 'ed-split' }, left, right);
    const ta = this.makeTextarea(text, mod, () => {});
    right.append(ta);
    left.append(this.buildWysiDoc(text, mod));
    wrap.append(split, h('div', { class: 'hint' }, h('span', {}, h('span', { class: 'kbd' }, '⌘/Ctrl + S'), ' 儲存'), h('span', {}, '兩邊都能改：右邊打字，左邊跟著變；左邊改了，右邊的原始碼也會更新。'), this.canSaveImages() ? h('span', {}, '貼上或拖入圖片會存到 ', h('code', {}, Util.join(basePath, CONFIG.imageFolder) + '/')) : null));
    // 原始碼 → 直觀：整份重畫（打字的那邊是原始碼，直觀那邊沒有游標要保留）
    let pendingWysi = false;
    const redrawWysi = async () => {
      pendingWysi = false;
      if (!Editor.open || Editor.mode !== 'split' || Editor.side !== 'source') return;
      if (Editor.nestedDirty()) { await Editor.save({ auto: true, nested: true }); if (Editor.nestedDirty() || Editor.side !== 'source') return; }   // 子模組的修改只活在畫面上：重畫前先存
      const st = left.scrollTop; left.innerHTML = ''; left.append(this.buildWysiDoc(ta.value, mod)); left.scrollTop = st;
    };
    const toWysi = Util.debounce(redrawWysi, 300);
    ta.addEventListener('input', () => { Editor.side = 'source'; Editor.dirty = ta.value !== mod.raw; pendingWysi = true; toWysi(); });
    // 直觀 → 原始碼：序列化後換掉文字框內容（保留捲動位置）
    const pushSource = () => {
      if (!Editor.open || Editor.mode !== 'split' || Editor.side !== 'wysi' || !Editor.fields) return;
      const st = ta.scrollTop; ta.value = Editor.compose(); ta.scrollTop = st;
    };
    Editor._toSource = Util.debounce(pushSource, 300);   // 直觀那邊的改動由 wireField → Editor.touch 通知
    // 在 0.3 秒內就換邊：先把還沒同步的那邊推過去，才不會被另一邊蓋掉
    ta.addEventListener('focus', () => { if (Editor.side === 'wysi') pushSource(); });
    left.addEventListener('mousedown', () => { if (pendingWysi) redrawWysi(); });
    // 捲動大致同步（按比例；同步引起的捲動不再回傳）
    let lock = false;
    const follow = (from, to) => { if (lock) return; lock = true; const r = from.scrollTop / Math.max(1, from.scrollHeight - from.clientHeight); to.scrollTop = r * (to.scrollHeight - to.clientHeight); setTimeout(() => { lock = false; }, 60); };
    ta.addEventListener('scroll', () => follow(ta, left));
    left.addEventListener('scroll', () => follow(left, ta));
    // 高度：佔滿視窗剩下的空間，兩邊各自捲動；視窗改變大小時重算
    const fit = () => { if (!split.isConnected) { window.removeEventListener('resize', fit); return; } const top = split.getBoundingClientRect().top; split.style.height = Math.max(320, window.innerHeight - top - 16) + 'px'; };
    window.addEventListener('resize', fit); requestAnimationFrame(fit);
    ta.focus();
  },
  /* 直觀編輯的文件本體（直觀模式與並排模式共用）＝可編輯的文章（buildArticle）：標題輸入框＋摘要、內文兩個可編輯區，裡面的卡片是活的（R100） */
  buildWysiDoc(text, mod) {
    const m = Parse.module(text, mod.path); m.mtime = mod.mtime;
    History.reset();
    const doc = Editor.claim(mod, null) || Editor.rootDoc;
    const root = this.buildArticle(m, { editable: true, doc });
    Editor.fields = doc.fields; Editor.activeField = doc.fields.body;
    History.record('init');
    return root;
  },
  /* 一個直觀編輯區的所有監聽（根模組與卡片的摘要／內文共用；test14 也直接拿來接在測試用的欄位上）。
     事件會從巢狀卡片的區域與卡頭冒泡上來：只處理「最近的區域／卡片就是自己」的事件 */
  wireField(f, mod, basePath) {
    const dirty = () => Editor.touch('op', f);
    const own = e => { const t = e.target; const el = t && (t.nodeType === 1 ? t : t.parentElement); return !el || !el.closest || el.closest('.wy-field, .wy-live') === f; };
    History.track(f);
    {
      f.addEventListener('focusin', e => { if (own(e)) Editor.activeField = f; });
      f.addEventListener('compositionstart', () => { Editor.composing = true; });
      f.addEventListener('compositionend', () => {
        Editor.composing = false;
        setTimeout(() => {   // Safari 選字確認後字會掉出 <li>（R111）；輸入法打的空白（全形、或走選字）也要觸發「1. 」變清單
          if (Editor.composing) return;
          const healed = Wysi.healLists(f), formatted = Wysi.autoformat(f);
          if (healed || formatted) { if (f._ctx) Cards.numberListCards(f); Editor.touch('op', f); }
        });
      });
      f.addEventListener('input', e => {
        if (!own(e)) return;
        if (f.querySelector(':is(p, h1, h2, h3, h4, h5, h6) > :is(ul, ol), div:not(.wy-field) > :is(ul, ol)')) Wysi.unwrapLists(f);   // 瀏覽器把新清單塞進段落裡（R96）
        if (!Editor.composing && !e.isComposing) Wysi.healLists(f);   // 字掉出 <li>（R111）：選字中不動 DOM
        Editor.touch(/^(insert(Composition)?Text|delete(Content|Word)(Backward|Forward))$/.test(e.inputType || '') ? 'type' : 'op', f);
        if (e.inputType === 'insertText' && e.data && /[*`~]/.test(e.data)) Wysi.inlineAutoformat(f);   // **粗體** 打完就轉（R96）
        if (/^insert(Text|FromComposition|ReplacementText)$/.test(e.inputType || '') && /\s$/.test(e.data || '') && !Editor.composing && !e.isComposing) Wysi.autoformat(f);   // 空白（含全形、不換行空白）
        if (f._ctx) Cards.numberListCards(f);   // 頁面上的清單記號自己畫（D28）：新打的項目也要有
        this.fieldAutocomplete(f, mod);
      });
      f.addEventListener('change', e => { if (own(e)) dirty(); });   // 核取方塊
      f.addEventListener('blur', () => setTimeout(() => { if (!f.contains(document.activeElement)) Autocomplete.close(); }, 120));
      f.addEventListener('keydown', e => {
        if (!own(e) || Util.ime(e)) return;   // 輸入法按 Enter 確認選字：不產生下一項、不跳出清單
        if (Autocomplete.key(e)) return;
        if (History.key(e)) return;   // ⌘Z 復原、⌘⇧Z／Ctrl+Y 取消復原（R97）
        const renum = () => { if (f._ctx) Cards.numberListCards(f); dirty(); };   // 自己改 DOM 的路徑沒有 input 事件，記號要在這裡重畫（B2）
        if (e.key === 'Backspace' && !e.metaKey && !e.ctrlKey && !e.altKey) {   // 項目開頭按 Backspace＝退一層／變回段落（R96）
          const li = Wysi.inList(f);
          if (li && Wysi.caretAtStart(li)) { e.preventDefault(); Wysi.outdentItem(f, li); renum(); return; }
        }
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) { e.preventDefault(); if (Wysi.ctrlEnter(f)) renum(); return; }   // 照 Notion（R98）
        if (e.key === 'Enter' && !e.shiftKey) {   // 表格格子裡按 Enter＝<br> 換行（R83：Markdown 表格一列一行，真換行會變成新的一列）
          const sel = window.getSelection();
          const n = sel && sel.anchorNode;
          const cell = n && (n.nodeType === 1 ? n : n.parentElement) && (n.nodeType === 1 ? n : n.parentElement).closest('td, th');
          if (cell && f.contains(cell)) { e.preventDefault(); document.execCommand('insertLineBreak'); dirty(); return; }
          const li = Wysi.inList(f);   // 清單項目：一律自己產生下一項（R99）
          if (li && sel.isCollapsed) { e.preventDefault(); if (Wysi.enterInList(f, li)) renum(); return; }
        }
        if (e.key === 'Tab') { e.preventDefault(); if (Wysi.inList(f) && (e.shiftKey ? Wysi.outdentItems(f) : Wysi.indentItems(f))) dirty(); }   // R126：自己搬項目，選多項也一起動
      });
      f.addEventListener('paste', e => {
        if (!own(e)) return;
        const cd = e.clipboardData; if (!cd) return;
        const files = cd.files;
        if (files && files.length && [...files].some(x => x.type.startsWith('image/'))) { e.preventDefault(); this.handleWysiFiles(files, f, mod); return; }
        const t = cd.getData('text/plain'); if (t != null) { e.preventDefault(); Wysi.pasteText(f, t, basePath); dirty(); }   // 當 Markdown 解析（R96）
      });
      f.addEventListener('drop', e => { if (!own(e)) return; const files = e.dataTransfer && e.dataTransfer.files; if (files && files.length) { e.preventDefault(); e.stopPropagation(); document.body.classList.remove('dragging'); this.handleWysiFiles(files, f, mod); } });
      f.addEventListener('click', e => {
        if (!own(e)) return;
        const atom = e.target.closest('.wy-atom'); if (!atom || !f.contains(atom)) return;
        e.preventDefault();
        if (atom.classList.contains('wy-math')) this.editMathAtom(atom, f); else if (atom.classList.contains('wy-diagram')) this.toast('互動圖的內容在原始碼模式裡改'); else this.openLinkPanel(f, basePath, atom);
      });
    }
  },
  /* 格式鈕：都靠 execCommand 與幾個小幫手（放在編輯列裡；原始碼模式用 CSS 藏起來） */
  buildWysiTools(mod, basePath) {
    const field = () => { const f = Editor.activeField || Editor.fields.body; if (!f.contains(document.activeElement) && document.activeElement !== f) f.focus(); return f; };
    const mark = () => Editor.touch();
    const btn = (label, title, fn, cls = '') => h('button', { class: 'wy-btn ' + cls, type: 'button', title, 'aria-label': title, onmousedown: e => e.preventDefault(), onclick: () => { fn(field()); mark(); } }, label);
    const sep = () => h('span', { class: 'wy-sep' });
    const headingSel = h('select', { class: 'sel wy-heading', title: '段落格式', 'aria-label': '段落格式', onmousedown: e => e.stopPropagation(), onchange: e => { const f = field(); Wysi.exec('formatBlock', e.target.value); e.target.value = 'p'; mark(); } },
      h('option', { value: 'p' }, '一般文字'), h('option', { value: 'h2' }, '大標題'), h('option', { value: 'h3' }, '中標題'), h('option', { value: 'h4' }, '小標題'));
    const imgInput = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: e => { if (e.target.files.length) this.handleWysiFiles(e.target.files, field(), mod); e.target.value = ''; } });
    const hbtn = (label, title, fn) => h('button', { class: 'wy-btn', type: 'button', title, 'aria-label': title, onmousedown: e => e.preventDefault(), onclick: fn }, label);   // 復原鈕不走 btn：按了不能再記一份快照
    const tools = h('span', { class: 'wy-fmt' },
      hbtn('↶', '復原（⌘Z）', () => History.undo()), hbtn('↷', '取消復原（⌘⇧Z）', () => History.redo()), sep(),
      btn('B', '粗體（⌘B）', () => Wysi.exec('bold'), 'b'),
      btn('I', '斜體（⌘I）', () => Wysi.exec('italic'), 'i'),
      btn('U', '底線（⌘U）', () => Wysi.exec('underline'), 'u'),
      btn('S', '刪除線', () => Wysi.exec('strikeThrough'), 's'),
      btn('螢光', '螢光標記', f => Wysi.toggleTag(f, 'mark')),
      sep(), headingSel, sep(),
      btn('• 項目符號', '項目符號清單', f => Wysi.setListType(f, 'UL')),
      btn('1. 項目編號', '編號清單', f => Wysi.setListType(f, 'OL')),
      btn('重新編號', '編號清單從 1 重新數', f => { if (!Wysi.renumberList(f)) this.toast('游標要在編號清單裡', true); }),
      btn('☑ 核取', '核取清單', f => { let li = Wysi.inList(f); if (!li) { Wysi.exec('insertUnorderedList'); li = Wysi.inList(f); } if (!li) return; const cb = li.querySelector(':scope > input[type="checkbox"]'); if (cb) { cb.remove(); } else li.prepend(h('input', { type: 'checkbox', contenteditable: 'false' }), ' '); }),
      btn('❝ 引言', '引言', f => { const b = Wysi.currentBlock(f); Wysi.exec('formatBlock', b && b.closest('blockquote') ? 'p' : 'blockquote'); }),
      btn('‹›', '程式碼：選字變行內程式碼，沒選字變程式碼區塊', f => { const sel = window.getSelection(); if (sel && !sel.isCollapsed) Wysi.toggleTag(f, 'code'); else { const b = Wysi.currentBlock(f); Wysi.exec('formatBlock', b && b.tagName === 'PRE' ? 'p' : 'pre'); } }),
      sep(),
      btn('連結', '插入連結', f => { const sel = window.getSelection(); const has = sel && !sel.isCollapsed; const url = prompt('連結網址：', 'https://'); if (!url) return; if (has) Wysi.exec('createLink', url); else Wysi.insertHtml(`<a href="${Util.esc(url)}">${Util.esc(url)}</a>&nbsp;`); }),
      btn('圖片', '插入圖片（也可以直接貼上或拖進來）', () => { if (!this.canSaveImages()) { this.toast('這個來源無法儲存圖片', true); return; } imgInput.click(); }),
      btn('模組', '插入另一個模組（卡片或膠囊）', f => this.openLinkPanel(f, basePath, null)),
      btn('∑ 數學', '插入數學式（TeX）', f => this.editMathAtom(null, f)),
      btn('表格', '插入表格', f => Wysi.insertBlockNode(f, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, '欄一'), h('th', {}, '欄二'))), h('tbody', {}, h('tr', {}, h('td', {}, h('br')), h('td', {}, h('br'))))))),
      btn('—', '分隔線', f => Wysi.insertBlockNode(f, h('hr'))),
      imgInput);
    return tools;
  },
  async handleWysiFiles(files, field, mod) {
    const imgs = [...files].filter(f => f.type.startsWith('image/') || CONFIG.imageExts.includes(Util.ext(f.name || '')));
    if (!imgs.length) return false;
    if (!this.canSaveImages()) { this.toast('這個來源無法儲存圖片', true); return true; }
    const owner = field._owner || mod;   // 在哪個模組的區域裡貼圖，就存到那個模組旁邊（R100）
    field.focus();
    for (const f of imgs) {
      try {
        const rel = await this.saveImage(f, owner);
        const url = await Store.assetUrl(rel, Util.dirname(owner.path));
        const img = h('img', { src: url || rel, alt: '', dataset: { md: rel } });
        const blk = Wysi.currentBlock(field);
        if (blk && blk.parentNode === field && !blk.textContent.trim()) Wysi.insertNode(img); else Wysi.insertBlockNode(field, h('p', {}, img));
        Editor.touch('op', field); this.toast('已儲存圖片 ' + rel);
      } catch (e) { this.toast('圖片儲存失敗：' + (e.message || e), true); }
    }
    return true;
  },
  /* 數學式：用一個小面板輸入 TeX；atom 為 null 表示新增 */
  editMathAtom(atom, field) {
    const cur = atom ? atom.dataset.md : '';
    const isBlock = atom ? atom.tagName === 'DIV' : false;
    const tex = cur.replace(/^\$\$\n?|\n?\$\$$/g, '').replace(/^\$|\$$/g, '');
    const ta = h('textarea', { class: 'wy-tex', rows: '3', placeholder: '例如 \\frac{a}{b}、x^2、\\sum_{i=1}^n', spellcheck: 'false' }); ta.value = tex;
    const blockCb = h('input', { type: 'checkbox' }); blockCb.checked = isBlock;
    const preview = h('div', { class: 'wy-tex-preview md' });
    const upd = () => { preview.innerHTML = ta.value.trim() ? MD.render(blockCb.checked ? `$$\n${ta.value.trim()}\n$$` : `$${ta.value.trim()}$`) : ''; };
    ta.addEventListener('input', upd); blockCb.addEventListener('change', upd); upd();
    const savedRange = this.saveRange(field);
    this.showPanel('數學式', [ta, h('label', { class: 'wy-check' }, blockCb, ' 獨立一行（置中顯示）'), preview], [
      { label: atom ? '更新' : '插入', primary: true, fn: () => {
        const t = ta.value.trim(); if (!t) return;
        const node = Wysi.mathAtom(t, blockCb.checked); if (!node) return;
        if (atom) atom.replaceWith(node); else { this.restoreRange(field, savedRange); if (blockCb.checked) Wysi.insertBlockNode(field, node); else { Wysi.insertNode(node); Wysi.insertNode(document.createTextNode(' ')); } }
        Wysi.tidy(field); Editor.touch('op', field); this.closePanel();
      } },
      atom ? { label: '刪除', fn: () => { atom.remove(); Wysi.tidy(field); Editor.touch('op', field); this.closePanel(); } } : null,
      { label: '取消', fn: () => this.closePanel() }]);
    ta.focus();
  },
  /* 模組連結：搜尋模組、選模式、卡片或膠囊；atom 不為 null 時是修改既有的（舊式原子或活的卡片／膠囊） */
  openLinkPanel(field, basePath, atom) {
    if (field && field._ctx) basePath = field._ctx.basePath;   // 在哪個模組的區域裡插，連結就相對於那個模組的資料夾
    const owner = (field && field._owner) || Editor.mod, selfId = (owner || {}).id;
    let ref = { target: '', mode: 2, label: null }, block = true;
    if (atom) { const m = /^(!?)\[\[([^\[\]\n`]+?)\]\]$/.exec(atom.dataset.md || ''); if (m) ref = Refs.parse(m[2], !!m[1]); block = atom.tagName === 'DIV' || atom.tagName === 'SECTION'; }
    const q = h('input', { class: 'wy-q', type: 'search', placeholder: '搜尋模組，或打新名字建立子模組…', autocomplete: 'off' }); q.value = ref.target;
    const list = h('div', { class: 'wy-results' });
    const modeSel = h('select', { class: 'sel' }, h('option', { value: '1' }, '只顯示標題'), h('option', { value: '2' }, '標題＋摘要'), h('option', { value: '3' }, '標題＋摘要＋內文')); modeSel.value = String(ref.mode || 1);
    const formSel = h('select', { class: 'sel' }, h('option', { value: 'card' }, '卡片（獨立一行）'), h('option', { value: 'chip' }, '膠囊（句子中間）')); formSel.value = block ? 'card' : 'chip';
    const styleSel = h('select', { class: 'sel', title: '外觀' }, h('option', { value: 'card' }, '外觀：卡片'), h('option', { value: 'flat' }, '外觀：膠囊（和清單項目平行）'), h('option', { value: 'group' }, '外觀：群組縮排（無框、內容縮排）')); styleSel.value = (ref.style === 'flat' || ref.style === 'group') ? ref.style : 'card';
    const label = h('input', { class: 'wy-q', type: 'text', placeholder: '顯示文字（留白＝模組標題）' }); label.value = ref.label || '';
    let picked = ref.target, modeTouched = false, busy = false;
    const mode0 = modeSel.value;
    modeSel.addEventListener('change', () => { modeTouched = true; });
    /* 打的字是已有的模組（點清單、或剛好是它的路徑／這一層的子模組）→ 連過去；否則＝新名字，建在目前模組底下（R107）。
       含 / 的名字照打的路徑從根目錄放 */
    const target = () => (picked || q.value).trim();
    const existing = t => this.existingModule(t, basePath, owner), newId = t => this.newModuleId(t, owner), badId = id => this.badModuleId(id);
    const okLabel = isNew => (isNew ? '建立並' : '') + (atom ? '更新' : '插入');
    const renderList = () => {
      const s = q.value.trim().toLowerCase(); list.innerHTML = '';
      const t = target(), isNew = !!t && !existing(t) && App.canEdit();
      if (isNew) {
        const id = newId(t), bad = badId(id);
        list.append(h('button', { type: 'button', class: 'wy-result wy-new', disabled: bad, onclick: () => submit() }, h('span', { class: 'wy-rt' }, bad ? '名稱不能空白、不能含 | [ ] #' : '＋ 建立新模組「' + Util.basename(id) + '」'), h('span', { class: 'wy-rp' }, id + '.md')));
      } else if (!t && !atom && App.canEdit()) {   // R123：面板一打開就看得到「能建新的」，不必靠灰字提示
        list.append(h('div', { class: 'wy-result wy-new wy-hint' }, h('span', { class: 'wy-rt' }, '＋ 建立新模組：在上面打一個新名字'), h('span', { class: 'wy-rp' }, newId('新名字') + '.md')));
      }
      const mods = Store.list().filter(m => m.id !== selfId && (!s || (m.title + ' ' + m.path).toLowerCase().includes(s))).slice(0, 40);
      if (!mods.length && !isNew) { list.append(h('div', { class: 'note', style: 'padding:6px 8px' }, s ? '沒有符合的模組；按「' + okLabel(false) + '」會連到這個名稱（檔案還不存在時顯示為壞連結）' : '沒有模組')); }
      for (const m of mods) list.append(h('button', { type: 'button', class: 'wy-result' + (m.id === picked ? ' on' : ''), onclick: () => { picked = m.id; q.value = m.id; renderList(); } }, h('span', { class: 'wy-rt', html: Util.titleHtml(m.title) }), h('span', { class: 'wy-rp' }, m.path)));
      if (!modeTouched) modeSel.value = isNew ? '3' : mode0;   // 新模組還是空的：預設全文，插進來就能直接寫內文
      const ok = this._panel && this._panel.querySelector('.btn.primary'); if (ok) ok.textContent = okLabel(isNew);
    };
    q.addEventListener('input', () => { picked = q.value.trim(); renderList(); });
    renderList();
    const savedRange = this.saveRange(field);
    const build = () => {
      const target = (picked || q.value).trim(); if (!target) return null;
      // 連到同資料夾或子資料夾的模組時，寫成相對於目前模組資料夾的路徑，搬家也不會壞
      let t = target; if (basePath && target.startsWith(basePath + '/')) t = target.slice(basePath.length + 1);
      const mode = ['', '標題', '摘要', '全文'][+modeSel.value] || '標題';
      const parts = [t]; if (mode !== '標題') parts.push(mode); if (styleSel.value === 'flat') parts.push('膠囊'); else if (styleSel.value === 'group') parts.push('群組縮排'); if (label.value.trim()) parts.push(label.value.trim());
      return `[[${parts.join('|')}]]`;
    };
    const dropAtom = () => { if (atom._card) atom._card.remove(); atom.remove(); };   // 膠囊就地展開的卡片一起拿掉
    const submit = async () => {
      const t = target(); if (!t || busy) return;
      let created = null;
      if (!existing(t) && App.canEdit()) {   // 新名字：先存出模組檔（不跳頁），再插連結
        const id = newId(t); if (badId(id)) return this.toast('名稱不能空白、不能含 | [ ] #', true);
        busy = true;
        try { created = await this.saveNewModule(id); } catch (e) { busy = false; return this.toast('建立失敗：' + (e.message || e), true); }
        picked = created.id;
      }
      const raw = build(); if (!raw) return;
      const node = this.linkNode(field, raw, formSel.value === 'card');
      if (atom) { if (atom._card) atom._card.remove(); atom.replaceWith(node); } else { this.restoreRange(field, savedRange); if (formSel.value === 'card') Wysi.insertBlockNode(field, node); else { Wysi.insertNode(node); Wysi.insertNode(document.createTextNode(' ')); } }
      Wysi.tidy(field); Editor.touch('op', field); this.closePanel();
      if (created) {
        this.toast('已建立 ' + created.path);
        const body = node.querySelector && node.querySelector(':scope > .card-body.wy-field'); if (body) Wysi.placeCaretAtEnd(body);   // 游標放進新模組的內文，接著打字
      }
    };
    this.showPanel(atom ? '修改模組連結' : '插入或建立模組', [q, list, h('div', { class: 'wy-row' }, modeSel, formSel, styleSel), label], [
      { label: okLabel(false), primary: true, fn: () => submit() },
      atom ? { label: '拿掉連結', fn: () => { dropAtom(); Wysi.tidy(field); Editor.touch('op', field); this.closePanel(); } } : null,
      { label: '取消', fn: () => this.closePanel() }]);
    q.focus(); q.select();
  },
  /* 一段 [[…]] 在可編輯區裡的節點（R100）：區域有頁面脈絡（_ctx）就是活的卡片／膠囊／找不到的模組，否則是舊式原子（test14 那種獨立欄位） */
  linkNode(field, raw, block) {
    raw = String(raw || '').trim();
    const ctx = field && field._ctx;
    if (!ctx) return Wysi.atomFromRaw(raw, block, (field && field._basePath) || '');
    const m = /^(!?)\[\[([^\[\]\n`]+?)\]\]$/.exec(raw);
    const ref = m ? Refs.parse(m[2], !!m[1]) : { target: raw, mode: 1, style: 'card', label: null, opts: [] };
    ref.raw = raw; ref.index = null;
    const mod = Store.resolve(ref.target, ctx.basePath);
    field._occ = (field._occ || 0) + 1;
    if (!mod) return Cards.missing(ref, ctx, block);
    return block ? Cards.card(mod, ref, ctx, 'n' + field._occ) : Cards.chip(ref, mod, ctx, 'n' + field._occ);
  },
  /* 卡片的 ✎、膠囊的 ✎（可編輯頁面）：改這段連結 */
  editLink(atom) { const field = atom.closest('.wy-field'); if (field) this.openLinkPanel(field, field._basePath || '', atom); },
  /* 選取的卡片按 Tab／Shift+Tab（R101、D54）：堆疊子模組取代縮排——
     Tab＝這個模組搬進上一張卡片的資料夾，連結也從這裡移到那張卡片的內文末尾；Shift+Tab＝搬出到上層卡片所在的資料夾、接在上層卡片後面。
     用檔案做（Refactor.renameTree＋LinkWriter），做之前先把沒存的修改寫回，做完整頁重畫 */
  async nestCard(el, inward) {
    if (!Editor.open || !this.canEdit() || el.dataset.inline) return;
    const mod = Store.modules.get(el.dataset.id), field = el.closest('.wy-field');
    if (!mod || !field || !el._parent) return;
    if (Editor.dirty) { await Editor.save({ auto: true }); if (Editor.dirty) { this.toast('先儲存失敗的修改，才能搬移', true); return; } }
    const owner = Store.modules.get(el._parent); if (!owner) return;
    const tops = f => [...f.querySelectorAll('.wy-live[data-md]:not(.wy-skip)')].filter(x => x.parentElement.closest('.wy-field') === f);
    try {
      if (inward) {
        const cards = tops(field).filter(x => x.classList.contains('card')), prev = cards[cards.indexOf(el) - 1];
        if (!prev) { this.toast('前面沒有卡片可以縮進去（Tab＝變成上一張卡片的子模組）', true); return; }
        const into = Store.modules.get(prev.dataset.id);
        if (!into || into === mod || into.id.startsWith(mod.id + '/')) { this.toast('不能搬進這張卡片', true); return; }
        await this.moveLink({ from: owner, fromField: field, fromEl: el, to: into, newId: into.id + '/' + Util.basename(mod.id), mod, tops, expand: into.id });
      } else {
        const hostCard = field.closest('.card.wy-live');
        if (!hostCard || hostCard.dataset.inline) { this.toast('這張卡片已經在最外層（Shift+Tab＝搬出到上一層）', true); return; }
        const hostField = hostCard.closest('.wy-field'), grand = Store.modules.get(hostCard._parent);
        if (!hostField || !grand) return;
        const dir = Util.dirname(owner.path);
        await this.moveLink({ from: owner, fromField: field, fromEl: el, to: grand, newId: (dir ? dir + '/' : '') + Util.basename(mod.id), mod, tops, after: hostCard, afterField: hostField });
      }
    } catch (e) { console.warn(e); this.toast('搬移失敗：' + (e.message || e), true); }
  },
  async moveLink(o) {
    const { from, to, mod, tops } = o;
    const fileIdx = (owner, field, el) => { const k = tops(field).indexOf(el), li = owner.linkIndex || { pre: 0, summary: 0 }; if (k < 0) throw new Error('對不到畫面上的連結'); return field._part === 'summary' ? li.pre + k : (k < li.pre ? k : li.summary + k); };
    const j = fileIdx(from, o.fromField, o.fromEl);
    const link0 = Refs.cards(from.raw)[j];
    if (!link0 || Store.resolve(link0.target, Util.dirname(from.path)) !== mod) throw new Error('對不到檔案裡的連結，請重新整理再試');
    const jA = o.after ? fileIdx(to, o.afterField, o.after) : null;
    // 1. 搬檔案（含它底下整串），連到它的連結都被改寫（含 from 裡的這一個）
    const r = await Refactor.renameTree(mod, o.newId);
    const moved = Store.modules.get(r.id), fresh = Store.modules.get(from.id);
    const link = Refs.cards(fresh.raw)[j];
    if (!link || Store.resolve(link.target, Util.dirname(fresh.path)) !== moved) throw new Error('搬檔後對不到連結');
    // 2. 從原位置拿掉
    const out1 = LinkWriter.removeLink(fresh.raw, j, link.raw);
    await this.saveText(fresh, out1);
    // 3. 放進目標：縮進去＝接在目標內文末尾；拉出來＝接在上層卡片的連結後面
    const dest = Store.modules.get(to.id);
    const nr = Refs.build({ ...link, target: Store.linkTarget(moved.id, Util.dirname(dest.path)) });
    let out2;
    if (o.after) { const la = Refs.cards(dest.raw)[jA]; if (!la) throw new Error('對不到上層卡片的連結'); out2 = LinkWriter.insertAfter(dest.raw, jA, la.raw, Refs.escape(nr, la)); }
    else { const pm = Parse.module(dest.raw, dest.path); out2 = Editor.composeText(Parse.frontmatter(dest.raw).raw, pm.title, pm.summary, (pm.body ? pm.body + '\n\n' : '') + nr); }
    await this.saveText(dest, out2);
    Store.reindex(); this.renderSidebar(); this.updateCache();
    const st = this.captureState(); this.show(this.currentId, true); this.restoreState(st);
    if (o.expand) { const c = this.page.querySelector(`.card.wy-live[data-id="${CSS.escape(o.expand)}"]`); if (c && +c.dataset.mode < 3) c._setMode(3); }
    const movedEl = this.page.querySelector(`.card.wy-live[data-id="${CSS.escape(moved.id)}"]`); if (movedEl) { movedEl.focus(); movedEl.scrollIntoView({ block: 'nearest' }); }
    this.toast(o.after ? `已把 ${moved.path} 搬出到 ${dest.path} 底下` : `已把 ${moved.path} 搬進 ${dest.path}`);
  },
  async saveText(mod, text) {
    const r = await this.source.save(mod.path, text);
    const nm = Parse.module(text, mod.path); nm.mtime = (r && r.mtime) || Date.now(); Store.upsert(nm); return nm;
  },
  saveRange(field) { const sel = window.getSelection(); if (sel && sel.rangeCount && field.contains(sel.getRangeAt(0).startContainer)) return sel.getRangeAt(0).cloneRange(); return null; },
  restoreRange(field, range) { field.focus(); const sel = window.getSelection(); sel.removeAllRanges(); if (range) sel.addRange(range); else Wysi.placeCaretAtEnd(field); },
  showPanel(title, bodyEls, actions, { top = false } = {}) {
    this.closePanel();
    const panel = h('div', { class: 'wy-panel', role: 'dialog', 'aria-label': title }, h('div', { class: 'wy-panel-title' }, title), ...bodyEls,
      h('div', { class: 'wy-row' }, actions.filter(Boolean).map(a => h('button', { type: 'button', class: 'btn' + (a.primary ? ' primary' : ''), onclick: a.fn }, a.label))));
    panel.addEventListener('keydown', e => { if (e.key === 'Escape') this.closePanel(); if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && !Util.ime(e)) { e.preventDefault(); const p = panel.querySelector('.btn.primary'); if (p) p.click(); } });
    const tb = top ? this.page.querySelector('.toolbar') : null, tools = this.page.querySelector('.wy-tools');
    if (tb) tb.after(panel); else if (tools) tools.after(panel); else this.page.append(panel);
    this._panel = panel;
  },
  closePanel() { if (this._panel) { this._panel.remove(); this._panel = null; } },
  showBanner(text, actionLabel, action, extra) {
    const b = this.$('editBanner'); if (!b) return;
    b.innerHTML = ''; b.hidden = false; b.append(h('span', {}, text));
    if (actionLabel) b.append(h('button', { class: 'btn primary', type: 'button', onclick: action }, actionLabel));
    if (extra) b.append(h('button', { class: 'btn', type: 'button', onclick: extra[1] }, extra[0]));
  },
  hideBanner() { const b = this.$('editBanner'); if (b) b.hidden = true; },
  newModule() {
    const name = prompt('新模組的名稱（可含資料夾，例如「專案/想法」）：');
    if (name) this.createModule(name);
  },
  async createModule(name) {
    if (!this.canEdit()) { this.toast('目前的來源不能建立檔案', true); return; }
    name = Util.norm(String(name || '')).trim().replace(/\.md$/i, '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
    if (!name || name.split('/').some(s => !s.trim() || s === '..' || s === '.')) { this.toast('名稱不合法', true); return; }
    const exist = Store.resolve(name);
    if (exist) { location.hash = Util.hashFor(exist.id); return; }
    try { const m = await this.saveNewModule(name); this.toast('已建立 ' + m.path); this.edit(m.id); }
    catch (e) { this.toast('建立失敗：' + (e.message || e), true); }
  },
  /* 存出一個新模組檔（樣板：標題＋空的摘要與內文）、加進索引；回傳模組，失敗丟錯。新增模組與「模組」面板（R107）共用 */
  /* 新模組的名字怎麼變成路徑（「模組」面板與 [[ 自動完成共用，R107／R123）：不含 / 的名字放在 owner 底下；含 / 的照打的路徑從根目錄放 */
  newModuleId(t, owner) { const n = Util.norm(t).replace(/\.md$/i, '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, ''); return n.includes('/') || !owner ? n : owner.id + '/' + n; },
  badModuleId(id) { return !id || /[|\[\]#]/.test(id) || id.split('/').some(seg => !seg.trim() || seg.startsWith('.')); },
  /* 打的字是不是已有的模組：完整路徑、相對於目前資料夾、或 owner 底下的子模組 */
  existingModule(t, basePath, owner) { const id = Util.pathToId(t); return (id && (Store.modules.get(id) || Store.modules.get(Util.join(basePath, id)) || (owner && Store.modules.get(owner.id + '/' + id)))) || null; },
  async saveNewModule(id) {
    const path = id + '.md', text = CONFIG.newModuleTemplate(Util.basename(id));
    const r = await this.source.save(path, text);
    const m = Parse.module(text, path); m.mtime = (r && r.mtime) || Date.now();
    Store.upsert(m); Store.reindex(); this.renderSidebar(); this.updateCache();
    return m;
  },

  /* ---------- 側欄：樹狀（R24、D22）；有搜尋字時改平面列表 ---------- */
  renderSidebar() {
    const list = this.$('list'); const q = (this.$('search').value || '').trim().toLowerCase();
    list.innerHTML = '';
    const pq = this.parseQuery(q);
    const mods = Store.list().filter(m => !q || this.matchQuery(m, pq));
    this.$('count').textContent = q ? `${mods.length} / ${Store.modules.size} 個模組` : `${Store.modules.size} 個模組`;
    const nb = Store.brokenLinks().length, lb = this.$('linksBtn');
    lb.hidden = !nb; lb.textContent = `${nb} 個壞連結`; lb.title = '有連結指向不存在的模組，按一下查看';
    if (!mods.length) { list.append(h('div', { class: 'empty-hint' }, Store.modules.size ? '沒有符合的模組' : '還沒有模組')); return; }
    const home = this.homeId();
    if (q) {   // 搜尋：平面列表，依資料夾分組
      const groups = new Map();
      for (const m of mods) { const d = Util.dirname(m.path); if (!groups.has(d)) groups.set(d, []); groups.get(d).push(m); }
      for (const [dir, arr] of [...groups.entries()].sort((a, b) => Util.collator.compare(a[0], b[0]))) {
        const g = h('div', { class: 'grp' });
        if (dir) g.append(h('div', { class: 'grp-name' }, dir));
        for (const m of arr.sort((a, b) => (b.id === home) - (a.id === home) || Util.collator.compare(a.title, b.title))) {
          const row = this.treeRow({ name: Util.basename(m.id), path: m.id, mod: m, children: new Map() }, 0, false, false);
          const snip = this.snippet(m, pq.words); if (snip) row.append(snip);   // 全文搜尋：命中片段（R39）
          g.append(row);
        }
        list.append(g);
      }
    } else {
      list.append(h('div', { class: 'tree-tools' },   // R93：樹的三顆鈕
        h('button', { class: 'tt', type: 'button', title: '展開所有資料夾', onclick: () => this.treeAll(true) }, '全部展開'),
        h('button', { class: 'tt', type: 'button', title: '收合所有資料夾', onclick: () => this.treeAll(false) }, '全部收合'),
        h('button', { class: 'tt', type: 'button', title: '收合其他，只展開目前頁面的路徑', onclick: () => this.treeFollow() }, '只留這頁')));
      this.renderTree(this.buildTree(mods), 0, list, home);
      this.renderTagSection(list);
    }
    this.markSidebar();
  },
  /* 側欄底下的「標籤」節點（R37）：展開列出所有標籤與數量，點了就篩選 */
  renderTagSection(list) {
    const tags = Store.tags(); if (!tags.length) return;
    const open = Memory.treeOpen('__tags');
    const row = h('div', { class: 'item folder tags-row' + (open ? ' open' : ''), dataset: { node: '__tags' }, style: '--d:0', 'aria-expanded': String(open) });
    const chev = h('button', { class: 'chev', type: 'button', tabindex: '-1', html: ICON.chev });
    chev.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); this.toggleNode('__tags'); });
    row.append(chev, h('span', { class: 'name' }, '標籤'), h('span', { class: 'sub' }, `${tags.length} 個`));
    row.addEventListener('click', () => this.toggleNode('__tags'));
    list.append(row);
    if (open) list.append(h('div', { class: 'kids tag-list', dataset: { node: '__tags' } }, tags.map(([t, n]) => h('a', { class: 'item tag-item', href: '#', style: '--d:1', dataset: { tag: t }, onclick: e => { e.preventDefault(); this.searchTag(t); } }, h('span', { class: 'chev none' }), h('span', { class: 'name' }, '#' + t), h('span', { class: 'cnt' }, String(n))))));
  },
  /* 把模組路徑整理成樹：X.md 與 X/ 合併成一個節點；沒有同名模組的資料夾是純資料夾節點 */
  buildTree(mods) {
    const root = { name: '', path: '', mod: null, children: new Map() };
    const dirNode = path => {
      let node = root;
      if (!path) return node;
      for (const seg of path.split('/')) {
        const p = node.path ? node.path + '/' + seg : seg;
        if (!node.children.has(seg)) node.children.set(seg, { name: seg, path: p, mod: null, children: new Map() });
        node = node.children.get(seg);
      }
      return node;
    };
    for (const m of mods) {
      const parent = dirNode(Util.dirname(m.path)), name = Util.basename(m.id);
      if (parent.children.has(name)) parent.children.get(name).mod = m;
      else parent.children.set(name, { name, path: m.id, mod: m, children: new Map() });
    }
    return root;
  },
  renderTree(node, depth, container, home) {
    const entries = [...node.children.values()].sort((a, b) => (b.mod?.id === home) - (a.mod?.id === home) || Util.collator.compare(a.mod ? a.mod.title : a.name, b.mod ? b.mod.title : b.name));
    for (const n of entries) {
      const hasKids = n.children.size > 0, open = hasKids && !!this._treeOpen?.has(n.path);
      container.append(this.treeRow(n, depth, hasKids, open));
      if (open) { const kids = h('div', { class: 'kids', dataset: { node: n.path } }); this.renderTree(n, depth + 1, kids, home); container.append(kids); }
    }
  },
  treeRow(n, depth, hasKids, open) {
    const row = h(n.mod ? 'a' : 'div', { class: 'item' + (n.mod ? '' : ' folder') + (open ? ' open' : ''), href: n.mod ? Util.hashFor(n.mod.id) : null, dataset: n.mod ? { id: n.mod.id, node: n.path } : { node: n.path }, style: `--d:${depth}`, title: n.mod ? n.mod.path : n.path + '/', 'aria-expanded': hasKids ? String(open) : null });
    const chev = h('button', { class: 'chev' + (hasKids ? '' : ' none'), type: 'button', tabindex: '-1', title: hasKids ? (open ? '收起' : '展開') : null, 'aria-label': hasKids ? '展開或收起' : null, html: ICON.chev });
    chev.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); this.toggleNode(n.path); });
    row.append(chev, h('span', { class: 'name', html: n.mod ? Util.titleHtml(n.mod.title) : Util.esc(n.name) }));
    if (n.mod && Util.basename(n.mod.id) !== n.mod.title) row.append(h('span', { class: 'sub' }, Util.basename(n.mod.path)));
    if (!n.mod) row.addEventListener('click', () => this.toggleNode(n.path));
    return row;
  },
  toggleNode(path) {   // R92：資料夾開合是暫時狀態（換頁重設）；「標籤」節點照舊記在 Memory
    if (path === '__tags') Memory.setTreeOpen('__tags', !Memory.treeOpen('__tags'));
    else { if (!this._treeOpen) this._treeOpen = new Set(); this._treeOpen.has(path) ? this._treeOpen.delete(path) : this._treeOpen.add(path); }
    this.renderSidebar();
  },
  _treeFollowSet() { const id = this.currentId; return new Set(id ? id.split('/').slice(0, -1).map((s, i, a) => a.slice(0, i + 1).join('/')) : []); },
  treeAll(open) {   // R93：全部展開／全部收合
    if (!open) this._treeOpen = new Set();
    else { const s = new Set(); for (const m of Store.modules.values()) { const segs = m.id.split('/'); for (let i = 1; i < segs.length; i++) s.add(segs.slice(0, i).join('/')); } this._treeOpen = s; }
    this.renderSidebar();
  },
  treeFollow() { this._treeOpen = this._treeFollowSet(); this.renderSidebar(); },   // R93：只留這頁
  markSidebar() {
    const list = this.$('list'), id = this.currentId;
    // R92：祖先展開改由 render() 的嚴格跟隨負責；這裡不再強制展開（否則「全部收合」會被彈回）
    list.querySelectorAll('.item').forEach(a => { const on = !!id && a.dataset.id === id; a.classList.toggle('on', on); if (on && typeof a.scrollIntoView === 'function') { const r = a.getBoundingClientRect(), l = list.getBoundingClientRect(); if (r.top < l.top || r.bottom > l.bottom) a.scrollIntoView({ block: 'nearest' }); } });
  },

  /* ---------- 歡迎畫面 ---------- */
  renderWelcome() {
    this.currentId = null; this._treeOpen = new Set(); this.page.innerHTML = '';
    const fsa = FolderSource.supported(), ios = Util.isIOS();
    const way = (title, desc, ...btns) => h('div', { class: 'way' }, h('h3', {}, title), h('p', {}, desc), btns.length ? h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' }, btns) : null);
    const btn = (label, cls, fn) => h('button', { class: 'btn ' + cls, type: 'button', onclick: fn }, label);
    const ways = [];
    if (this.pendingHandle) ways.push(way(`繼續上次：${this.pendingHandle.name}`, '這個頁面記得上次匯入的資料夾，按一下重新取得權限就能繼續。', btn('重新連接', 'primary', () => this.reopen())));
    if (fsa) ways.push(way('匯入資料夾', '選擇放 .md 檔的資料夾。用任何編輯器改檔，頁面會自動更新；也能直接在這裡編輯、存回檔案。只要匯入一次，之後打開會記得。', btn('匯入資料夾', this.pendingHandle ? '' : 'primary', () => this.pickFolder())));
    ways.push(way(ios ? '從「檔案」匯入' : '匯入檔案或資料夾（唯讀）',
      ios ? '在「檔案」裡多選 .md 檔匯入。內容會留在這台裝置的瀏覽器裡，下次打開直接可讀。'
          : '任何瀏覽器都能用，但不能寫回檔案；匯入的內容會記住，下次打開直接可讀。也可以直接把資料夾拖進這個視窗。',
      btn('匯入檔案', fsa ? '' : 'primary', () => this.$('pickFiles').click()), !ios ? btn('匯入資料夾', '', () => this.$('pickDir').click()) : null));
    ways.push(way(fsa ? '本機小伺服器' : '本機小伺服器（Safari／Firefox 要編輯請用這個）',
      '在筆記資料夾裡雙擊「啟動筆記.command」（Windows：啟動筆記.bat），或在終端機執行 python3 serve.py，再打開 http://localhost:8765 。任何瀏覽器都能看、能編輯、能貼圖；同一個 Wi‑Fi 的 iPad 也連得上。'));
    const sample = '# 筆記一\n\n## 摘要\n一兩句話說這篇在講什麼。\n\n## 內文\n內文裡可以裝其他模組：\n\n[[第一小點|全文]]\n[[第二小點|摘要]]\n也可以在句子中間提到 [[第一小點]]。';
    const w = h('div', { class: 'welcome' },
      h('h1', {}, '筆記模組'),
      h('p', { class: 'lead' }, '每個 .md 檔就是一個模組：標題、摘要、內文。模組裡用 [[模組名|模式]] 裝進別的模組，點一下就能展開。先把筆記匯入進來：'),
      h('div', { class: 'ways' }, ways),
      h('div', { class: 'dropzone' }, '把資料夾或 .md 檔拖到這個視窗也可以'),
      h('div', { class: 'md', style: 'margin-top:18px' }, h('p', { class: 'note', style: 'margin-bottom:6px' }, '一個模組檔案長這樣：'), h('pre', {}, h('code', {}, sample))),
      h('p', { class: 'fine' }, '每一份 index.html 各自記住自己匯入的內容（記憶跟這個檔案的路徑綁在一起）。想同時管理好幾個資料夾，就把 index.html 複製一份到每個資料夾裡，各自匯入一次。右上角的選單隨時可以重新匯入或忘記。要放到 GitHub Pages：把資料夾推上去，附的 GitHub Actions 會自動產生 modules.json。要做成單一檔案（例如丟到 iPad）：python3 build.py。'),
    );
    this.page.append(w); document.title = CONFIG.appName;
  },
  async pickFolder() {
    try {
      const handle = await FolderSource.pick(); if (!handle) return;
      const src = new FolderSource(handle);
      if (!await src.ensurePermission(true)) { this.toast('沒有取得讀取權限', true); return; }
      await this.useSource(src);
      this.toast(`已匯入「${handle.name}」` + (src.writable ? '，已記住' : '（唯讀）'));
    } catch (e) { console.error(e); this.toast('無法開啟資料夾：' + (e.message || e), true); }
  },
  async reopen() {
    if (!this.pendingHandle) return false;
    const src = new FolderSource(this.pendingHandle);
    if (await src.ensurePermission(true)) { this.pendingHandle = null; await this.useSource(src); if (!src.writable) this.toast('只拿到「檢視」權限；要編輯請重新匯入並允許「編輯」', true); return src.writable; }
    this.toast('沒有取得權限', true); return false;
  },
  /* 說明目前為什麼是唯讀，以及怎麼變成可編輯 */
  explainReadOnly() {
    const src = this.source, fsa = FolderSource.supported();
    let text, label, fn;
    if (this.pendingHandle) { text = '目前顯示的是上次的快取。瀏覽器規定每次重開頁面都要再按一下，才允許網頁寫入資料夾。'; label = '重新連接資料夾'; fn = () => this.reopen(); }
    else if (src && src.kind === 'folder' && !src.writable) { text = '這個資料夾只拿到「檢視」權限。重新匯入一次，在瀏覽器詢問時選擇允許「編輯」。'; label = '重新匯入資料夾'; fn = () => this.pickFolder(); }
    else if (src && src.kind === 'embedded') { text = '這是用 build.py 打包成單一檔案的快照，不能編輯。請打開 index.html 匯入原始資料夾。'; }
    else if (src && src.kind === 'http' && src.github) { text = '這是 GitHub Pages 版本。輸入一次 GitHub token 就能在這裡直接編輯（和電腦上同一套編輯器），存檔會自動 commit 回倉庫。'; label = '啟用直接編輯'; fn = () => this.githubTokenPanel(); }
    else if (src && src.kind === 'http') { text = '這是靜態網站版本，改檔案要透過原始檔案的主人（或改用 serve.py 啟動的本機伺服器）。'; }
    else if (fsa) { text = '用拖放或選檔匯入的內容，瀏覽器不允許寫回原檔。改用「匯入資料夾…（可編輯）」重新匯入一次，之後就能直接編輯、貼圖，改檔也會自動更新。'; label = '匯入資料夾（可編輯）'; fn = () => this.pickFolder(); }
    else { text = 'Safari 與 Firefox 沒有讓網頁寫入資料夾的功能。最簡單的做法：在筆記資料夾裡雙擊「啟動筆記.command」（Windows 用「啟動筆記.bat」），再用瀏覽器打開 http://localhost:8765 ，就能編輯、貼圖、自動更新。或者改用 Chrome／Edge 開這個 index.html。'; label = '複製網址 http://localhost:8765'; fn = async () => { try { await navigator.clipboard.writeText('http://localhost:8765/'); this.toast('已複製'); } catch { this.toast('請手動輸入 http://localhost:8765', true); } }; }
    this.showNotice(text, label, fn);
    this.main.scrollTop = 0;
  },
  async loadEntries(result) {
    const { root, entries } = result;
    if (!entries.some(e => Util.isMd(e.path))) { this.toast('沒有找到 .md 檔', true); return; }
    if (await this.useSource(new FilesSource(entries, root || `${entries.length} 個檔案`)) !== false) this.toast(`已匯入 ${Store.modules.size} 個模組（唯讀，已記住）`);
  },
  async reload() {
    if (!this.source) return;
    if (this.source.kind === 'folder' || this.source.kind === 'http' || this.source.kind === 'embedded') { await this.useSource(this.source); this.toast('已重新讀取'); }
    else this.toast('這是匯入時的快照，要更新請再匯入一次', true);
  },

  /* ---------- 介面雜項 ---------- */
  bindUI() {
    this.$('railToggle').addEventListener('click', () => document.body.classList.toggle('rail-open'));
    this.$('scrim').addEventListener('click', () => document.body.classList.remove('rail-open'));
    this.$('themeBtn').addEventListener('click', () => Theme.toggle());
    document.addEventListener('click', e => { const m = this.$('srcMenu'); if (m && m.open && !m.contains(e.target)) m.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = this.$('srcMenu'); if (m) m.open = false; } });
    this.$('newBtn').addEventListener('click', () => this.newModule());
    this.$('brand').addEventListener('click', e => { e.preventDefault(); if (!this.source) return; const id = this.homeId(); if (id) { if (location.hash === Util.hashFor(id)) this.onHash(); else location.hash = Util.hashFor(id); } });
    this.$('search').addEventListener('input', Util.debounce(() => { this.renderSidebar(); if (this.currentId) this.refresh(); }, 120));   // 可編輯頁面也重畫高亮（有未儲存的修改時 refresh 自己會略過）
    this.page.addEventListener('click', e => { const a = e.target.closest('a.card-title, a.chip-go, a.mod-link'); if (a && !a.closest('.backlinks, .crumbs')) this._navFrom = this.currentId; });   // 麵包屑：記住從哪一頁點進去
    this.$('search').addEventListener('keydown', e => { if (e.key === 'Escape') { e.target.value = ''; this.renderSidebar(); e.target.blur(); } });
    this.$('pickFiles').addEventListener('change', e => { if (e.target.files.length) this.loadEntries(FilesSource.fromInput(e.target.files)); e.target.value = ''; });
    this.$('pickDir').addEventListener('change', e => { if (e.target.files.length) this.loadEntries(FilesSource.fromInput(e.target.files)); e.target.value = ''; });
    let dragDepth = 0;
    document.addEventListener('dragenter', e => { if ([...e.dataTransfer.types].includes('Files')) { dragDepth++; document.body.classList.add('dragging'); } });
    document.addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; document.body.classList.remove('dragging'); } });
    document.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
    document.addEventListener('drop', async e => {
      dragDepth = 0; document.body.classList.remove('dragging');
      if (![...e.dataTransfer.types].includes('Files')) return;
      if (e.target && e.target.closest && e.target.closest('.editor textarea')) return;   // 編輯器自己處理（圖片）
      e.preventDefault();
      try { this.loadEntries(await FilesSource.fromDrop(e.dataTransfer)); } catch (err) { this.toast('讀取失敗：' + (err.message || err), true); }
    });
    document.addEventListener('compositionend', () => { Util.compEnd = performance.now(); }, true);   // Util.ime 用（R111）
    document.addEventListener('selectionchange', () => {   // 卡片前後給游標用的空段落（R113）平常高度 0，游標進去才張開（R117）：標記游標所在的段落
      const sel = getSelection(); let n = sel && sel.rangeCount ? sel.anchorNode : null; if (n && n.nodeType === 3) n = n.parentNode;
      const p = n && n.closest ? n.closest('.wy-field p') : null;
      for (const old of document.querySelectorAll('p.wy-caret')) if (old !== p) old.classList.remove('wy-caret');
      if (p) p.classList.add('wy-caret');
      for (const sp of document.querySelectorAll('p.wy-sp')) if (!(sp.childNodes.length === 1 && sp.firstChild.nodeType === 1 && sp.firstChild.tagName === 'BR')) sp.classList.remove('wy-sp');   // 打了字就不是空段落
    });
    document.addEventListener('keydown', e => {
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { if (Editor.open && this.canEdit()) { e.preventDefault(); Editor.save(); } return; }
      if (e.key === '/' && !typing) { e.preventDefault(); this.$('search').focus(); }
    });
    window.addEventListener('beforeunload', e => { if (Editor.open && Editor.dirty) { e.preventDefault(); e.returnValue = ''; } });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { if (Editor.open && Editor.dirty && Editor.autosaveOn()) Editor.save({ auto: true }); this.writeCache(); } });
  },
  updateChrome() {
    this.$('newBtn').hidden = !this.canEdit();
    this.setStatus(); this.buildSourceMenu();
  },
  /* 頂列「匯入／來源」選單：任何時候都能換來源、重新載入或忘記 */
  buildSourceMenu() {
    const pop = this.$('srcPop'), btn = this.$('srcBtn'); if (!pop) return;
    pop.innerHTML = '';
    const src = this.source, ios = Util.isIOS();
    btn.textContent = src ? '來源 ▾' : '匯入 ▾';
    const mi = (label, fn, cls = '') => h('button', { class: 'mi ' + cls, type: 'button', onclick: () => { this.$('srcMenu').open = false; fn(); } }, label);
    const where = PROFILE.split('/').slice(-2).join('/');
    pop.append(h('div', { class: 'menu-head' }, src ? this.$('status').querySelector('.txt').textContent : '尚未匯入任何筆記', h('br'), h('span', { class: 'note' }, '記憶綁定在：…/' + where)));
    if (this.pendingHandle) pop.append(mi(`重新連接資料夾「${this.pendingHandle.name}」`, () => this.reopen(), 'strong'));
    if (FolderSource.supported()) pop.append(mi('匯入資料夾…（可編輯、自動更新）', () => this.pickFolder()));
    pop.append(mi(ios ? '從「檔案」匯入…' : '匯入檔案…（唯讀）', () => this.$('pickFiles').click()));
    if (!ios) pop.append(mi('匯入資料夾…（唯讀，任何瀏覽器）', () => this.$('pickDir').click()));
    if (src && src.kind === 'http' && src.github) {
      if (!src.token) pop.append(mi('啟用直接編輯（輸入 GitHub token）…', () => this.githubTokenPanel(), 'strong'));
      else { pop.append(mi('更換 GitHub token…', () => this.githubTokenPanel())); pop.append(mi('停用直接編輯（清除這台裝置的 token）', () => { src.disableToken(); this.updateChrome(); this.show(this.currentId, true); this.toast('已清除 token，回到唯讀'); })); }
    }
    if (src && (src.kind === 'folder' || src.kind === 'http')) pop.append(mi('重新載入', () => this.reload()));
    if (src && !src.writable && !(src.editUrl && src.kind === 'http')) pop.append(mi('為什麼是唯讀？', () => this.explainReadOnly()));
    if ((src && src.kind !== 'embedded' && src.kind !== 'http') || this.pendingHandle) pop.append(h('div', { class: 'menu-sep' }), mi('忘記匯入的內容，回到起點', () => this.forget(), 'danger'));
  },
  setStatus(text, cls) {
    const s = this.$('status'), dot = s.querySelector('.dot'), txt = s.querySelector('.txt');
    dot.className = 'dot' + (cls ? ' ' + cls : '');
    if (text) { txt.textContent = text; this.$('railStatus').textContent = text; return; }
    if (!this.source) { txt.textContent = '尚未載入'; this.$('railStatus').textContent = '尚未載入'; return; }
    const src = this.source, n = Store.modules.size;
    const bits = [src.label, `${n} 個模組`];
    if (src.kind === 'cache') bits.push('上次匯入 ' + Util.fmtTime(src.when));
    if (src.watch) bits.push('自動更新');
    bits.push(src.writable ? '可編輯' : '唯讀');
    txt.textContent = bits.join(' · '); txt.title = txt.textContent; this.$('railStatus').textContent = txt.textContent;
    dot.className = 'dot' + (src.watch ? ' live' : (src.kind === 'cache' ? ' warn' : ''));
  },
  toast(msg, isErr) {
    const t = this.$('toast'); t.textContent = msg; t.className = 'show' + (isErr ? ' err' : '');
    clearTimeout(this._toastT); this._toastT = setTimeout(() => { t.className = ''; }, isErr ? 4200 : 2200);
  },
};

let _booted = false;
function boot() { if (_booted) return; _booted = true; App.init().catch(e => { console.error(e); App.toast('啟動時發生錯誤：' + (e.message || e), true); }); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
