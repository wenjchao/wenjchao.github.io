# Writes 每張圖的清單.md: for every model on the page, what its form says and what was adjusted besides the chemistry. Everything is read from the forms and from 講義.html.
# usage: python3 src/list_figures.py
import collections, json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..'); ENG = os.path.join(ROOT, '..', '草稿_v0.8.0')
page = open(os.path.join(ROOT, '講義.html'), encoding='utf-8').read()
order = []
for m in re.finditer(r'<h([23]) id="[^"]*">(.*?)</h\1>|<div class="model" data-form="([^"]+)"([^>]*)>', page):
    if m.group(3): order.append((m.group(3), dict(re.findall(r'data-(\w+)="([^"]*)"', m.group(4))), re.sub(r'<[^>]+>', '', head)))
    else: head = m.group(2)
LAY = {'pi': 'π 雲', 'pull': '紫色箭頭', 'chg': '電荷', 'cloud': '電子雲', 'site': '空位'}
def path(n):
    for p in (os.path.join(ROOT, 'forms', n + '.json'), os.path.join(ENG, 'examples', n + '.json')):
        if os.path.exists(p): return p
def flat(v): return v if isinstance(v, str) else (' → '.join(x[1] for x in v if x[1]) if isinstance(v, list) else '')
def place(v):
    if isinstance(v, dict):
        if 'lp' in v: return v['lp'] + ' 的孤電子對'
        if 'pi' in v or 'bond' in v or 'p' in v: return json.dumps(v, ensure_ascii=False)
        return '／'.join(dict.fromkeys(place(x) for x in v.values()))
    k, _, r = v.partition(':'); r = r.split('@')[0].replace('-', '–')
    return {'bond': r + ' 鍵', 'lp': r + ' 的孤電子對', 'pi': r + ' 的 π', 'p': r + ' 立著的孤電子對'}[k]
def w(v): return '、'.join('%s %s' % (k, x if not isinstance(x, list) else ' → '.join(str(y[1]) for y in x)) for k, x in v.items())
DRAFT = not os.path.exists(os.path.join(ROOT, '交件.txt'))          # once this folder has been handed over (交件.txt), nothing in it is written over
out = ['# 每張圖的清單', '', '由 `src/list_figures.py` 從表單和講義頁面讀出來，表單改了就重跑。', '', '- **表單填了什麼**：化學（分子、原子、電子對怎麼搬、共振份量、能量）。',
       '- **蓋過引擎規則**：引擎本來會自己算，這裡手填蓋掉的。', '- **關掉或改掉引擎自動畫的東西**：箭頭、混成標籤、2D 的字。', '- **版面**：視角、字的位置、2D 的大小。', '- **講義頁面**：放進網頁時另外設的。', '',
       '## 先看：圖的重點靠手填的三處', '',
       '| 圖 | 圖上看到的 | 引擎照自己的規則會畫成 | 手填成 | 手填的根據 |', '| --- | --- | --- | --- | --- |',
       '| 0.6 ②、0.7 ②③、0.9 β-酮酸：烯醇負離子 | CH₂ 端的 π 雲最大 | O 端最大（O 0.50、CH₂ 0.42） | CH₂ 0.74、O 0.50 | 講義 v28 的數字 |',
       '| 第 2 課第 1 步：硫酯 | 硫酯的空位比酯的濃 | 幾乎一樣（酯 0.36、硫酯 0.33） | 硫酯 0.7 | 我定的示意值 |', '| 第 2 課第 6 步：FAD | N5 有空位，等著接 H⁻ | 沒有空位 | N5 0.8 | 示意；講義 v28 也畫在這裡 |', '',
       '2026-12-06 使用者決定：前兩處先維持手填，不改成引擎的規則。', '', '共振份量（例如 0.8／0.2、0.7／0.3）也都是表單裡手填的估計值，引擎照它算電荷。', '']
EXTRA = {
    '1_route': ['**原子位置**：產生器挑的轉角，條件是 O 和 O 不要太近、從預設視角看不互相擋。'], '2.2_aconitase': ['**原子位置**：同「五個分子」。'], '2.3_idh': ['**原子位置**：同「五個分子」。'],
    '3_citrate_synthase': ['**原子位置**：① 離雞的晶體 0.5 Å 內，② 0.8 Å 內；③ 只能當示意（硫和 Asp375 的 O 離晶體約 1.3 Å，水是自己放的）。②③ 的 Arg329：三個 N 和中間的碳離晶體 0.5 Å 內，尾巴的碳為了畫面轉過，差 0.4～0.7 Å。擋住視線的支鏈轉開了。孤電子對的方向手填：三張的硫、② C2 的 O、③ 的水和 O⁻ 和羰基氧。', '**比省略標準多畫的**：② 的 Asp375（看上下兩面）、③ 最遠的羧酸根（看得出是檸檬酸）、His274、His320、Arg329（只用氫鍵和電荷；Arg329 是 2026-12-06 使用者決定畫的）。'],
    '2.6_fad': ['**原子位置**：照 PDB 2WDQ，琥珀酸和 Arg286 拉高約 0.5 Å；琥珀酸、Arg286 的支鏈轉過。FAD 的環畫成正六邊形，His45 的環畫成正五邊形。'],
    '2.4_tpp': ['**原子位置**：接上去的形狀參考 PDB 6R2B、2G25；甲基、焦磷酸尾巴、長鏈的轉角為了看清楚擺過。噻唑環的 S 角畫成 98°（真實約 91°），引擎只接受 96～120°。'],
    '2.4_lipoamide': ['**原子位置**：S8 從環的下面來是推測；二硫環、各鏈的轉角為了看清楚擺過。烯胺扭 10°（真實約 37°，引擎只允許 15°）。'],
    'nad': ['**原子位置**：蘋果酸、His177、核糖的轉角照預設視角挑，條件是原子之間不要太近。'], 'fumarate': ['**原子位置**：水、Ser318 的擺法由產生器挑，條件同上。']}
seen = set(); SUM = []
for n, opt, head in order:
    p = path(n); d = json.load(open(p, encoding='utf-8')); tabs = d.get('tabs', [d])
    warn = [l for l in subprocess.run(['node', os.path.join(ENG, 'validate.js'), os.path.join(ENG, 'ecloud.js'), p], capture_output=True, text=True).stdout.split('\n') if l.startswith('warn')]
    out += ['## %s（`%s`）' % (head, os.path.relpath(p, os.path.join(ROOT, '..'))), '', '標題：%s' % d['title'], '', '### 表單填了什麼', '']
    off, lay, over, HA, blank = [], collections.Counter(), [], [], []
    for i, t0 in enumerate(tabs):
        base = {k: v for k, v in t0.items() if k != 'cases'}; cases = (t0.get('cases') or {}).get('list') or [None]
        lab = t0.get('label') or '（只有一頁）'
        el = collections.Counter(a['el'] for a in t0['atoms']); pl = [flat(a['label']) for a in t0['atoms'] if a.get('label')]
        out.append('**%s**' % lab)
        out.append('- 反應式：%s' % flat(t0.get('equation') or (cases[0] or {}).get('equation', ''))); mols = t0.get('mols') or (cases[0] or {}).get('mols', [])
        out.append('- 分子：%s；淨電荷 %s' % ('、'.join('%s（%s）' % (flat(m['name']) or m['id'], m['role']) for m in mols), {0: '0'}.get(t0['charge'], '%+d' % t0['charge']).replace('-', '−')))
        out.append('- 原子：%s%s' % ('、'.join('%s %d' % (k, el[k]) for k in 'CNOSH' if el[k]), '；牌子：' + '、'.join(pl) if pl else ''))
        st = t0.get('stereo', []); 
        for c in cases:
            T = dict(base); extra = (c or {}); es = (base.get('electrons') or []) + extra.get('electrons', []); rs = (base.get('resonance') or []) + (extra.get('resonance') or [])
            nm = '（%s）' % extra['id'] if c else ''
            kinds = collections.Counter()
            for e in es:
                if 'path' in e: kinds['會搬的'] += 1
                else: kinds['不動的'] += 1
            out.append('- 電子對%s：%s' % (nm, '、'.join('%s %d 對' % (k, v) for k, v in kinds.items()) or '沒有（只有單鍵）'))
            for e in es:
                if 'path' in e:
                    pts = [place(x[1]) for x in e['path']]; seq = [pts[0]] + [b for a, b in zip(pts, pts[1:]) if b != a]
                    if len(seq) > 1: out.append('  - %s（進度 %s～%s）' % (' → '.join(seq), e['path'][0][0], e['path'][-1][0]))
            for r in rs: out.append('- 共振%s：%s' % (nm, w(r['weights'])))
            en = extra.get('energy') or base.get('energy')
            if en: out.append('- 自由能%s：%s' % (nm, '示意，沒有實測數字（終點畫在 %s）' % en['g1'] if en.get('sketch') else '%s kJ/mol（%s；來源代號 %s）' % (en['g1'], flat(en.get('condition', '')), en.get('source'))))
            if (extra.get('blocked') or base.get('blocked')): out.append('- 做不到的搬動（紅色虛線）%s：%s' % (nm, '；'.join('%s → %s' % (place(b['from']), place(b['to'])) for b in (extra.get('blocked') or base.get('blocked')))))
            st = st + extra.get('stereo', [])
        if t0.get('potential'): out.append('- 還原電位：%s' % '；'.join(c['eq'] for c in t0['potential']['cp']))
        if st: out.append('- 立體中心：%s' % '、'.join('%s %s' % (s['atom'], s.get('cip', '只畫楔形')) for s in st))
        if t0.get('hbonds'): out.append('- 氫鍵：%d 根' % len(t0['hbonds']))
        sites = [a['id'] for a in t0['atoms'] if a.get('site') is True]
        if sites: out.append('- 標空位的原子（濃淡由引擎算）：%s' % '、'.join(sites))
        ctl = t0.get('controls') or ([dict(t0['slider'], kind='反應')] if t0.get('slider') else [])
        if ctl: out.append('- 控制項：%s' % '、'.join('%s「%s」' % (c['kind'], c.get('label', '')) for c in ctl))
        out.append('')
        # ---- adjustments
        for c in [base] + [x for x in cases if x]:
            for a in c.get('atoms', []):
                if a.get('hyb') is False: lay['不畫混成標籤'] += 1
                if 'label2D' in a: off.append('%s：2D 的字改成「%s」' % (a['id'], a['label2D']))
                if 'site' in a and a['site'] is not True: over.append('%s・%s 的空位濃淡手填 %s' % (lab, a['id'], a['site']))
                if 'hybAt' in a: lay['調了混成標籤的位置'] += 1
                if isinstance(a.get('name'), dict) and 'at' in a['name']: lay['調了原子名稱的位置'] += 1
                if 'labelAt' in a: lay['調了牌子的字的位置'] += 1
                if 'name' in a and flat(a['name'].get('text', '') if isinstance(a['name'], dict) else a['name']) == '': blank.append('%s・%s' % (lab, a['id']))
            for e in c.get('electrons', []):
                for x in (e['arrow'] if isinstance(e.get('arrow'), list) else [e['arrow']] if e.get('arrow') else []):
                    if x.get('show') is False: lay['藏起來的橘色箭頭'] += 1; HA.append('%s：%s' % (lab, ' → '.join(dict.fromkeys(place(q[1]) for q in e['path'])) if 'path' in e else place(e['at']) + '（共振份量改變時）'))
                    if 't' in x: lay['改了出現時間的箭頭'] += 1
                    if 'via2' in x or 'bend' in x: lay['改了彎法的箭頭'] += 1
                    if 'whole' in x: lay['改成分段畫的箭頭'] += 1
            for q in c.get('pi', []) or []:
                if q.get('size'): over.append('%s%s・π 雲大小手填：%s' % (lab, '（%s）' % c['id'] if c is not base and 'id' in c else '', '、'.join('%s %s' % (k, z if not isinstance(z, (list, dict)) else ' → '.join(str(y[1]) for y in (z if isinstance(z, list) else z['track']))) for k, z in q['size'].items())))
            for s in c.get('stereo', []) or []:
                if s.get('text') == '': lay['只檢查、不寫 R/S 的立體中心'] += 1
            td = c.get('twoD') or {}
            for k, name in (('scale', '2D 放大'), ('wide', '2D 佔滿整行'), ('sides', '雙鍵第二條線畫哪邊'), ('marks', '2D 的 ⊕⊖ 位置'), ('title', '2D 換標題')):
                if td.get(k): lay[name] += 1
            if td.get('stages') is False: off.append('%s：中途停頓不算中間物，不並排畫' % lab)
            if td.get('draw'): off.append('%s：2D 畫成「%s」' % (lab, td['draw']))
            for q in c.get('notes', []) or []: lay['手寫標註'] += 1
            if c.get('view') and 'tabs' in d: lay['分頁自己的視角'] += 1
    g1 = [l for l in warn if l.startswith('warn  G1')]; t3 = [l for l in warn if l.startswith('warn  T3')]
    if d.get('series'): out[-1:] = ['**整份**', '- 自由能階梯（kJ/mol）：%s；還原電位：%s' % ('、'.join(str(x) for x in d['series']['energy']['steps']), '；'.join('%s（%+.2f V）' % (c['eq'], c['E']) for c in d['series'].get('potential', {}).get('cp', []))), '']
    v = d.get('view'); over = list(dict.fromkeys(over)); off = list(dict.fromkeys(off))
    HIDE = [k for k in ('藏起來的橘色箭頭', '改了出現時間的箭頭', '改了彎法的箭頭', '改成分段畫的箭頭', '不畫混成標籤', '只檢查、不寫 R/S 的立體中心') if lay[k]]
    L2 = [k for k in lay if k not in HIDE]
    hid = '一打開先藏：' + '、'.join(LAY[k] for k in opt['hide'].split()) if opt.get('hide') else '沒有'
    out += ['### 除了化學以外的微調', '', '- **引擎程式**：沒改。', '- **蓋過引擎規則**：%s' % ('；'.join(over) or '沒有'), '- **關掉或改掉引擎自動畫的**：%s' % ('；'.join(['%s %d 處' % (k, lay[k]) for k in HIDE] + off) or '沒有'),
            '- **版面**：預設視角 左右 %s、上下 %s%s' % (v['yaw'], v['pitch'], '；' + '、'.join('%s %d 處' % (k, lay[k]) for k in L2) if L2 else ''), '- **講義頁面**：%s' % hid]
    HA = list(dict.fromkeys(HA))
    if HA: out.append('- **藏起來的橘色箭頭是**：%s' % '；'.join(HA))
    if blank: out.append('- **名稱填空白的原子**（檢查規定要有名稱，畫面放不下，所以填空白）：%s' % '、'.join(dict.fromkeys(blank)))
    for x in EXTRA.get(n, []): out.append('- ' + x)
    if g1: out.append('- **引擎沒檢查的**：%d 條鍵長（引擎的表裡沒有）' % len(g1))
    if t3: out.append('- **引擎提醒**：%d 處文字超過字數上限，照用' % len(t3))
    out.append('')
    SUM.append((head, n, over, {k: lay[k] for k in HIDE}, off, {k: lay[k] for k in L2}, hid, len(g1), len(t3)))
out += ['## 不是引擎畫的圖', '', '| 圖 | 怎麼畫的 |', '| --- | --- |', '| 0.2 電負度長條圖 | 網頁直接畫，數字照 v3 |', '| 第 1 課 碳骨架圖 | 手寫的向量圖；改成分叉（v3 是一直線） |', '| 第 4 課 檸檬酸合成酶的自由能 | 手寫的向量圖，照 v3 重畫；只有 −32 是實測值 |', '| 第 4 課 蘋果酸和檸檬酸的耦合 | 手寫的向量圖，照 v3 重畫 |', '| 第 5 課 電位階梯 | 手寫的向量圖，照 v3 重畫，改成照比例 |', '| 第 5 課 C4 植物 | 手寫的向量圖，照 v3 重畫，只寫名字、沒有結構式 |', '']
open(os.path.join(ROOT, '每張圖的清單.md'), 'w' if DRAFT else 'x', encoding='utf-8').write('\n'.join(out) + '\n')
for s in SUM: print(s)
